import {
  Pressable,
  StyleSheet,
  Text,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, radius, spacing } from '@/constants/colors';

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

interface ButtonProps extends Omit<PressableProps, 'style'> {
  label: string;
  variant?: 'solid' | 'ghost' | 'outline';
  color?: 'primary' | 'brown';
  icon?: IconName;
  iconRight?: IconName;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Button({
  label,
  variant = 'solid',
  color = 'primary',
  icon,
  iconRight,
  fullWidth,
  style,
  ...rest
}: ButtonProps) {
  const isSolid = variant === 'solid';
  const isOutline = variant === 'outline';
  const buttonColor = colors[color] || colors.primary;

  const containerStyle = [
    styles.base,
    { 
      backgroundColor: isSolid ? buttonColor : 'transparent',
      borderWidth: isOutline ? 1 : 0,
      borderColor: isOutline ? colors.border : 'transparent',
    },
    fullWidth && styles.fullWidth,
    style,
  ];

  const labelStyle = [
    styles.label, 
    { color: isSolid ? colors.white : colors.text }
  ];

  const iconColor = isSolid ? colors.white : colors.textMuted;

  return (
    <Pressable style={({ pressed }) => [containerStyle, pressed && styles.pressed]} {...rest}>
      {icon && <MaterialCommunityIcons name={icon} size={18} color={iconColor} />}
      <Text style={labelStyle}>{label}</Text>
      {iconRight && <MaterialCommunityIcons name={iconRight} size={18} color={iconColor} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    minHeight: 44,
  },
  fullWidth: { flex: 1 },
  pressed: { opacity: 0.8 },
  label: { fontSize: 14, fontWeight: '600' },
});
