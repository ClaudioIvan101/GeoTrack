import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Stack, router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, typography } from '@/constants/colors';
import { Button, ConfirmModal } from '@/components/ui';
import { useAppState } from '@/state/AppContext';
import type { AppAlertType } from '@/types/app.types';

const FILTERS: Array<{ label: string; value: AppAlertType | null }> = [
  { label: 'Todas', value: null },
  { label: 'Perímetro', value: 'perimetro' },
  { label: 'Batería', value: 'bateria' },
  { label: 'Sin senal', value: 'offline' },
  { label: 'Veterinaria', value: 'veterinaria' },
];

const TYPE_CONFIG: Record<AppAlertType, { color: string; bg: string; border: string; icon: string; label: string }> = {
  perimetro: {
    color: '#D32F2F',
    bg: '#FFEAE8',
    border: '#D32F2F',
    icon: 'shield-alert-outline',
    label: 'Perímetro',
  },
  bateria: {
    color: '#F59E0B',
    bg: '#FEF3C7',
    border: '#F59E0B',
    icon: 'battery-alert-variant-outline',
    label: 'Batería',
  },
  veterinaria: {
    color: '#2563EB',
    bg: '#EFF6FF',
    border: '#2563EB',
    icon: 'medical-bag',
    label: 'Veterinaria',
  },
  temperatura: {
    color: '#D32F2F',
    bg: '#FFEAE8',
    border: '#D32F2F',
    icon: 'thermometer',
    label: 'Temperatura',
  },
  offline: {
    color: '#7D491C',
    bg: '#F5F0EB',
    border: '#7D491C',
    icon: 'wifi-off',
    label: 'Sin señal',
  },
  inactividad: {
    color: '#7D491C',
    bg: '#F5F0EB',
    border: '#7D491C',
    icon: 'clock-alert-outline',
    label: 'Inactividad',
  },
  sin_animales: {
    color: '#7D491C',
    bg: '#F5F0EB',
    border: '#7D491C',
    icon: 'cow-off',
    label: 'Sin animales',
  },
};

