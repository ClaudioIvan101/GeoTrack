import { useMemo, useState, useEffect } from 'react';
import { Platform, StyleSheet, Text, View, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, shadow } from '@/constants/colors';
import { useAppState } from '@/state/AppContext';
import { supabase } from '@/lib/supabase';

const Maps = Platform.OS === 'web' ? null : require('react-native-maps');
const MapView = Maps?.default;
const Marker = Maps?.Marker;
const PROVIDER_GOOGLE = Maps?.PROVIDER_GOOGLE;

type MovementEvent = {
  id: string;
  type: 'alerta' | 'posicion';
  title: string;
  description: string;
  timestamp: string;
  lat: number;
  lng: number;
  color: string;
  icon: string;
};

export default function AnimalMovementsScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { animals } = useAppState();
  const [events, setEvents] = useState<MovementEvent[]>([]);
  const [loading, setLoading] = useState(true);

  const animal = useMemo(() => animals.find((a) => a.id === id), [animals, id]);

  useEffect(() => {
    async function loadMovements() {
      try {
        if (!supabase) throw new Error('Supabase no configurado');
        const alertaResult = await supabase
          .from('alertas')
          .select('id, titulo, mensaje, created_at, metadata, tipo')
          .eq('animal_id', id)
          .order('created_at', { ascending: false })
          .limit(50);

        const positionResult = await supabase
          .from('animal_positions')
          .select('lat, lng, recorded_at, is_inside, battery_pct')
          .eq('animal_id', Number(id))
          .maybeSingle();

        const alertas = alertaResult.data ?? [];
        const position = positionResult.data;

        const result: MovementEvent[] = [];

        if (position) {
          result.push({
            id: 'current',
            type: 'posicion',
            title: 'Posición actual',
            description: `Batería ${position.battery_pct ?? 'N/A'}% · ${position.is_inside ? 'Dentro del perímetro' : 'Fuera del perímetro'}`,
            timestamp: position.recorded_at ?? 'Ahora',
            lat: Number(position.lat),
            lng: Number(position.lng),
            color: position.is_inside ? '#166534' : '#D32F2F',
            icon: position.is_inside ? 'check-circle' : 'alert-circle',
          });
        }

        for (const a of alertas as any[]) {
          const meta = a.metadata as any;
          const lat = meta?.lat ?? meta?.nextPosition?.latitude ?? null;
          const lng = meta?.lng ?? meta?.nextPosition?.longitude ?? null;
          result.push({
            id: a.id,
            type: 'alerta',
            title: a.titulo ?? 'Evento',
            description: a.mensaje ?? '',
            timestamp: a.created_at,
            lat: lat ?? position?.lat ?? 0,
            lng: lng ?? position?.lng ?? 0,
            color: '#D32F2F',
            icon: 'shield-alert',
          });
        }

        result.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        setEvents(result);
      } catch (e) {
        console.error('Error loading movements:', e);
      } finally {
        setLoading(false);
      }
    }

    void loadMovements();
  }, [id]);

  const currentPos = events.find((e) => e.type === 'posicion');
  const latestCoords = currentPos ? { latitude: currentPos.lat, longitude: currentPos.lng } : null;

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={22} color="#000" />
        </Pressable>
        <View style={styles.headerTextCol}>
          <Text style={styles.headerTitle}>Movimientos</Text>
          {animal && <Text style={styles.headerSub}>{animal.nombre} · {animal.caravana}</Text>}
        </View>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#7D491C" />
        </View>
      ) : events.length === 0 ? (
        <View style={styles.center}>
          <MaterialCommunityIcons name="map-marker-off" size={48} color="rgba(0,0,0,0.15)" />
          <Text style={styles.emptyText}>Sin movimientos registrados</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {latestCoords && MapView && (
            <View style={styles.mapFrame}>
              <MapView
                style={StyleSheet.absoluteFillObject}
                provider={PROVIDER_GOOGLE}
                initialRegion={{
                  ...latestCoords,
                  latitudeDelta: 0.008,
                  longitudeDelta: 0.008,
                }}
                mapType="satellite"
                scrollEnabled={false}
                zoomEnabled={false}
              >
                <Marker coordinate={latestCoords}>
                  <View style={[styles.mapDot, { backgroundColor: currentPos?.color ?? '#7D491C' }]} />
                </Marker>
              </MapView>
            </View>
          )}

          <Text style={styles.timelineTitle}>Línea de tiempo</Text>

          {events.map((event, index) => (
            <View key={event.id} style={styles.eventRow}>
              <View style={styles.timelineGutter}>
                <View style={[styles.timelineDot, { backgroundColor: event.color }]}>
                  <MaterialCommunityIcons name={event.icon as any} size={12} color="#FFF" />
                </View>
                {index < events.length - 1 && <View style={styles.timelineLine} />}
              </View>
              <View style={styles.eventContent}>
                <Text style={styles.eventTitle}>{event.title}</Text>
                <Text style={styles.eventDesc}>{event.description}</Text>
                <Text style={styles.eventTime}>
                  {new Date(event.timestamp).toLocaleString('es-AR', {
                    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
                  })}
                </Text>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 12,
    borderBottomWidth: 1, borderColor: 'rgba(6,35,34,0.05)', backgroundColor: '#FFFFFF',
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#F2F2F2', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  headerTextCol: { flex: 1 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#000' },
  headerSub: { fontSize: 12, color: 'rgba(0,0,0,0.45)', marginTop: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 32 },
  emptyText: { fontSize: 14, color: 'rgba(0,0,0,0.3)', fontWeight: '600' },
  scroll: { padding: 16, paddingBottom: 40 },
  mapFrame: { height: 180, borderRadius: 16, overflow: 'hidden', marginBottom: 24, borderWidth: 1, borderColor: 'rgba(6,35,34,0.08)' },
  mapDot: { width: 20, height: 20, borderRadius: 10, borderWidth: 3, borderColor: '#FFF' },
  timelineTitle: { fontSize: 12, fontWeight: '800', color: 'rgba(0,0,0,0.4)', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 16 },
  eventRow: { flexDirection: 'row', marginBottom: 4 },
  timelineGutter: { width: 32, alignItems: 'center' },
  timelineDot: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  timelineLine: { width: 2, flex: 1, backgroundColor: 'rgba(6,35,34,0.08)', marginTop: -2, marginBottom: -2 },
  eventContent: { flex: 1, marginLeft: 12, paddingBottom: 20 },
  eventTitle: { fontSize: 14, fontWeight: '700', color: '#000' },
  eventDesc: { fontSize: 12, color: 'rgba(0,0,0,0.55)', marginTop: 2, lineHeight: 16 },
  eventTime: { fontSize: 11, color: 'rgba(0,0,0,0.35)', marginTop: 4, fontWeight: '600' },
});
