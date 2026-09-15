import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  StatusBar,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import BotonAccion from '../components/BotonAccion';
import {
  obtenerHistorial,
  eliminarCaratula,
  eliminarLote,
  limpiarHistorial,
} from '../utils/almacenamiento';
import { generarPDF, compartirPDF, generarPDFLote } from '../utils/generarPDF';
import { mostrarAlerta } from '../utils/alerta';
import { COLORES, BORDES, ESPACIADO, TAMANOS } from '../utils/constantes';

/**
 * Pantalla de historial de carátulas generadas.
 * Agrupa visualmente las carátulas que fueron creadas por lote.
 */
export default function PantallaHistorial({ navigation }) {
  const insets = useSafeAreaInsets();
  const [historial, setHistorial] = useState([]);
  const [refrescando, setRefrescando] = useState(false);
  const [cargandoId, setCargandoId] = useState(null);
  const [lotesExpandidos, setLotesExpandidos] = useState({});

  const cargarHistorial = useCallback(async () => {
    const data = await obtenerHistorial();
    setHistorial(data);
  }, []);

  const refrescar = useCallback(async () => {
    setRefrescando(true);
    await cargarHistorial();
    setRefrescando(false);
  }, [cargarHistorial]);

  useFocusEffect(
    useCallback(() => {
      cargarHistorial();
    }, [cargarHistorial])
  );

  // ─── Agrupar historial: lotes agrupados + individuales ──────────────────
  const historialAgrupado = useMemo(() => {
    const resultado = [];
    const lotesVistos = new Set();

    for (const item of historial) {
      if (item.loteId) {
        // Si ya procesamos este lote, saltar
        if (lotesVistos.has(item.loteId)) continue;
        lotesVistos.add(item.loteId);

        // Buscar todos los ítems de este lote
        const itemsDelLote = historial.filter((h) => h.loteId === item.loteId);
        resultado.push({
          tipo: 'lote',
          loteId: item.loteId,
          fechaCreacion: item.fechaCreacion,
          items: itemsDelLote,
        });
      } else {
        // Carátula individual
        resultado.push({
          tipo: 'individual',
          ...item,
        });
      }
    }

    return resultado;
  }, [historial]);

  // ─── Toggle expandir/colapsar lote ────────────────────────────────────────
  const toggleLote = useCallback((loteId) => {
    setLotesExpandidos((prev) => ({
      ...prev,
      [loteId]: !prev[loteId],
    }));
  }, []);

  // ─── Acciones ─────────────────────────────────────────────────────────────
  const regenerarPDF = useCallback(async (item) => {
    setCargandoId(item.id);
    try {
      const uri = await generarPDF(item.datos);
      await compartirPDF(uri);
    } catch (e) {
      mostrarAlerta('Error', e.message);
    } finally {
      setCargandoId(null);
    }
  }, []);

  const regenerarLote = useCallback(async (items, loteId) => {
    setCargandoId(loteId);
    try {
      const datosLimpio = items.map((i) => i.datos);
      const uri = await generarPDFLote(datosLimpio);
      await compartirPDF(uri);
    } catch (e) {
      mostrarAlerta('Error', e.message);
    } finally {
      setCargandoId(null);
    }
  }, []);

  const manejarEliminar = useCallback((id) => {
    mostrarAlerta('Eliminar', '¿Deseas eliminar esta carátula del historial?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          await eliminarCaratula(id);
          cargarHistorial();
        },
      },
    ]);
  }, [cargarHistorial]);

  const manejarEliminarLote = useCallback((loteId, cantidad) => {
    mostrarAlerta(
      'Eliminar Lote',
      `¿Deseas eliminar las ${cantidad} carátulas de este lote?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar Todo',
          style: 'destructive',
          onPress: async () => {
            await eliminarLote(loteId);
            cargarHistorial();
          },
        },
      ]
    );
  }, [cargarHistorial]);

  const manejarLimpiar = useCallback(() => {
    mostrarAlerta(
      'Limpiar Historial',
      '¿Deseas eliminar TODO el historial? Esta acción no se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar Todo',
          style: 'destructive',
          onPress: async () => {
            await limpiarHistorial();
            cargarHistorial();
          },
        },
      ]
    );
  }, [cargarHistorial]);

  const formatearFecha = (isoString) => {
    const fecha = new Date(isoString);
    return fecha.toLocaleDateString('es-EC', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // ─── Render: tarjeta individual ───────────────────────────────────────────
  const renderIndividual = useCallback((item) => (
    <View style={styles.card} key={item.id}>
      <View style={styles.cardHeader}>
        <View style={styles.cardInfo}>
          <Text style={styles.cardNombre} numberOfLines={1}>
            Exp: {item?.datos?.nroExpedientes || 'Sin número'}
          </Text>
          <Text style={styles.cardExpediente}>
            {item?.datos?.fechaInicio || '—'} → {item?.datos?.fechaFin || '—'}
          </Text>
          <Text style={styles.cardFecha}>
            Creado: {formatearFecha(item.fechaCreacion)}
          </Text>
        </View>
      </View>

      <View style={styles.cardDetalles}>
        <View style={styles.detallePill}>
          <Ionicons name="calendar-outline" size={13} color={COLORES.textoGrisClaro} style={{ marginRight: 4 }} />
          <Text style={styles.detalleTexto}>
            Inicio: {item?.datos?.fechaInicio || '—'}
          </Text>
        </View>
        <View style={styles.detallePill}>
          <Ionicons name="flag-outline" size={13} color={COLORES.textoGrisClaro} style={{ marginRight: 4 }} />
          <Text style={styles.detalleTexto}>
            Fin: {item?.datos?.fechaFin || '—'}
          </Text>
        </View>
      </View>

      <View style={styles.cardAcciones}>
        <BotonAccion
          titulo="Regenerar PDF"
          icono={<Ionicons name="document-text-outline" size={15} color={COLORES.textoOscuro} />}
          onPress={() => regenerarPDF(item)}
          variante="acento"
          tamano="sm"
          cargando={cargandoId === item.id}
          style={{ flex: 1, marginRight: 6 }}
        />
        <BotonAccion
          titulo="Editar"
          icono={<Ionicons name="create-outline" size={15} color={COLORES.textoBlanco} />}
          onPress={() => navigation.navigate('Formulario', {
            datos: item.datos,
            id: item.id,
          })}
          variante="secundario"
          tamano="sm"
          style={{ flex: 0.7, marginRight: 6 }}
        />
        <BotonAccion
          icono={<Ionicons name="trash-outline" size={16} color={COLORES.textoBlanco} />}
          onPress={() => manejarEliminar(item.id)}
          variante="peligro"
          tamano="sm"
          style={{ width: 44 }}
        />
      </View>
    </View>
  ), [cargandoId, regenerarPDF, manejarEliminar, navigation]);

  // ─── Render: tarjeta de lote (agrupada) ───────────────────────────────────
  const renderLote = useCallback((grupo) => {
    const expandido = lotesExpandidos[grupo.loteId] || false;
    const { items, loteId, fechaCreacion } = grupo;

    return (
      <View style={styles.loteCard} key={loteId}>
        {/* Cabecera del lote */}
        <TouchableOpacity
          style={styles.loteCabecera}
          onPress={() => toggleLote(loteId)}
          activeOpacity={0.7}
        >
          <View style={styles.loteInfo}>
            <View style={styles.loteBadge}>
              <Ionicons name="layers" size={16} color={COLORES.textoBlanco} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.loteTitulo}>
                Lote ({items.length} carátulas)
              </Text>
              <Text style={styles.loteFecha}>
                {formatearFecha(fechaCreacion)}
              </Text>
            </View>
          </View>
          <Ionicons name={expandido ? "chevron-up" : "chevron-down"} size={18} color={COLORES.textoGris} />
        </TouchableOpacity>

        {/* Lista resumida de ítems del lote */}
        <View style={styles.loteListaResumen}>
          {items.map((item, idx) => (
            <View key={item.id} style={styles.loteItemResumen}>
              <Text style={styles.loteItemNumero}>{idx + 1}.</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.loteItemNombre} numberOfLines={1}>
                  Exp: {item.datos?.nroExpedientes || 'Sin número'}
                </Text>
                <Text style={styles.loteItemDetalle} numberOfLines={1}>
                  {item.datos?.fechaInicio || '—'} → {item.datos?.fechaFin || '—'}
                </Text>
              </View>
              {/* Botón editar individual (solo si expandido) */}
              {expandido && (
                <TouchableOpacity
                  onPress={() => navigation.navigate('Formulario', {
                    datos: item.datos,
                    id: item.id,
                  })}
                  style={styles.loteItemEditarBtn}
                >
                  <Ionicons name="pencil" size={13} color="#3B82F6" />
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>

        {/* Acciones del lote (siempre visibles) */}
        <View style={styles.loteAcciones}>
          <BotonAccion
            titulo="Regenerar Lote"
            icono={<Ionicons name="copy-outline" size={15} color={COLORES.textoOscuro} />}
            onPress={() => regenerarLote(items, loteId)}
            variante="acento"
            tamano="sm"
            cargando={cargandoId === loteId}
            style={{ flex: 1, marginRight: 6 }}
          />
          <BotonAccion
            titulo="Eliminar Lote"
            icono={<Ionicons name="trash-outline" size={15} color={COLORES.textoBlanco} />}
            onPress={() => manejarEliminarLote(loteId, items.length)}
            variante="peligro"
            tamano="sm"
            style={{ flex: 0.8 }}
          />
        </View>
      </View>
    );
  }, [lotesExpandidos, toggleLote, cargandoId, regenerarLote, manejarEliminarLote, navigation]);

  // ─── Render principal ─────────────────────────────────────────────────────
  const renderItem = useCallback(({ item }) => {
    if (item.tipo === 'lote') {
      return renderLote(item);
    }
    return renderIndividual(item);
  }, [renderLote, renderIndividual]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor={COLORES.fondo} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerFila}>
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: ESPACIADO.sm }}>
              <Ionicons name="archive" size={24} color={COLORES.acento} />
              <Text style={styles.titulo}>Historial</Text>
            </View>
            <Text style={styles.subtitulo}>
              {historial.length} carátula(s) guardada(s)
            </Text>
          </View>
          {historial.length > 0 && (
            <TouchableOpacity onPress={manejarLimpiar}>
              <Text style={styles.limpiarTexto}>Limpiar todo</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Lista */}
      <FlatList
        data={historialAgrupado}
        renderItem={renderItem}
        keyExtractor={(item) => item.tipo === 'lote' ? item.loteId : item.id}
        contentContainerStyle={styles.listaContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refrescando}
            onRefresh={refrescar}
            tintColor={COLORES.acento}
            colors={[COLORES.acento]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="folder-open-outline" size={48} color={COLORES.bordeClaro} style={{ marginBottom: ESPACIADO.sm }} />
            <Text style={styles.emptyTitulo}>Sin historial</Text>
            <Text style={styles.emptyTexto}>
              Las carátulas que generes aparecerán aquí.
            </Text>
            <BotonAccion
              titulo="Crear primera carátula"
              onPress={() => navigation.navigate('Formulario')}
              variante="acento"
              tamano="md"
              style={{ marginTop: ESPACIADO.xl }}
            />
          </View>
        }
      />
    </View>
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
    paddingBottom: ESPACIADO.md,
  },
  headerFila: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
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
  limpiarTexto: {
    color: COLORES.error,
    fontSize: TAMANOS.sm,
    fontWeight: '600',
    marginTop: 4,
  },
  listaContainer: {
    paddingHorizontal: ESPACIADO.lg,
    paddingBottom: ESPACIADO.xxxl,
  },

  // ─── Tarjeta individual ────────────────────────────────────────────────
  card: {
    backgroundColor: COLORES.fondoCard,
    borderRadius: BORDES.lg,
    padding: ESPACIADO.lg,
    marginBottom: ESPACIADO.md,
    borderWidth: 1,
    borderColor: COLORES.borde,
  },
  cardHeader: {
    marginBottom: ESPACIADO.md,
  },
  cardInfo: {
    flex: 1,
  },
  cardNombre: {
    color: COLORES.textoBlanco,
    fontSize: TAMANOS.md,
    fontWeight: '700',
    marginBottom: 4,
  },
  cardExpediente: {
    color: COLORES.acento,
    fontSize: TAMANOS.sm,
    fontWeight: '600',
    marginBottom: 2,
  },
  cardFecha: {
    color: COLORES.textoGris,
    fontSize: TAMANOS.xs,
  },
  cardDetalles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: ESPACIADO.sm,
    marginBottom: ESPACIADO.md,
  },
  detallePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: BORDES.full,
    paddingHorizontal: ESPACIADO.md,
    paddingVertical: ESPACIADO.xs,
  },
  detalleTexto: {
    color: COLORES.textoGrisClaro,
    fontSize: TAMANOS.xs,
  },
  cardAcciones: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  // ─── Tarjeta de lote (agrupada) ────────────────────────────────────────
  loteCard: {
    backgroundColor: COLORES.fondoCard,
    borderRadius: BORDES.lg,
    marginBottom: ESPACIADO.md,
    borderWidth: 1.5,
    borderColor: COLORES.primarioMuyClaro,
    overflow: 'hidden',
  },
  loteCabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: ESPACIADO.lg,
    backgroundColor: 'rgba(42, 63, 143, 0.2)',
  },
  loteInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  loteBadge: {
    width: 36,
    height: 36,
    borderRadius: BORDES.md,
    backgroundColor: COLORES.primarioMuyClaro,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: ESPACIADO.md,
  },
  loteBadgeTexto: {
    fontSize: 18,
  },
  loteTitulo: {
    color: COLORES.textoBlanco,
    fontSize: TAMANOS.md,
    fontWeight: '700',
  },
  loteFecha: {
    color: COLORES.textoGris,
    fontSize: TAMANOS.xs,
    marginTop: 2,
  },
  loteFlecha: {
    color: COLORES.textoGris,
    fontSize: TAMANOS.sm,
    marginLeft: ESPACIADO.sm,
  },

  // Items dentro del lote
  loteListaResumen: {
    paddingHorizontal: ESPACIADO.lg,
    paddingVertical: ESPACIADO.sm,
  },
  loteItemResumen: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: ESPACIADO.sm,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  loteItemNumero: {
    color: COLORES.textoGris,
    fontSize: TAMANOS.xs,
    fontWeight: '700',
    width: 22,
  },
  loteItemNombre: {
    color: COLORES.textoBlanco,
    fontSize: TAMANOS.sm,
    fontWeight: '600',
  },
  loteItemDetalle: {
    color: COLORES.textoGris,
    fontSize: TAMANOS.xs,
    marginTop: 1,
  },
  loteItemEditarBtn: {
    width: 30,
    height: 30,
    borderRadius: BORDES.full,
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: ESPACIADO.sm,
  },
  loteItemEditarTexto: {
    fontSize: 13,
  },

  // Acciones del lote
  loteAcciones: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: ESPACIADO.lg,
    paddingTop: ESPACIADO.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
  },

  // ─── Estado vacío ──────────────────────────────────────────────────────
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: ESPACIADO.xxxl * 2,
  },
  emptyEmoji: {
    fontSize: 56,
    marginBottom: ESPACIADO.lg,
  },
  emptyTitulo: {
    color: COLORES.textoBlanco,
    fontSize: TAMANOS.lg,
    fontWeight: '600',
    marginBottom: ESPACIADO.sm,
  },
  emptyTexto: {
    color: COLORES.textoGris,
    fontSize: TAMANOS.sm,
    textAlign: 'center',
  },
});
