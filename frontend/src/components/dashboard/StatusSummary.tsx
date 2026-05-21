import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/constants/colors';

export interface StatusItem {
  id: string;
  label: string;
  value: string;
  variant: 'default' | 'alert' | 'neutral';
}

interface StatusSummaryProps {
  items: StatusItem[];
}

export function StatusSummary({ items }: StatusSummaryProps) {
  return (
    <View style={styles.row}>
      {items.map((item) => (
        <View
          key={item.id}
          style={[
            styles.card,
            item.variant === 'alert' && styles.cardAlert,
          ]}
        >
          <Text
            style={[
              styles.value,
              item.variant === 'alert' && styles.valueAlert,
            ]}
          >
            {item.value}
          </Text>
          <Text
            style={[
              styles.label,
              item.variant === 'alert' && styles.labelAlert,
            ]}
          >
            {item.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
  },
  cardAlert: {
    backgroundColor: colors.alertSoft,
    borderColor: colors.alertBorder,
  },
  value: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
  },
  valueAlert: {
    color: colors.alert,
  },
  label: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: spacing.xs,
    fontWeight: '500',
  },
  labelAlert: {
    color: colors.alert,
  },
});
