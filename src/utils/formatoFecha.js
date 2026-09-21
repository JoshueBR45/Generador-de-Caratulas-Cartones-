/**
 * Utilidades para formateo inteligente de fechas y tomos.
 */

// Abreviaturas de los meses en español para la carátula
export const MESES_ABREV = {
  1: 'ene',
  2: 'feb',
  3: 'mar',
  4: 'abr',
  5: 'may',
  6: 'jun',
  7: 'jul',
  8: 'ago',
  9: 'sep',
  10: 'oct',
  11: 'nov',
  12: 'dic',
  '01': 'ene',
  '02': 'feb',
  '03': 'mar',
  '04': 'abr',
  '05': 'may',
  '06': 'jun',
  '07': 'jul',
  '08': 'ago',
  '09': 'sep',
  '10': 'oct',
  '11': 'nov',
  '12': 'dic',
};

/**
 * Formatea dinámicamente el texto de fecha mientras el usuario escribe números.
 * Inserta automáticamente '/' tras el día (2 dígitos) y tras el mes (2 dígitos).
 * No corrige valores, solo da formato.
 *
 * @param {string} texto
 * @param {string} textoAnterior
 * @returns {string}
 */
export function formatearFechaInput(texto = '', textoAnterior = '') {
  if (!texto) return '';

  // Detección de borrado
  if (textoAnterior && texto.length < textoAnterior.length) {
    if (texto.endsWith('/')) {
      return texto.slice(0, -1);
    }
    return texto;
  }

  // Si el usuario escribe manualmente una barra después de 1 dígito de día (ej: '3/') -> '03/'
  if (texto.length === 2 && texto.endsWith('/') && /^\d\/$/.test(texto)) {
    return `0${texto.charAt(0)}/`;
  }

  // Si el usuario escribe manualmente una barra después de 1 dígito de mes (ej: '16/9/') -> '16/09/'
  if (/^\d{1,2}\/\d\/$/.test(texto)) {
    const partes = texto.split('/');
    const d = partes[0].padStart(2, '0');
    const m = partes[1].padStart(2, '0');
    return `${d}/${m}/`;
  }

  // Extraer solo dígitos numéricos (máximo 8: DDMMYYYY)
  const soloNumeros = texto.replace(/\D/g, '').slice(0, 8);
  if (soloNumeros.length === 0) return '';

  if (soloNumeros.length < 2) {
    return soloNumeros;
  }
  if (soloNumeros.length === 2) {
    return `${soloNumeros}/`;
  }
  if (soloNumeros.length < 4) {
    return `${soloNumeros.slice(0, 2)}/${soloNumeros.slice(2)}`;
  }
  if (soloNumeros.length === 4) {
    return `${soloNumeros.slice(0, 2)}/${soloNumeros.slice(2, 4)}/`;
  }
  return `${soloNumeros.slice(0, 2)}/${soloNumeros.slice(2, 4)}/${soloNumeros.slice(4, 8)}`;
}

/**
 * Formatea el texto cuando se ingresa solo el año.
 * Solo permite dígitos numéricos (máximo 4 dígitos).
 *
 * @param {string} texto
 * @returns {string}
 */
export function formatearAñoInput(texto = '') {
  if (!texto) return '';
  return texto.replace(/\D/g, '').slice(0, 4);
}

/**
 * Valida si una cadena de fecha con formato dd/mm/aaaa es completamente válida.
 * Devuelve null si es válida, o un string con el mensaje de error.
 *
 * @param {string} fecha
 * @returns {string|null}
 */
