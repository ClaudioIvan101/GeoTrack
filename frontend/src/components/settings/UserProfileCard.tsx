import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radius, spacing, shadow, typography } from '@/constants/colors';
import { useAppState } from '@/state/AppContext';

export const UserProfileCard = () => {
  const { session } = useAppState();
  const initials = (session?.fullName ?? 'OP')
    .split(' ')
    .map((part) => part.slice(0, 1).toUpperCase())
    .join('')
    .slice(0, 2);

  return (
    <View style={styles.container}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initials}</Text>
      </View>
      <View>
        <Text style={styles.name}>{session?.fullName || 'Operador GeoTrack'}</Text>
        <Text style={styles.role}>Dueno de estancia - La Margarita</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: `${colors.border}55`,
    ...shadow.card,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    ...typography.bodyL,
    color: colors.white,
    fontWeight: '700',
  },
  name: {
    ...typography.bodyL,
    fontWeight: '700',
    color: colors.text,
  },
  role: {
    ...typography.bodyS,
    color: colors.textMuted,
    marginTop: 2,
  },
});
