import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '@/constants/colors';
import { useDashboardStats } from '../hooks/useDashboardStats';
import { StatCard } from './StatCard';

export function DashboardContent() {
  const stats = useDashboardStats();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.titulo}>{stats.nombreEstancia}</Text>
      <Text style={styles.subtitulo}>Panel de la estancia</Text>

      <View style={styles.grid}>
        <StatCard
          etiqueta="Cabezas en predio"
          valor={stats.cabezasEnPredio}
          cargando={stats.cargando}
        />
        <StatCard
          etiqueta="Alertas activas"
          valor={stats.alertasActivas}
          cargando={stats.cargando}
          acento={stats.alertasActivas > 0 ? 'alerta' : 'default'}
        />
        <StatCard etiqueta="Lotes / potreros" valor={stats.lotes} cargando={stats.cargando} />
      </View>

      <View style={styles.acciones}>
        <AccionRapida
          titulo="Mapa y geocerca"
          descripcion="Alambrado virtual y pines LoRa"
          onPress={() => router.push('/map' as any)}
        />
        <AccionRapida
          titulo="Escanear caravana"
          descripcion="Alta de sensor LoRa por QR"
          onPress={() => router.push('/inventory/new')}
        />
      </View>
    </ScrollView>
  );
}

function AccionRapida({
  titulo,
  descripcion,
  onPress,
}: {
  titulo: string;
  descripcion: string;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.accion} onPress={onPress}>
      <Text style={styles.accionTitulo}>{titulo}</Text>
      <Text style={styles.accionDesc}>{descripcion}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.softCharcoal },
  content: { padding: 20, paddingBottom: 40 },
  titulo: { color: colors.alabaster, fontSize: 32, fontWeight: '800' },
  subtitulo: { color: colors.sageMist, fontSize: 14, marginBottom: 24 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  acciones: { marginTop: 28, gap: 12 },
  accion: {
    backgroundColor: colors.softCharcoalLight,
    borderRadius: 12,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },
  accionTitulo: { color: colors.wheatGold, fontSize: 16, fontWeight: '600' },
  accionDesc: { color: colors.sageMist, fontSize: 13, marginTop: 4 },
});
