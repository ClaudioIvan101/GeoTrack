import { Bell, MapPinned, Plus, Ruler, Users } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Card } from '@/components/ui';
import { ActivityItem, type ActivityEntry } from './ActivityItem';
import { MetricCard } from './MetricCard';
import { colors, radius, spacing } from '@/constants/colors';

const RECENT_ACTIVITY: ActivityEntry[] = [
  {
    id: '1',
    title: 'Animal registered',
    description: 'Tag AR-24004 linked to North Paddock',
    time: '2h ago',
    badge: 'Inventory',
    tone: 'success',
  },
  {
    id: '2',
    title: 'Perimeter updated',
    description: 'La Margarita — South fence vertices adjusted',
    time: '5h ago',
    badge: 'Map',
    tone: 'default',
  },
  {
    id: '3',
    title: 'Geofence breach',
    description: 'Caravan AR-24001 left North Paddock',
    time: 'Yesterday',
    badge: 'Alert',
    tone: 'alert',
  },
  {
    id: '4',
    title: 'LoRa sensor paired',
    description: 'Sensor LORA-003 assigned to heifer AR-24003',
    time: 'Yesterday',
    badge: 'Sensor',
    tone: 'neutral',
  },
];

export function DashboardScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxl }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.eyebrow}>Estancia</Text>
            <Text style={styles.estancia}>La Margarita</Text>
          </View>
          <Pressable style={styles.bell} accessibilityLabel="Notifications">
            <Bell size={22} color={colors.text} strokeWidth={2} />
            <View style={styles.bellDot} />
          </Pressable>
        </View>

        <View style={styles.metrics}>
          <MetricCard label="Tracked Animals" value="248" icon={Users} />
          <MetricCard label="Total Hectares" value="1,240" icon={MapPinned} />
        </View>

        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actions}>
          <Button
            label="Register Animal"
            icon={Plus}
            fullWidth
            onPress={() => {}}
          />
          <Button
            label="Register Perimeter"
            variant="outline"
            icon={Ruler}
            fullWidth
            onPress={() => {}}
          />
        </View>

        <Text style={styles.sectionTitle}>Recent Activity</Text>
        <Card variant="elevated" style={styles.feed}>
          {RECENT_ACTIVITY.map((item) => (
            <ActivityItem key={item.id} {...item} />
          ))}
        </Card>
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
    paddingTop: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  headerText: { flex: 1 },
  eyebrow: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  estancia: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: -0.5,
    marginTop: spacing.xs,
  },
  bell: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    ...{
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 2,
    },
  },
  bellDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.alert,
    borderWidth: 2,
    borderColor: colors.surface,
  },
  metrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.md,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  feed: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
  },
});
