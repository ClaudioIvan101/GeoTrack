import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Animal } from '../types/animal.types';
import { colors, radius, spacing } from '@/constants/colors';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface AnimalCardProps {
  animal: Animal;
}

const getBatteryStatusColor = (level: number) => {
  if (level < 20) return colors.scarlet;
  if (level < 60) return colors.goldenrod;
  return colors.emerald;
};

export function AnimalCard({ animal }: AnimalCardProps) {
  const batteryColor = getBatteryStatusColor(animal.bateria);

  return (
    <View style={[styles.card, { borderLeftColor: batteryColor }]}>
      <View style={styles.header}>
        <View style={styles.icon}>
          <MaterialCommunityIcons name="paw" size={24} color={colors.brown} />
        </View>
        <View style={styles.title}>
          <Text style={styles.name}>{animal.nombre}</Text>
          <Text style={styles.id}>{animal.caravana}</Text>
        </View>
        <Badge
          label={`${animal.bateria}%`}
          icon="battery"
          color={batteryColor}
          variant="soft"
        />
      </View>
      <View style={styles.actions}>
        <Button
          label="Ver en mapa"
          variant="solid"
          color="brown"
          icon="map-marker-outline"
          onPress={() => router.push('/map' as any)}
        />
        <Button
          label="Ver detalle"
          variant="ghost"
          color="brown"
          iconRight="chevron-right"
          onPress={() => router.push(`/inventory/${animal.id}`)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderLeftWidth: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  icon: {
    backgroundColor: colors.stone,
    borderRadius: radius.full,
    padding: spacing.sm,
    marginRight: spacing.md,
  },
  title: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  id: {
    fontSize: 14,
    color: colors.textMuted,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
});
