import { StyleSheet, View, type ViewProps } from 'react-native';
import { colors, radius, shadow, spacing } from '@/constants/colors';

interface CardProps extends ViewProps {
  variant?: 'elevated' | 'flat';
}

export function Card({ style, variant = 'elevated', children, ...rest }: CardProps) {
  return (
    <View
      style={[styles.base, variant === 'elevated' && styles.elevated, style]}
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
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  elevated: {
    ...shadow.card,
  },
});
