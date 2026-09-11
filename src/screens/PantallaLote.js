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
import BotonAccion from '../components/BotonAccion';
import { generarPDFLote, compartirPDF, imprimirLote } from '../utils/generarPDF';
import { guardarLote } from '../utils/almacenamiento';
import { mostrarAlerta } from '../utils/alerta';
import { COLORES, BORDES, ESPACIADO, TAMANOS } from '../utils/constantes';
import {
  formatearFechaInput,
  obtenerTomoDesdeFecha,
  validarFechaCompleta,
  validarCedula,
} from '../utils/formatoFecha';

// ─── Estado vacío del formulario ──────────────────────────────────────────────
const FORM_VACIO = {
  descripcion: '',
  expediente: '',
  fechaApertura: '',
  fechaCierre: '',
  fojas: '',
  tomo: '',
};

/**
 * Pantalla para generar múltiples carátulas por lote.
 */
export default function PantallaLote({ navigation }) {
  const insets = useSafeAreaInsets();
  const [cargando, setCargando] = useState(false);
  const [listaCaratulas, setListaCaratulas] = useState([]);

  // Formulario rápido
  const [form, setForm] = useState(FORM_VACIO);

  // Modal de edición
  const [modalVisible, setModalVisible] = useState(false);
  const [itemEditando, setItemEditando] = useState(null);
  const [formEdicion, setFormEdicion] = useState(FORM_VACIO);

  // ─── Helpers form rápido ──────────────────────────────────────────────────
  const actualizarForm = useCallback((campo, valor) => {
    setForm((prev) => ({ ...prev, [campo]: valor }));
  }, []);

  const manejarAperturaForm = useCallback((texto) => {
    setForm((prev) => {
      const formateada = formatearFechaInput(texto, prev.fechaApertura);
      const updates = { fechaApertura: formateada };
      if (!prev.fechaCierre || prev.fechaCierre === prev.fechaApertura) {
        updates.fechaCierre = formateada;
      }
      const tomoAnterior = obtenerTomoDesdeFecha(prev.fechaApertura);
      if (!prev.tomo || prev.tomo === tomoAnterior) {
        const nuevoTomo = obtenerTomoDesdeFecha(formateada);
        // Si ya hay mes completo (2 dígitos) pero el tomo es vacío (mes inválido) → limpiar
        // Si aún se está escribiendo el mes (incompleto) → conservar para no parpadear
        const partes = formateada.split('/');
        const mesCompleto = partes.length >= 2 && partes[1].length === 2;
        if (nuevoTomo) {
          updates.tomo = nuevoTomo;
        } else if (!formateada || mesCompleto) {
          updates.tomo = '';
        }
        // else: mes incompleto, dejar prev.tomo sin cambios
      }
      return { ...prev, ...updates };
    });
  }, []);

  const manejarCierreForm = useCallback((texto) => {
    setForm((prev) => ({
      ...prev,
      fechaCierre: formatearFechaInput(texto, prev.fechaCierre),
    }));
  }, []);

  // ─── Helpers form edición ────────────────────────────────────────────────
  const actualizarEdicion = useCallback((campo, valor) => {
    setFormEdicion((prev) => ({ ...prev, [campo]: valor }));
  }, []);

  const manejarAperturaEdicion = useCallback((texto) => {
    setFormEdicion((prev) => {
      const formateada = formatearFechaInput(texto, prev.fechaApertura);
      const updates = { fechaApertura: formateada };

      // Sincronizar cierre si estaba igual a la apertura anterior
      if (!prev.fechaCierre || prev.fechaCierre === prev.fechaApertura) {
        updates.fechaCierre = formateada;
      }

      // En el modal de edición el tomo SIEMPRE sigue la apertura.
      // (No usamos guard para evitar desincronización con datos guardados.)
      const nuevoTomo = obtenerTomoDesdeFecha(formateada);
      const partes = formateada.split('/');
      const mesCompleto = partes.length >= 2 && partes[1].length === 2;
      if (nuevoTomo) {
        updates.tomo = nuevoTomo;           // mes válido → actualizar
      } else if (!formateada || mesCompleto) {
        updates.tomo = '';                  // mes completo pero inválido, o vacío → limpiar
      }
      // mes incompleto todavía → no tocar tomo para evitar parpadeo

      return { ...prev, ...updates };
    });
  }, []);

  const manejarCierreEdicion = useCallback((texto) => {
    setFormEdicion((prev) => ({
      ...prev,
      fechaCierre: formatearFechaInput(texto, prev.fechaCierre),
    }));
  }, []);

  // ─── Validar formulario (devuelve mensaje o null) ─────────────────────────
  const validarForm = useCallback((f) => {
    if (!f.descripcion.trim()) {
      return 'Ingresa la descripción (nombre y tipo).';
    }
    const errCedula = validarCedula(f.expediente);
    if (errCedula) return errCedula;

    if (f.fechaApertura) {
      const err = validarFechaCompleta(f.fechaApertura);
      if (err) return `Fecha de Apertura no válida.\n${err}`;
    }
    if (f.fechaCierre) {
      const err = validarFechaCompleta(f.fechaCierre);
      if (err) return `Fecha de Cierre no válida.\n${err}`;
    }
    return null;
  }, []);

  // ─── Agregar nueva carátula ───────────────────────────────────────────────
  const agregarCaratula = useCallback(() => {
    const error = validarForm(form);
    if (error) {
      mostrarAlerta('Datos inválidos', error);
      return;
    }

    const nueva = {
      id: Date.now().toString(),
      descripcionDocumental: form.descripcion.trim(),
      numeroExpediente: form.expediente.trim(),
      fechaApertura: form.fechaApertura || '',
      fechaCierre: form.fechaCierre || '',
      noFojas: form.fojas || '',
      noTomo: form.tomo || '',
    };

    setListaCaratulas((prev) => [...prev, nueva]);
    setForm(FORM_VACIO);
  }, [form, validarForm]);

  // ─── Abrir modal de edición ───────────────────────────────────────────────
  const abrirEdicion = useCallback((item) => {
    setItemEditando(item);
    setFormEdicion({
      descripcion: item.descripcionDocumental || '',
      expediente: item.numeroExpediente || '',
      fechaApertura: item.fechaApertura || '',
      fechaCierre: item.fechaCierre || '',
      fojas: item.noFojas || '',
      tomo: item.noTomo || '',
    });
    setModalVisible(true);
  }, []);

  // ─── Guardar edición ──────────────────────────────────────────────────────
  const guardarEdicion = useCallback(() => {
    const error = validarForm(formEdicion);
    if (error) {
      mostrarAlerta('Datos inválidos', error);
      return;
    }

    setListaCaratulas((prev) =>
      prev.map((c) =>
        c.id === itemEditando.id
          ? {
              ...c,
              descripcionDocumental: formEdicion.descripcion.trim(),
              numeroExpediente: formEdicion.expediente.trim(),
              fechaApertura: formEdicion.fechaApertura || '',
              fechaCierre: formEdicion.fechaCierre || '',
              noFojas: formEdicion.fojas || '',
              noTomo: formEdicion.tomo || '',
            }
          : c
      )
    );

    setModalVisible(false);
    setItemEditando(null);
    setFormEdicion(FORM_VACIO);
  }, [formEdicion, itemEditando, validarForm]);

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
          '📋 Lote Listo',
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
            {item.descripcionDocumental?.toUpperCase() || 'Sin nombre'}
          </Text>
          <Text style={styles.listExpediente} numberOfLines={1}>
            Exp: {item.numeroExpediente || 'N/A'}{'  •  '}{item.fechaApertura || 'Sin fecha'}
          </Text>
          {(item.noFojas || item.noTomo) ? (
            <Text style={styles.listExtra} numberOfLines={1}>
              {item.noFojas ? `Fojas: ${item.noFojas}` : ''}
              {item.noFojas && item.noTomo ? '  •  ' : ''}
              {item.noTomo ? `Tomo: ${item.noTomo}` : ''}
            </Text>
          ) : null}
        </View>

        <View style={styles.listAcciones}>
          <TouchableOpacity
            onPress={() => abrirEdicion(item)}
            style={[styles.listBotonAccion, styles.listBotonEditar]}
            accessibilityLabel={`Editar ítem ${index + 1}`}
          >
            <Text style={styles.listEditarTexto}>✏️</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => eliminarItem(item.id)}
            style={[styles.listBotonAccion, styles.listBotonEliminar]}
            accessibilityLabel={`Eliminar ítem ${index + 1}`}
          >
            <Text style={styles.listEliminarTexto}>✕</Text>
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
        <Text style={styles.titulo}>📋 Generación por Lote</Text>
        <Text style={styles.subtitulo}>Agrega varias carátulas y genera todas de una vez</Text>
      </View>

      {/* Formulario rápido */}
      <View style={styles.formularioRapido}>
        <TextInput
          style={styles.inputRapido}
          value={form.descripcion}
          onChangeText={(v) => actualizarForm('descripcion', v)}
          placeholder="Nombre / Tipo"
          placeholderTextColor={COLORES.bordeClaro}
          autoCapitalize="characters"
        />
        <View style={styles.filaInputs}>
          <TextInput
            style={[styles.inputRapido, styles.inputMitad]}
            value={form.expediente}
            onChangeText={(v) => actualizarForm('expediente', v.replace(/\D/g, '').slice(0, 10))}
            placeholder="Nº Expediente (10 dígitos)"
            placeholderTextColor={COLORES.bordeClaro}
            keyboardType="numeric"
            maxLength={10}
          />
          <TextInput
            style={[styles.inputRapido, styles.inputMitad]}
            value={form.fechaApertura}
            onChangeText={manejarAperturaForm}
            placeholder="Apertura (dd/mm/aaaa)"
            placeholderTextColor={COLORES.bordeClaro}
            keyboardType="numeric"
            maxLength={10}
          />
        </View>
        <View style={styles.filaInputs}>
          <TextInput
            style={[styles.inputRapido, styles.inputMitad]}
            value={form.fechaCierre}
            onChangeText={manejarCierreForm}
            placeholder="Cierre (dd/mm/aaaa)"
            placeholderTextColor={COLORES.bordeClaro}
            keyboardType="numeric"
            maxLength={10}
          />
          <TextInput
            style={[styles.inputRapido, styles.inputTercio]}
            value={form.fojas}
            onChangeText={(v) => actualizarForm('fojas', v)}
            placeholder="Fojas"
            placeholderTextColor={COLORES.bordeClaro}
            keyboardType="numeric"
          />
          <TextInput
            style={[styles.inputRapido, styles.inputTercio]}
            value={form.tomo}
            onChangeText={(v) => actualizarForm('tomo', v)}
            placeholder="Tomo (16-sep)"
            placeholderTextColor={COLORES.bordeClaro}
            autoCapitalize="none"
          />
        </View>
        <BotonAccion
          titulo="➕  Agregar a la lista"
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
            <Text style={styles.emptyEmoji}>📭</Text>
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
            titulo={`📄  Generar ${listaCaratulas.length} PDF(s)`}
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
              <Text style={styles.modalTitulo}>✏️  Editar carátula</Text>
              <Text style={styles.modalSubtitulo}>Modifica los campos y guarda los cambios</Text>
            </View>

            {/* Campos */}
            <ScrollView
              style={styles.modalScroll}
              contentContainerStyle={styles.modalScrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.modalLabel}>Nombre / Tipo</Text>
              <TextInput
                style={styles.modalInput}
                value={formEdicion.descripcion}
                onChangeText={(v) => actualizarEdicion('descripcion', v)}
                placeholder="Ej: ZAVALA ANCHUNDIA / RN TIPO B"
                placeholderTextColor={COLORES.bordeClaro}
                autoCapitalize="characters"
              />

              <Text style={styles.modalLabel}>Nº Expediente (10 dígitos)</Text>
              <TextInput
                style={styles.modalInput}
                value={formEdicion.expediente}
                onChangeText={(v) => actualizarEdicion('expediente', v.replace(/\D/g, '').slice(0, 10))}
                placeholder="Ej: 1307097665"
                placeholderTextColor={COLORES.bordeClaro}
                keyboardType="numeric"
                maxLength={10}
              />

              <View style={styles.filaInputs}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalLabel}>Apertura</Text>
                  <TextInput
                    style={styles.modalInput}
                    value={formEdicion.fechaApertura}
                    onChangeText={manejarAperturaEdicion}
                    placeholder="dd/mm/aaaa"
                    placeholderTextColor={COLORES.bordeClaro}
                    keyboardType="numeric"
                    maxLength={10}
                  />
                </View>
                <View style={{ width: ESPACIADO.sm }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalLabel}>Cierre</Text>
                  <TextInput
                    style={styles.modalInput}
                    value={formEdicion.fechaCierre}
                    onChangeText={manejarCierreEdicion}
                    placeholder="dd/mm/aaaa"
                    placeholderTextColor={COLORES.bordeClaro}
                    keyboardType="numeric"
                    maxLength={10}
                  />
                </View>
              </View>

              <View style={styles.filaInputs}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalLabel}>Fojas</Text>
                  <TextInput
                    style={styles.modalInput}
                    value={formEdicion.fojas}
                    onChangeText={(v) => actualizarEdicion('fojas', v)}
                    placeholder="Ej: 4"
                    placeholderTextColor={COLORES.bordeClaro}
                    keyboardType="numeric"
                  />
                </View>
                <View style={{ width: ESPACIADO.sm }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalLabel}>Tomo</Text>
                  <TextInput
                    style={styles.modalInput}
                    value={formEdicion.tomo}
                    onChangeText={(v) => actualizarEdicion('tomo', v)}
                    placeholder="Ej: 16-sep"
                    placeholderTextColor={COLORES.bordeClaro}
                    autoCapitalize="none"
                  />
                </View>
              </View>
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
  filaInputs: {
    flexDirection: 'row',
    gap: ESPACIADO.sm,
  },
  inputMitad: {
    flex: 1,
  },
  inputTercio: {
    flex: 0.6,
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
  listExtra: {
    color: COLORES.bordeClaro,
    fontSize: TAMANOS.xs,
    marginTop: 2,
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
    fontSize: TAMANOS.xs,
    fontWeight: '600',
    color: COLORES.textoGrisClaro,
    marginBottom: ESPACIADO.xs,
    marginTop: ESPACIADO.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  modalInput: {
    backgroundColor: COLORES.fondoInput,
    borderWidth: 1.5,
    borderColor: COLORES.borde,
    borderRadius: BORDES.md,
    paddingHorizontal: ESPACIADO.md,
    paddingVertical: ESPACIADO.sm + 2,
    color: COLORES.textoBlanco,
    fontSize: TAMANOS.md,
    minHeight: 46,
  },
  modalBotones: {
    flexDirection: 'row',
    gap: ESPACIADO.md,
    padding: ESPACIADO.lg,
    borderTopWidth: 1,
    borderTopColor: COLORES.borde,
  },
  botonCancelar: {
    flex: 1,
    paddingVertical: ESPACIADO.md,
    borderRadius: BORDES.md,
    borderWidth: 1.5,
    borderColor: COLORES.borde,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botonCancelarTexto: {
    color: COLORES.textoGris,
    fontSize: TAMANOS.md,
    fontWeight: '600',
  },
  botonGuardar: {
    flex: 2,
    paddingVertical: ESPACIADO.md,
    borderRadius: BORDES.md,
    backgroundColor: COLORES.primarioMuyClaro,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botonGuardarTexto: {
    color: COLORES.textoBlanco,
    fontSize: TAMANOS.md,
    fontWeight: '700',
  },
});
