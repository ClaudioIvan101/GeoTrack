import { StyleSheet, View, type ViewProps } from 'react-native';
import { colors, radius, shadow, spacing } from '@/constants/colors';

interface CardProps extends ViewProps {
  variant?: 'elevated' | 'flat' | 'critical';
}

export function Card({ style, variant = 'elevated', children, ...rest }: CardProps) {
  return (
    <View
      style={[
        styles.base,
        variant === 'elevated' && styles.elevated,
        variant === 'critical' && styles.critical,
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: `${colors.border}66`,
    padding: spacing.md,
  },
  elevated: {
    ...shadow.card,
  },
  critical: {
    borderColor: colors.alert,
    backgroundColor: colors.alertSoft,
  },
});
