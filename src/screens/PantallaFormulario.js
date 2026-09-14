import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  StatusBar,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FormularioCaratula from '../components/FormularioCaratula';
import { generarPDF, compartirPDF, imprimirCaratula } from '../utils/generarPDF';
import { guardarCaratula, actualizarCaratula } from '../utils/almacenamiento';
import { mostrarAlerta } from '../utils/alerta';
import { COLORES, ESPACIADO, TAMANOS } from '../utils/constantes';

/**
 * Pantalla del formulario para generar una carátula individual.
 */
export default function PantallaFormulario({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const [cargando, setCargando] = useState(false);

  // Si viene de edición desde el historial, usar los datos existentes
  const datosEdicion = route?.params?.datos || undefined;
  const idEdicion = route?.params?.id || null;
  const modoEdicion = Boolean(route?.params?.datos);

  const manejarGenerar = useCallback(async (datos) => {
    setCargando(true);
    try {
      // Si estamos editando, actualizar el registro existente (conserva loteId)
      // Si es nueva, crear un registro nuevo
      if (idEdicion) {
        await actualizarCaratula(idEdicion, datos);
      } else {
        await guardarCaratula(datos);
      }

      if (Platform.OS === 'web') {
        await generarPDF(datos);
      } else {
        Alert.alert(
          '📄 Carátula Lista',
          '¿Qué deseas hacer?',
          [
            {
              text: 'Generar PDF y Compartir',
              onPress: async () => {
                try {
                  const uri = await generarPDF(datos);
                  await compartirPDF(uri);
                } catch (e) {
                  mostrarAlerta('Error', e.message);
                }
              },
            },
            {
              text: 'Imprimir Directo',
              onPress: async () => {
                try {
                  await imprimirCaratula(datos);
                } catch (e) {
                  mostrarAlerta('Error', e.message);
                }
              },
            },
            {
              text: 'Solo Guardar',
              style: 'cancel',
              onPress: () => {
                mostrarAlerta(
                  '✅ Guardado',
                  idEdicion
                    ? 'La carátula se actualizó en el historial.'
                    : 'La carátula se guardó en el historial.'
                );
              },
            },
          ],
          { cancelable: true }
        );
      }
    } catch (error) {
      mostrarAlerta('Error', `No se pudo procesar: ${error.message}`);
    } finally {
      setCargando(false);
    }
  }, [idEdicion]);

  const manejarGuardar = useCallback(async (datos) => {
    try {
      if (idEdicion) {
        await actualizarCaratula(idEdicion, datos);
      } else {
        await guardarCaratula(datos);
      }
      mostrarAlerta(
        '✅ Guardado',
        idEdicion
          ? 'La carátula se actualizó exitosamente.'
          : 'La carátula se guardó exitosamente en el historial.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      mostrarAlerta('Error', `No se pudo guardar: ${error.message}`);
    }
  }, [idEdicion, navigation]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor={COLORES.fondo} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.titulo}>
          {modoEdicion ? '✏️ Editar Carátula' : '📄 Nueva Carátula'}
        </Text>
        <Text style={styles.subtitulo}>
          Completa los campos para generar la carátula
        </Text>
      </View>

      {/* Formulario */}
      <FormularioCaratula
        datosIniciales={datosEdicion}
        onGenerar={manejarGenerar}
        onGuardar={manejarGuardar}
        cargando={cargando}
        modoEdicion={modoEdicion}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORES.fondo,
  },
  header: {
    paddingHorizontal: ESPACIADO.lg,
    paddingTop: ESPACIADO.lg,
    paddingBottom: ESPACIADO.sm,
  },
  titulo: {
    fontSize: TAMANOS.xl,
    fontWeight: '700',
    color: COLORES.textoBlanco,
    marginBottom: ESPACIADO.xs,
  },
  subtitulo: {
    fontSize: TAMANOS.sm,
    color: COLORES.textoGris,
  },
});

