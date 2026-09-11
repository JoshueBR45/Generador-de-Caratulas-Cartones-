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
import { COLORES, FUENTES, BORDES, ESPACIADO, TAMANOS, VALORES_POR_DEFECTO } from '../utils/constantes';
import { formatearFechaInput, obtenerTomoDesdeFecha, validarFechaCompleta, validarCedula } from '../utils/formatoFecha';
import { mostrarAlerta } from '../utils/alerta';
import BotonAccion from './BotonAccion';

/**
 * Formulario con los 6 campos editables de la carátula ANT.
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
    descripcionDocumental: init?.descripcionDocumental || '',
    numeroExpediente: init?.numeroExpediente || '',
    fechaApertura: init?.fechaApertura || '',
    fechaCierre: init?.fechaCierre || '',
    noFojas: init?.noFojas || '',
    noTomo: init?.noTomo || '',
  });

  const actualizarCampo = useCallback((campo, valor) => {
    setDatos((prev) => ({ ...prev, [campo]: valor }));
  }, []);

  const manejarCambioFechaApertura = useCallback((texto) => {
    setDatos((prev) => {
      const fechaFormateada = formatearFechaInput(texto, prev.fechaApertura);
      const updates = { fechaApertura: fechaFormateada };

      // Se pasa automáticamente a Fecha de Cierre si estaba vacía o sincronizada
      if (!prev.fechaCierre || prev.fechaCierre === prev.fechaApertura) {
        updates.fechaCierre = fechaFormateada;
      }

      // En Nº de Tomo se ubica automáticamente el día y mes (ej: 16-sep o 04-abr)
      const tomoAnterior = obtenerTomoDesdeFecha(prev.fechaApertura);
      if (!prev.noTomo || prev.noTomo === tomoAnterior) {
        const nuevoTomo = obtenerTomoDesdeFecha(fechaFormateada);
        const partes = fechaFormateada.split('/');
        const mesCompleto = partes.length >= 2 && partes[1].length === 2;
        if (nuevoTomo) {
          updates.noTomo = nuevoTomo;
        } else if (!fechaFormateada || mesCompleto) {
          // Mes completo pero inválido (ej: 15) → limpiar tomo
          updates.noTomo = '';
        }
        // Mes incompleto todavía → dejar sin cambios para no parpadear
      }

      return { ...prev, ...updates };
    });
  }, []);

  const manejarCambioFechaCierre = useCallback((texto) => {
    setDatos((prev) => ({
      ...prev,
      fechaCierre: formatearFechaInput(texto, prev.fechaCierre),
    }));
  }, []);

  const validarDatos = useCallback(() => {
    const { descripcionDocumental, numeroExpediente, fechaApertura, fechaCierre } = datos;

    if (!descripcionDocumental.trim()) {
      mostrarAlerta('Campo requerido', 'Ingresa la descripción documental (nombre completo y tipo).');
      return false;
    }

    const errCedula = validarCedula(numeroExpediente);
    if (errCedula) {
      mostrarAlerta('Nº de Expediente inválido', errCedula);
      return false;
    }

    if (!fechaApertura.trim()) {
      mostrarAlerta('Campo requerido', 'Ingresa la fecha de apertura.');
      return false;
    }

    const errApertura = validarFechaCompleta(fechaApertura);
    if (errApertura) {
      mostrarAlerta('Fecha de Apertura inválida', errApertura);
      return false;
    }

    if (fechaCierre.trim()) {
      const errCierre = validarFechaCompleta(fechaCierre);
      if (errCierre) {
        mostrarAlerta('Fecha de Cierre inválida', errCierre);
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
      descripcionDocumental: '',
      numeroExpediente: '',
      fechaApertura: '',
      fechaCierre: '',
      noFojas: '',
      noTomo: '',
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
        {/* Descripción Documental */}
        <View style={styles.campoContainer}>
          <Text style={styles.etiqueta}>Descripción Documental</Text>
          <Text style={styles.ayuda}>Nombre completo / Tipo de licencia</Text>
          <TextInput
            style={styles.input}
            value={datos.descripcionDocumental}
            onChangeText={(val) => actualizarCampo('descripcionDocumental', val)}
            placeholder="Ej: ZAVALA ANCHUNDIA LEONARDO EFRAIN/ RN TIPO B"
            placeholderTextColor={COLORES.bordeClaro}
            autoCapitalize="characters"
            returnKeyType="next"
          />
        </View>

        {/* Número de Expediente */}
        <View style={styles.campoContainer}>
          <Text style={styles.etiqueta}>Número de Expediente</Text>
          <Text style={styles.ayuda}>Cédula de identidad o código</Text>
          <TextInput
            style={styles.input}
            value={datos.numeroExpediente}
            onChangeText={(val) => actualizarCampo('numeroExpediente', val.replace(/\D/g, '').slice(0, 10))}
            placeholder="Ej: 1307097665"
            placeholderTextColor={COLORES.bordeClaro}
            keyboardType="numeric"
            maxLength={10}
            returnKeyType="next"
          />
        </View>

        {/* Fechas en fila */}
        <View style={styles.filaDoble}>
          <View style={[styles.campoContainer, styles.campoMitad]}>
            <Text style={styles.etiqueta}>Fecha de Apertura</Text>
            <TextInput
              style={styles.input}
              value={datos.fechaApertura}
              onChangeText={manejarCambioFechaApertura}
              placeholder="dd/mm/aaaa"
              placeholderTextColor={COLORES.bordeClaro}
              keyboardType="numeric"
              maxLength={10}
              returnKeyType="next"
            />
          </View>
          <View style={[styles.campoContainer, styles.campoMitad]}>
            <Text style={styles.etiqueta}>Fecha de Cierre</Text>
            <TextInput
              style={styles.input}
              value={datos.fechaCierre}
              onChangeText={manejarCambioFechaCierre}
              placeholder="dd/mm/aaaa"
              placeholderTextColor={COLORES.bordeClaro}
              keyboardType="numeric"
              maxLength={10}
              returnKeyType="next"
            />
          </View>
        </View>

        {/* Fojas y Tomo en fila */}
        <View style={styles.filaDoble}>
          <View style={[styles.campoContainer, styles.campoMitad]}>
            <Text style={styles.etiqueta}>No de Fojas</Text>
            <TextInput
              style={styles.input}
              value={datos.noFojas}
              onChangeText={(val) => actualizarCampo('noFojas', val)}
              placeholder="Ej: 4"
              placeholderTextColor={COLORES.bordeClaro}
              keyboardType="numeric"
              returnKeyType="next"
            />
          </View>
          <View style={[styles.campoContainer, styles.campoMitad]}>
            <Text style={styles.etiqueta}>No de Tomo</Text>
            <TextInput
              style={styles.input}
              value={datos.noTomo}
              onChangeText={(val) => actualizarCampo('noTomo', val)}
              placeholder="Ej: 16-sep"
              placeholderTextColor={COLORES.bordeClaro}
              autoCapitalize="none"
              returnKeyType="done"
            />
          </View>
        </View>

        {/* Botones de acción */}
        <View style={styles.botonesContainer}>
          <BotonAccion
            titulo={modoEdicion ? '✏️  Actualizar y Generar PDF' : '📄  Generar PDF'}
            onPress={manejarGenerar}
            variante="acento"
            tamano="lg"
            cargando={cargando}
            style={styles.botonPrincipal}
          />

          <BotonAccion
            titulo="💾  Guardar sin generar"
            onPress={manejarGuardar}
            variante="primario"
            tamano="md"
            style={styles.botonSecundario}
          />

          <BotonAccion
            titulo="🗑️  Limpiar formulario"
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
