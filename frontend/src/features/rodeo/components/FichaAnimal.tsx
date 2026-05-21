import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/constants/colors';
import type { Animal } from '../types/animal.types';

interface FichaAnimalProps {
  animal: Animal;
}

export function FichaAnimal({ animal }: FichaAnimalProps) {
  return (
    <View style={styles.ficha}>
      <Text style={styles.caravana}>{animal.caravana}</Text>
      <View style={styles.fila}>
        <Dato label="Categoría" valor={animal.categoria} />
        <Dato label="Raza" valor={animal.raza} />
      </View>
      <View style={styles.fila}>
        <Dato label="Lote" valor={animal.lote} />
        <Dato label="Peso" valor={`${animal.pesoKg} kg`} />
      </View>
      {animal.sensorLoRaId ? (
        <View style={styles.sensor}>
          <Text style={styles.sensorLabel}>Sensor LoRa</Text>
          <Text style={styles.sensorId}>{animal.sensorLoRaId}</Text>
        </View>
      ) : (
        <Text style={styles.sinSensor}>Sin sensor vinculado</Text>
      )}
    </View>
  );
}

function Dato({ label, valor }: { label: string; valor: string }) {
  return (
    <View style={styles.dato}>
      <Text style={styles.datoLabel}>{label}</Text>
      <Text style={styles.datoValor}>{valor}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  ficha: {
    backgroundColor: colors.softCharcoalLight,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  caravana: { color: colors.wheatGold, fontSize: 22, fontWeight: '700', marginBottom: 12 },
  fila: { flexDirection: 'row', gap: 16, marginBottom: 8 },
  dato: { flex: 1 },
  datoLabel: { color: colors.sageMist, fontSize: 11, textTransform: 'uppercase' },
  datoValor: { color: colors.alabaster, fontSize: 15, marginTop: 2 },
  sensor: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  sensorLabel: { color: colors.sageMist, fontSize: 11 },
  sensorId: { color: colors.success, fontSize: 14, fontWeight: '600', marginTop: 2 },
  sinSensor: { color: colors.sageMist, fontSize: 13, marginTop: 12, fontStyle: 'italic' },
});
