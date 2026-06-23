import { useState } from 'react';
import { StyleSheet, Text, View, Pressable, FlatList, Modal, ScrollView } from 'react-native';
import { Stack, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, typography, shadow } from '@/constants/colors';
import { useAppState, type Baja } from '@/state/AppContext';

const MOTIVOS_CFG = {
  muerte: { label: 'Muerte', icon: 'skull', color: '#B71C1C', bg: '#FFEAE8' },
  venta: { label: 'Venta', icon: 'storefront', color: '#1B5E20', bg: '#EAF5EB' },
  perdida: { label: 'Pérdida', icon: 'map-marker-off', color: '#E65100', bg: '#FFF3E0' },
  retiro: { label: 'Retiro Interno', icon: 'logout-variant', color: '#37474F', bg: '#ECEFF1' },
} as const;

export default function HistoryBajasScreen() {
  const insets = useSafeAreaInsets();
  const { bajas } = useAppState();
  const [selectedBaja, setSelectedBaja] = useState<Baja | null>(null);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Cabecera */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.headerBtn}>
          <MaterialCommunityIcons name="chevron-left" size={28} color="#7D491C" />
        </Pressable>
        <Text style={styles.headerTitle}>Historial de Bajas</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Listado */}
      {bajas.length > 0 ? (
        <FlatList
          data={bajas}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 20 }]}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const cfg = MOTIVOS_CFG[item.motivo] || MOTIVOS_CFG.retiro;
            return (
              <Pressable
                style={styles.card}
                onPress={() => setSelectedBaja(item)}
              >
                <View style={[styles.iconCircle, { backgroundColor: cfg.bg }]}>
                  <MaterialCommunityIcons name={cfg.icon as any} size={22} color={cfg.color} />
                </View>
                
                <View style={styles.cardInfo}>
                  <View style={styles.rowHeader}>
                    <View style={styles.caravanaBadge}>
                      <Text style={styles.caravanaText}>{item.caravana}</Text>
                    </View>
                    <Text style={styles.dateText}>{item.fecha}</Text>
                  </View>
                  
                  <Text style={styles.animalName}>{item.nombre}</Text>
                  
                  <Text style={styles.metaText}>
                    Motivo: <Text style={{ color: cfg.color, fontWeight: '700' }}>{cfg.label}</Text>
                    {item.causaEspecifica && ` • ${item.causaEspecifica}`}
                    {item.destino && ` • ${item.destino}`}
                  </Text>
                </View>
                
                <MaterialCommunityIcons name="chevron-right" size={20} color="rgba(15, 15, 16, 0.3)" />
              </Pressable>
            );
          }}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconCircle}>
            <MaterialCommunityIcons name="archive-outline" size={44} color="rgba(15, 15, 16, 0.25)" />
          </View>
          <Text style={styles.emptyTitle}>Sin bajas registradas</Text>
          <Text style={styles.emptyText}>
            No se han registrado decesos, ventas o retiros de ganado en este establecimiento.
          </Text>
        </View>
      )}

      {/* Modal de Detalle */}
      <Modal
        visible={selectedBaja !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedBaja(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedBaja && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Detalle de la Baja</Text>
                  <Pressable onPress={() => setSelectedBaja(null)} style={styles.modalCloseBtn}>
                    <MaterialCommunityIcons name="close" size={20} color="rgba(15, 15, 16, 0.6)" />
                  </Pressable>
                </View>

                <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                  {/* Ficha Animal */}
                  <View style={styles.modalSectionCard}>
                    <View style={styles.modalAnimalIconCircle}>
                      <MaterialCommunityIcons name="cow" size={24} color="#7D491C" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.modalAnimalName}>{selectedBaja.nombre}</Text>
                      <Text style={styles.modalAnimalMeta}>
                        Caravana: {selectedBaja.caravana} • Raza: {selectedBaja.raza}
                      </Text>
                      <Text style={styles.modalAnimalMeta}>
                        Categoría: {selectedBaja.categoria} {selectedBaja.lote ? `• Lote: ${selectedBaja.lote}` : ''}
                      </Text>
                    </View>
                  </View>

                  {/* Datos del Evento */}
                  <Text style={styles.sectionLabel}>Datos de la Baja</Text>
                  <View style={styles.detailsList}>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Fecha del Evento</Text>
                      <Text style={styles.detailValue}>{selectedBaja.fecha}</Text>
                    </View>

                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Motivo Principal</Text>
                      <View style={[styles.reasonBadge, { backgroundColor: MOTIVOS_CFG[selectedBaja.motivo]?.bg }]}>
                        <Text style={[styles.reasonBadgeText, { color: MOTIVOS_CFG[selectedBaja.motivo]?.color }]}>
                          {MOTIVOS_CFG[selectedBaja.motivo]?.label}
                        </Text>
                      </View>
                    </View>

                    {selectedBaja.causaEspecifica && (
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Causa Específica</Text>
                        <Text style={styles.detailValue}>{selectedBaja.causaEspecifica}</Text>
                      </View>
                    )}

                    {selectedBaja.destino && (
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Destino / Comprador</Text>
                        <Text style={styles.detailValue}>{selectedBaja.destino}</Text>
                      </View>
                    )}

                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Collar Sensor LoRa</Text>
                      <Text style={styles.detailValue}>
                        {selectedBaja.collarId ? `${selectedBaja.collarId} (Liberado)` : 'No asociado'}
                      </Text>
                    </View>
                  </View>

                  {/* Notas */}
                  {selectedBaja.notas && (
                    <>
                      <Text style={styles.sectionLabel}>Notas del Responsable</Text>
                      <View style={styles.notesBox}>
                        <Text style={styles.notesText}>{selectedBaja.notes}</Text>
                      </View>
                    </>
                  )}
                </ScrollView>

                <Pressable
                  style={styles.modalConfirmBtn}
                  onPress={() => setSelectedBaja(null)}
                >
                  <Text style={styles.modalConfirmText}>Entendido</Text>
                </Pressable>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(6, 35, 34, 0.08)',
  },
  headerBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -8,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000000',
  },
  headerSpacer: {
    width: 44,
  },
  list: {
    padding: 16,
    gap: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.06)',
    borderRadius: 16,
    padding: 14,
    gap: 12,
    ...shadow.card,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardInfo: {
    flex: 1,
  },
  rowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  caravanaBadge: {
    backgroundColor: '#E5E7EB',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  caravanaText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#374151',
  },
  dateText: {
    fontSize: 11,
    color: 'rgba(15, 15, 16, 0.45)',
    fontWeight: '600',
  },
  animalName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 4,
  },
  metaText: {
    fontSize: 12,
    color: 'rgba(15, 15, 16, 0.5)',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyIconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.05)',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#000000',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: 'rgba(15, 15, 16, 0.5)',
    textAlign: 'center',
    lineHeight: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 15, 16, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    width: '100%',
    maxHeight: '80%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#000000',
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalScroll: {
    flexGrow: 0,
  },
  modalSectionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(125, 73, 28, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(125, 73, 28, 0.1)',
    borderRadius: 16,
    padding: 12,
    gap: 12,
    marginBottom: 20,
  },
  modalAnimalIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: 'rgba(125, 73, 28, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalAnimalName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#7D491C',
  },
  modalAnimalMeta: {
    fontSize: 12,
    color: 'rgba(15, 15, 16, 0.6)',
    marginTop: 2,
    fontWeight: '500',
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(15, 15, 16, 0.45)',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  detailsList: {
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.06)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginBottom: 20,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(6, 35, 34, 0.05)',
  },
  detailLabel: {
    fontSize: 13,
    color: 'rgba(15, 15, 16, 0.55)',
    fontWeight: '600',
  },
  detailValue: {
    fontSize: 13,
    color: '#000000',
    fontWeight: '700',
  },
  reasonBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  reasonBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  notesBox: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.06)',
    padding: 14,
    marginBottom: 10,
  },
  notesText: {
    fontSize: 13,
    color: 'rgba(15, 15, 16, 0.7)',
    lineHeight: 18,
    fontStyle: 'italic',
  },
  modalConfirmBtn: {
    height: 48,
    backgroundColor: '#7D491C',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  modalConfirmText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
