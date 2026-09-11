import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import { generarPlantillaHTML, generarPlantillaLoteHTML } from './plantillaHTML';

/**
 * Genera un PDF a partir de los datos de una carátula.
 * @param {Object} datos - Los 6 campos editables de la carátula
 * @returns {Promise<string>} URI del archivo PDF generado
 */
export async function generarPDF(datos) {
  try {
    const html = generarPlantillaHTML(datos);
    const { uri, base64 } = await Print.printToFileAsync({
      html,
      width: 842, // A4 landscape width (297 mm)
      height: 595, // A4 landscape height (210 mm)
      base64: true,
    });

    const numExpLimpio = (datos?.numeroExpediente || 'sin_exp').toString().replace(/[^a-zA-Z0-9_-]/g, '_');
    const nombreArchivo = `Caratula_${numExpLimpio}_${Date.now()}.pdf`;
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
 * @param {Array<Object>} listaCaratulas - Array de datos de carátulas
 * @returns {Promise<string>} URI del archivo PDF generado
 */
export async function generarPDFLote(listaCaratulas) {
  try {
    const html = generarPlantillaLoteHTML(listaCaratulas);
    const { uri, base64 } = await Print.printToFileAsync({
      html,
      width: 842, // A4 landscape width (297 mm)
      height: 595, // A4 landscape height (210 mm)
      base64: true,
    });

    const nombreArchivo = `Caratulas_Lote_${Date.now()}.pdf`;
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
  try {
    const isAvailable = await Sharing.isAvailableAsync();
    if (!isAvailable) {
      throw new Error('Compartir no está disponible en este dispositivo');
    }

    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: 'Compartir Carátula ANT',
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
  try {
    const fileInfo = await FileSystem.getInfoAsync(uri);
    if (fileInfo.exists) {
      await FileSystem.deleteAsync(uri);
    }
  } catch (error) {
    console.error('Error al eliminar PDF:', error);
  }
}
