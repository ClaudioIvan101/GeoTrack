import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, radius, spacing } from '@/constants/colors';
import type { Animal } from '../types/animal.types';
import { AnimalCard } from './AnimalCard';

interface ListaHaciendaProps {
  animales: Animal[];
  searchTerm: string;
  onSearchTermChange: (term: string) => void;
}

export function ListaHacienda({
  animales,
  searchTerm,
  onSearchTermChange,
}: ListaHaciendaProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.searchContainer}>
        <MaterialCommunityIcons name="magnify" size={22} color={colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por nombre o collar"
          placeholderTextColor={colors.textMuted}
          value={searchTerm}
          onChangeText={onSearchTermChange}
        />
      </View>

      <Text style={styles.count}>{animales.length} animales registrados</Text>

      <FlatList
        data={animales}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <AnimalCard animal={item} />}
        ListEmptyComponent={<Text style={styles.vacio}>No se encontraron animales</Text>}
        contentContainerStyle={{ paddingBottom: spacing.lg }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: {
    flex: 1,
    height: 48,
    paddingLeft: spacing.sm,
    fontSize: 16,
    color: colors.text,
  },
  count: {
    fontSize: 14,
    color: colors.textMuted,
    marginBottom: spacing.md,
  },
  vacio: {
    textAlign: 'center',
    marginTop: spacing.xl,
    color: colors.textMuted,
  },
});
