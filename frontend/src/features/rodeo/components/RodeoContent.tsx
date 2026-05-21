import { StyleSheet, View } from 'react-native';
import { colors } from '@/theme';
import { useCattleList } from '../hooks/useCattleList';
import { FichaAnimal } from './FichaAnimal';
import { ListaHacienda } from './ListaHacienda';

export function RodeoContent() {
  const {
    animales,
    lotes,
    filtroLote,
    setFiltroLote,
    filtroCategoria,
    setFiltroCategoria,
    animalSeleccionado,
    setAnimalSeleccionado,
  } = useCattleList();

  return (
    <View style={styles.container}>
      {animalSeleccionado && <FichaAnimal animal={animalSeleccionado} />}
      <ListaHacienda
        animales={animales}
        animalSeleccionadoId={animalSeleccionado?.id}
        onSeleccionar={setAnimalSeleccionado}
        lotes={lotes}
        filtroLote={filtroLote}
        onFiltroLote={setFiltroLote}
        filtroCategoria={filtroCategoria}
        onFiltroCategoria={setFiltroCategoria}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.softCharcoal, padding: 16 },
});
