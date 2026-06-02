import { Pressable, StyleSheet, Text, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { colors, radius, spacing, typography } from '@/constants/colors';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];
type ColorOption = 'primary' | 'brown' | 'danger' | 'info' | 'success';
type Variant = 'solid' | 'ghost' | 'outline';

interface ButtonProps extends Omit<PressableProps, 'style'> {
  label: string;
  variant?: Variant;
  color?: ColorOption;
  icon?: IconName;
  iconRight?: IconName;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}

const COLOR_MAP = {
  primary: colors.primary,
  brown: colors.brown,
  danger: colors.alert,
  info: colors.info,
  success: '#25D366', // WhatsApp green from prototype
} as const;

export function Button({
  label,
  variant = 'solid',
  color = 'primary',
  icon,
  iconRight,
  fullWidth,
  style,
  disabled,
  ...rest
}: ButtonProps) {
  const isSolid = variant === 'solid';
  const isOutline = variant === 'outline';
  const paletteColor = COLOR_MAP[color];

  const backgroundColor = isSolid ? paletteColor : 'transparent';
  const borderColor = isOutline ? (color === 'primary' ? 'rgba(125, 73, 28, 0.3)' : paletteColor) : 'transparent';
  const labelColor = isSolid ? colors.white : (color === 'primary' ? colors.primary : paletteColor);
  const iconColor = labelColor;

  return (
    <Pressable
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor,
          borderColor,
          borderWidth: isOutline ? 2 : 0,
        },
        isSolid && color === 'primary' && styles.shadowPrimary,
        isSolid && color === 'success' && styles.shadowSuccess,
        fullWidth && styles.fullWidth,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
      {...rest}
    >
      {icon && <MaterialCommunityIcons name={icon} size={18} color={iconColor} />}
      <Text style={[styles.label, { color: labelColor }]}>{label}</Text>
      {iconRight && <MaterialCommunityIcons name={iconRight} size={18} color={iconColor} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 54,
    borderRadius: 16,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
  },
  fullWidth: {
    width: '100%',
  },
  shadowPrimary: {
    shadowColor: '#7D491C',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 4,
  },
  shadowSuccess: {
    shadowColor: '#25D366',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  disabled: {
    opacity: 0.5,
  },
});
