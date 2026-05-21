import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/theme';
import type { Animal, CategoriaAnimal } from '../types/animal.types';

const CATEGORIAS: CategoriaAnimal[] = ['Vaca', 'Vaquillona', 'Ternero', 'Toro', 'Novillo'];

interface ListaHaciendaProps {
  animales: Animal[];
  animalSeleccionadoId?: string;
  onSeleccionar: (animal: Animal) => void;
  lotes: string[];
  filtroLote: string | null;
  onFiltroLote: (lote: string | null) => void;
  filtroCategoria: CategoriaAnimal | null;
  onFiltroCategoria: (cat: CategoriaAnimal | null) => void;
}

export function ListaHacienda({
  animales,
  animalSeleccionadoId,
  onSeleccionar,
  lotes,
  filtroLote,
  onFiltroLote,
  filtroCategoria,
  onFiltroCategoria,
}: ListaHaciendaProps) {
  return (
    <View style={styles.wrap}>
      <ScrollFiltros
        etiqueta="Lote"
        opciones={['Todos', ...lotes]}
        activo={filtroLote ?? 'Todos'}
        onChange={(v) => onFiltroLote(v === 'Todos' ? null : v)}
      />
      <ScrollFiltros
        etiqueta="Categoría"
        opciones={['Todas', ...CATEGORIAS]}
        activo={filtroCategoria ?? 'Todas'}
        onChange={(v) => onFiltroCategoria(v === 'Todas' ? null : (v as CategoriaAnimal))}
      />

      <FlatList
        data={animales}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Pressable
            style={[styles.item, item.id === animalSeleccionadoId && styles.itemActivo]}
            onPress={() => onSeleccionar(item)}
          >
            <Text style={styles.itemCaravana}>{item.caravana}</Text>
            <Text style={styles.itemMeta}>
              {item.categoria} · {item.lote}
            </Text>
          </Pressable>
        )}
        ListEmptyComponent={
          <Text style={styles.vacio}>No hay animales con ese filtro</Text>
        }
      />
    </View>
  );
}

function ScrollFiltros({
  etiqueta,
  opciones,
  activo,
  onChange,
}: {
  etiqueta: string;
  opciones: string[];
  activo: string;
  onChange: (v: string) => void;
}) {
  return (
    <View style={styles.filtros}>
      <Text style={styles.filtroLabel}>{etiqueta}</Text>
      <View style={styles.chips}>
        {opciones.map((op) => (
          <Pressable
            key={op}
            style={[styles.chip, activo === op && styles.chipActivo]}
            onPress={() => onChange(op)}
          >
            <Text style={[styles.chipTexto, activo === op && styles.chipTextoActivo]}>{op}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  filtros: { marginBottom: 12 },
  filtroLabel: { color: colors.sageMist, fontSize: 11, marginBottom: 8, textTransform: 'uppercase' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: colors.softCharcoalLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActivo: { borderColor: colors.wheatGold, backgroundColor: colors.ink },
  chipTexto: { color: colors.sageMist, fontSize: 13 },
  chipTextoActivo: { color: colors.wheatGold },
  item: {
    padding: 14,
    borderRadius: 10,
    backgroundColor: colors.softCharcoalLight,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  itemActivo: { borderColor: colors.wheatGold },
  itemCaravana: { color: colors.alabaster, fontSize: 16, fontWeight: '600' },
  itemMeta: { color: colors.sageMist, fontSize: 13, marginTop: 2 },
  vacio: { color: colors.sageMist, textAlign: 'center', marginTop: 24 },
});
