import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { colors, spacing } from '@/constants/colors';
import { useCattleList } from '../hooks/useCattleList';
import { ListaHacienda } from './ListaHacienda';

export function RodeoContent() {
  const { animales, cargando, searchTerm, setSearchTerm } = useCattleList();

  return (
    <View style={styles.container}>
      {cargando ? (
        <ActivityIndicator size="large" color={colors.primary} />
      ) : (
        <ListaHacienda
          animales={animales}
          searchTerm={searchTerm}
          onSearchTermChange={setSearchTerm}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
  },
});
