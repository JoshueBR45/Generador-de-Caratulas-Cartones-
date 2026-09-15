import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Image,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORES, BORDES, ESPACIADO, TAMANOS } from '../utils/constantes';

/**
 * Pantalla de inicio con las opciones principales.
 */
export default function PantallaInicio({ navigation }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor={COLORES.fondo} />

      {/* Header con el logo oficial de la ANT */}
      <View style={styles.header}>
        <View style={styles.logoCard}>
          <Image
            source={require('../../assets/logo-ant.jpg')}
            style={styles.logoImage}
            resizeMode="contain"
          />
        </View>
        <Text style={styles.titulo}>Carátulas Cartones ANT</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeTexto}>v1.0 • 100% Offline</Text>
        </View>
      </View>

      {/* Opciones */}
      <View style={styles.opcionesContainer}>
        <TouchableOpacity
          style={styles.opcionCard}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('Formulario')}
        >
          <View style={[styles.opcionIcono, { backgroundColor: 'rgba(255, 214, 0, 0.15)' }]}>
            <Ionicons name="document-text" size={26} color={COLORES.acento} />
          </View>
          <View style={styles.opcionTextoContainer}>
            <Text style={styles.opcionTitulo}>Generar Carátula</Text>
            <Text style={styles.opcionDescripcion}>
              Crea una carátula individual con los datos del expediente
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORES.bordeClaro} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.opcionCard}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('Lote')}
        >
          <View style={[styles.opcionIcono, { backgroundColor: 'rgba(59, 130, 246, 0.15)' }]}>
            <Ionicons name="layers" size={26} color="#3B82F6" />
          </View>
          <View style={styles.opcionTextoContainer}>
            <Text style={styles.opcionTitulo}>Generar por Lote</Text>
            <Text style={styles.opcionDescripcion}>
              Crea múltiples carátulas de una sola vez
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORES.bordeClaro} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.opcionCard}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('Historial')}
        >
          <View style={[styles.opcionIcono, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
            <Ionicons name="archive" size={26} color="#10B981" />
          </View>
          <View style={styles.opcionTextoContainer}>
            <Text style={styles.opcionTitulo}>Historial</Text>
            <Text style={styles.opcionDescripcion}>
              Consulta y regenera carátulas anteriores
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORES.bordeClaro} />
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerTexto}>
          Funciona 100% sin conexión a internet
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORES.fondo,
  },
  header: {
    alignItems: 'center',
    paddingTop: ESPACIADO.xxl,
    paddingBottom: ESPACIADO.xl,
    paddingHorizontal: ESPACIADO.lg,
  },
  logoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BORDES.lg,
    paddingHorizontal: ESPACIADO.lg,
    paddingVertical: ESPACIADO.sm,
    width: 260,
    height: 95,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: ESPACIADO.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  titulo: {
    fontSize: TAMANOS.xxl,
    fontWeight: '700',
    color: COLORES.textoBlanco,
    textAlign: 'center',
    marginBottom: ESPACIADO.sm,
  },
  badge: {
    backgroundColor: 'rgba(255, 214, 0, 0.12)',
    paddingHorizontal: ESPACIADO.md,
    paddingVertical: ESPACIADO.xs,
    borderRadius: BORDES.full,
    borderWidth: 1,
    borderColor: 'rgba(255, 214, 0, 0.25)',
  },
  badgeTexto: {
    color: COLORES.acento,
    fontSize: TAMANOS.xs,
    fontWeight: '600',
  },
  opcionesContainer: {
    flex: 1,
    paddingHorizontal: ESPACIADO.lg,
    gap: ESPACIADO.md,
  },
  opcionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORES.fondoCard,
    borderRadius: BORDES.lg,
    padding: ESPACIADO.lg,
    borderWidth: 1,
    borderColor: COLORES.borde,
  },
  opcionIcono: {
    width: 48,
    height: 48,
    borderRadius: BORDES.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: ESPACIADO.lg,
  },
  emoji: {
    fontSize: 22,
  },
  opcionTextoContainer: {
    flex: 1,
  },
  opcionTitulo: {
    color: COLORES.textoBlanco,
    fontSize: TAMANOS.lg,
    fontWeight: '600',
    marginBottom: 2,
  },
  opcionDescripcion: {
    color: COLORES.textoGris,
    fontSize: TAMANOS.sm,
    lineHeight: 18,
  },
  flecha: {
    color: COLORES.textoGris,
    fontSize: 28,
    fontWeight: '300',
    marginLeft: ESPACIADO.sm,
  },
  footer: {
    paddingVertical: ESPACIADO.xl,
    alignItems: 'center',
  },
  footerTexto: {
    color: COLORES.bordeClaro,
    fontSize: TAMANOS.xs,
  },
});