export default function AlertsScreen() {
  const { alerts, markAllAlertsRead, markAlertRead } = useAppState();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<AppAlertType | null>(null);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [confirmMarkAllOpen, setConfirmMarkAllOpen] = useState(false);

  const filtered = useMemo(() => {
    return alerts.filter((item) => {
      const matchType = filter ? item.type === filter : true;
      const matchUnread = unreadOnly ? !item.read : true;
      const term = search.toLowerCase();
      const matchSearch =
        item.title.toLowerCase().includes(term) ||
        item.animalId.toLowerCase().includes(term) ||
        item.message.toLowerCase().includes(term);
      return matchType && matchUnread && matchSearch;
    });
  }, [alerts, filter, unreadOnly, search]);

  const unreadCount = alerts.filter((item) => !item.read).length;

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Alertas</Text>
          <Text style={styles.subtitle}>
            {unreadCount > 0 ? `${unreadCount} sin revisar` : 'Todo al día'}
          </Text>
        </View>
        <View style={styles.headerActions}>
          <Pressable
            style={styles.archiveBtn}
            onPress={() => router.push('/alerts/archive')}
          >
            <MaterialCommunityIcons name="archive-check-outline" size={20} color="#7D491C" />
            <Text style={styles.archiveBtnText}>Archivo</Text>
          </Pressable>
          <Pressable
            style={[styles.filterToggleBtn, unreadOnly && styles.filterToggleBtnActive]}
            onPress={() => setUnreadOnly((prev) => !prev)}
          >
            <MaterialCommunityIcons
              name="filter-variant"
              size={16}
              color={unreadOnly ? '#FFFFFF' : '#7D491C'}
            />
            <Text style={[styles.filterToggleBtnText, unreadOnly && styles.filterToggleBtnTextActive]}>
              {unreadOnly ? 'Todas' : 'Sin leer'}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Legend Row */}
      <View style={styles.legendRow}>
        {(['perimetro', 'bateria', 'offline'] as AppAlertType[]).map((type) => {
          const cfg = TYPE_CONFIG[type];
          return (
            <View
              key={type}
              style={[
                styles.legendPill,
                { backgroundColor: cfg.bg, borderColor: `${cfg.color}30` },
              ]}
            >
              <View style={[styles.legendDot, { backgroundColor: cfg.color }]} />
              <Text style={[styles.legendText, { color: cfg.color }]}>{cfg.label}</Text>
            </View>
          );
        })}
      </View>

      {/* Search Bar */}
      <View style={styles.searchWrap}>
        <MaterialCommunityIcons name="magnify" size={20} color="rgba(125, 73, 28, 0.5)" />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar alertas..."
          placeholderTextColor="rgba(125, 73, 28, 0.4)"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Categories horizontal scroll filter */}
      <View style={styles.tabsContainer}>
        <FlatList
          horizontal
          data={FILTERS}
          keyExtractor={(item) => `${item.value ?? 'all'}`}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersList}
          renderItem={({ item }) => {
            const active = filter === item.value;
            return (
              <Pressable
                onPress={() => setFilter(item.value)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{item.label}</Text>
              </Pressable>
            );
          }}
        />
      </View>

      {/* Bulk action row */}
      {unreadCount > 0 && (
        <View style={styles.bulkActionRow}>
          <Button
            label="Marcar todas como leídas"
            variant="ghost"
            icon="check-all"
            onPress={() => setConfirmMarkAllOpen(true)}
            fullWidth
            style={styles.bulkBtn}
          />
        </View>
      )}

      {/* Alerts List */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const cfg = TYPE_CONFIG[item.type];
          const opacity = item.read ? 0.65 : 1;

          return (
            <Pressable
              onPress={() => router.push({ pathname: '/alerts/active/[id]', params: { id: item.id } })}
              style={[
                styles.alertCard,
                {
                  backgroundColor: item.read ? '#F5F5F5' : cfg.bg,
                  borderLeftColor: cfg.border,
                  borderColor: `${cfg.border}25`,
                  opacity,
                },
              ]}
            >
              {/* Top Row */}
              <View style={styles.cardTopRow}>
                <View style={styles.cardHeaderLeft}>
                  <View style={[styles.cardIconCircle, { backgroundColor: `${cfg.color}18` }]}>
                    <MaterialCommunityIcons name={cfg.icon as any} size={20} color={cfg.color} />
                  </View>
                  <View style={styles.cardHeaderTexts}>
                    <Text style={styles.cardAnimalTitle}>{item.title}</Text>
                    <Text style={[styles.cardCollarId, { color: cfg.color }]}>{item.animalId}</Text>
                  </View>
                </View>
                {!item.read && <View style={[styles.unreadDot, { backgroundColor: cfg.color }]} />}
              </View>

              {/* Message */}
              <Text style={styles.cardMessage}>{item.message}</Text>

              {/* Actions Grid */}
              <View style={styles.cardActionsRow}>
                {item.type !== 'veterinaria' && item.type !== 'sin_animales' ? (
                  <>
                    <Pressable
                      style={[styles.actionBtnSolid, { backgroundColor: cfg.color }]}
                      onPress={() => router.push('/map')}
                    >
                      <MaterialCommunityIcons name="map-marker" size={14} color="#FFFFFF" />
                      <Text style={styles.actionBtnSolidText}>Ver en mapa</Text>
                    </Pressable>

                    <Pressable
                      style={[styles.actionBtnOutline, { borderColor: `${cfg.color}40` }]}
                      onPress={() => router.push({ pathname: '/alerts/active/[id]', params: { id: item.id } })}
                    >
                      <Text style={[styles.actionBtnOutlineText, { color: cfg.color }]}>Ver detalles</Text>
                      <MaterialCommunityIcons name="chevron-right" size={14} color={cfg.color} />
                    </Pressable>
                  </>
                ) : (
                  <Pressable
                    style={[styles.actionBtnOutline, styles.colSpan2, { borderColor: `${cfg.color}40` }]}
                    onPress={() => router.push('/inventory/new')}
                  >
                    <Text style={[styles.actionBtnOutlineText, { color: cfg.color }]}>
                      {item.type === 'sin_animales' ? 'Registrar animal' : 'Ver calendario'}
                    </Text>
                    <MaterialCommunityIcons name="chevron-right" size={14} color={cfg.color} />
                  </Pressable>
                )}
              </View>

              {/* Timestamp */}
              <Text style={styles.cardTimestamp}>{item.timestamp}</Text>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
              <MaterialCommunityIcons name="bell-off" size={28} color="rgba(125, 73, 28, 0.3)" />
            </View>
            <Text style={styles.emptyTitle}>No hay alertas</Text>
            <Text style={styles.emptyText}>
              {unreadOnly ? 'Todas las alertas han sido revisadas.' : 'Sin novedades en el sistema.'}
            </Text>
          </View>
        }
      />

      <ConfirmModal
        visible={confirmMarkAllOpen}
        title="Marcar todo como leído"
        description="Esta acción marcará todas las alertas como revisadas."
        confirmLabel="Confirmar"
        cancelLabel="Cancelar"
        onCancel={() => setConfirmMarkAllOpen(false)}
        onConfirm={() => {
          setConfirmMarkAllOpen(false);
          void markAllAlertsRead();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  archiveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 40,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: 'rgba(125, 73, 28, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(125, 73, 28, 0.15)',
    gap: 4,
  },
  archiveBtnText: {
    color: '#7D491C',
    fontSize: 13,
    fontWeight: '700',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#010005',
  },
  subtitle: {
    fontSize: 14,
    color: '#7D491C',
    fontWeight: '600',
    marginTop: 2,
  },
  filterToggleBtn: {
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(125, 73, 28, 0.3)',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  filterToggleBtnActive: {
    backgroundColor: '#166534',
    borderColor: '#166534',
  },
  filterToggleBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#7D491C',
  },
  filterToggleBtnTextActive: {
    color: '#FFFFFF',
  },
  legendRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  legendPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 11,
    fontWeight: '700',
  },
  searchWrap: {
    height: 48,
    backgroundColor: '#F2F2F2',
    borderWidth: 1,
    borderColor: 'rgba(125, 73, 28, 0.15)',
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    marginLeft: 8,
    color: '#010005',
    fontWeight: '500',
  },
  tabsContainer: {
    marginBottom: 16,
  },
  filtersList: {
    gap: 8,
  },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'rgba(125, 73, 28, 0.3)',
    backgroundColor: '#FFFFFF',
  },
  chipActive: {
    borderColor: '#7D491C',
    backgroundColor: 'rgba(125, 73, 28, 0.08)',
  },
  chipText: {
    fontSize: 12,
    color: 'rgba(15, 15, 16, 0.6)',
    fontWeight: '700',
  },
  chipTextActive: {
    color: '#7D491C',
  },
  bulkActionRow: {
    marginBottom: 16,
  },
  bulkBtn: {
    minHeight: 44,
  },
  list: {
    paddingBottom: 110,
    gap: 12,
  },
  alertCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderLeftWidth: 4,
    padding: 16,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  cardIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardHeaderTexts: {
    flex: 1,
  },
  cardAnimalTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#010005',
  },
  cardCollarId: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 4,
  },
  cardMessage: {
    fontSize: 13,
    fontWeight: '700',
    color: '#010005',
    marginBottom: 14,
  },
  cardActionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  actionBtnSolid: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    elevation: 1,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  actionBtnSolidText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  actionBtnOutline: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    borderWidth: 2,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  colSpan2: {
    flex: 2,
  },
  actionBtnOutlineText: {
    fontSize: 12,
    fontWeight: '700',
  },
  cardTimestamp: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(125, 73, 28, 0.7)',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F2F2F2',
    borderWidth: 1,
    borderColor: 'rgba(125, 73, 28, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#010005',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#7D491C',
    fontWeight: '600',
  },
});
