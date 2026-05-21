import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/constants/colors';
import type { Potrero } from '../types/mapa.types';

interface EditorPotreroProps {
  potreros: Potrero[];
  potreroActivoId: string;
  onSeleccionar: (potrero: Potrero) => void;
}

export function EditorPotrero({ potreros, potreroActivoId, onSeleccionar }: EditorPotreroProps) {
  return (
    <View style={styles.editor}>
      <Text style={styles.titulo}>Potreros</Text>
      <Text style={styles.hint}>Seleccioná un lote para editar la geocerca (dibujo de vértices)</Text>
      {potreros.map((p) => (
        <Pressable
          key={p.id}
          style={[styles.item, p.id === potreroActivoId && styles.itemActivo]}
          onPress={() => onSeleccionar(p)}
        >
          <Text style={styles.itemNombre}>{p.nombre}</Text>
          <Text style={styles.itemVertices}>{p.vertices.length} puntos GPS</Text>
        </Pressable>
      ))}
      <Pressable style={styles.botonDibujar} onPress={() => {}}>
        <Text style={styles.botonTexto}>+ Dibujar nuevo potrero</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  editor: { marginTop: 16 },
  titulo: { color: colors.alabaster, fontSize: 16, fontWeight: '600' },
  hint: { color: colors.sageMist, fontSize: 12, marginTop: 4, marginBottom: 12 },
  item: {
    padding: 14,
    borderRadius: 10,
    backgroundColor: colors.softCharcoalLight,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  itemActivo: { borderColor: colors.wheatGold },
  itemNombre: { color: colors.alabaster, fontSize: 15, fontWeight: '600' },
  itemVertices: { color: colors.sageMist, fontSize: 12, marginTop: 2 },
  botonDibujar: {
    marginTop: 8,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.wheatGold,
    borderStyle: 'dashed',
    alignItems: 'center',
  },
  botonTexto: { color: colors.wheatGold, fontWeight: '600' },
});
