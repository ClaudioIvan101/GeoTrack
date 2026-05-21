import {
  Bell,
  MapPin,
  ShieldAlert,
  Battery,
  Wifi,
  Activity,
} from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { ActivityItem, type ActivityEntry } from './ActivityItem';
import { LocationSelector } from './LocationSelector';
import { MetricCard } from './MetricCard';
import { StatusSummary, type StatusItem } from './StatusSummary';
import { colors, radius, spacing } from '@/constants/colors';

const STATUS_SUMMARY: StatusItem[] = [
  { id: 'ok', label: 'En orden', value: '118', variant: 'default' },
  { id: 'alerts', label: 'Alertas', value: '2', variant: 'alert' },
  { id: 'offline', label: 'Sin señal', value: '4', variant: 'neutral' },
];

const RECENT_ACTIVITY: ActivityEntry[] = [
  {
    id: '1',
    title: 'SF-323 fuera del perímetro',
    subtitle: 'Hace 15 min',
    tone: 'alert',
    icon: ShieldAlert,
  },
  {
    id: '2',
    title: 'TAG-4094 batería crítica: 12%',
    subtitle: 'Hace 1 hora',
    tone: 'warning',
    icon: Battery,
  },
  {
    id: '3',
    title: 'Vacunación antiparasitaria — mañana',
    subtitle: 'Recordatorio',
    tone: 'info',
    icon: Wifi,
  },
];

export function DashboardScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <LocationSelector label="Estancia La Margarita" />
          <Pressable style={styles.bell} accessibilityLabel="Notificaciones">
            <Bell size={22} color={colors.text} strokeWidth={2} />
            <View style={styles.bellDot} />
          </Pressable>
        </View>

        <View style={styles.metrics}>
          <MetricCard label="Animales rastreados" value="124" icon={Activity} />
          <MetricCard label="Hectáreas totales" value="850" icon={MapPin} />
        </View>

        <View style={styles.actions}>
          <Button
            label="Registrar Animal"
            icon="plus"
            fullWidth
            onPress={() => router.push('/inventory/new')}
          />
          <Button
            label="Registrar Perímetro"
            icon="map-outline"
            fullWidth
            onPress={() => router.push('/map')}
          />
        </View>

        <StatusSummary items={STATUS_SUMMARY} />

        <Text style={styles.sectionTitle}>Actividad reciente</Text>
        <View style={styles.feed}>
          {RECENT_ACTIVITY.map((item) => (
            <ActivityItem key={item.id} {...item} />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  bell: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  bellDot: {
    position: 'absolute',
    top: 11,
    right: 12,
    width: 9,
    height: 9,
    borderRadius: radius.full,
    backgroundColor: colors.alert,
    borderWidth: 2,
    borderColor: colors.surface,
  },
  metrics: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.md,
  },
  feed: {
    gap: spacing.sm,
  },
});
