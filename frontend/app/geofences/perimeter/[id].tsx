import { useMemo } from 'react';
import { StyleSheet, Text, View, Pressable, Platform, Dimensions, ScrollView } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, MapPin, Calendar, Layers, ShieldAlert, Sliders } from 'lucide-react-native';
import { colors, spacing, typography, shadow } from '@/constants/colors';
import { useAppState } from '@/state/AppContext';
import { useMapData } from '@/features/mapa-geocerca/hooks/useMapData';

// Polygon area helper
function calculatePolygonArea(vertices: { latitude: number; longitude: number }[]) {
  if (vertices.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < vertices.length; i += 1) {
    const a = vertices[i];
    const b = vertices[(i + 1) % vertices.length];
    sum += a.longitude * b.latitude - b.longitude * a.latitude;
  }
  const rawArea = Math.abs(sum / 2);
  return Math.max(1, Math.round(rawArea * 1232100));
}

const Maps = Platform.OS === 'web' ? null : require('react-native-maps');
const MapView = Maps?.default;
const Polygon = Maps?.Polygon;
const Marker = Maps?.Marker;
const PROVIDER_GOOGLE = Maps?.PROVIDER_GOOGLE;

export default function PerimeterDetailScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { perimeters, animals, alerts } = useAppState();
  const { potreros: apiPotreros, animales: apiMapAnimals } = useMapData();

  // Combine Mock/API potreros with local drafts
  const potrero = useMemo(() => {
    const list = apiPotreros.map((pot) => {
      const matchedDraft = perimeters.find((p) => p.name.toLowerCase() === pot.nombre.toLowerCase());
      return {
        id: pot.id,
        nombre: pot.nombre,
        vertices: pot.vertices,
        lotType: matchedDraft?.lotType || 'Cría',
        isDraft: false,
        createdDate: '12 May, 2026',
      };
    });

    perimeters.forEach((p, idx) => {
      if (!list.some((item) => item.nombre.toLowerCase() === p.name.toLowerCase())) {
        list.push({
          id: `draft-${idx}`,
          nombre: p.name,
          vertices: p.vertices.map((v) => ({ latitude: v.y, longitude: v.x })),
          lotType: p.lotType,
          isDraft: true,
          createdDate: 'Hoy',
        });
      }
    });

    const defaultPot = {
      id: 'pot-1',
      nombre: 'El Rodeo Norte',
      vertices: [
        { latitude: -34.61, longitude: -58.38 },
        { latitude: -34.612, longitude: -58.375 },
        { latitude: -34.615, longitude: -58.382 },
        { latitude: -34.613, longitude: -58.39 },
      ],
      lotType: 'Engorde',
      isDraft: false,
      createdDate: '10 Ene, 2026',
    };

    if (list.length === 0 || !list.some((item) => item.id === id)) {
      if (id === 'pot-1') return defaultPot;
      return list.find((item) => item.id === id) || defaultPot;
    }

    return list.find((item) => item.id === id)!;
  }, [apiPotreros, perimeters, id]);

  // Center coordinate of the pasture polygon
  const center = useMemo(() => {
    if (potrero.vertices.length === 0) return { latitude: -34.6037, longitude: -58.3816 };
    let sumLat = 0;
    let sumLng = 0;
    potrero.vertices.forEach((v) => {
      sumLat += v.latitude;
      sumLng += v.longitude;
    });
    return {
      latitude: sumLat / potrero.vertices.length,
      longitude: sumLng / potrero.vertices.length,
    };
  }, [potrero]);

  const mapRegion = useMemo(() => {
    return {
      latitude: center.latitude,
      longitude: center.longitude,
      latitudeDelta: 0.012,
      longitudeDelta: 0.012,
    };
  }, [center]);

  // Find tracked map animals currently inside this pasture
  const mapAnimalsInLot = useMemo(() => {
    return apiMapAnimals.filter(
      (a) => a.potrero && a.potrero.toLowerCase() === potrero.nombre.toLowerCase()
    );
  }, [apiMapAnimals, potrero]);

  // Active alerts for this pasture
  const activeAlerts = useMemo(() => {
    return alerts.filter((al) => {
      const matchingAnimal = animals.find(
        (sa) => sa.caravana === al.animalId || sa.id === al.animalId
      );
      return (
        matchingAnimal &&
        matchingAnimal.lote &&
        matchingAnimal.lote.toLowerCase() === potrero.nombre.toLowerCase()
      );
    });
  }, [alerts, animals, potrero]);

  const areaHa = useMemo(() => calculatePolygonArea(potrero.vertices), [potrero]);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Mapa Satelital de Fondo */}
      <View style={styles.mapContainer}>
        {MapView ? (
          <MapView
            style={StyleSheet.absoluteFillObject}
            provider={PROVIDER_GOOGLE}
            mapType="satellite"
            initialRegion={mapRegion}
            showsUserLocation={false}
            showsMyLocationButton={false}
            showsCompass={true}
          >
            <Polygon
              coordinates={potrero.vertices}
              fillColor="rgba(125, 73, 28, 0.25)"
              strokeColor="#7D491C"
              strokeWidth={3}
            />

            {/* Marcadores de animales dentro del potrero */}
            {mapAnimalsInLot.map((animal) => (
              <Marker
                key={animal.id}
                coordinate={animal.coordenadas}
                title={animal.nombre}
                description={`Caravana: ${animal.caravana || 'N/A'}`}
              >
                <View style={[styles.animalMarker, { backgroundColor: animal.color }]}>
                  <Text style={styles.animalMarkerText}>{animal.nombre.slice(0, 2)}</Text>
                </View>
              </Marker>
            ))}
          </MapView>
        ) : (
          // Web Simulated Satellite Layout
          <View style={styles.webFallback}>
            <View style={styles.webSimulatedGrid}>
              <View style={styles.webSimulatedPolygon}>
                <Text style={styles.webPolygonText}>{potrero.nombre}</Text>
                <Text style={styles.webPolygonArea}>{areaHa} ha</Text>
              </View>
              {mapAnimalsInLot.map((a, idx) => (
                <View
                  key={a.id}
                  style={[
                    styles.webSimulatedAnimal,
                    {
                      backgroundColor: a.color,
                      top: 40 + idx * 30,
                      left: 60 + idx * 40,
                    },
                  ]}
                >
                  <Text style={styles.webAnimalText}>{a.nombre.slice(0, 2)}</Text>
                </View>
              ))}
            </View>
            <Text style={styles.webFallbackLabel}>Vista Satelital del Perímetro</Text>
          </View>
        )}
      </View>

      {/* Floating Header */}
      <View style={[styles.floatingHeader, { paddingTop: insets.top + 16 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtnRound}>
          <ArrowLeft size={20} color="#000000" />
        </Pressable>
        <View style={styles.headerTitleCard}>
          <Text style={styles.headerTitleText}>{potrero.nombre}</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      {/* Floating Bottom Card / Details sheet */}
      <View style={[styles.detailsSheet, { paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.dragIndicator} />

        <View style={styles.sheetHeader}>
          <View>
            <Text style={styles.sheetTitle}>{potrero.nombre}</Text>
            <Text style={styles.sheetSubtitle}>Perímetro Georreferenciado</Text>
          </View>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{potrero.lotType}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Layers size={18} color="#7D491C" />
            <Text style={styles.statVal}>{areaHa} ha</Text>
            <Text style={styles.statLabel}>Superficie</Text>
          </View>

          <View style={styles.statBox}>
            <Sliders size={18} color="#7D491C" />
            <Text style={styles.statVal}>{potrero.vertices.length}</Text>
            <Text style={styles.statLabel}>Vértices</Text>
          </View>

          <View style={styles.statBox}>
            <Calendar size={18} color="#7D491C" />
            <Text style={styles.statVal}>{potrero.createdDate}</Text>
            <Text style={styles.statLabel}>Creado</Text>
          </View>
        </View>

        {/* Alert Banner / Activity details */}
        {activeAlerts.length > 0 ? (
          <View style={styles.alertCard}>
            <ShieldAlert size={18} color="#D32F2F" />
            <Text style={styles.alertCardText}>
              {activeAlerts.length} alertas activas dentro de este perímetro
            </Text>
          </View>
        ) : (
          <View style={styles.successCard}>
            <View style={styles.dotSuccess} />
            <Text style={styles.successCardText}>
              Estado Estable: Monitoreo activo y sin anomalías.
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  mapContainer: {
    flex: 1,
  },
  floatingHeader: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    zIndex: 10,
  },
  backBtnRound: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  headerTitleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  headerTitleText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#000000',
  },
  animalMarker: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
  },
  animalMarkerText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  webFallback: {
    flex: 1,
    backgroundColor: '#1E2522',
    alignItems: 'center',
    justifyContent: 'center',
  },
  webSimulatedGrid: {
    width: 300,
    height: 250,
    backgroundColor: '#151A18',
    borderColor: '#7D491C',
    borderWidth: 1,
    borderRadius: 16,
    position: 'relative',
    overflow: 'hidden',
  },
  webSimulatedPolygon: {
    position: 'absolute',
    top: 50,
    left: 50,
    width: 200,
    height: 150,
    backgroundColor: 'rgba(125, 73, 28, 0.25)',
    borderColor: '#7D491C',
    borderWidth: 3,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  webPolygonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15,
  },
  webPolygonArea: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
    marginTop: 2,
  },
  webSimulatedAnimal: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  webAnimalText: {
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: '800',
  },
  webFallbackLabel: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 13,
    marginTop: 16,
    fontWeight: '600',
  },
  detailsSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  dragIndicator: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(15, 15, 16, 0.1)',
    alignSelf: 'center',
    marginBottom: 16,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#000000',
  },
  sheetSubtitle: {
    fontSize: 12,
    color: 'rgba(15, 15, 16, 0.5)',
    fontWeight: '600',
    marginTop: 2,
  },
  badge: {
    backgroundColor: '#F2F2F2',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.08)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#7D491C',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(6, 35, 34, 0.05)',
    marginVertical: 16,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#F2F2F2',
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.05)',
  },
  statVal: {
    fontSize: 15,
    fontWeight: '800',
    color: '#000000',
    marginTop: 6,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(15, 15, 16, 0.45)',
  },
  alertCard: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: '#FFEAE8',
    borderColor: 'rgba(211, 47, 47, 0.15)',
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
  },
  alertCardText: {
    fontSize: 12,
    color: '#D32F2F',
    fontWeight: '700',
  },
  successCard: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: '#EAF6EC',
    borderColor: 'rgba(46, 125, 50, 0.15)',
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
  },
  dotSuccess: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#2E7D32',
  },
  successCardText: {
    fontSize: 12,
    color: '#2E7D32',
    fontWeight: '700',
  },
});
