import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors, spacing, radius } from '@/constants/colors';
import type { PinConEstado } from '../hooks/useLoRaTracking';
import type { Potrero } from '../types/mapa.types';

interface MapaInteractivoProps {
  potrero: Potrero;
  pines: PinConEstado[];
  cargando?: boolean;
}

/** Vista de mapa simplificada (telemetría LoRa sin dependencia nativa de mapas aún) */
export function MapaInteractivo({ potrero, pines, cargando }: MapaInteractivoProps) {
  if (cargando) {
    return (
      <View style={styles.mapa}>
        <ActivityIndicator color={colors.wheatGold} size="large" />
      </View>
    );
  }

  return (
    <View style={styles.mapa}>
      <View style={styles.potrero}>
        <Text style={styles.potreroNombre}>{potrero.nombre}</Text>
        <Text style={styles.potreroMeta}>{potrero.vertices.length} vértices · geocerca activa</Text>
      </View>

      {pines.map((pin) => (
        <View
          key={pin.animalId}
          style={[styles.pin, pin.escapo ? styles.pinEscape : styles.pinOk]}
        >
          <Text style={styles.pinId}>#{pin.animalId}</Text>
          <Text style={styles.pinCoords}>
            {pin.lat.toFixed(4)}, {pin.lng.toFixed(4)}
          </Text>
          <Text style={styles.pinBateria}>Batería {pin.bateriaPct}%</Text>
          {pin.escapo && <Text style={styles.pinAlerta}>⚠ Fuera de potrero</Text>}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  mapa: {
    flex: 1,
    minHeight: 280,
    backgroundColor: colors.ink,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
  },
  potrero: { marginBottom: 16 },
  potreroNombre: { color: colors.wheatGold, fontSize: 18, fontWeight: '700' },
  potreroMeta: { color: colors.sageMist, fontSize: 12, marginTop: 4 },
  pin: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
  },
  pinOk: { backgroundColor: colors.softCharcoalLight, borderColor: colors.success },
  pinEscape: { backgroundColor: colors.dustyCrimsonMuted, borderColor: colors.dustyCrimson },
  pinId: { color: colors.alabaster, fontWeight: '600' },
  pinCoords: { color: colors.sageMist, fontSize: 12, marginTop: 2 },
  pinBateria: { color: colors.sageMist, fontSize: 11, marginTop: 4 },
  pinAlerta: { color: colors.alabaster, fontSize: 12, fontWeight: '700', marginTop: 6 },
});
