import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
} from 'react-native';
import { COLORES, FUENTES, BORDES, ESPACIADO, TAMANOS } from '../utils/constantes';

/**
 * Botón reutilizable con estilos y animaciones.
 */
export default function BotonAccion({
  titulo,
  onPress,
  icono,
  variante = 'primario', // 'primario', 'secundario', 'acento', 'peligro', 'fantasma'
  tamano = 'md', // 'sm', 'md', 'lg'
  cargando = false,
  deshabilitado = false,
  style,
  textoStyle,
}) {
  const estiloVariante = estilosVariante[variante] || estilosVariante.primario;
  const estiloTamano = estilosTamano[tamano] || estilosTamano.md;

  return (
    <TouchableOpacity
      style={[
        styles.boton,
        estiloVariante.boton,
        estiloTamano.boton,
        deshabilitado && styles.deshabilitado,
        style,
      ]}
      onPress={onPress}
      disabled={deshabilitado || cargando}
      activeOpacity={0.7}
    >
      {cargando ? (
        <ActivityIndicator
          size="small"
          color={estiloVariante.textoColor || COLORES.textoBlanco}
        />
      ) : (
        <View style={styles.contenido}>
          {icono && <View style={styles.icono}>{icono}</View>}
          <Text
            style={[
              styles.texto,
              estiloVariante.texto,
              estiloTamano.texto,
              textoStyle,
            ]}
          >
            {titulo}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  boton: {
    borderRadius: BORDES.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  contenido: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: ESPACIADO.sm,
  },
  texto: {
    fontWeight: '600',
    textAlign: 'center',
  },
  icono: {
    marginRight: 4,
  },
  deshabilitado: {
    opacity: 0.5,
  },
});

const estilosVariante = {
  primario: {
    boton: {
      backgroundColor: COLORES.primarioMuyClaro,
      borderWidth: 1,
      borderColor: COLORES.bordeClaro,
    },
    texto: {
      color: COLORES.textoBlanco,
    },
    textoColor: COLORES.textoBlanco,
  },
  secundario: {
    boton: {
      backgroundColor: 'transparent',
      borderWidth: 1.5,
      borderColor: COLORES.bordeClaro,
    },
    texto: {
      color: COLORES.textoGrisClaro,
    },
    textoColor: COLORES.textoGrisClaro,
  },
  acento: {
    boton: {
      backgroundColor: COLORES.acento,
      borderWidth: 0,
    },
    texto: {
      color: COLORES.textoOscuro,
    },
    textoColor: COLORES.textoOscuro,
  },
  peligro: {
    boton: {
      backgroundColor: 'transparent',
      borderWidth: 1.5,
      borderColor: COLORES.error,
    },
    texto: {
      color: COLORES.error,
    },
    textoColor: COLORES.error,
  },
  fantasma: {
    boton: {
      backgroundColor: 'transparent',
      borderWidth: 0,
    },
    texto: {
      color: COLORES.acento,
    },
    textoColor: COLORES.acento,
  },
};

const estilosTamano = {
  sm: {
    boton: {
      paddingVertical: ESPACIADO.sm,
      paddingHorizontal: ESPACIADO.lg,
      minHeight: 36,
    },
    texto: {
      fontSize: TAMANOS.sm,
    },
  },
  md: {
    boton: {
      paddingVertical: ESPACIADO.md,
      paddingHorizontal: ESPACIADO.xl,
      minHeight: 48,
    },
    texto: {
      fontSize: TAMANOS.md,
    },
  },
  lg: {
    boton: {
      paddingVertical: ESPACIADO.lg,
      paddingHorizontal: ESPACIADO.xxl,
      minHeight: 56,
    },
    texto: {
      fontSize: TAMANOS.lg,
    },
  },
};
