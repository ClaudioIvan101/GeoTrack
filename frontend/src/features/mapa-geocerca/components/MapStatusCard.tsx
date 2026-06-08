import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, radius, shadow } from '@/constants/colors';
import { MapAnimal } from '../hooks/useMapData';

interface MapStatusCardProps {
  stats: MapAnimal[];
}

export const MapStatusCard = ({ stats }: MapStatusCardProps) => {
  const counts = {
    ok: stats.filter((animal) => animal.estado === 'ok').length,
    alerta: stats.filter((animal) => animal.estado === 'alerta').length,
    atencion: stats.filter((animal) => animal.estado === 'sin_senal' || animal.estado === 'bateria').length,
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Estado del campo</Text>
      <View style={styles.grid}>
        <View style={styles.stat}>
          <View style={[styles.dot, { backgroundColor: colors.success }]} />
          <Text style={styles.count}>{counts.ok}</Text>
          <Text style={styles.label}>En orden</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.stat}>
          <View style={[styles.dot, { backgroundColor: colors.alert }]} />
          <Text style={styles.count}>{counts.alerta}</Text>
          <Text style={styles.label}>Revision</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.stat}>
          <View style={[styles.dot, { backgroundColor: colors.warning }]} />
          <Text style={styles.count}>{counts.atencion}</Text>
          <Text style={styles.label}>Atencion</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 30,
    left: spacing.lg,
    right: spacing.lg,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: radius.lg,
    ...shadow.card,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  grid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stat: {
    alignItems: 'flex-start',
    flex: 1,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: 4,
  },
  count: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
  },
  label: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 2,
  },
  divider: {
    width: 1,
    height: 30,
    backgroundColor: colors.border,
    marginHorizontal: spacing.sm,
  },
});
