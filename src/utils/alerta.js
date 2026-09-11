import { Alert, Platform } from 'react-native';

/**
 * Muestra una alerta compatible tanto con React Native móvil como con React Native Web.
 * En react-native-web, Alert.alert es una función vacía (no-op), por lo que aquí
 * implementamos un comportamiento con window.alert o window.confirm según corresponda.
 *
 * @param {string} titulo - Título del diálogo
 * @param {string} [mensaje=''] - Mensaje descriptivo
 * @param {Array<Object>} [botones=[{ text: 'OK' }]] - Lista de botones { text, onPress, style }
 * @param {Object} [opciones={ cancelable: true }]
 */
export function mostrarAlerta(titulo, mensaje = '', botones = [{ text: 'OK' }], opciones = { cancelable: true }) {
  if (Platform.OS === 'web') {
    const textoMensaje = titulo ? `${titulo}\n\n${mensaje}` : mensaje;

    // Si tiene 2 botones (ejemplo: Cancelar y Confirmar / Eliminar)
    if (botones && botones.length === 2) {
      const botonCancelar = botones.find((b) => b.style === 'cancel') || botones[0];
      const botonConfirmar = botones.find((b) => b.style !== 'cancel') || botones[1];

      const confirmado = typeof window !== 'undefined' ? window.confirm(textoMensaje) : false;
      if (confirmado && botonConfirmar && typeof botonConfirmar.onPress === 'function') {
        botonConfirmar.onPress();
      } else if (!confirmado && botonCancelar && typeof botonCancelar.onPress === 'function') {
        botonCancelar.onPress();
      }
      return;
    }

    // Si tiene 1 botón o ninguno (alerta informativa)
    if (!botones || botones.length <= 1) {
      if (typeof window !== 'undefined') {
        window.alert(textoMensaje);
      }
      if (botones && botones[0] && typeof botones[0].onPress === 'function') {
        botones[0].onPress();
      }
      return;
    }

    // Si tiene 3 o más botones (menú de opciones)
    const opcionesTexto = botones.map((b, i) => `${i + 1}. ${b.text}`).join('\n');
    const seleccion = typeof window !== 'undefined' 
      ? window.prompt(`${textoMensaje}\n\nElige una opción (escribe el número):\n${opcionesTexto}`, '1')
      : null;

    if (seleccion !== null) {
      const indice = parseInt(seleccion, 10) - 1;
      if (!isNaN(indice) && botones[indice] && typeof botones[indice].onPress === 'function') {
        botones[indice].onPress();
        return;
      }
    }
    // Si cancela y hay botón cancel
    const botonCancel = botones.find((b) => b.style === 'cancel');
    if (botonCancel && typeof botonCancel.onPress === 'function') {
      botonCancel.onPress();
    }
  } else {
    Alert.alert(titulo, mensaje, botones, opciones);
  }
}
