import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '@/constants/colors';
import type { SeveridadAlerta } from '../types/alerta.types';
import { useAlertsHistory } from '../hooks/useAlertsHistory';
import { TarjetaAlertaCritica } from './TarjetaAlertaCritica';

const FILTROS: { label: string; valor: SeveridadAlerta | null }[] = [
  { label: 'Todas', valor: null },
  { label: 'Críticas', valor: 'critica' },
  { label: 'Advertencias', valor: 'advertencia' },
];

export function AlertasContent() {
  const { alertas, filtroSeveridad, setFiltroSeveridad } = useAlertsHistory();

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Centro de alertas</Text>
      <Text style={styles.subtitulo}>Novedades críticas e histórico rural</Text>

      <View style={styles.filtros}>
        {FILTROS.map((f) => (
          <Pressable
            key={f.label}
            style={[styles.chip, filtroSeveridad === f.valor && styles.chipActivo]}
            onPress={() => setFiltroSeveridad(f.valor)}
          >
            <Text style={[styles.chipTexto, filtroSeveridad === f.valor && styles.chipTextoActivo]}>
              {f.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={alertas}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <TarjetaAlertaCritica alerta={item} />}
        contentContainerStyle={styles.lista}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.softCharcoal, padding: 16 },
  titulo: { color: colors.alabaster, fontSize: 24, fontWeight: '800' },
  subtitulo: { color: colors.sageMist, fontSize: 13, marginBottom: 16 },
  filtros: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.softCharcoalLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActivo: { borderColor: colors.dustyCrimson },
  chipTexto: { color: colors.sageMist, fontSize: 13 },
  chipTextoActivo: { color: colors.alabaster },
  lista: { paddingBottom: 32 },
});
