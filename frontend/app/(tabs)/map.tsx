import { useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { colors, radius, shadow, spacing } from '@/constants/colors';
import { useMapData, type MapAnimal } from '@/features/mapa-geocerca/hooks/useMapData';

const Maps = Platform.OS === 'web' ? null : require('react-native-maps');
const MapView = Maps?.default;
const Marker = Maps?.Marker;
const Polygon = Maps?.Polygon;
const PROVIDER_GOOGLE = Maps?.PROVIDER_GOOGLE;

const mapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#f5f5f5' }] },
  { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#616161' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#f5f5f5' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#c9c9c9' }] },
];

const estadoLabel = (estado: MapAnimal['estado']) => {
  if (estado === 'alerta') return 'Fuera de perimetro';
  if (estado === 'bateria') return 'Bateria baja';
  if (estado === 'sin_senal') return 'Sin senal';
  return 'Estable';
};

export default function MapScreen() {
  const { animales, potreros, criticalAlert } = useMapData();
  const [selectedAnimal, setSelectedAnimal] = useState<MapAnimal | null>(null);

  const initialRegion = useMemo(() => {
    const firstAnimal = animales[0]?.coordenadas;
    return {
      latitude: firstAnimal?.latitude ?? -34.6037,
      longitude: firstAnimal?.longitude ?? -58.3816,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    };
  }, [animales]);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.container}>
        {Platform.OS === 'web' || !MapView ? (
          <View style={styles.webFallback}>
            <Text style={styles.webFallbackTitle}>Mapa no disponible en Web</Text>
            <Text style={styles.webFallbackText}>Abri esta pantalla en Android/iOS con Expo Go para usar el mapa interactivo.</Text>
          </View>
        ) : (
          <MapView
            provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
            style={styles.map}
            customMapStyle={mapStyle}
            initialRegion={initialRegion}
            onPress={() => setSelectedAnimal(null)}
          >
            {potreros.map((potrero) => (
              <Polygon
                key={potrero.id}
                coordinates={potrero.vertices}
                fillColor={potrero.color}
                strokeColor={colors.primary}
                strokeWidth={2.5}
              />
            ))}

            {animales.map((animal) => {
              const auraColor =
                animal.estado === 'ok'
                  ? 'rgba(22, 101, 52, 0.18)'
                  : animal.estado === 'bateria'
                  ? 'rgba(245, 158, 11, 0.18)'
                  : animal.estado === 'alerta'
                  ? 'rgba(211, 47, 47, 0.18)'
                  : 'rgba(154, 139, 126, 0.18)';

              return (
                <Marker
                  key={animal.id}
                  coordinate={animal.coordenadas}
                  onPress={(event: any) => {
                    event.stopPropagation();
                    setSelectedAnimal(animal);
                  }}
                >
                  <View style={[styles.auraRing, { backgroundColor: auraColor, borderColor: `${animal.color}25` }]}>
                    <View style={[styles.markerContainer, { borderColor: animal.color }]}>
                      <MaterialCommunityIcons name="cow" size={13} color={animal.color} />
                    </View>
                  </View>
                </Marker>
              );
            })}
          </MapView>
        )}

        <View style={styles.headerOverlay}>
          <View style={styles.headerContent}>
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>Monitoreo Geocerca</Text>
              <Text style={styles.headerSubtitle}>
                {potreros.length} {potreros.length === 1 ? 'Lote' : 'Lotes'} - {animales.length} Animales activos
              </Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: criticalAlert ? colors.alertSoft : colors.successSoft }]}>
              <View style={[styles.badgeDot, { backgroundColor: criticalAlert ? colors.alert : colors.success }]} />
              <Text style={[styles.badgeText, { color: criticalAlert ? colors.alert : colors.success }]}>
                {criticalAlert ? 'Alerta' : 'Seguro'}
              </Text>
            </View>
          </View>
        </View>

        {criticalAlert && !selectedAnimal ? (
          <View style={styles.alertContainer}>
            <View style={styles.alertCard}>
              <MaterialCommunityIcons name="alert-decagram" size={16} color={colors.alert} style={styles.alertIcon} />
              <Text style={styles.alertMessage} numberOfLines={1}>
                {criticalAlert.mensaje}
              </Text>
            </View>
          </View>
        ) : null}

        {selectedAnimal ? (
          <View style={styles.dashboardContainer}>
            <View style={styles.dashboardCard}>
              <View style={styles.cardHeader}>
                <View style={styles.animalTitleRow}>
                  <View style={[styles.miniBadge, { backgroundColor: `${selectedAnimal.color}15` }]}>
                    <MaterialCommunityIcons name="cow" size={20} color={selectedAnimal.color} />
                  </View>
                  <View>
                    <Text style={styles.dashboardTitle}>{selectedAnimal.nombre}</Text>
                    <Text style={styles.caravanaText}>Caravana: {selectedAnimal.caravana ?? selectedAnimal.id}</Text>
                  </View>
                </View>
                <Pressable onPress={() => setSelectedAnimal(null)} style={styles.closeCardButton}>
                  <MaterialCommunityIcons name="close" size={16} color={colors.textMuted} />
                </Pressable>
              </View>

              <View style={styles.detailDivider} />

              <View style={styles.detailsRow}>
                <Detail label="Perimetro" value={selectedAnimal.potrero ?? 'Sin potrero'} color={selectedAnimal.color} />
                <Detail label="Estado" value={estadoLabel(selectedAnimal.estado)} color={selectedAnimal.color} />
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>Collar bateria</Text>
                  <View style={styles.batteryRow}>
                    <MaterialCommunityIcons
                      name={(selectedAnimal.bateria ?? 100) <= 20 ? 'battery-10' : 'battery-80'}
                      size={14}
                      color={(selectedAnimal.bateria ?? 100) <= 20 ? colors.alert : colors.success}
                    />
                    <Text style={styles.detailValue}>{selectedAnimal.bateria ?? '--'}%</Text>
                  </View>
                </View>
              </View>

              <Text style={styles.lastRead}>Ultima lectura: {selectedAnimal.ultimaLectura ?? 'sin datos'}</Text>
            </View>
          </View>
        ) : (
          <View style={styles.dashboardContainer}>
            <View style={styles.dashboardCard}>
              <Text style={styles.dashboardTitle}>Resumen del lote</Text>
              <View style={styles.statsRow}>
                <Stat value={String(potreros.length)} label="Perimetros" />
                <View style={styles.statDivider} />
                <Stat value={String(animales.length)} label="Animales" color={colors.primary} />
                <View style={styles.statDivider} />
                <Stat value={criticalAlert ? '1' : '0'} label="Alertas" color={criticalAlert ? colors.alert : colors.success} />
              </View>
            </View>
          </View>
        )}
      </View>
    </>
  );
}

