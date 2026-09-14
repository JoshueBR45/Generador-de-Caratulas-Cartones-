import { Platform } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import { generarPlantillaHTML, generarPlantillaLoteHTML } from './plantillaHTML';

/**
 * Imprime directamente el contenido HTML en la web usando un iframe aislado.
 * Esto asegura que los navegadores (Chrome, Edge, Firefox, Safari) abran el
 * diálogo de impresión ("Guardar como PDF" o impresora física) con los estilos y dimensiones A4 exactos.
 */
function imprimirHTMLWeb(html) {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      resolve();
      return;
    }

    try {
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      iframe.style.zIndex = '-9999';
      document.body.appendChild(iframe);

      const doc = iframe.contentWindow?.document || iframe.contentDocument;
      if (!doc) {
        resolve();
        return;
      }

      doc.open();
      doc.write(html);
      doc.close();

      const ejecutarImpresion = () => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
        } catch (err) {
          console.warn('Error al ejecutar print() en iframe:', err);
        }
        setTimeout(() => {
          try {
            document.body.removeChild(iframe);
          } catch (e) {}
          resolve();
        }, 1000);
      };

      if (doc.readyState === 'complete') {
        setTimeout(ejecutarImpresion, 350);
      } else {
        iframe.onload = () => setTimeout(ejecutarImpresion, 350);
      }
    } catch (error) {
      console.error('Error al imprimir en web:', error);
      resolve();
    }
  });
}

/**
 * Genera un PDF a partir de los datos de una carátula.
 * En web: abre el diálogo de impresión/guardar como PDF del navegador.
 * En móvil: compila el archivo PDF localmente y devuelve su URI.
 *
 * @param {Object} datos - Los 6 campos editables de la carátula
 * @returns {Promise<string>} URI del archivo PDF generado (o 'web')
 */
export async function generarPDF(datos) {
  try {
    const html = generarPlantillaHTML(datos);

    if (Platform.OS === 'web') {
      await imprimirHTMLWeb(html);
      return 'web';
    }

    const { uri, base64 } = await Print.printToFileAsync({
      html,
      width: 595,  // A4 portrait width (210 mm)
      height: 842, // A4 portrait height (297 mm)
      base64: true,
    });

    const numExpLimpio = (datos?.nroExpedientes || datos?.numeroExpediente || 'sin_exp').toString().replace(/[^a-zA-Z0-9_-]/g, '_');
    const nombreArchivo = `Caratula_Carton_${numExpLimpio}_${Date.now()}.pdf`;
    const nuevoUri = `${FileSystem.documentDirectory}${nombreArchivo}`;

    if (base64) {
      await FileSystem.writeAsStringAsync(nuevoUri, base64, {
        encoding: FileSystem.EncodingType.Base64,
      });
    } else {
      await FileSystem.copyAsync({
        from: uri,
        to: nuevoUri,
      });
    }

    return nuevoUri;
  } catch (error) {
    console.error('Error al generar PDF:', error);
    throw new Error(`No se pudo generar el PDF: ${error.message}`);
  }
}

/**
 * Genera un PDF con múltiples carátulas (una por página).
 * En web: abre el diálogo de impresión/guardar como PDF del navegador para todo el lote.
 * En móvil: compila el archivo PDF localmente y devuelve su URI.
 *
 * @param {Array<Object>} listaCaratulas - Array de datos de carátulas
 * @returns {Promise<string>} URI del archivo PDF generado (o 'web')
 */
export async function generarPDFLote(listaCaratulas) {
  try {
    const html = generarPlantillaLoteHTML(listaCaratulas);

    if (Platform.OS === 'web') {
      await imprimirHTMLWeb(html);
      return 'web';
    }

    const { uri, base64 } = await Print.printToFileAsync({
      html,
      width: 595,  // A4 portrait width (210 mm)
      height: 842, // A4 portrait height (297 mm)
      base64: true,
    });

    const nombreArchivo = `Caratulas_Cartones_Lote_${Date.now()}.pdf`;
    const nuevoUri = `${FileSystem.documentDirectory}${nombreArchivo}`;

    if (base64) {
      await FileSystem.writeAsStringAsync(nuevoUri, base64, {
        encoding: FileSystem.EncodingType.Base64,
      });
    } else {
      await FileSystem.copyAsync({
        from: uri,
        to: nuevoUri,
      });
    }

    return nuevoUri;
  } catch (error) {
    console.error('Error al generar PDF lote:', error);
    throw new Error(`No se pudo generar el PDF del lote: ${error.message}`);
  }
}

/**
 * Comparte un PDF generado (abre el menú del sistema para compartir/imprimir).
 * @param {string} uri - URI del archivo PDF a compartir
 */
export async function compartirPDF(uri) {
  if (Platform.OS === 'web') {
    return;
  }

  try {
    const isAvailable = await Sharing.isAvailableAsync();
    if (!isAvailable) {
      throw new Error('Compartir no está disponible en este dispositivo');
    }

    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: 'Compartir Carátula Cartón ANT',
      UTI: 'com.adobe.pdf',
    });
  } catch (error) {
    console.error('Error al compartir PDF:', error);
    throw error;
  }
}

/**
 * Imprime directamente el PDF (abre el diálogo de impresión del sistema).
 * @param {Object} datos - Los 6 campos editables de la carátula
 */
export async function imprimirCaratula(datos) {
  try {
    const html = generarPlantillaHTML(datos);
    if (Platform.OS === 'web') {
      await imprimirHTMLWeb(html);
      return;
    }
    await Print.printAsync({ html });
  } catch (error) {
    console.error('Error al imprimir:', error);
    throw new Error(`No se pudo imprimir: ${error.message}`);
  }
}

/**
 * Imprime múltiples carátulas directamente.
 * @param {Array<Object>} listaCaratulas - Array de datos de carátulas
 */
export async function imprimirLote(listaCaratulas) {
  try {
    const html = generarPlantillaLoteHTML(listaCaratulas);
    if (Platform.OS === 'web') {
      await imprimirHTMLWeb(html);
      return;
    }
    await Print.printAsync({ html });
  } catch (error) {
    console.error('Error al imprimir lote:', error);
    throw new Error(`No se pudo imprimir el lote: ${error.message}`);
  }
}

/**
 * Elimina un archivo PDF del almacenamiento local.
 * @param {string} uri - URI del archivo a eliminar
 */
export async function eliminarPDF(uri) {
  if (Platform.OS === 'web') {
    return;
  }

  try {
    const fileInfo = await FileSystem.getInfoAsync(uri);
    if (fileInfo.exists) {
      await FileSystem.deleteAsync(uri);
    }
  } catch (error) {
    console.error('Error al eliminar PDF:', error);
  }
}
