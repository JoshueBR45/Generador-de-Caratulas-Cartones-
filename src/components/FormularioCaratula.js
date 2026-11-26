import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORES, FUENTES, BORDES, ESPACIADO, TAMANOS, VALORES_POR_DEFECTO } from '../utils/constantes';
import {
  formatearFechaInput,
  formatearAñoInput,
  validarFechaOAño,
  validarRangoFechas,
} from '../utils/formatoFecha';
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
  const esAñoInicial = (
    /^\d{4}$/.test((init?.fechaInicio || '').trim()) ||
    /^\d{4}$/.test((init?.fechaFin || '').trim())
  );

  const [modoFecha, setModoFecha] = useState(esAñoInicial ? 'ano' : 'completa');
  const [datos, setDatos] = useState({
    nroExpedientes: init?.nroExpedientes || '',
    fechaInicio: init?.fechaInicio || '',
    fechaFin: init?.fechaFin || '',
  });

  const errorRango = validarRangoFechas(datos.fechaInicio, datos.fechaFin);

  const cambiarModoFecha = useCallback((nuevoModo) => {
    setModoFecha(nuevoModo);
    if (nuevoModo === 'ano') {
      setDatos((prev) => {
        const aIni = prev.fechaInicio.length >= 4 ? prev.fechaInicio.slice(-4) : prev.fechaInicio;
        const aFin = prev.fechaFin.length >= 4 ? prev.fechaFin.slice(-4) : prev.fechaFin;
        return {
          ...prev,
          fechaInicio: /^\d{4}$/.test(aIni) ? aIni : '',
          fechaFin: /^\d{4}$/.test(aFin) ? aFin : '',
        };
      });
    }
  }, []);

  const actualizarCampo = useCallback((campo, valor) => {
    setDatos((prev) => ({ ...prev, [campo]: valor }));
  }, []);

  const manejarCambioFechaInicio = useCallback((texto) => {
    setDatos((prev) => ({
      ...prev,
      fechaInicio: modoFecha === 'ano'
        ? formatearAñoInput(texto)
        : formatearFechaInput(texto, prev.fechaInicio),
    }));
  }, [modoFecha]);

  const manejarCambioFechaFin = useCallback((texto) => {
    setDatos((prev) => ({
      ...prev,
      fechaFin: modoFecha === 'ano'
        ? formatearAñoInput(texto)
        : formatearFechaInput(texto, prev.fechaFin),
    }));
  }, [modoFecha]);

  const validarDatos = useCallback(() => {
    const { nroExpedientes, fechaInicio, fechaFin } = datos;

    if (!nroExpedientes.trim()) {
      mostrarAlerta('Campo requerido', 'Ingresa el número de expedientes.');
      return false;
    }

    if (fechaInicio.trim()) {
      const errInicio = validarFechaOAño(fechaInicio, modoFecha);
      if (errInicio) {
        mostrarAlerta(`${modoFecha === 'ano' ? 'Año' : 'Fecha'} Inicio inválida`, errInicio);
        return false;
      }
    }

    if (fechaFin.trim()) {
      const errFin = validarFechaOAño(fechaFin, modoFecha);
      if (errFin) {
        mostrarAlerta(`${modoFecha === 'ano' ? 'Año' : 'Fecha'} Fin inválida`, errFin);
        return false;
      }
    }

    if (fechaInicio.trim() && fechaFin.trim()) {
      const errRango = validarRangoFechas(fechaInicio, fechaFin);
      if (errRango) {
        mostrarAlerta('Rango inválido', errRango);
        return false;
      }
    }

    return true;
  }, [datos, modoFecha]);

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

        {/* Selector de modo: Fecha completa vs Solo año */}
        <View style={styles.selectorModoContainer}>
          <TouchableOpacity
            style={[
              styles.botonModo,
              modoFecha === 'completa' && styles.botonModoActivo,
            ]}
            onPress={() => cambiarModoFecha('completa')}
            activeOpacity={0.7}
          >
            <Ionicons
              name="calendar-outline"
              size={15}
              color={modoFecha === 'completa' ? COLORES.acento : COLORES.textoGris}
            />
            <Text
              style={[
                styles.textoModo,
                modoFecha === 'completa' && styles.textoModoActivo,
              ]}
            >
              Fecha completa
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.botonModo,
              modoFecha === 'ano' && styles.botonModoActivo,
            ]}
            onPress={() => cambiarModoFecha('ano')}
            activeOpacity={0.7}
          >
            <Ionicons
              name="time-outline"
              size={15}
              color={modoFecha === 'ano' ? COLORES.acento : COLORES.textoGris}
            />
            <Text
              style={[
                styles.textoModo,
                modoFecha === 'ano' && styles.textoModoActivo,
              ]}
            >
              Solo año
            </Text>
          </TouchableOpacity>
        </View>

        {/* Fechas en fila */}
        <View style={styles.filaDoble}>
          <View style={[styles.campoContainer, styles.campoMitad]}>
            <Text style={styles.etiqueta}>
              {modoFecha === 'ano' ? 'Año Inicio' : 'Fecha Inicio'}
            </Text>
            <TextInput
              style={styles.input}
              value={datos.fechaInicio}
              onChangeText={manejarCambioFechaInicio}
              placeholder={modoFecha === 'ano' ? 'ej: 2020' : 'dd/mm/aaaa'}
              placeholderTextColor={COLORES.bordeClaro}
              keyboardType="numeric"
              maxLength={modoFecha === 'ano' ? 4 : 10}
              returnKeyType="next"
            />
          </View>
          <View style={[styles.campoContainer, styles.campoMitad]}>
            <Text style={styles.etiqueta}>
              {modoFecha === 'ano' ? 'Año Fin' : 'Fecha Fin'}
            </Text>
            <TextInput
              style={[
                styles.input,
                errorRango ? styles.inputError : null,
              ]}
              value={datos.fechaFin}
              onChangeText={manejarCambioFechaFin}
              placeholder={modoFecha === 'ano' ? 'ej: 2024' : 'dd/mm/aaaa'}
              placeholderTextColor={COLORES.bordeClaro}
              keyboardType="numeric"
              maxLength={modoFecha === 'ano' ? 4 : 10}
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
  selectorModoContainer: {
    flexDirection: 'row',
    backgroundColor: COLORES.fondoInput,
    borderRadius: BORDES.md,
    padding: 4,
    borderWidth: 1.5,
    borderColor: COLORES.borde,
    marginBottom: ESPACIADO.md,
    gap: 6,
  },
  botonModo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: ESPACIADO.sm,
    borderRadius: BORDES.sm,
    gap: 6,
  },
  botonModoActivo: {
    backgroundColor: 'rgba(255, 214, 0, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255, 214, 0, 0.35)',
  },
  textoModo: {
    color: COLORES.textoGris,
    fontSize: TAMANOS.sm,
    fontWeight: '600',
  },
  textoModoActivo: {
    color: COLORES.acento,
    fontWeight: '700',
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