export function validarFechaCompleta(fecha = '') {
  if (!fecha || fecha.trim() === '') return null; // vacío = no hay error aquí

  const partes = fecha.trim().split('/');
  if (partes.length !== 3 || partes[2].length < 4) {
    return `"${fecha}" no es una fecha válida. Usa el formato dd/mm/aaaa`;
  }

  const dia = parseInt(partes[0], 10);
  const mes = parseInt(partes[1], 10);
  const año = parseInt(partes[2], 10);

  if (isNaN(dia) || isNaN(mes) || isNaN(año)) {
    return `"${fecha}" contiene caracteres inválidos`;
  }
  if (mes < 1 || mes > 12) {
    return `El mes "${partes[1]}" no es válido. Debe estar entre 01 y 12`;
  }

  const AÑO_MIN = 1900;
  const AÑO_MAX = new Date().getFullYear() + 5;
  if (año < AÑO_MIN || año > AÑO_MAX) {
    return `El año ${año} no es válido. Debe estar entre ${AÑO_MIN} y ${AÑO_MAX}`;
  }

  const diasPorMes = [0, 31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (dia < 1 || dia > diasPorMes[mes]) {
    return `El día ${dia} no es válido para el mes ${partes[1]} (máximo ${diasPorMes[mes]} días)`;
  }

  return null; // ✅ válida
}

/**
 * Valida un número de expediente/cédula (exactamente 10 dígitos numéricos).
 * Devuelve null si es válido, o un string con el mensaje de error.
 *
 * @param {string} cedula
 * @returns {string|null}
 */
export function validarCedula(cedula = '') {
  if (!cedula || cedula.trim() === '') {
    return 'El número de expediente es requerido';
  }
  const soloNumeros = cedula.replace(/\D/g, '');
  if (soloNumeros.length !== 10) {
    return `La cédula debe tener exactamente 10 dígitos (tiene ${soloNumeros.length})`;
  }
  return null; // ✅ válida
}

/**
 * Obtiene el código sugerido para "Nº de Tomo" basado en el día y mes de la fecha de apertura.
 * Ej: '16/09/2020' -> '16-sep'
 *     '04/04/2020' -> '04-abr'
 *
 * @param {string} fecha
 * @returns {string}
 */
export function obtenerTomoDesdeFecha(fecha = '') {
  if (!fecha || typeof fecha !== 'string') return '';
  const partes = fecha.trim().split(/[/\\-]/);
  if (partes.length < 2) return '';

  const dia = partes[0].trim();
  const mes = partes[1].trim();
  if (!dia || !mes) return '';

  const numMes = parseInt(mes, 10);
  if (isNaN(numMes) || numMes < 1 || numMes > 12) return '';

  const abrev = MESES_ABREV[mes] || MESES_ABREV[numMes];
  if (!abrev) return '';

  return `${dia}-${abrev}`;
}

/**
 * Parsea una cadena con formato dd/mm/aaaa a Date, o null si es inválida.
 *
 * @param {string} fecha
 * @returns {Date|null}
 */
export function parsearFecha(fecha = '') {
  if (!fecha || typeof fecha !== 'string') return null;
  const partes = fecha.trim().split('/');
  if (partes.length !== 3 || partes[2].length < 4) return null;

  const dia = parseInt(partes[0], 10);
  const mes = parseInt(partes[1], 10);
  const año = parseInt(partes[2], 10);

  if (isNaN(dia) || isNaN(mes) || isNaN(año)) return null;
  return new Date(año, mes - 1, dia);
}

/**
 * Valida si un año es válido (4 dígitos numéricos y rango razonable).
 * Devuelve null si es válido, o un string con el mensaje de error.
 *
 * @param {string} año
 * @returns {string|null}
 */
export function validarAño(año = '') {
  if (!año || año.trim() === '') return null; // vacío se valida en campos requeridos

  const texto = año.trim();
  if (!/^\d{4}$/.test(texto)) {
    return `"${año}" no es un año válido. Debe tener 4 dígitos (ej: 2024)`;
  }

  const num = parseInt(texto, 10);
  const AÑO_MIN = 1900;
  const AÑO_MAX = new Date().getFullYear() + 5;

  if (num < AÑO_MIN || num > AÑO_MAX) {
    return `El año ${num} no es válido. Debe estar entre ${AÑO_MIN} y ${AÑO_MAX}`;
  }

  return null;
}

/**
 * Valida una fecha o un año según el modo ('completa', 'ano', o 'auto').
 *
 * @param {string} valor
 * @param {'completa'|'ano'|'auto'} modo
 * @returns {string|null}
 */
export function validarFechaOAño(valor = '', modo = 'auto') {
  if (!valor || valor.trim() === '') return null;
  const v = valor.trim();

  if (modo === 'ano') {
    return validarAño(v);
  }
  if (modo === 'completa') {
    return validarFechaCompleta(v);
  }

  // Modo auto: si tiene exactamente 4 dígitos numéricos se valida como año
  if (/^\d{4}$/.test(v)) {
    return validarAño(v);
  }
  return validarFechaCompleta(v);
}

/**
 * Valida que la fecha o año de fin no sea menor que la de inicio.
 * Soporta tanto fechas completas (dd/mm/aaaa) como solo años (aaaa) o combinación.
 *
 * @param {string} fechaInicio
 * @param {string} fechaFin
 * @returns {string|null}
 */
export function validarRangoFechas(fechaInicio = '', fechaFin = '') {
  if (!fechaInicio || !fechaFin) return null;
  const inicioTrim = fechaInicio.trim();
  const finTrim = fechaFin.trim();
  if (!inicioTrim || !finTrim) return null;

  const esAñoInicio = /^\d{4}$/.test(inicioTrim);
  const esAñoFin = /^\d{4}$/.test(finTrim);

  // Si ambos son años de 4 dígitos
  if (esAñoInicio && esAñoFin) {
    const errIni = validarAño(inicioTrim);
    if (errIni) return null;
    const errFin = validarAño(finTrim);
    if (errFin) return null;

    const yIni = parseInt(inicioTrim, 10);
    const yFin = parseInt(finTrim, 10);
    if (yFin < yIni) {
      return 'El año de fin no puede ser menor que el año de inicio.';
    }
    return null;
  }

  // Si ambos son fechas completas (esperamos longitud >= 10 con formato dd/mm/aaaa)
  if (!esAñoInicio && !esAñoFin) {
    if (inicioTrim.length < 10 || finTrim.length < 10) return null;

    const errInicio = validarFechaCompleta(inicioTrim);
    if (errInicio) return null;

    const errFin = validarFechaCompleta(finTrim);
    if (errFin) return null;

    const dInicio = parsearFecha(inicioTrim);
    const dFin = parsearFecha(finTrim);

    if (!dInicio || !dFin) return null;

    if (dFin.getTime() < dInicio.getTime()) {
      return 'La fecha de fin no puede ser menor que la fecha de inicio.';
    }
    return null;
  }

  // Caso mixto: uno es año y el otro es fecha completa
  let yIni, yFin;
  if (esAñoInicio) {
    const errIni = validarAño(inicioTrim);
    if (errIni) return null;
    yIni = parseInt(inicioTrim, 10);

    const errFin = validarFechaCompleta(finTrim);
    if (errFin) return null;
    const dFin = parsearFecha(finTrim);
    if (!dFin) return null;
    yFin = dFin.getFullYear();
  } else {
    const errIni = validarFechaCompleta(inicioTrim);
    if (errIni) return null;
    const dIni = parsearFecha(inicioTrim);
    if (!dIni) return null;
    yIni = dIni.getFullYear();

    const errFin = validarAño(finTrim);
    if (errFin) return null;
    yFin = parseInt(finTrim, 10);
  }

  if (yFin < yIni) {
    return 'El año de fin no puede ser menor que el año de inicio.';
  }

  return null;
}