function Detail({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={styles.detailItem}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={[styles.detailValue, { color }]}>{value}</Text>
    </View>
  );
}

function Stat({ value, label, color = colors.text }: { value: string; label: string; color?: string }) {
  return (
    <View style={styles.statColumn}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  auraRing: {
    alignItems: 'center',
    borderRadius: 20,
    borderStyle: 'dashed',
    borderWidth: 1.5,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  markerContainer: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderRadius: 13,
    borderWidth: 1.5,
    height: 26,
    justifyContent: 'center',
    width: 26,
    ...shadow.card,
  },
  headerOverlay: {
    left: spacing.lg,
    position: 'absolute',
    right: spacing.lg,
    top: 50,
    elevation: 12,
    zIndex: 10,
  },
  headerContent: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderColor: colors.border,
    borderRadius: radius.xl,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    ...shadow.card,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  headerSubtitle: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  statusBadge: {
    alignItems: 'center',
    borderRadius: radius.full,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  badgeDot: {
    borderRadius: 4,
    height: 8,
    width: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  alertContainer: {
    left: spacing.lg,
    position: 'absolute',
    right: spacing.lg,
    top: 118,
    elevation: 12,
    zIndex: 10,
  },
  alertCard: {
    alignItems: 'center',
    backgroundColor: colors.alertSoft,
    borderColor: `${colors.alert}30`,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    padding: spacing.md,
    ...shadow.card,
  },
  alertIcon: {
    marginRight: spacing.sm,
  },
  alertMessage: {
    color: colors.alert,
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
  },
  dashboardContainer: {
    bottom: spacing.xl,
    left: spacing.lg,
    position: 'absolute',
    right: spacing.lg,
    elevation: 12,
    zIndex: 10,
  },
  dashboardCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderColor: colors.border,
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.lg,
    ...shadow.card,
  },
  dashboardTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  cardHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  animalTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  miniBadge: {
    alignItems: 'center',
    borderRadius: radius.md,
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
  caravanaText: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  closeCardButton: {
    alignItems: 'center',
    borderRadius: 16,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  detailDivider: {
    backgroundColor: `${colors.border}66`,
    height: 1,
    marginVertical: spacing.md,
  },
  detailsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  detailItem: {
    flex: 1,
  },
  detailLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  detailValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
    marginLeft: 3,
    marginTop: 3,
  },
  batteryRow: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  lastRead: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: spacing.md,
  },
  statsRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: spacing.md,
  },
  statColumn: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '900',
  },
  statLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
    textTransform: 'uppercase',
  },
  statDivider: {
    backgroundColor: `${colors.border}66`,
    height: 34,
    width: 1,
  },
  webFallback: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  webFallbackTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  webFallbackText: {
    color: colors.textMuted,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
});
