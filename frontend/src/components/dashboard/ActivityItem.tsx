import { StyleSheet, Text, View } from 'react-native';
import { Badge } from '@/components/ui';
import { colors, radius, spacing } from '@/constants/colors';

export interface ActivityEntry {
  id: string;
  title: string;
  description: string;
  time: string;
  badge: string;
  tone: 'default' | 'alert' | 'success' | 'neutral';
}

export function ActivityItem({ title, description, time, badge, tone }: ActivityEntry) {
  return (
    <View style={styles.row}>
      <View style={styles.dot} />
      <View style={styles.body}>
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          <Text style={styles.time}>{time}</Text>
        </View>
        <Text style={styles.description} numberOfLines={2}>
          {description}
        </Text>
        <Badge label={badge} tone={tone} style={styles.badge} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    marginTop: 6,
  },
  body: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.text },
  time: { fontSize: 11, color: colors.textMuted },
  description: { fontSize: 13, color: colors.textMuted, marginTop: spacing.xs, lineHeight: 18 },
  badge: { marginTop: spacing.sm },
});
