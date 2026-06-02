import { StyleSheet, Text, View, type ViewProps } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { colors, radius, spacing, typography } from '@/constants/colors';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

interface BadgeProps extends ViewProps {
  label: string;
  icon?: IconName;
  variant?: 'soft' | 'solid';
  color?: string;
}

export function Badge({ label, icon, variant = 'soft', color = colors.primary, style, ...rest }: BadgeProps) {
  const isSoft = variant === 'soft';
  return (
    <View
      style={[
        styles.base,
        {
          backgroundColor: isSoft ? `${color}22` : color,
        },
        style,
      ]}
      {...rest}
    >
      {icon && <MaterialCommunityIcons name={icon} size={14} color={isSoft ? color : colors.white} />}
      <Text style={[styles.text, { color: isSoft ? color : colors.white }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.full,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    gap: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  text: {
    ...typography.bodyS,
    fontWeight: '700',
  },
});
