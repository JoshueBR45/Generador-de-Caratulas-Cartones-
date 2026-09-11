import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@caratulas_historial';

/**
 * Guarda una carátula en el historial.
 * @param {Object} caratula - Datos de la carátula con sus campos
 * @returns {Promise<void>}
 */
export async function guardarCaratula(caratula) {
  try {
    const historial = await obtenerHistorial();
    const nuevaCaratula = {
      id: Date.now().toString(),
      fechaCreacion: new Date().toISOString(),
      datos: caratula,
    };
    historial.unshift(nuevaCaratula);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(historial));
    return nuevaCaratula;
  } catch (error) {
    console.error('Error al guardar carátula:', error);
    throw error;
  }
}

/**
 * Obtiene el historial completo de carátulas guardadas.
 * @returns {Promise<Array>}
 */
export async function obtenerHistorial() {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error al obtener historial:', error);
    return [];
  }
}

/**
 * Actualiza una carátula existente en el historial.
 * @param {string} id - ID de la carátula a actualizar
 * @param {Object} nuevosDatos - Nuevos datos de la carátula
 * @returns {Promise<void>}
 */
export async function actualizarCaratula(id, nuevosDatos) {
  try {
    const historial = await obtenerHistorial();
    const index = historial.findIndex((c) => c.id === id);
    if (index !== -1) {
      historial[index].datos = nuevosDatos;
      historial[index].fechaModificacion = new Date().toISOString();
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(historial));
    }
  } catch (error) {
    console.error('Error al actualizar carátula:', error);
    throw error;
  }
}

/**
 * Elimina una carátula del historial.
 * @param {string} id - ID de la carátula a eliminar
 * @returns {Promise<void>}
 */
export async function eliminarCaratula(id) {
  try {
    const historial = await obtenerHistorial();
    const nuevoHistorial = historial.filter((c) => c.id !== id);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nuevoHistorial));
  } catch (error) {
    console.error('Error al eliminar carátula:', error);
    throw error;
  }
}

/**
 * Limpia todo el historial de carátulas.
 * @returns {Promise<void>}
 */
export async function limpiarHistorial() {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Error al limpiar historial:', error);
    throw error;
  }
}

/**
 * Guarda un lote completo de carátulas en el historial.
 * Cada carátula se guarda individualmente, pero con un `loteId` compartido
 * para poder agruparlas visualmente en la pantalla de historial.
 *
 * @param {Array<Object>} listaCaratulas - Array de datos de carátulas
 * @returns {Promise<string>} El loteId generado
 */
export async function guardarLote(listaCaratulas) {
  try {
    const historial = await obtenerHistorial();
    const loteId = `lote_${Date.now()}`;
    const loteTotal = listaCaratulas.length;
    const ahora = new Date().toISOString();

    // Insertar todas al inicio del historial, en orden
    const nuevas = listaCaratulas.map((caratula, index) => ({
      id: `${Date.now()}_${index}`,
      fechaCreacion: ahora,
      loteId,
      loteTotal,
      datos: caratula,
    }));

    historial.unshift(...nuevas);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(historial));
    return loteId;
  } catch (error) {
    console.error('Error al guardar lote:', error);
    throw error;
  }
}

/**
 * Elimina todas las carátulas de un lote del historial.
 * @param {string} loteId - ID del lote a eliminar
 * @returns {Promise<void>}
 */
export async function eliminarLote(loteId) {
  try {
    const historial = await obtenerHistorial();
    const nuevoHistorial = historial.filter((c) => c.loteId !== loteId);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nuevoHistorial));
  } catch (error) {
    console.error('Error al eliminar lote:', error);
    throw error;
  }
}
