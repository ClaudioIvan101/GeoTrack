import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { colors, radius, spacing } from '@/constants/colors';
import { AlertaTipo } from '../types/alerta.types';

interface FilterChipProps {
  tipo: AlertaTipo;
  label: string;
  onPress: () => void;
  isActive: boolean;
}

const chipStyles = {
  perimetro: {
    bg: colors.alertSoft,
    border: colors.alertBorder,
    dot: colors.alert,
  },
  bateria: {
    bg: colors.warningSoft,
    border: colors.warningBorder,
    dot: colors.warning,
  },
  veterinaria: {
    bg: colors.infoSoft,
    border: colors.infoBorder,
    dot: colors.info,
  },
  geocerca: {
    bg: colors.alertSoft,
    border: colors.alertBorder,
    dot: colors.alert,
  },
  sensor: {
    bg: colors.warningSoft,
    border: colors.warningBorder,
    dot: colors.warning,
  },
};

export const FilterChip = ({ tipo, label, onPress, isActive }: FilterChipProps) => {
  const styles = chipStyles[tipo];
  return (
    <Pressable onPress={onPress} style={[chip.container, { backgroundColor: styles.bg, borderColor: isActive ? styles.border : 'transparent' }]}>
      <View style={[chip.dot, { backgroundColor: styles.dot }]} />
      <Text style={chip.label}>{label}</Text>
    </Pressable>
  );
};

const chip = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    marginRight: spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.sm,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
});
