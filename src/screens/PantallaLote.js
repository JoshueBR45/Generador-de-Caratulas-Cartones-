import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  Alert,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Modal,
  ScrollView,
  Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import BotonAccion from '../components/BotonAccion';
import { generarPDFLote, compartirPDF, imprimirLote } from '../utils/generarPDF';
import { guardarLote } from '../utils/almacenamiento';
import { mostrarAlerta } from '../utils/alerta';
import { COLORES, BORDES, ESPACIADO, TAMANOS } from '../utils/constantes';
import {
  formatearFechaInput,
  formatearAñoInput,
  validarFechaOAño,
  validarRangoFechas,
} from '../utils/formatoFecha';

// ─── Estado vacío del formulario ──────────────────────────────────────────────
const FORM_VACIO = {
  nroExpedientes: '',
  fechaInicio: '',
  fechaFin: '',
};

/**
 * Pantalla para generar múltiples carátulas por lote.
 */
export default function PantallaLote({ navigation }) {
  const insets = useSafeAreaInsets();
  const [cargando, setCargando] = useState(false);
  const [listaCaratulas, setListaCaratulas] = useState([]);

  // Modo de fecha en formulario rápido: 'completa' (dd/mm/aaaa) | 'ano' (aaaa)
  const [modoFecha, setModoFecha] = useState('completa');

  // Formulario rápido
  const [form, setForm] = useState(FORM_VACIO);

  // Modal de edición
  const [modalVisible, setModalVisible] = useState(false);
  const [itemEditando, setItemEditando] = useState(null);
  const [modoFechaEdicion, setModoFechaEdicion] = useState('completa');
  const [formEdicion, setFormEdicion] = useState(FORM_VACIO);

  // ─── Cambiar modo en form rápido ──────────────────────────────────────────
  const cambiarModoFecha = useCallback((nuevoModo) => {
    setModoFecha(nuevoModo);
    if (nuevoModo === 'ano') {
      setForm((prev) => {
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

  // ─── Cambiar modo en modal de edición ─────────────────────────────────────
  const cambiarModoEdicion = useCallback((nuevoModo) => {
    setModoFechaEdicion(nuevoModo);
    if (nuevoModo === 'ano') {
      setFormEdicion((prev) => {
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

  // ─── Helpers form rápido ──────────────────────────────────────────────────
  const actualizarForm = useCallback((campo, valor) => {
    setForm((prev) => ({ ...prev, [campo]: valor }));
  }, []);

  const manejarInicioForm = useCallback((texto) => {
    setForm((prev) => ({
      ...prev,
      fechaInicio: modoFecha === 'ano'
        ? formatearAñoInput(texto)
        : formatearFechaInput(texto, prev.fechaInicio),
    }));
  }, [modoFecha]);

  const manejarFinForm = useCallback((texto) => {
    setForm((prev) => ({
      ...prev,
      fechaFin: modoFecha === 'ano'
        ? formatearAñoInput(texto)
        : formatearFechaInput(texto, prev.fechaFin),
    }));
  }, [modoFecha]);

  // ─── Helpers form edición ────────────────────────────────────────────────
  const actualizarEdicion = useCallback((campo, valor) => {
    setFormEdicion((prev) => ({ ...prev, [campo]: valor }));
  }, []);

  const manejarInicioEdicion = useCallback((texto) => {
    setFormEdicion((prev) => ({
      ...prev,
      fechaInicio: modoFechaEdicion === 'ano'
        ? formatearAñoInput(texto)
        : formatearFechaInput(texto, prev.fechaInicio),
    }));
  }, [modoFechaEdicion]);

  const manejarFinEdicion = useCallback((texto) => {
    setFormEdicion((prev) => ({
      ...prev,
      fechaFin: modoFechaEdicion === 'ano'
        ? formatearAñoInput(texto)
        : formatearFechaInput(texto, prev.fechaFin),
    }));
  }, [modoFechaEdicion]);

  // Validar rango de fechas en tiempo real para feedback visual
  const errorRangoForm = validarRangoFechas(form.fechaInicio, form.fechaFin);
  const errorRangoEdicion = validarRangoFechas(formEdicion.fechaInicio, formEdicion.fechaFin);

  // ─── Validar formulario (devuelve mensaje o null) ─────────────────────────
  const validarForm = useCallback((f, modo = 'auto') => {
    if (!f.nroExpedientes.trim()) {
      return 'Ingresa el número de expedientes.';
    }
    if (f.fechaInicio) {
      const err = validarFechaOAño(f.fechaInicio, modo);
      if (err) return `${modo === 'ano' ? 'Año' : 'Fecha'} Inicio no válida.\n${err}`;
    }
    if (f.fechaFin) {
      const err = validarFechaOAño(f.fechaFin, modo);
      if (err) return `${modo === 'ano' ? 'Año' : 'Fecha'} Fin no válida.\n${err}`;
    }
    if (f.fechaInicio && f.fechaFin) {
      const errRango = validarRangoFechas(f.fechaInicio, f.fechaFin);
      if (errRango) return errRango;
    }
    return null;
  }, []);

  // ─── Agregar nueva carátula ───────────────────────────────────────────────
  const agregarCaratula = useCallback(() => {
    const error = validarForm(form, modoFecha);
    if (error) {
      mostrarAlerta('Datos inválidos', error);
      return;
    }

    const nueva = {
      id: Date.now().toString(),
      nroExpedientes: form.nroExpedientes.trim(),
      fechaInicio: form.fechaInicio || '',
      fechaFin: form.fechaFin || '',
    };

    setListaCaratulas((prev) => [...prev, nueva]);
    setForm(FORM_VACIO);
  }, [form, modoFecha, validarForm]);

  // ─── Abrir modal de edición ───────────────────────────────────────────────
  const abrirEdicion = useCallback((item) => {
    setItemEditando(item);
    const inicio = item.fechaInicio || '';
    const fin = item.fechaFin || '';
    const esAño = (/^\d{4}$/.test(inicio.trim()) || /^\d{4}$/.test(fin.trim()));
    setModoFechaEdicion(esAño ? 'ano' : 'completa');
    setFormEdicion({
      nroExpedientes: item.nroExpedientes || '',
      fechaInicio: inicio,
      fechaFin: fin,
    });
    setModalVisible(true);
  }, []);

  // ─── Guardar edición ──────────────────────────────────────────────────────
  const guardarEdicion = useCallback(() => {
    const error = validarForm(formEdicion, modoFechaEdicion);
    if (error) {
      mostrarAlerta('Datos inválidos', error);
      return;
    }

    setListaCaratulas((prev) =>
      prev.map((c) =>
        c.id === itemEditando.id
          ? {
              ...c,
              nroExpedientes: formEdicion.nroExpedientes.trim(),
              fechaInicio: formEdicion.fechaInicio || '',
              fechaFin: formEdicion.fechaFin || '',
            }
          : c
      )
    );

    setModalVisible(false);
    setItemEditando(null);
    setFormEdicion(FORM_VACIO);
  }, [formEdicion, itemEditando, modoFechaEdicion, validarForm]);

  // ─── Cancelar edición ─────────────────────────────────────────────────────
  const cancelarEdicion = useCallback(() => {
    setModalVisible(false);
    setItemEditando(null);
    setFormEdicion(FORM_VACIO);
  }, []);

  // ─── Eliminar ítem ────────────────────────────────────────────────────────
  const eliminarItem = useCallback((id) => {
    mostrarAlerta('Eliminar', '¿Deseas eliminar esta carátula de la lista?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => setListaCaratulas((prev) => prev.filter((c) => c.id !== id)),
      },
    ]);
  }, []);

  // ─── Generar todo el lote ─────────────────────────────────────────────────
  const generarTodo = useCallback(async () => {
    if (listaCaratulas.length === 0) {
      mostrarAlerta('Sin datos', 'Agrega al menos una carátula a la lista.');
      return;
    }

    setCargando(true);
    try {
      // Guardar todas en historial como un lote agrupado
      const datosLimpio = listaCaratulas.map(({ id, ...datos }) => datos);
      await guardarLote(datosLimpio);

      if (Platform.OS === 'web') {
        await generarPDFLote(datosLimpio);
      } else {
        Alert.alert(
          'Lote Listo',
          `${listaCaratulas.length} carátula(s) guardada(s) como lote. ¿Qué deseas hacer?`,
          [
            {
              text: 'Generar PDF y Compartir',
              onPress: async () => {
                try {
                  const uri = await generarPDFLote(datosLimpio);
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
                  await imprimirLote(datosLimpio);
                } catch (e) {
                  mostrarAlerta('Error', e.message);
                }
              },
            },
            { text: 'Solo Guardar', style: 'cancel' },
          ]
        );
      }
    } catch (error) {
      mostrarAlerta('Error', `No se pudo procesar el lote: ${error.message}`);
    } finally {
      setCargando(false);
    }
  }, [listaCaratulas]);

  // ─── Render de cada ítem ──────────────────────────────────────────────────
  const renderItem = useCallback(
    ({ item, index }) => (
      <View style={styles.listItem}>
        <View style={styles.listNumero}>
          <Text style={styles.listNumeroTexto}>{index + 1}</Text>
        </View>

        <View style={styles.listContent}>
          <Text style={styles.listNombre} numberOfLines={1}>
            Exp: {item.nroExpedientes || 'Sin número'}
          </Text>
          <Text style={styles.listExpediente} numberOfLines={1}>
            {item.fechaInicio || 'Sin fecha inicio'}{'  →  '}{item.fechaFin || 'Sin fecha fin'}
          </Text>
        </View>

        <View style={styles.listAcciones}>
          <TouchableOpacity
            onPress={() => abrirEdicion(item)}
            style={[styles.listBotonAccion, styles.listBotonEditar]}
            accessibilityLabel={`Editar ítem ${index + 1}`}
          >
            <Ionicons name="pencil" size={14} color="#3B82F6" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => eliminarItem(item.id)}
            style={[styles.listBotonAccion, styles.listBotonEliminar]}
            accessibilityLabel={`Eliminar ítem ${index + 1}`}
          >
            <Ionicons name="trash-outline" size={14} color={COLORES.error} />
          </TouchableOpacity>
        </View>
      </View>
    ),
    [abrirEdicion, eliminarItem]
  );

  // ─── RENDER ───────────────────────────────────────────────────────────────
  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" backgroundColor={COLORES.fondo} />

      {/* Header */}
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: ESPACIADO.sm, marginBottom: 2 }}>
          <Ionicons name="layers" size={24} color={COLORES.acento} />
          <Text style={styles.titulo}>Generación por Lote</Text>
        </View>
        <Text style={styles.subtitulo}>Agrega varias carátulas y genera todas de una vez</Text>
      </View>

      {/* Formulario rápido */}
      <View style={styles.formularioRapido}>
        <TextInput
          style={styles.inputRapido}
          value={form.nroExpedientes}
          onChangeText={(v) => actualizarForm('nroExpedientes', v)}
          placeholder="Nro. Expedientes"
          placeholderTextColor={COLORES.bordeClaro}
          autoCapitalize="characters"
        />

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
              size={14}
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
              size={14}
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

        <View style={styles.filaInputs}>
          <TextInput
            style={[styles.inputRapido, styles.inputMitad]}
            value={form.fechaInicio}
            onChangeText={manejarInicioForm}
            placeholder={
              modoFecha === 'ano'
                ? 'Año Inicio (ej: 2020)'
                : 'Fecha Inicio (dd/mm/aaaa)'
            }
            placeholderTextColor={COLORES.bordeClaro}
            keyboardType="numeric"
            maxLength={modoFecha === 'ano' ? 4 : 10}
          />
          <TextInput
            style={[
              styles.inputRapido,
              styles.inputMitad,
              errorRangoForm ? styles.inputError : null,
            ]}
            value={form.fechaFin}
            onChangeText={manejarFinForm}
            placeholder={
              modoFecha === 'ano'
                ? 'Año Fin (ej: 2024)'
                : 'Fecha Fin (dd/mm/aaaa)'
            }
            placeholderTextColor={COLORES.bordeClaro}
            keyboardType="numeric"
            maxLength={modoFecha === 'ano' ? 4 : 10}
          />
        </View>
        {errorRangoForm ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 }}>
            <Ionicons name="alert-circle-outline" size={14} color={COLORES.error} />
            <Text style={styles.textoErrorRango}>{errorRangoForm}</Text>
          </View>
        ) : null}
        <BotonAccion
          titulo="Agregar a la lista"
          icono={<Ionicons name="add-circle-outline" size={18} color={COLORES.textoBlanco} />}
          onPress={agregarCaratula}
          variante="primario"
          tamano="md"
          style={{ width: '100%' }}
        />
      </View>

      {/* Contador */}
      <View style={styles.contadorContainer}>
        <Text style={styles.contadorTexto}>
          {listaCaratulas.length} carátula(s) en la lista
        </Text>
        {listaCaratulas.length > 0 && (
          <TouchableOpacity
            onPress={() => {
              mostrarAlerta('Limpiar', '¿Deseas eliminar todas las carátulas de la lista?', [
                { text: 'Cancelar', style: 'cancel' },
                {
                  text: 'Limpiar todo',
                  style: 'destructive',
                  onPress: () => setListaCaratulas([]),
                },
              ]);
            }}
          >
            <Text style={styles.limpiarTexto}>Limpiar todo</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Lista */}
      <FlatList
        data={listaCaratulas}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listaContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="folder-open-outline" size={48} color={COLORES.bordeClaro} style={{ marginBottom: ESPACIADO.sm }} />
            <Text style={styles.emptyTexto}>
              No hay carátulas en la lista.{'\n'}Usa el formulario para agregar.
            </Text>
          </View>
        }
      />

      {/* Botón generar */}
      {listaCaratulas.length > 0 && (
        <View style={[styles.botonGenerar, { paddingBottom: insets.bottom + ESPACIADO.md }]}>
          <BotonAccion
            titulo={`Generar ${listaCaratulas.length} PDF(s)`}
            icono={<Ionicons name="document-text-outline" size={20} color={COLORES.textoOscuro} />}
            onPress={generarTodo}
            variante="acento"
            tamano="lg"
            cargando={cargando}
            style={{ width: '100%', elevation: 8 }}
          />
        </View>
      )}

      {/* ─── MODAL DE EDICIÓN ─────────────────────────────────────────────── */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={cancelarEdicion}
      >
        <Pressable style={styles.modalOverlay} onPress={cancelarEdicion} />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalKAV}
        >
          <View style={styles.modalContainer}>
            {/* Cabecera */}
            <View style={styles.modalHeader}>
              <View style={styles.modalPill} />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: ESPACIADO.xs, marginBottom: ESPACIADO.xs }}>
                <Ionicons name="create-outline" size={20} color={COLORES.acento} />
                <Text style={styles.modalTitulo}>Editar carátula</Text>
              </View>
              <Text style={styles.modalSubtitulo}>Modifica los campos y guarda los cambios</Text>
            </View>

            {/* Campos */}
            <ScrollView
              style={styles.modalScroll}
              contentContainerStyle={styles.modalScrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.modalLabel}>Nro. Expedientes</Text>
              <TextInput
                style={styles.modalInput}
                value={formEdicion.nroExpedientes}
                onChangeText={(v) => actualizarEdicion('nroExpedientes', v)}
                placeholder="Ej: 001-2024"
                placeholderTextColor={COLORES.bordeClaro}
                autoCapitalize="characters"
              />

              {/* Selector de modo en edición */}
              <View style={[styles.selectorModoContainer, { marginTop: ESPACIADO.sm, marginBottom: ESPACIADO.xs }]}>
                <TouchableOpacity
                  style={[
                    styles.botonModo,
                    modoFechaEdicion === 'completa' && styles.botonModoActivo,
                  ]}
                  onPress={() => cambiarModoEdicion('completa')}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name="calendar-outline"
                    size={14}
                    color={modoFechaEdicion === 'completa' ? COLORES.acento : COLORES.textoGris}
                  />
                  <Text
                    style={[
                      styles.textoModo,
                      modoFechaEdicion === 'completa' && styles.textoModoActivo,
                    ]}
                  >
                    Fecha completa
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.botonModo,
                    modoFechaEdicion === 'ano' && styles.botonModoActivo,
                  ]}
                  onPress={() => cambiarModoEdicion('ano')}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name="time-outline"
                    size={14}
                    color={modoFechaEdicion === 'ano' ? COLORES.acento : COLORES.textoGris}
                  />
                  <Text
                    style={[
                      styles.textoModo,
                      modoFechaEdicion === 'ano' && styles.textoModoActivo,
                    ]}
                  >
                    Solo año
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.filaInputs}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalLabel}>
                    {modoFechaEdicion === 'ano' ? 'Año Inicio' : 'Fecha Inicio'}
                  </Text>
                  <TextInput
                    style={styles.modalInput}
                    value={formEdicion.fechaInicio}
                    onChangeText={manejarInicioEdicion}
                    placeholder={modoFechaEdicion === 'ano' ? 'ej: 2020' : 'dd/mm/aaaa'}
                    placeholderTextColor={COLORES.bordeClaro}
                    keyboardType="numeric"
                    maxLength={modoFechaEdicion === 'ano' ? 4 : 10}
                  />
                </View>
                <View style={{ width: ESPACIADO.sm }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalLabel}>
                    {modoFechaEdicion === 'ano' ? 'Año Fin' : 'Fecha Fin'}
                  </Text>
                  <TextInput
                    style={[
                      styles.modalInput,
                      errorRangoEdicion ? styles.inputError : null,
                    ]}
                    value={formEdicion.fechaFin}
                    onChangeText={manejarFinEdicion}
                    placeholder={modoFechaEdicion === 'ano' ? 'ej: 2024' : 'dd/mm/aaaa'}
                    placeholderTextColor={COLORES.bordeClaro}
                    keyboardType="numeric"
                    maxLength={modoFechaEdicion === 'ano' ? 4 : 10}
                  />
                </View>
              </View>
              {errorRangoEdicion ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 }}>
                  <Ionicons name="alert-circle-outline" size={14} color={COLORES.error} />
                  <Text style={styles.textoErrorRango}>{errorRangoEdicion}</Text>
                </View>
              ) : null}
            </ScrollView>

            {/* Botones */}
            <View style={styles.modalBotones}>
              <TouchableOpacity
                style={styles.botonCancelar}
                onPress={cancelarEdicion}
                activeOpacity={0.8}
              >
                <Text style={styles.botonCancelarTexto}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.botonGuardar}
                onPress={guardarEdicion}
                activeOpacity={0.8}
              >
                <Text style={styles.botonGuardarTexto}>Guardar cambios</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </KeyboardAvoidingView>
  );
}

