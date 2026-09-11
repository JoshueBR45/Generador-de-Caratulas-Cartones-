/**
 * Constantes para la carátula de la Agencia Nacional de Tránsito (ANT).
 * Estos son los valores fijos que no cambian entre carátulas.
 */

// Información institucional fija
export const INSTITUCION = {
  nombre: 'AGENCIA NACIONAL DE TRÁNSITO',
  seccionDocumental: 'PROCESO DESCONCENTRADO',
  subseccionDocumental: 'DIRECCIÓN PROVINCIAL DE MANABÍ',
  serieDocumental: 'Emisión de Títulos Habilitantes',
  subserieDocumental: 'LICENCIAS DE CONDUCIR',
};

// Valor documental y condiciones de acceso
export const VALOR_DOCUMENTAL = {
  condicionesAcceso: {
    reservado: false,
    confidencial: true,
    publico: false,
  },
};

// Plazo de conservación
export const CONSERVACION = {
  plazo: '15 AÑOS',
  destinoFinal: {
    conservacion: true,
    eliminacion: false,
  },
};

// Valores por defecto para los campos editables
export const VALORES_POR_DEFECTO = {
  descripcionDocumental: '',
  numeroExpediente: '',
  fechaApertura: '',
  fechaCierre: '',
  noFojas: '',
  noTomo: '',
};

// Colores del tema de la app
export const COLORES = {
  // Azul institucional ANT
  primario: '#0D1B4A',
  primarioClaro: '#1A2D6D',
  primarioMuyClaro: '#2A3F8F',
  // Amarillo acento
  acento: '#FFD600',
  acentoClaro: '#FFEA00',
  acentoOscuro: '#F9A825',
  // Neutros
  fondo: '#0A0E1A',
  fondoCard: '#111827',
  fondoInput: '#1E293B',
  superficie: '#1A1F35',
  borde: '#2D3555',
  bordeClaro: '#3D4575',
  // Textos
  textoBlanco: '#FFFFFF',
  textoGris: '#94A3B8',
  textoGrisClaro: '#CBD5E1',
  textoOscuro: '#1E293B',
  // Estados
  exito: '#10B981',
  error: '#EF4444',
  advertencia: '#F59E0B',
  info: '#3B82F6',
};

// Fuentes
export const FUENTES = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
};

// Tamaño de fuentes
export const TAMANOS = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 30,
};

// Espaciado
export const ESPACIADO = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

// Bordes redondeados
export const BORDES = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 999,
};
