import { StyleSheet, Text, View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { Card } from '@/components/ui';
import { colors, spacing } from '@/constants/colors';

interface MetricCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  accent?: 'primary' | 'alert';
}

export function MetricCard({ label, value, icon: Icon, accent = 'primary' }: MetricCardProps) {
  const iconColor = accent === 'alert' ? colors.alert : colors.primary;

  return (
    <Card style={styles.card}>
      <View style={[styles.iconWrap, accent === 'alert' && styles.iconWrapAlert]}>
        <Icon size={22} color={iconColor} strokeWidth={2} />
      </View>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, minWidth: '46%' },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.primary + '18',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  iconWrapAlert: { backgroundColor: colors.alertSoft },
  value: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.5,
  },
  label: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: spacing.xs,
    fontWeight: '500',
  },
});
