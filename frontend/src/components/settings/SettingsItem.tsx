import React from 'react';
import { View, Text, StyleSheet, Switch, Pressable } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, radius, spacing, typography } from '@/constants/colors';

type SettingsItemProps = {
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  label: string;
  description?: string;
  type: 'navigation' | 'toggle';
  value?: boolean;
  onValueChange?: (value: boolean) => void;
  onPress?: () => void;
};

export const SettingsItem = ({
  icon,
  label,
  description,
  type,
  value,
  onValueChange,
  onPress,
}: SettingsItemProps) => {
  return (
    <Pressable style={({ pressed }) => [styles.container, pressed && type === 'navigation' && styles.pressed]} onPress={type === 'navigation' ? onPress : undefined}>
      <View style={styles.iconContainer}>
        <MaterialCommunityIcons name={icon} size={20} color={colors.brown} />
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.label}>{label}</Text>
        {description && <Text style={styles.description}>{description}</Text>}
      </View>
      {type === 'navigation' && (
        <MaterialCommunityIcons name="chevron-right" size={24} color={colors.textMuted} />
      )}
      {type === 'toggle' && (
        <Switch
          value={value}
          onValueChange={onValueChange}
          trackColor={{ false: colors.surfaceMuted, true: colors.primary }}
          thumbColor={colors.white}
          ios_backgroundColor={colors.surfaceMuted}
        />
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  pressed: {
    opacity: 0.85,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  textContainer: {
    flex: 1,
  },
  label: {
    ...typography.bodyL,
    fontWeight: '700',
    color: colors.text,
  },
  description: {
    ...typography.bodyS,
    color: colors.textMuted,
    marginTop: 2,
  },
});
