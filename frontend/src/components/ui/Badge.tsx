import { StyleSheet, Text, View, type ViewProps } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, radius, spacing } from '@/constants/colors';

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

interface BadgeProps extends ViewProps {
  label: string;
  icon?: IconName;
  variant?: 'soft';
  color?: string;
}

export function Badge({ label, icon, variant, color = colors.primary, style, ...rest }: BadgeProps) {
  const backgroundColor = variant === 'soft' ? `${color}2A` : color;
  const textColor = variant === 'soft' ? color : colors.white;

  return (
    <View style={[styles.base, { backgroundColor }, style]} {...rest}>
      {icon && <MaterialCommunityIcons name={icon} size={14} color={textColor} />}
      <Text style={[styles.text, { color: textColor }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
});
