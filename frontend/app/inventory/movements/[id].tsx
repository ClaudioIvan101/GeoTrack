import { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppState } from '@/state/AppContext';

const Maps = Platform.OS === 'web' ? null : require('react-native-maps');
const MapView = Maps?.default;
const Marker = Maps?.Marker;
const Polyline = Maps?.Polyline;
const Polygon = Maps?.Polygon;
const PROVIDER_GOOGLE = Maps?.PROVIDER_GOOGLE;

const palette = {
  earth: '#7D491C',
  field: '#166534',
  alert: '#D32F2F',
  warmBg: '#F7F3EC',
  text: '#1F2933',
  secondary: '#6B7280',
  border: '#E5DED3',
  white: '#FFFFFF',
  amber: '#D97706',
  softGreen: '#E9F5EC',
  softAlert: '#FCEBEB',
  softAmber: '#FFF4E5',
  softGray: '#EFE8DE',
} as const;

const DATE_FILTERS = ['Hoy', '7 dias', '30 dias'] as const;

type TrackPoint = {
  id: string;
  latitude: number;
  longitude: number;
  inside: boolean;
  time: string;
};

type TimelineEvent = {
  id: string;
  time: string;
  label: string;
  status: string;
  color: string;
  bg: string;
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
};

export default function AnimalMovementsScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { animals, alerts } = useAppState();
  const [selectedFilter, setSelectedFilter] = useState<(typeof DATE_FILTERS)[number]>('Hoy');

  const animal = useMemo(
    () => animals.find((item) => item.id === id || item.caravana === id),
    [animals, id],
  );

  const relatedAlert = useMemo(
    () =>
      alerts.find(
        (item) =>
          (item.animalId === animal?.id || item.animalId === animal?.caravana) &&
          item.type === 'perimetro',
      ) ?? null,
    [alerts, animal],
  );

  const baseCoordinate = useMemo(
    () => ({ latitude: -27.4528, longitude: -58.9894 }),
    [],
  );

  const perimeter = useMemo(
    () => [
      { latitude: baseCoordinate.latitude + 0.0104, longitude: baseCoordinate.longitude - 0.0108 },
      { latitude: baseCoordinate.latitude + 0.0086, longitude: baseCoordinate.longitude + 0.0118 },
      { latitude: baseCoordinate.latitude - 0.0106, longitude: baseCoordinate.longitude + 0.0104 },
      { latitude: baseCoordinate.latitude - 0.0122, longitude: baseCoordinate.longitude - 0.0092 },
    ],
    [baseCoordinate],
  );

  const route = useMemo<TrackPoint[]>(
    () => [
      { id: 'p1', latitude: baseCoordinate.latitude + 0.0068, longitude: baseCoordinate.longitude - 0.0068, inside: true, time: '08:20' },
      { id: 'p2', latitude: baseCoordinate.latitude + 0.0046, longitude: baseCoordinate.longitude - 0.0026, inside: true, time: '10:45' },
      { id: 'p3', latitude: baseCoordinate.latitude + 0.0022, longitude: baseCoordinate.longitude + 0.0018, inside: true, time: '12:34' },
      { id: 'p4', latitude: baseCoordinate.latitude - 0.0024, longitude: baseCoordinate.longitude + 0.0064, inside: false, time: '13:12' },
      { id: 'p5', latitude: baseCoordinate.latitude - 0.0014, longitude: baseCoordinate.longitude + 0.0048, inside: false, time: '13:26' },
      { id: 'p6', latitude: baseCoordinate.latitude + 0.0012, longitude: baseCoordinate.longitude + 0.0025, inside: true, time: '13:40' },
      { id: 'p7', latitude: baseCoordinate.latitude + 0.0042, longitude: baseCoordinate.longitude - 0.0012, inside: true, time: '14:08' },
    ],
    [baseCoordinate],
  );

  const timelineEvents = useMemo<TimelineEvent[]>(
    () => [
      { id: 'e1', time: '08:20', label: 'Dentro del perimetro', status: 'Normal', color: palette.field, bg: palette.softGreen, icon: 'map-marker-check' },
      { id: 'e2', time: '10:45', label: 'Movimiento normal', status: 'En recorrido', color: palette.earth, bg: '#F6EEE6', icon: 'cow' },
      { id: 'e3', time: '13:12', label: 'Salida de perimetro', status: 'Alerta', color: palette.alert, bg: palette.softAlert, icon: 'alert-octagon' },
      { id: 'e4', time: '13:40', label: 'Volvio al campo', status: 'Resuelto', color: palette.field, bg: palette.softGreen, icon: 'arrow-u-left-top' },
    ],
    [],
  );

  const insideRoute = useMemo(
    () => route.filter((point) => point.inside).map((point) => ({ latitude: point.latitude, longitude: point.longitude })),
    [route],
  );

  const outsideRoute = useMemo(
    () => route.filter((point) => !point.inside).map((point) => ({ latitude: point.latitude, longitude: point.longitude })),
    [route],
  );

  const latestPoint = route[route.length - 1];
  const hasPerimeterExit = timelineEvents.some((event) => event.color === palette.alert);

  const summary = useMemo(
    () => [
      { icon: 'map-marker-distance', value: selectedFilter === 'Hoy' ? '12.4 km' : selectedFilter === '7 dias' ? '46.8 km' : '138 km', label: 'Distancia' },
      { icon: 'alert-outline', value: selectedFilter === 'Hoy' ? '28 min' : selectedFilter === '7 dias' ? '1 h 12 m' : '2 h 41 m', label: 'Fuera de perimetro', tone: 'alert' },
      { icon: 'radar', value: '14:08', label: 'Ultima lectura' },
      { icon: 'shield-check', value: latestPoint.inside ? 'Dentro' : 'Fuera', label: 'Estado actual', tone: latestPoint.inside ? 'success' : 'alert' },
    ],
    [selectedFilter, latestPoint],
  );

  const mapRegion = useMemo(
    () => ({
      latitude: baseCoordinate.latitude,
      longitude: baseCoordinate.longitude,
      latitudeDelta: 0.0305,
      longitudeDelta: 0.0305,
    }),
    [baseCoordinate],
  );

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <MaterialCommunityIcons name="arrow-left" size={20} color={palette.text} />
        </Pressable>

        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Historial de movimientos</Text>
          <Text style={styles.headerSubtitle}>
            {animal?.nombre ?? 'Vaca 102'} · Caravana {animal?.caravana ?? 'A-102'}
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: 28 + insets.bottom }]}
      >
        <View style={styles.filterRow}>
          {DATE_FILTERS.map((filter) => {
            const active = filter === selectedFilter;
            return (
              <Pressable
                key={filter}
                onPress={() => setSelectedFilter(filter)}
                style={[styles.filterChip, active && styles.filterChipActive]}
              >
                <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>{filter}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.summaryGrid}>
          {summary.map((item) => (
            <View
              key={item.label}
              style={[
                styles.summaryCard,
                item.tone === 'alert' && styles.summaryCardAlert,
                item.tone === 'success' && styles.summaryCardSuccess,
              ]}
            >
              <View
                style={[
                  styles.summaryIcon,
                  item.tone === 'alert' && styles.summaryIconAlert,
                  item.tone === 'success' && styles.summaryIconSuccess,
                ]}
              >
                <MaterialCommunityIcons
                  name={item.icon as any}
                  size={16}
                  color={item.tone === 'alert' ? palette.alert : item.tone === 'success' ? palette.field : palette.earth}
                />
              </View>
              <Text style={styles.summaryValue}>{item.value}</Text>
              <Text style={styles.summaryLabel}>{item.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.mapCard}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>Recorrido del animal</Text>
            <View style={styles.legendRow}>
              <LegendSwatch color={palette.field} label="Dentro" />
              <LegendSwatch color={palette.alert} label="Fuera" />
            </View>
          </View>

          {Platform.OS === 'web' || !MapView ? (
            <View style={styles.webMap}>
              <View style={styles.webPerimeter} />
              <View style={styles.webInsideRoute} />
              <View style={styles.webOutsideRoute} />
              {route.map((point, index) => (
                <View
                  key={point.id}
                  style={[
                    styles.webPoint,
                    point.inside ? styles.webPointInside : styles.webPointOutside,
                    { left: 28 + index * 34, top: index < 3 ? 62 + index * 15 : 120 - (index - 3) * 10 },
                  ]}
                />
              ))}
            </View>
          ) : (
            <View style={styles.mapFrame}>
              <MapView
                style={StyleSheet.absoluteFillObject}
                provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
                initialRegion={mapRegion}
                scrollEnabled={false}
                zoomEnabled={false}
                rotateEnabled={false}
                pitchEnabled={false}
                mapType="terrain"
              >
                <Polygon
                  coordinates={perimeter}
                  strokeColor={palette.earth}
                  fillColor="rgba(125,73,28,0.08)"
                  strokeWidth={2}
                />
                {insideRoute.length > 1 && (
                  <Polyline
                    coordinates={insideRoute}
                    strokeColor={palette.field}
                    strokeWidth={4}
                  />
                )}
                {outsideRoute.length > 1 && (
                  <Polyline
                    coordinates={outsideRoute}
                    strokeColor={palette.alert}
                    strokeWidth={4}
                  />
                )}
                {route.map((point) => (
                  <Marker
                    key={point.id}
                    coordinate={{ latitude: point.latitude, longitude: point.longitude }}
                    anchor={{ x: 0.5, y: 0.5 }}
                  >
                    <View style={[styles.mapPoint, point.inside ? styles.mapPointInside : styles.mapPointOutside]} />
                  </Marker>
                ))}
                <Marker coordinate={{ latitude: latestPoint.latitude, longitude: latestPoint.longitude }}>
                  <View style={styles.currentMarker}>
                    <MaterialCommunityIcons name="cow" size={12} color={palette.white} />
                  </View>
                </Marker>
              </MapView>
            </View>
          )}

          <View style={styles.mapMetaRow}>
            <MetaPill icon="map-marker-radius" label={`${route.length} lecturas`} />
            <MetaPill icon="vector-polygon" label="Perimetro del campo" />
            <MetaPill icon="alert-circle-outline" label="Salida detectada" tone="alert" />
          </View>
        </View>

        {hasPerimeterExit && (
          <View style={styles.alertBanner}>
            <View style={styles.alertCopy}>
              <Text style={styles.alertTitle}>Salida detectada a las 13:12</Text>
              <Text style={styles.alertText}>El tramo rojo muestra cuando el animal estuvo fuera del perimetro.</Text>
            </View>

            {relatedAlert ? (
              <Pressable
                style={styles.alertAction}
                onPress={() => router.push(`/alerts/active/${relatedAlert.id}` as any)}
              >
                <Text style={styles.alertActionText}>Ver alerta relacionada</Text>
                <MaterialCommunityIcons name="arrow-right" size={16} color={palette.alert} />
              </Pressable>
            ) : (
              <View style={styles.alertActionMuted}>
                <Text style={styles.alertActionMutedText}>Alerta historica sin ficha activa</Text>
              </View>
            )}
          </View>
        )}

        <View style={styles.timelineSection}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>Timeline de eventos</Text>
            <Text style={styles.sectionCaption}>{selectedFilter}</Text>
          </View>

          {timelineEvents.map((event, index) => (
            <View key={event.id} style={styles.eventRow}>
              <View style={styles.eventRail}>
                <View style={[styles.eventDot, { backgroundColor: event.color }]}>
                  <MaterialCommunityIcons name={event.icon} size={12} color={palette.white} />
                </View>
                {index < timelineEvents.length - 1 && <View style={styles.eventLine} />}
              </View>

              <View style={styles.eventCard}>
                <View style={styles.eventTop}>
                  <Text style={styles.eventTime}>{event.time}</Text>
                  <View style={[styles.eventBadge, { backgroundColor: event.bg }]}>
                    <Text style={[styles.eventBadgeText, { color: event.color }]}>{event.status}</Text>
                  </View>
                </View>
                <Text style={styles.eventLabel}>{event.label}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

function LegendSwatch({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendLine, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

function MetaPill({
  icon,
  label,
  tone = 'default',
}: {
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  label: string;
  tone?: 'default' | 'alert';
}) {
  return (
    <View style={[styles.metaPill, tone === 'alert' && styles.metaPillAlert]}>
      <MaterialCommunityIcons name={icon} size={13} color={tone === 'alert' ? palette.alert : palette.secondary} />
      <Text style={[styles.metaPillText, tone === 'alert' && styles.metaPillTextAlert]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.warmBg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: palette.border,
    backgroundColor: 'rgba(247,243,236,0.96)',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: palette.white,
    borderWidth: 1,
    borderColor: palette.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
    minWidth: 0,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: palette.text,
  },
  headerSubtitle: {
    marginTop: 2,
    fontSize: 12,
    lineHeight: 16,
    color: palette.secondary,
    fontWeight: '600',
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 14,
    gap: 12,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.white,
  },
  filterChipActive: {
    backgroundColor: palette.field,
    borderColor: palette.field,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '800',
    color: palette.secondary,
  },
  filterChipTextActive: {
    color: palette.white,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  summaryCard: {
    width: '47.8%',
    backgroundColor: palette.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: palette.border,
    padding: 12,
  },
  summaryCardAlert: {
    backgroundColor: '#FFF9F9',
  },
  summaryCardSuccess: {
    backgroundColor: '#FBFEFC',
  },
  summaryIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F6EEE6',
    marginBottom: 10,
  },
  summaryIconAlert: {
    backgroundColor: palette.softAlert,
  },
  summaryIconSuccess: {
    backgroundColor: palette.softGreen,
  },
  summaryValue: {
    fontSize: 20,
    lineHeight: 22,
    fontWeight: '900',
    color: palette.text,
  },
  summaryLabel: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '700',
    color: palette.secondary,
  },
  mapCard: {
    backgroundColor: palette.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: palette.border,
    padding: 14,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: palette.text,
  },
  sectionCaption: {
    fontSize: 11,
    fontWeight: '800',
    color: palette.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendLine: {
    width: 14,
    height: 3,
    borderRadius: 999,
  },
  legendText: {
    fontSize: 11,
    fontWeight: '700',
    color: palette.secondary,
  },
  mapFrame: {
    height: 250,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E8E0D5',
  },
  webMap: {
    height: 250,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E8E0D5',
    backgroundColor: '#F0ECE4',
    position: 'relative',
    overflow: 'hidden',
  },
  webPerimeter: {
    position: 'absolute',
    left: 24,
    right: 24,
    top: 26,
    bottom: 28,
    borderWidth: 2,
    borderColor: palette.earth,
    borderRadius: 28,
    transform: [{ rotate: '-6deg' }],
    backgroundColor: 'rgba(125,73,28,0.05)',
  },
  webInsideRoute: {
    position: 'absolute',
    left: 40,
    top: 90,
    width: 166,
    height: 4,
    borderRadius: 999,
    backgroundColor: palette.field,
    transform: [{ rotate: '18deg' }],
  },
  webOutsideRoute: {
    position: 'absolute',
    right: 64,
    top: 124,
    width: 64,
    height: 4,
    borderRadius: 999,
    backgroundColor: palette.alert,
    transform: [{ rotate: '-34deg' }],
  },
  webPoint: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: palette.white,
  },
  webPointInside: {
    backgroundColor: palette.field,
  },
  webPointOutside: {
    backgroundColor: palette.alert,
  },
  mapPoint: {
    width: 12,
    height: 12,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: palette.white,
  },
  mapPointInside: {
    backgroundColor: palette.field,
  },
  mapPointOutside: {
    backgroundColor: palette.alert,
  },
  currentMarker: {
    width: 24,
    height: 24,
    borderRadius: 999,
    backgroundColor: palette.earth,
    borderWidth: 2,
    borderColor: palette.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: palette.warmBg,
  },
  metaPillAlert: {
    backgroundColor: palette.softAlert,
  },
  metaPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: palette.secondary,
  },
  metaPillTextAlert: {
    color: palette.alert,
  },
  alertBanner: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#F0CBCB',
    backgroundColor: palette.softAlert,
    padding: 14,
    gap: 12,
  },
  alertCopy: {
    gap: 4,
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: palette.alert,
  },
  alertText: {
    fontSize: 12,
    lineHeight: 17,
    color: '#8B3A3A',
    fontWeight: '700',
  },
  alertAction: {
    height: 42,
    borderRadius: 12,
    backgroundColor: '#FFF8F8',
    borderWidth: 1,
    borderColor: '#E9B1B1',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },
  alertActionText: {
    fontSize: 12,
    fontWeight: '800',
    color: palette.alert,
  },
  alertActionMuted: {
    paddingTop: 2,
  },
  alertActionMutedText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#A35D5D',
  },
  timelineSection: {
    backgroundColor: palette.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: palette.border,
    padding: 14,
  },
  eventRow: {
    flexDirection: 'row',
  },
  eventRail: {
    width: 32,
    alignItems: 'center',
  },
  eventDot: {
    width: 24,
    height: 24,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  eventLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#E5DED3',
    marginTop: -2,
    marginBottom: -2,
  },
  eventCard: {
    flex: 1,
    marginLeft: 12,
    paddingBottom: 18,
  },
  eventTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  eventTime: {
    fontSize: 13,
    fontWeight: '900',
    color: palette.text,
  },
  eventBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  eventBadgeText: {
    fontSize: 11,
    fontWeight: '900',
  },
  eventLabel: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: '700',
    color: palette.secondary,
  },
});
