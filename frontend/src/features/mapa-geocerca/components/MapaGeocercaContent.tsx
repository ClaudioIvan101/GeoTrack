import { ScrollView, StyleSheet, View } from 'react-native';
import { colors } from '@/theme';
import { useLoRaTracking } from '../hooks/useLoRaTracking';
import { EditorPotrero } from './EditorPotrero';
import { MapaInteractivo } from './MapaInteractivo';

export function MapaGeocercaContent() {
  const { pines, potreroActivo, setPotreroActivo, potreros, cargando } = useLoRaTracking();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <MapaInteractivo potrero={potreroActivo} pines={pines} cargando={cargando} />
      <EditorPotrero
        potreros={potreros}
        potreroActivoId={potreroActivo.id}
        onSeleccionar={setPotreroActivo}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.softCharcoal },
  content: { padding: 16, paddingBottom: 40 },
});
