import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORES, FUENTES, BORDES, ESPACIADO, TAMANOS, VALORES_POR_DEFECTO } from '../utils/constantes';
import { formatearFechaInput, validarFechaCompleta, validarRangoFechas } from '../utils/formatoFecha';
import { mostrarAlerta } from '../utils/alerta';
import BotonAccion from './BotonAccion';

/**
 * Formulario con los 3 campos editables de la carátula ANT:
 * - Nro. Expedientes
 * - Fecha Inicio
 * - Fecha Fin
 */
export default function FormularioCaratula({
  datosIniciales = VALORES_POR_DEFECTO,
  onGenerar,
  onGuardar,
  cargando = false,
  modoEdicion = false,
}) {
  const init = datosIniciales || VALORES_POR_DEFECTO;
  const [datos, setDatos] = useState({
    nroExpedientes: init?.nroExpedientes || '',
    fechaInicio: init?.fechaInicio || '',
    fechaFin: init?.fechaFin || '',
  });

  const errorRango = validarRangoFechas(datos.fechaInicio, datos.fechaFin);

  const actualizarCampo = useCallback((campo, valor) => {
    setDatos((prev) => ({ ...prev, [campo]: valor }));
  }, []);

  const manejarCambioFechaInicio = useCallback((texto) => {
    setDatos((prev) => ({
      ...prev,
      fechaInicio: formatearFechaInput(texto, prev.fechaInicio),
    }));
  }, []);

  const manejarCambioFechaFin = useCallback((texto) => {
    setDatos((prev) => ({
      ...prev,
      fechaFin: formatearFechaInput(texto, prev.fechaFin),
    }));
  }, []);

  const validarDatos = useCallback(() => {
    const { nroExpedientes, fechaInicio, fechaFin } = datos;

    if (!nroExpedientes.trim()) {
      mostrarAlerta('Campo requerido', 'Ingresa el número de expedientes.');
      return false;
    }

    if (fechaInicio.trim()) {
      const errInicio = validarFechaCompleta(fechaInicio);
      if (errInicio) {
        mostrarAlerta('Fecha Inicio inválida', errInicio);
        return false;
      }
    }

    if (fechaFin.trim()) {
      const errFin = validarFechaCompleta(fechaFin);
      if (errFin) {
        mostrarAlerta('Fecha Fin inválida', errFin);
        return false;
      }
    }

    if (fechaInicio.trim() && fechaFin.trim()) {
      const errRango = validarRangoFechas(fechaInicio, fechaFin);
      if (errRango) {
        mostrarAlerta('Rango de fechas inválido', errRango);
        return false;
      }
    }

    return true;
  }, [datos]);

  const manejarGenerar = useCallback(() => {
    if (validarDatos() && onGenerar) {
      onGenerar(datos);
    }
  }, [datos, validarDatos, onGenerar]);

  const manejarGuardar = useCallback(() => {
    if (validarDatos() && onGuardar) {
      onGuardar(datos);
    }
  }, [datos, validarDatos, onGuardar]);

  const limpiarFormulario = useCallback(() => {
    setDatos({
      nroExpedientes: '',
      fechaInicio: '',
      fechaFin: '',
    });
  }, []);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Nro. Expedientes */}
        <View style={styles.campoContainer}>
          <Text style={styles.etiqueta}>Nro. Expedientes</Text>
          <Text style={styles.ayuda}>Número de expediente o rango</Text>
          <TextInput
            style={styles.input}
            value={datos.nroExpedientes}
            onChangeText={(val) => actualizarCampo('nroExpedientes', val)}
            placeholder="Ej: 001-2024"
            placeholderTextColor={COLORES.bordeClaro}
            autoCapitalize="characters"
            returnKeyType="next"
          />
        </View>

        {/* Fechas en fila */}
        <View style={styles.filaDoble}>
          <View style={[styles.campoContainer, styles.campoMitad]}>
            <Text style={styles.etiqueta}>Fecha Inicio</Text>
            <TextInput
              style={styles.input}
              value={datos.fechaInicio}
              onChangeText={manejarCambioFechaInicio}
              placeholder="dd/mm/aaaa"
              placeholderTextColor={COLORES.bordeClaro}
              keyboardType="numeric"
              maxLength={10}
              returnKeyType="next"
            />
          </View>
          <View style={[styles.campoContainer, styles.campoMitad]}>
            <Text style={styles.etiqueta}>Fecha Fin</Text>
            <TextInput
              style={[
                styles.input,
                errorRango ? styles.inputError : null,
              ]}
              value={datos.fechaFin}
              onChangeText={manejarCambioFechaFin}
              placeholder="dd/mm/aaaa"
              placeholderTextColor={COLORES.bordeClaro}
              keyboardType="numeric"
              maxLength={10}
              returnKeyType="done"
            />
          </View>
        </View>
        {errorRango ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: -ESPACIADO.sm, marginBottom: ESPACIADO.md }}>
            <Ionicons name="alert-circle-outline" size={14} color={COLORES.error} />
            <Text style={styles.textoErrorRango}>{errorRango}</Text>
          </View>
        ) : null}

        {/* Botones de acción */}
        <View style={styles.botonesContainer}>
          <BotonAccion
            titulo={modoEdicion ? 'Actualizar y Generar PDF' : 'Generar PDF'}
            icono={<Ionicons name={modoEdicion ? "create-outline" : "document-text-outline"} size={20} color={COLORES.textoOscuro} />}
            onPress={manejarGenerar}
            variante="acento"
            tamano="lg"
            cargando={cargando}
            style={styles.botonPrincipal}
          />

          <BotonAccion
            titulo="Guardar sin generar"
            icono={<Ionicons name="save-outline" size={18} color={COLORES.textoBlanco} />}
            onPress={manejarGuardar}
            variante="primario"
            tamano="md"
            style={styles.botonSecundario}
          />

          <BotonAccion
            titulo="Limpiar formulario"
            icono={<Ionicons name="trash-outline" size={16} color={COLORES.textoGris} />}
            onPress={limpiarFormulario}
            variante="fantasma"
            tamano="sm"
            style={styles.botonLimpiar}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: ESPACIADO.lg,
    paddingBottom: ESPACIADO.xxxl * 2,
  },
  campoContainer: {
    marginBottom: ESPACIADO.lg,
  },
  etiqueta: {
    color: COLORES.textoBlanco,
    fontSize: TAMANOS.md,
    fontWeight: '600',
    marginBottom: ESPACIADO.xs,
  },
  ayuda: {
    color: COLORES.textoGris,
    fontSize: TAMANOS.xs,
    marginBottom: ESPACIADO.sm,
  },
  input: {
    backgroundColor: COLORES.fondoInput,
    borderWidth: 1.5,
    borderColor: COLORES.borde,
    borderRadius: BORDES.md,
    paddingHorizontal: ESPACIADO.lg,
    paddingVertical: ESPACIADO.md + 2,
    color: COLORES.textoBlanco,
    fontSize: TAMANOS.md,
    minHeight: 50,
  },
  inputError: {
    borderColor: COLORES.error,
  },
  textoErrorRango: {
    color: COLORES.error,
    fontSize: TAMANOS.xs,
    fontWeight: '500',
  },
  filaDoble: {
    flexDirection: 'row',
    gap: ESPACIADO.md,
  },
  campoMitad: {
    flex: 1,
  },
  botonesContainer: {
    marginTop: ESPACIADO.xl,
    gap: ESPACIADO.md,
  },
  botonPrincipal: {
    width: '100%',
    elevation: 4,
    shadowColor: COLORES.acento,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
  botonSecundario: {
    width: '100%',
  },
  botonLimpiar: {
    alignSelf: 'center',
    marginTop: ESPACIADO.sm,
  },
});
