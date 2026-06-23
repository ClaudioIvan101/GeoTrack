import { useState } from 'react';
import { StyleSheet, Text, View, Pressable, FlatList, Modal, ScrollView } from 'react-native';
import { Stack, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, typography, shadow } from '@/constants/colors';
import { useAppState } from '@/state/AppContext';
import type { ResolvedAlert } from '@/types/app.types';

const TYPE_CONFIG = {
  perimetro: { color: '#D32F2F', bg: '#FFEAE8', icon: 'shield-alert-outline', label: 'Salida de Perímetro' },
  bateria: { color: '#F59E0B', bg: '#FEF3C7', icon: 'battery-alert-variant-outline', label: 'Batería Crítica' },
  veterinaria: { color: '#2563EB', bg: '#EFF6FF', icon: 'medical-bag', label: 'Alerta Sanitaria' },
  temperatura: { color: '#D32F2F', bg: '#FFEAE8', icon: 'thermometer', label: 'Fiebre detectada' },
  offline: { color: '#7D491C', bg: '#F5F0EB', icon: 'wifi-off', label: 'Dispositivo Offline' },
  inactividad: { color: '#7D491C', bg: '#F5F0EB', icon: 'clock-alert-outline', label: 'Inactividad prolongada' },
  sin_animales: { color: '#7D491C', bg: '#F5F0EB', icon: 'cow-off', label: 'Sin Animales' },
} as const;

export default function ResolvedAlertsArchiveScreen() {
  const insets = useSafeAreaInsets();
  const { resolvedAlerts } = useAppState();
  const [selectedAlert, setSelectedAlert] = useState<ResolvedAlert | null>(null);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Cabecera */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.headerBtn}>
          <MaterialCommunityIcons name="chevron-left" size={28} color="#7D491C" />
        </Pressable>
        <Text style={styles.headerTitle}>Archivo de Alertas</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Listado */}
      {resolvedAlerts.length > 0 ? (
        <FlatList
          data={resolvedAlerts}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 20 }]}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const cfg = TYPE_CONFIG[item.type] || TYPE_CONFIG.offline;
            return (
              <Pressable
                style={styles.card}
                onPress={() => setSelectedAlert(item)}
              >
                <View style={[styles.iconCircle, { backgroundColor: cfg.bg }]}>
                  <MaterialCommunityIcons name={cfg.icon as any} size={22} color={cfg.color} />
                </View>

                <View style={styles.cardInfo}>
                  <View style={styles.rowHeader}>
                    <View style={styles.caravanaBadge}>
                      <Text style={styles.caravanaText}>{item.animalId}</Text>
                    </View>
                    <Text style={styles.dateText}>{item.resolvedAt}</Text>
                  </View>

                  <Text style={styles.alertTitle}>{item.title}</Text>

                  <Text style={styles.metaText} numberOfLines={1}>
                    Resuelto: <Text style={{ color: '#166534', fontWeight: '700' }}>{item.motivoResolucion}</Text>
                    {item.notasResolucion ? ` • ${item.notasResolucion}` : ''}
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
            <MaterialCommunityIcons name="archive-check-outline" size={44} color="rgba(15, 15, 16, 0.25)" />
          </View>
          <Text style={styles.emptyTitle}>Archivo vacío</Text>
          <Text style={styles.emptyText}>
            No hay registros de alertas resueltas e históricas en el sistema.
          </Text>
        </View>
      )}

      {/* Modal de Detalle de Alerta Resuelta */}
      <Modal
        visible={selectedAlert !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedAlert(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedAlert && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Historial de Resolución</Text>
                  <Pressable onPress={() => setSelectedAlert(null)} style={styles.modalCloseBtn}>
                    <MaterialCommunityIcons name="close" size={20} color="rgba(15, 15, 16, 0.6)" />
                  </Pressable>
                </View>

                <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                  {/* Ficha Evento Original */}
                  <View style={[styles.modalSectionCard, { backgroundColor: TYPE_CONFIG[selectedAlert.type]?.bg || '#F5F5F5' }]}>
                    <View style={styles.modalAlertIconCircle}>
                      <MaterialCommunityIcons
                        name={TYPE_CONFIG[selectedAlert.type]?.icon as any || 'bell'}
                        size={24}
                        color={TYPE_CONFIG[selectedAlert.type]?.color || '#000000'}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.modalAlertName}>{selectedAlert.title}</Text>
                      <Text style={styles.modalAlertMeta}>
                        Collar: {selectedAlert.animalId} • Tipo: {TYPE_CONFIG[selectedAlert.type]?.label}
                      </Text>
                      <Text style={styles.modalAlertMeta} numberOfLines={2}>
                        Incidente: {selectedAlert.message}
                      </Text>
                    </View>
                  </View>

                  {/* Datos de Resolución */}
                  <Text style={styles.sectionLabel}>Datos de Resolución</Text>
                  <View style={styles.detailsList}>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Fecha Reporte</Text>
                      <Text style={styles.detailValue}>{selectedAlert.timestamp}</Text>
                    </View>

                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Fecha Resolución</Text>
                      <Text style={styles.detailValue}>{selectedAlert.resolvedAt}</Text>
                    </View>

                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Acción Realizada</Text>
                      <View style={styles.reasonBadge}>
                        <Text style={styles.reasonBadgeText}>
                          {selectedAlert.motivoResolucion}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Operador Firmante</Text>
                      <Text style={styles.detailValue}>{selectedAlert.firmadoPor}</Text>
                    </View>
                  </View>

                  {/* Observaciones */}
                  {selectedAlert.notasResolucion && (
                    <>
                      <Text style={styles.sectionLabel}>Notas y Observaciones</Text>
                      <View style={styles.notesBox}>
                        <Text style={styles.notesText}>{selectedAlert.notasResolucion}</Text>
                      </View>
                    </>
                  )}
                </ScrollView>

                <Pressable
                  style={styles.modalConfirmBtn}
                  onPress={() => setSelectedAlert(null)}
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
  alertTitle: {
    fontSize: 14,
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
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.05)',
    borderRadius: 16,
    padding: 12,
    gap: 12,
    marginBottom: 20,
  },
  modalAlertIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  modalAlertName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#000000',
  },
  modalAlertMeta: {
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
    backgroundColor: 'rgba(22, 101, 52, 0.08)',
  },
  reasonBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#166534',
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