// ─── ESTILOS ──────────────────────────────────────────────────────────────────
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
  formularioRapido: {
    paddingHorizontal: ESPACIADO.lg,
    paddingVertical: ESPACIADO.md,
    gap: ESPACIADO.sm,
  },
  inputRapido: {
    backgroundColor: COLORES.fondoInput,
    borderWidth: 1,
    borderColor: COLORES.borde,
    borderRadius: BORDES.sm,
    paddingHorizontal: ESPACIADO.md,
    paddingVertical: ESPACIADO.sm + 2,
    color: COLORES.textoBlanco,
    fontSize: TAMANOS.sm,
    minHeight: 42,
  },
  selectorModoContainer: {
    flexDirection: 'row',
    backgroundColor: COLORES.fondoInput,
    borderRadius: BORDES.sm,
    padding: 3,
    borderWidth: 1,
    borderColor: COLORES.borde,
    gap: 4,
  },
  botonModo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: ESPACIADO.xs + 2,
    borderRadius: BORDES.sm - 2,
    gap: 6,
  },
  botonModoActivo: {
    backgroundColor: 'rgba(255, 214, 0, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255, 214, 0, 0.35)',
  },
  textoModo: {
    color: COLORES.textoGris,
    fontSize: TAMANOS.xs,
    fontWeight: '600',
  },
  textoModoActivo: {
    color: COLORES.acento,
    fontWeight: '700',
  },
  filaInputs: {
    flexDirection: 'row',
    gap: ESPACIADO.sm,
  },
  inputMitad: {
    flex: 1,
  },
  inputError: {
    borderColor: COLORES.error,
  },
  textoErrorRango: {
    color: COLORES.error,
    fontSize: TAMANOS.xs,
    marginTop: 4,
    marginBottom: 4,
    fontWeight: '500',
  },
  contadorContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: ESPACIADO.lg,
    paddingVertical: ESPACIADO.sm,
    borderTopWidth: 1,
    borderTopColor: COLORES.borde,
  },
  contadorTexto: {
    color: COLORES.textoGris,
    fontSize: TAMANOS.sm,
    fontWeight: '500',
  },
  limpiarTexto: {
    color: COLORES.error,
    fontSize: TAMANOS.sm,
    fontWeight: '600',
  },
  listaContainer: {
    paddingHorizontal: ESPACIADO.lg,
    paddingBottom: 120,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORES.fondoCard,
    borderRadius: BORDES.md,
    padding: ESPACIADO.md,
    marginBottom: ESPACIADO.sm,
    borderWidth: 1,
    borderColor: COLORES.borde,
  },
  listNumero: {
    width: 32,
    height: 32,
    borderRadius: BORDES.full,
    backgroundColor: COLORES.primarioMuyClaro,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: ESPACIADO.md,
  },
  listNumeroTexto: {
    color: COLORES.textoBlanco,
    fontSize: TAMANOS.sm,
    fontWeight: '700',
  },
  listContent: {
    flex: 1,
  },
  listNombre: {
    color: COLORES.textoBlanco,
    fontSize: TAMANOS.sm,
    fontWeight: '600',
    marginBottom: 2,
  },
  listExpediente: {
    color: COLORES.textoGris,
    fontSize: TAMANOS.xs,
  },
  listAcciones: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ESPACIADO.xs,
    marginLeft: ESPACIADO.sm,
  },
  listBotonAccion: {
    width: 30,
    height: 30,
    borderRadius: BORDES.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listBotonEditar: {
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
  },
  listBotonEliminar: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
  },
  listEditarTexto: {
    fontSize: 14,
  },
  listEliminarTexto: {
    color: COLORES.error,
    fontSize: 12,
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: ESPACIADO.xxxl,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: ESPACIADO.md,
  },
  emptyTexto: {
    color: COLORES.textoGris,
    fontSize: TAMANOS.sm,
    textAlign: 'center',
    lineHeight: 20,
  },
  botonGenerar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: ESPACIADO.lg,
    paddingTop: ESPACIADO.md,
    backgroundColor: COLORES.fondo,
    borderTopWidth: 1,
    borderTopColor: COLORES.borde,
  },
  // Modal
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  modalKAV: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: COLORES.fondoCard,
    borderTopLeftRadius: BORDES.xl,
    borderTopRightRadius: BORDES.xl,
    borderWidth: 1,
    borderColor: COLORES.borde,
    maxHeight: '85%',
  },
  modalHeader: {
    alignItems: 'center',
    paddingTop: ESPACIADO.md,
    paddingBottom: ESPACIADO.md,
    paddingHorizontal: ESPACIADO.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORES.borde,
  },
  modalPill: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORES.borde,
    marginBottom: ESPACIADO.md,
  },
  modalTitulo: {
    fontSize: TAMANOS.lg,
    fontWeight: '700',
    color: COLORES.textoBlanco,
    marginBottom: ESPACIADO.xs,
  },
  modalSubtitulo: {
    fontSize: TAMANOS.xs,
    color: COLORES.textoGris,
  },
  modalScroll: {
    flexGrow: 0,
  },
  modalScrollContent: {
    padding: ESPACIADO.lg,
    gap: ESPACIADO.xs,
  },
  modalLabel: {
    color: COLORES.textoGrisClaro,
    fontSize: TAMANOS.sm,
    fontWeight: '600',
    marginBottom: ESPACIADO.xs,
    marginTop: ESPACIADO.sm,
  },
  modalInput: {
    backgroundColor: COLORES.fondoInput,
    borderWidth: 1,
    borderColor: COLORES.borde,
    borderRadius: BORDES.sm,
    paddingHorizontal: ESPACIADO.md,
    paddingVertical: ESPACIADO.sm + 2,
    color: COLORES.textoBlanco,
    fontSize: TAMANOS.sm,
    minHeight: 44,
  },
  modalBotones: {
    flexDirection: 'row',
    padding: ESPACIADO.lg,
    gap: ESPACIADO.md,
    borderTopWidth: 1,
    borderTopColor: COLORES.borde,
  },
  botonCancelar: {
    flex: 1,
    paddingVertical: ESPACIADO.md,
    borderRadius: BORDES.md,
    backgroundColor: 'rgba(255,255,255,0.07)',
    alignItems: 'center',
  },
  botonCancelarTexto: {
    color: COLORES.textoGrisClaro,
    fontSize: TAMANOS.md,
    fontWeight: '600',
  },
  botonGuardar: {
    flex: 1.5,
    paddingVertical: ESPACIADO.md,
    borderRadius: BORDES.md,
    backgroundColor: COLORES.acento,
    alignItems: 'center',
  },
  botonGuardarTexto: {
    color: COLORES.textoOscuro,
    fontSize: TAMANOS.md,
    fontWeight: '700',
  },
});
