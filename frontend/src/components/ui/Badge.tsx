import { StyleSheet, Text, View, type ViewProps } from 'react-native';
import { colors, radius, spacing } from '@/constants/colors';

interface BadgeProps extends ViewProps {
  label: string;
  tone?: 'default' | 'alert' | 'success' | 'neutral';
}

export function Badge({ label, tone = 'default', style, ...rest }: BadgeProps) {
  return (
    <View style={[styles.base, styles[tone], style]} {...rest}>
      <Text style={[styles.text, styles[`${tone}Text` as keyof typeof styles]]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },
  default: { backgroundColor: colors.primaryLight + '22' },
  alert: { backgroundColor: colors.alertSoft },
  success: { backgroundColor: '#E2EFE6' },
  neutral: { backgroundColor: colors.surfaceMuted },
  text: { fontSize: 11, fontWeight: '600' },
  defaultText: { color: colors.primary },
  alertText: { color: colors.alert },
  successText: { color: colors.success },
  neutralText: { color: colors.textMuted },
});
