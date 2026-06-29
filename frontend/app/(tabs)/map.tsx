import { useMemo, useState, useRef, useEffect } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  ScrollView,
  Switch,
  Modal,
  Animated,
  Alert,
} from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { colors, radius, shadow, spacing } from '@/constants/colors';
import { useMapData, type MapAnimal, type MapPotrero } from '@/features/mapa-geocerca/hooks/useMapData';
import { useAppState } from '@/state/AppContext';
import { useCowSimulation } from '@/features/cow-simulation';
import { supabase } from '@/lib/supabase';
import { getJsonStorage } from '@/lib/storage';
import { forceSupabasePerimeterExit } from '@/features/ganado/ganado.service';

const Maps = Platform.OS === 'web' ? null : require('react-native-maps');
const MapView = Maps?.default;
const Marker = Maps?.Marker;
const Polygon = Maps?.Polygon;
const Polyline = Maps?.Polyline;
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
  if (estado === 'alerta') return 'Fuera de perímetro';
  if (estado === 'bateria') return 'Batería baja';
  if (estado === 'sin_senal') return 'Sin señal';
  return 'Estable';
};

const getCentroid = (points: { latitude: number; longitude: number }[]) => {
  if (!points || points.length === 0) return { latitude: 0, longitude: 0 };
  let latSum = 0;
  let lngSum = 0;
  points.forEach((p) => {
    latSum += p.latitude;
    lngSum += p.longitude;
  });
  return {
    latitude: latSum / points.length,
    longitude: lngSum / points.length,
  };
};

function PulsingAura({ color }: { color: string }) {
  const pulseAnim = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.3,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.6,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [pulseAnim]);

  return (
    <Animated.View
      style={[
        styles.auraRingAlert,
        {
          borderColor: color,
          backgroundColor: `${color}15`,
          transform: [{ scale: pulseAnim }],
          opacity: pulseAnim.interpolate({
            inputRange: [0.6, 1.3],
            outputRange: [0.8, 0.15],
          }),
        },
      ]}
    />
  );
}

const CATEGORIES = ['Toro', 'Vaca', 'Vaquillona', 'Ternero', 'Novillo'];

export default function MapScreen() {
  const { animales: rawAnimales, potreros: rawPotreros, criticalAlert } = useMapData();
  const { animals: rawStateAnimals, session } = useAppState();

  const animales = Array.isArray(rawAnimales) ? rawAnimales : [];
  const potreros = Array.isArray(rawPotreros) ? rawPotreros : [];
  const stateAnimals = Array.isArray(rawStateAnimals) ? rawStateAnimals : [];

  const params = useLocalSearchParams<{ animalId?: string }>();
  const focusIdRef = useRef(params.animalId || null);

  const [selectedAnimal, setSelectedAnimal] = useState<(MapAnimal & { categoria: string; raza: string }) | null>(null);
  const [selectedPotrero, setSelectedPotrero] = useState<MapPotrero | null>(null);
  const [mainPerimeter, setMainPerimeter] = useState<{ latitude: number; longitude: number }[] | null>(null);

  // Estados del Modal de Filtros Avanzados
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [tempCategories, setTempCategories] = useState<string[]>([]);
  const [tempPotreros, setTempPotreros] = useState<string[]>([]);
  const [tempEstados, setTempEstados] = useState<string[]>([]);
  const [tempOnlyAlerts, setTempOnlyAlerts] = useState(false);

  // Filtros aplicados reales
  const [appliedCategories, setAppliedCategories] = useState<string[]>([]);
  const [appliedPotreros, setAppliedPotreros] = useState<string[]>([]);
  const [appliedEstados, setAppliedEstados] = useState<string[]>([]);
  const [appliedOnlyAlerts, setAppliedOnlyAlerts] = useState(false);

  // Estados de Capas y Configuración Visual
  const [mapType, setMapType] = useState<'hybrid' | 'satellite' | 'standard'>('satellite');
  const [layersModalVisible, setLayersModalVisible] = useState(false);
  const [showAnimales, setShowAnimales] = useState(true);
  const [showPotreros, setShowPotreros] = useState(true);
  const [showGateways, setShowGateways] = useState(false);
  const [showRastro, setShowRastro] = useState(true);
  const [offlineMode, setOfflineMode] = useState(false);
  const [simulationEnabled, setSimulationEnabled] = useState(false);

  const simulationPotreros = useMemo(() => {
    if (potreros.length > 0) return potreros;
    if (mainPerimeter && mainPerimeter.length > 0) {
      return [{
        id: 'main-perimeter-potrero',
        nombre: 'Potrero Principal',
        vertices: mainPerimeter,
        color: 'rgba(169, 190, 119, 0.16)',
      }];
    }
    return [];
  }, [potreros, mainPerimeter]);

  // useCowSimulation y displayAnimales se movieron después de filteredAnimales para evitar errores de declaración temporal.

  const mapRef = useRef<any>(null);

  useEffect(() => {
    async function loadPerimeter() {
      try {
        const est = await getJsonStorage<any>('geotrack/selectedEstablishment');
        if (!est?.id) return;

        if (!supabase) return;
        const { data, error } = await supabase
          .from('estancia_perimeters')
          .select('*')
          .eq('estancia_id', est.id)
          .limit(1)
          .maybeSingle();

        if (error) {
          console.error('Error fetching perimeter:', error);
          return;
        }

        if (data && data.coordinates) {
          const parsedGeoJson = typeof data.coordinates === 'string'
            ? JSON.parse(data.coordinates)
            : data.coordinates;

          if (parsedGeoJson && parsedGeoJson.coordinates && Array.isArray(parsedGeoJson.coordinates)) {
            const ring = parsedGeoJson.coordinates[0];
            if (Array.isArray(ring)) {
              const mapped = ring.map((c: any) => ({
                latitude: c[1],
                longitude: c[0],
              }));

              setMainPerimeter(mapped);

              if (mapped.length > 0 && mapRef.current) {
                const centroid = getCentroid(mapped);
                mapRef.current.animateToRegion({
                  ...centroid,
                  latitudeDelta: 0.03,
                  longitudeDelta: 0.03,
                }, 1000);
              }
            }
          }
        }
      } catch (err) {
        console.error('Error in loadPerimeter:', err);
      }
    }

    const timer = setTimeout(() => {
      void loadPerimeter();
    }, 800);

    return () => clearTimeout(timer);
  }, []);

  // Vinculación de datos de mapa con la base de datos de inventario
  const matchedAnimales = useMemo(() => {
    let defaultCoords = { latitude: -27.45, longitude: -58.98 };
    if (mainPerimeter && mainPerimeter.length > 0) {
      const lats = mainPerimeter.map((v) => v.latitude);
      const lngs = mainPerimeter.map((v) => v.longitude);
      const avgLat = lats.reduce((a, b) => a + b, 0) / lats.length;
      const avgLng = lngs.reduce((a, b) => a + b, 0) / lngs.length;
      defaultCoords = { latitude: avgLat, longitude: avgLng };
    }

    return stateAnimals.map((dbAnimal, index) => {
      const realAnimal = animales.find(
        (ba) => ba.caravana === dbAnimal.caravana || ba.id === dbAnimal.id
      );

      // Distribuir levemente las posiciones iniciales si no tienen coordenadas reales
      const step = 0.0003;
      const cols = Math.ceil(Math.sqrt(stateAnimals.length));
      const col = index % cols;
      const row = Math.floor(index / cols);
      const offsetLat = realAnimal ? 0 : (row - (cols - 1) / 2) * step;
      const offsetLng = realAnimal ? 0 : (col - (cols - 1) / 2) * step;

      const estado = (realAnimal?.estado || dbAnimal.estado || 'ok') as 'ok' | 'alerta' | 'bateria' | 'sin_senal';
      return {
        id: dbAnimal.id,
        nombre: dbAnimal.nombre || `Animal ${dbAnimal.id}`,
        caravana: dbAnimal.caravana,
        categoria: dbAnimal.categoria,
        raza: dbAnimal.raza || 'Hereford',
        estado,
        bateria: realAnimal?.bateria ?? dbAnimal.bateria ?? 85,
        potrero: realAnimal?.potrero || dbAnimal.lote || null,
        color: realAnimal?.color || (estado === 'alerta' ? colors.alert : '#1B5E20'),
        coordenadas: realAnimal?.coordenadas || {
          latitude: defaultCoords.latitude + offsetLat,
          longitude: defaultCoords.longitude + offsetLng,
        },
      };
    });
  }, [animales, stateAnimals, mainPerimeter]);

  // Lógica de filtrado de animales
  const filteredAnimales = useMemo(() => {
    if (!showAnimales) return [];
    return matchedAnimales.filter((animal) => {
      // 1. Mostrar solo alertas
      if (appliedOnlyAlerts && animal.estado === 'ok') {
        return false;
      }

      // 2. Filtro por categoría
      if (appliedCategories.length > 0 && !appliedCategories.includes(animal.categoria)) {
        return false;
      }

      // 3. Filtro por potrero
      if (appliedPotreros.length > 0 && (!animal.potrero || !appliedPotreros.includes(animal.potrero))) {
        return false;
      }

      // 4. Filtro por estado de salud/sensores
      if (appliedEstados.length > 0 && !appliedEstados.includes(animal.estado)) {
        return false;
      }

      return true;
    });
  }, [matchedAnimales, appliedCategories, appliedPotreros, appliedEstados, appliedOnlyAlerts, showAnimales]);

  const {
    simulatedAnimals,
    forceEscape,
  } = useCowSimulation({
    animals: matchedAnimales,
    potreros: simulationPotreros,
    enabled: simulationEnabled,
  });

  const displayAnimales = useMemo(() => {
    if (simulationEnabled) {
      return simulatedAnimals.map(sa => {
        const dbAnimal = stateAnimals.find(
          (a) => a.caravana === sa.caravana || a.id === sa.id
        );
        return {
          id: sa.id,
          nombre: sa.nombre,
          caravana: sa.caravana,
          estado: sa.estado,
          bateria: sa.bateria,
          potrero: sa.potrero,
          ultimaLectura: sa.ultimaLectura,
          coordenadas: sa.coordenadas,
          color: sa.estado === 'alerta' ? colors.alert : colors.success,
          categoria: dbAnimal?.categoria || 'Vaca',
          raza: dbAnimal?.raza || 'Hereford',
        };
      });
    }
    return filteredAnimales;
  }, [simulationEnabled, simulatedAnimals, filteredAnimales, stateAnimals]);

  useEffect(() => {
    if (!focusIdRef.current || displayAnimales.length === 0) return;
    const match = displayAnimales.find((a) => a.id === focusIdRef.current || a.caravana === focusIdRef.current);
    if (match) {
      setSelectedAnimal(match);
      focusIdRef.current = null;
      setTimeout(() => {
        if (mapRef.current) {
          mapRef.current.animateToRegion({
            ...match.coordenadas,
            latitudeDelta: 0.008,
            longitudeDelta: 0.008,
          }, 600);
        }
      }, 500);
    }
  }, [displayAnimales]);

  // Contador de filtros activos
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (appliedCategories.length > 0) count++;
    if (appliedPotreros.length > 0) count++;
    if (appliedEstados.length > 0) count++;
    if (appliedOnlyAlerts) count++;
    return count;
  }, [appliedCategories, appliedPotreros, appliedEstados, appliedOnlyAlerts]);

  // Inicializar región en el primer animal filtrado o potrero
  const initialRegion = useMemo(() => {
    const firstAnimal = filteredAnimales[0]?.coordenadas || animales[0]?.coordenadas;
    return {
      latitude: firstAnimal?.latitude ?? -34.6037,
      longitude: firstAnimal?.longitude ?? -58.3816,
      latitudeDelta: 0.02,
      longitudeDelta: 0.02,
    };
  }, [animales]);

  // Ubicación de gateways LoRa mockeados alrededor del lote
  const mockGateways = useMemo(() => {
    const baseLat = initialRegion.latitude;
    const baseLng = initialRegion.longitude;
    return [
      { id: 'gw-1', nombre: 'Gateway Base Principal LoRa', coordenadas: { latitude: baseLat + 0.003, longitude: baseLng - 0.0045 } },
      { id: 'gw-2', nombre: 'Gateway Repetidor Norte LoRa', coordenadas: { latitude: baseLat - 0.0035, longitude: baseLng + 0.005 } },
    ];
  }, [initialRegion]);

  // Estadísticas del potrero seleccionado
  const potreroStats = useMemo(() => {
    if (!selectedPotrero) return null;
    const animalsIn = matchedAnimales.filter((a) => a.potrero === selectedPotrero.nombre);
    const alertsIn = animalsIn.filter((a) => a.estado !== 'ok').length;
    const avgBattery =
      animalsIn.length > 0
        ? Math.round(
            animalsIn.reduce((acc, curr) => acc + (curr.bateria ?? 100), 0) / animalsIn.length
          )
        : 100;

    // Conteo por categoría
    const categoryCounts: Record<string, number> = {};
    animalsIn.forEach((a) => {
      categoryCounts[a.categoria] = (categoryCounts[a.categoria] || 0) + 1;
    });

    return {
      total: animalsIn.length,
      alerts: alertsIn,
      avgBattery,
      categoryCounts,
    };
  }, [selectedPotrero, matchedAnimales]);

  // Historial de rastro reciente del animal seleccionado
  const getRecentPath = (coord: { latitude: number; longitude: number }) => {
    return [
      coord,
      { latitude: coord.latitude - 0.0012, longitude: coord.longitude + 0.001 },
      { latitude: coord.latitude - 0.0022, longitude: coord.longitude - 0.0004 },
      { latitude: coord.latitude - 0.0035, longitude: coord.longitude + 0.0015 },
    ];
  };

  const handleCenterCoordinate = (coord: { latitude: number; longitude: number }) => {
    mapRef.current?.animateToRegion({
      ...coord,
      latitudeDelta: 0.006,
      longitudeDelta: 0.006,
    }, 1000);
  };

  const handleForceEscape = async () => {
    const potrero = simulationPotreros[0];
    const target = displayAnimales.find((a) => a.estado === 'ok');
    if (!potrero || !target) {
      forceEscape();
      return;
    }
    forceEscape();
    try {
      await forceSupabasePerimeterExit({ session, animal: target, perimeter: potrero });
    } catch {
    }
  };

  const handleResolveAlert = (animalName: string) => {
    Alert.alert(
      "Resolver Alerta",
      `¿Desea marcar la alerta de ${animalName} como solucionada en la consola?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Confirmar",
          onPress: () => {
            Alert.alert("Éxito", "La alerta ha sido registrada como resuelta.");
          }
        }
      ]
    );
  };

  const handleViewHistory = (animalName: string) => {
    Alert.alert(
      "Historial de Movimiento",
      `Mostrando bitácora detallada de geolocalización y telemetría de ${animalName} en las últimas 24 horas.`,
      [{ text: "Cerrar" }]
    );
  };

  const handleOpenFilters = () => {
    setTempCategories([...appliedCategories]);
    setTempPotreros([...appliedPotreros]);
    setTempEstados([...appliedEstados]);
    setTempOnlyAlerts(appliedOnlyAlerts);
    setFilterModalVisible(true);
  };

  const handleApplyFilters = () => {
    setAppliedCategories([...tempCategories]);
    setAppliedPotreros([...tempPotreros]);
    setAppliedEstados([...tempEstados]);
    setAppliedOnlyAlerts(tempOnlyAlerts);
    setFilterModalVisible(false);

    // Limpiar selección actual si quedó fuera del filtro
    setSelectedAnimal(null);
    setSelectedPotrero(null);
  };

  const handleClearFilters = () => {
    setTempCategories([]);
    setTempPotreros([]);
    setTempEstados([]);
    setTempOnlyAlerts(false);
  };

  const toggleTempCategory = (cat: string) => {
    setTempCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const toggleTempPotrero = (potName: string) => {
    setTempPotreros((prev) =>
      prev.includes(potName) ? prev.filter((p) => p !== potName) : [...prev, potName]
    );
  };

  const toggleTempEstado = (est: string) => {
    setTempEstados((prev) =>
      prev.includes(est) ? prev.filter((e) => e !== est) : [...prev, est]
    );
  };

  const getPotreroStroke = (potrero: MapPotrero, isSelected: boolean) => {
    if (isSelected) return '#C9823A';
    if (potrero.state === 'descanso') return 'rgba(203, 213, 225, 0.78)';
    if (potrero.state === 'alerta') return 'rgba(211, 47, 47, 0.88)';
    if (potrero.state === 'sobrecargado') return 'rgba(245, 158, 11, 0.82)';
    return 'rgba(169, 190, 119, 0.82)';
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.container}>
        {Platform.OS === 'web' || !MapView ? (
          <View style={styles.webFallback}>
            <Text style={styles.webFallbackTitle}>Mapa no disponible en Web</Text>
            <Text style={styles.webFallbackText}>
              Abrí esta pantalla en Android/iOS con Expo Go para usar el mapa interactivo.
            </Text>
          </View>
        ) : (
          <MapView
            ref={mapRef}
            provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
            style={styles.map}
            mapType={mapType}
            customMapStyle={mapType === 'standard' ? mapStyle : undefined}
            initialRegion={initialRegion}
            onPress={() => {
              setSelectedAnimal(null);
              setSelectedPotrero(null);
            }}
          >
            {/* Perímetro General de la Estancia (Supabase) */}
            {mainPerimeter && (
              <Polygon
                coordinates={mainPerimeter}
                strokeColor={colors.alert}
                strokeWidth={3}
                fillColor="rgba(211, 47, 47, 0.04)"
              />
            )}

            {/* Polígonos de Potreros */}
            {showPotreros && potreros.map((potrero) => {
              const isSelected = selectedPotrero?.id === potrero.id;
              return (
                <Polygon
                  key={potrero.id}
                  coordinates={potrero.vertices}
                  fillColor={isSelected ? 'rgba(201, 130, 58, 0.24)' : potrero.color}
                  strokeColor={getPotreroStroke(potrero, isSelected)}
                  strokeWidth={isSelected ? 4 : 2}
                  tappable={true}
                  onPress={(event: any) => {
                    event.stopPropagation();
                    setSelectedPotrero(potrero);
                    setSelectedAnimal(null);
                  }}
                />
              );
            })}

            {/* Etiquetas flotantes de Potreros */}
            {showPotreros && potreros.map((potrero) => {
              const centroid = getCentroid(potrero.vertices);
              const isSelected = selectedPotrero?.id === potrero.id;
              const animalsIn = displayAnimales.filter((a) => a.potrero === potrero.nombre);
              
              return (
                <Marker
                  key={`label-${potrero.id}`}
                  coordinate={centroid}
                  onPress={(event: any) => {
                    event.stopPropagation();
                    setSelectedPotrero(potrero);
                    setSelectedAnimal(null);
                  }}
                  tracksViewChanges={false}
                >
                  <View style={[styles.potreroLabelContainer, isSelected && styles.potreroLabelSelected]}>
                    <Text style={[styles.potreroLabelTitle, isSelected && styles.potreroLabelTitleSelected]}>
                      {potrero.nombre}
                    </Text>
                    <Text style={[styles.potreroLabelSubtitle, isSelected && styles.potreroLabelSubtitleSelected]}>
                      {animalsIn.length} {animalsIn.length === 1 ? 'Cabeza' : 'Cabezas'}
                    </Text>
                  </View>
                </Marker>
              );
            })}

            {/* Gateways LoRa */}
            {showGateways && mockGateways.map((gw) => (
              <Marker
                key={gw.id}
                coordinate={gw.coordenadas}
                title={gw.nombre}
                description="Gateway LoRaWAN • Canal 915 MHz"
              >
                <View style={styles.gatewayMarker}>
                  <MaterialCommunityIcons name="router-wireless" size={16} color="#FFFFFF" />
                  <View style={styles.gatewayPulse} />
                </View>
              </Marker>
            ))}

            {/* Rastro Reciente (Historial del Animal) */}
            {showRastro && selectedAnimal && (
              <Polyline
                coordinates={getRecentPath(selectedAnimal.coordenadas)}
                strokeColor="#7D491C"
                strokeWidth={3}
                lineDashPattern={[6, 3]}
              />
            )}

            {/* Marcadores de Animales */}
            {showAnimales && displayAnimales.map((animal) => {
              const isSelected = selectedAnimal?.id === animal.id;
              
              return (
                <Marker
                  key={animal.id}
                  coordinate={animal.coordenadas}
                  onPress={(event: any) => {
                    event.stopPropagation();
                    setSelectedAnimal(animal);
                    setSelectedPotrero(null);
                  }}
                  zIndex={isSelected ? 99 : 10}
                >
                  <View style={styles.markerWrapper}>
                    {/* Anillo de alerta pulsante o estático */}
                    {animal.estado === 'alerta' && <PulsingAura color={animal.color} />}
                    {animal.estado === 'bateria' && (
                      <View style={[styles.auraRingStatic, { borderColor: animal.color, backgroundColor: `${animal.color}15` }]} />
                    )}

                    {/* Marcador Principal */}
                    <View
                      style={[
                        styles.markerContainer,
                        {
                          backgroundColor: animal.color,
                          borderColor: isSelected ? '#FFFFFF' : 'rgba(255,255,255,0.8)',
                          borderWidth: isSelected ? 3 : 2,
                          width: isSelected ? 18 : 14,
                          height: isSelected ? 18 : 14,
                          borderRadius: isSelected ? 9 : 7,
                        },
                      ]}
                    />
                  </View>
                </Marker>
              );
            })}
          </MapView>
        )}

        {/* Cabecera Overlay (Tema Oscuro Consola) */}
        <View style={styles.headerOverlay}>
          <View style={styles.headerContent}>
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>GeoTrack Campo</Text>
              <Text style={styles.headerSubtitle}>
                {potreros.length} {potreros.length === 1 ? 'Lote' : 'Lotes'} • {displayAnimales.length} {displayAnimales.length === 1 ? 'Cabeza activa' : 'Cabezas activas'}
              </Text>
            </View>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: criticalAlert ? 'rgba(211, 47, 47, 0.2)' : 'rgba(22, 101, 52, 0.2)' },
              ]}
            >
              <View style={[styles.badgeDot, { backgroundColor: criticalAlert ? colors.alert : colors.success }]} />
              <Text style={[styles.badgeText, { color: criticalAlert ? colors.alert : colors.success }]}>
                {criticalAlert ? 'Alerta' : 'Seguro'}
              </Text>
            </View>
          </View>
        </View>

        {/* Banner de Modo Simulación */}
        {simulationEnabled && (
          <View style={styles.simulationBanner}>
            <View style={styles.simulationBannerContent}>
              <MaterialCommunityIcons name="alert-circle-outline" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
              <Text style={styles.simulationBannerText}>Simulación Activa (Local)</Text>
            </View>
            <Pressable style={styles.escapeBtn} onPress={handleForceEscape}>
              <Text style={styles.escapeBtnText}>Forzar Escape</Text>
            </Pressable>
          </View>
        )}

        {/* Banner de Modo Offline/Cache */}
        {offlineMode && (
          <View style={styles.offlineBanner}>
            <MaterialCommunityIcons name="wifi-off" size={14} color="#FFFFFF" style={{ marginRight: 6 }} />
            <Text style={styles.offlineBannerText}>Modo Local Offline • Señal LoRa Simulada (Datos Guardados)</Text>
          </View>
        )}

        {/* Banner de Alertas */}
        {criticalAlert && !selectedAnimal && !selectedPotrero && (
          <View style={styles.alertContainer}>
            <View style={styles.alertCard}>
              <MaterialCommunityIcons
                name="alert-decagram"
                size={16}
                color={colors.alert}
                style={styles.alertIcon}
              />
              <Text style={styles.alertMessage} numberOfLines={1}>
                {criticalAlert.mensaje}
              </Text>
            </View>
          </View>
        )}

        {/* --- CONTROLES FLOTANTES A LA DERECHA (CAPAS Y FILTROS) --- */}
        <View style={styles.rightFloatingControls}>
          {/* Botón de Simulación */}
          <Pressable
            style={[
              styles.floatingLayersBtn,
              simulationEnabled && { backgroundColor: '#F59E0B' }
            ]}
            onPress={() => setSimulationEnabled(!simulationEnabled)}
          >
            <MaterialCommunityIcons
              name={simulationEnabled ? "play-circle" : "play-circle-outline"}
              size={22}
              color={simulationEnabled ? "#FFFFFF" : "#7D491C"}
            />
          </Pressable>

          {/* Botón de Capas */}
          <Pressable style={styles.floatingLayersBtn} onPress={() => setLayersModalVisible(true)}>
            <MaterialCommunityIcons name="layers-outline" size={22} color="#7D491C" />
          </Pressable>

          {/* Botón de Filtros */}
          <Pressable style={styles.floatingFilterBtn} onPress={handleOpenFilters}>
            <MaterialCommunityIcons name="filter-variant" size={22} color="#FFFFFF" />
            {activeFiltersCount > 0 && (
              <View style={styles.filterBadge}>
                <Text style={styles.filterBadgeText}>{activeFiltersCount}</Text>
              </View>
            )}
          </Pressable>
        </View>

        {/* --- CARDS DE DETALLE AL PIE --- */}
        {selectedAnimal ? (
          /* 1. FICHA DE ANIMAL SELECCIONADO (ESTILO CONSOLA CARBON) */
          <View style={styles.dashboardContainer}>
            <View style={styles.dashboardCard}>
              <View style={styles.cardHeader}>
                <View style={styles.animalTitleRow}>
                  <View style={[styles.miniBadge, { backgroundColor: '#F7F1E8' }]}>
                    <MaterialCommunityIcons name="cow" size={20} color={selectedAnimal.color} />
                  </View>
                  <View>
                    <Text style={styles.dashboardTitle}>{selectedAnimal.nombre}</Text>
                    <Text style={styles.caravanaText}>
                      Caravana: {selectedAnimal.caravana ?? selectedAnimal.id} • {selectedAnimal.raza}
                    </Text>
                  </View>
                </View>
                <Pressable onPress={() => setSelectedAnimal(null)} style={styles.closeCardButton}>
                  <MaterialCommunityIcons name="close" size={18} color={colors.textMuted} />
                </Pressable>
              </View>

              <View style={styles.detailDivider} />

              <View style={styles.detailsRow}>
                <Detail label="Lote / Potrero" value={selectedAnimal.potrero ?? 'Sin potrero'} color={selectedAnimal.color} />
                <Detail label="Estado" value={estadoLabel(selectedAnimal.estado)} color={selectedAnimal.color} />
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>Collar Batería</Text>
                  <View style={styles.batteryRow}>
                    <MaterialCommunityIcons
                      name={(selectedAnimal.bateria ?? 100) <= 20 ? 'battery-alert' : 'battery'}
                      size={16}
                      color={(selectedAnimal.bateria ?? 100) <= 20 ? colors.alert : colors.success}
                      style={{ marginRight: 4 }}
                    />
                    <Text style={styles.detailValue}>{selectedAnimal.bateria ?? '--'}%</Text>
                  </View>
                </View>
              </View>

              <Text style={styles.lastRead}>Última lectura: {selectedAnimal.ultimaLectura ?? 'sin datos'}</Text>

              {/* Acciones Rápidas */}
              <View style={styles.actionsRow}>
                <Pressable style={styles.actionBtnSecondary} onPress={() => handleCenterCoordinate(selectedAnimal.coordenadas)}>
                  <MaterialCommunityIcons name="crosshairs-gps" size={14} color="#7D491C" />
                  <Text style={styles.actionBtnText}>Centrar</Text>
                </Pressable>

                <Pressable style={styles.actionBtnSecondary} onPress={() => router.push(`/inventory/${selectedAnimal.id}` as any)}>
                  <MaterialCommunityIcons name="file-document-outline" size={14} color="#7D491C" />
                  <Text style={styles.actionBtnText}>Ficha</Text>
                </Pressable>

                <Pressable style={styles.actionBtnSecondary} onPress={() => router.push(`/inventory/movements/${selectedAnimal.id}` as any)}>
                  <MaterialCommunityIcons name="history" size={14} color="#7D491C" />
                  <Text style={styles.actionBtnText}>Historial</Text>
                </Pressable>

                {selectedAnimal.estado !== 'ok' && (
                  <Pressable style={styles.actionBtnAlert} onPress={() => handleResolveAlert(selectedAnimal.nombre)}>
                    <MaterialCommunityIcons name="check-circle-outline" size={14} color="#FFFFFF" />
                    <Text style={styles.actionBtnTextAlert}>Resolver</Text>
                  </Pressable>
                )}
              </View>
            </View>
          </View>
        ) : selectedPotrero && potreroStats ? (
          /* 2. FICHA DEL POTRERO SELECCIONADO (ESTILO CONSOLA CARBON) */
          <View style={styles.dashboardContainer}>
            <View style={styles.dashboardCard}>
              <View style={styles.cardHeader}>
                <View style={styles.animalTitleRow}>
                  <View style={[styles.miniBadge, { backgroundColor: '#F7F1E8' }]}>
                    <MaterialCommunityIcons name="fence" size={20} color="#7D491C" />
                  </View>
                  <View>
                    <Text style={styles.dashboardTitle}>{selectedPotrero.nombre}</Text>
                    <Text style={styles.caravanaText}>Sector de Pastura • Geocerca Activa</Text>
                  </View>
                </View>
                <Pressable onPress={() => setSelectedPotrero(null)} style={styles.closeCardButton}>
                  <MaterialCommunityIcons name="close" size={18} color={colors.textMuted} />
                </Pressable>
              </View>

              <View style={styles.detailDivider} />

              {/* Estadísticas de Potrero */}
              <View style={styles.statsRow}>
                <Stat value={String(potreroStats.total)} label="Cabezas" color="#7D491C" />
                <View style={styles.statDivider} />
                <Stat
                  value={String(potreroStats.alerts)}
                  label="Alertas"
                  color={potreroStats.alerts > 0 ? colors.alert : colors.success}
                />
                <View style={styles.statDivider} />
                <Stat
                  value={`${potreroStats.avgBattery}%`}
                  label="Prom. Batería"
                  color={potreroStats.avgBattery < 50 ? colors.warning : colors.success}
                />
              </View>

              {/* Resumen de categorías en potrero */}
              {potreroStats.total > 0 && (
                <View style={styles.categoriesSummary}>
                  <Text style={styles.categoriesSummaryTitle}>Composición del Rodeo:</Text>
                  <Text style={styles.categorySummaryText}>
                    {Object.entries(potreroStats.categoryCounts)
                      .map(([cat, count]) => `${count} ${cat}${count > 1 ? 's' : ''}`)
                      .join(' • ')}
                  </Text>
                </View>
              )}

              {/* Botón de acción contextual */}
              <Pressable
                style={styles.potreroActionBtn}
                onPress={() => {
                  setAppliedPotreros([selectedPotrero.nombre]);
                  setSelectedPotrero(null);
                }}
              >
                <MaterialCommunityIcons name="filter" size={14} color="#FFFFFF" />
                <Text style={styles.potreroActionBtnText}>Filtrar solo este Potrero</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          /* 3. RESUMEN GLOBAL DEL LOTE (BARRA HORIZONTAL COMPACTA PREMIUM) */
          <View style={styles.globalConsoleBarContainer}>
            <View style={styles.globalConsoleBar}>
              <View style={styles.consoleMetric}>
                <View style={[styles.consoleDot, { backgroundColor: '#7D491C' }]} />
                <Text style={styles.consoleValue}>{potreros.length}</Text>
                <Text style={styles.consoleLabel}>Lotes</Text>
              </View>
              <View style={styles.consoleDivider} />
              <View style={styles.consoleMetric}>
                <View style={[styles.consoleDot, { backgroundColor: colors.success }]} />
                <Text style={styles.consoleValue}>{displayAnimales.length}</Text>
                <Text style={styles.consoleLabel}>Ganado</Text>
              </View>
              <View style={styles.consoleDivider} />
              <View style={styles.consoleMetric}>
                <View
                  style={[
                    styles.consoleDot,
                    {
                      backgroundColor: displayAnimales.some((a) => a.estado !== 'ok')
                        ? colors.alert
                        : colors.success,
                    },
                  ]}
                />
                <Text
                  style={[
                    styles.consoleValue,
                    {
                      color: displayAnimales.some((a) => a.estado !== 'ok')
                        ? colors.alert
                        : '#101612',
                    },
                  ]}
                >
                  {displayAnimales.filter((a) => a.estado !== 'ok').length}
                </Text>
                <Text style={styles.consoleLabel}>Alertas</Text>
              </View>
            </View>
          </View>
        )}
      </View>

      {/* --- MODAL DE CAPAS DE MAPA (BOTTOM SHEET) --- */}
      <Modal
        visible={layersModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setLayersModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable style={styles.modalBackgroundPressable} onPress={() => setLayersModalVisible(false)} />
          <View style={styles.modalContent}>
            <View style={styles.dragHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Capas del Mapa</Text>
              <Pressable onPress={() => setLayersModalVisible(false)} style={styles.closeModalBtn}>
                <MaterialCommunityIcons name="close" size={20} color="#7D491C" />
              </Pressable>
            </View>

            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              {/* Tipo de Mapa */}
              <View style={styles.filterSection}>
                <Text style={styles.sectionLabel}>Tipo de Mapa</Text>
                <View style={styles.chipContainer}>
                  {[
                    { id: 'standard', label: 'Estándar' },
                    { id: 'satellite', label: 'Satelital' },
                    { id: 'hybrid', label: 'Híbrido' },
                  ].map((type) => {
                    const isSelected = mapType === type.id;
                    return (
                      <Pressable
                        key={type.id}
                        style={[styles.chip, isSelected && styles.chipActive]}
                        onPress={() => setMapType(type.id as any)}
                      >
                        <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                          {type.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={[styles.listSeparator, { marginVertical: 8 }]} />

              {/* Toggles de Capas */}
              <View style={styles.filterSection}>
                <Text style={styles.sectionLabel}>Visualización de Capas</Text>

                <View style={styles.layerSwitchRow}>
                  <View style={styles.layerSwitchLeft}>
                    <MaterialCommunityIcons name="cow" size={20} color="#7D491C" style={{ marginRight: 10 }} />
                    <Text style={styles.layerSwitchLabel}>Ganado / Animales</Text>
                  </View>
                  <Switch
                    value={showAnimales}
                    onValueChange={setShowAnimales}
                    trackColor={{ false: '#374151', true: '#7D491C' }}
                    thumbColor="#FFFFFF"
                  />
                </View>

                <View style={styles.layerSwitchRow}>
                  <View style={styles.layerSwitchLeft}>
                    <MaterialCommunityIcons name="fence" size={20} color="#7D491C" style={{ marginRight: 10 }} />
                    <Text style={styles.layerSwitchLabel}>Potreros / Geocercas</Text>
                  </View>
                  <Switch
                    value={showPotreros}
                    onValueChange={setShowPotreros}
                    trackColor={{ false: '#374151', true: '#7D491C' }}
                    thumbColor="#FFFFFF"
                  />
                </View>

                <View style={styles.layerSwitchRow}>
                  <View style={styles.layerSwitchLeft}>
                    <MaterialCommunityIcons name="router-wireless" size={20} color="#7D491C" style={{ marginRight: 10 }} />
                    <Text style={styles.layerSwitchLabel}>Gateways LoRa</Text>
                  </View>
                  <Switch
                    value={showGateways}
                    onValueChange={setShowGateways}
                    trackColor={{ false: '#374151', true: '#7D491C' }}
                    thumbColor="#FFFFFF"
                  />
                </View>

                <View style={styles.layerSwitchRow}>
                  <View style={styles.layerSwitchLeft}>
                    <MaterialCommunityIcons name="history" size={20} color="#7D491C" style={{ marginRight: 10 }} />
                    <Text style={styles.layerSwitchLabel}>Rastro Reciente</Text>
                  </View>
                  <Switch
                    value={showRastro}
                    onValueChange={setShowRastro}
                    trackColor={{ false: '#374151', true: '#7D491C' }}
                    thumbColor="#FFFFFF"
                  />
                </View>

                <View style={styles.layerSwitchRow}>
                  <View style={styles.layerSwitchLeft}>
                    <MaterialCommunityIcons name="wifi-off" size={20} color="#7D491C" style={{ marginRight: 10 }} />
                    <Text style={styles.layerSwitchLabel}>Modo Cache Offline</Text>
                  </View>
                  <Switch
                    value={offlineMode}
                    onValueChange={setOfflineMode}
                    trackColor={{ false: '#374151', true: '#7D491C' }}
                    thumbColor="#FFFFFF"
                  />
                </View>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* --- MODAL DE FILTROS AVANZADOS (BOTTOM SHEET) --- */}
      <Modal
        visible={filterModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          {/* Fondo semi-transparente para cerrar al dar click */}
          <Pressable style={styles.modalBackgroundPressable} onPress={() => setFilterModalVisible(false)} />

          <View style={styles.modalContent}>
            {/* Control de arrastre visual */}
            <View style={styles.dragHandle} />

            {/* Cabecera del modal */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filtros de Mapa</Text>
              <Pressable onPress={handleClearFilters} style={styles.clearBtn}>
                <Text style={styles.clearBtnText}>Limpiar</Text>
              </Pressable>
            </View>

            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              {/* Sección: Categorías */}
              <View style={styles.filterSection}>
                <Text style={styles.sectionLabel}>Categorías</Text>
                <View style={styles.chipContainer}>
                  {CATEGORIES.map((cat) => {
                    const isSelected = tempCategories.includes(cat);
                    return (
                      <Pressable
                        key={cat}
                        style={[styles.chip, isSelected && styles.chipActive]}
                        onPress={() => toggleTempCategory(cat)}
                      >
                        <View
                          style={[
                            styles.chipDot,
                            {
                              backgroundColor:
                                cat === 'Toro'
                                  ? '#3F51B5'
                                  : cat === 'Vaca'
                                  ? '#2E7D32'
                                  : cat === 'Vaquillona'
                                  ? '#009688'
                                  : cat === 'Ternero'
                                  ? '#FF9800'
                                  : '#795548',
                            },
                          ]}
                        />
                        <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                          {cat}s
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Sección: Potreros */}
              <View style={styles.filterSection}>
                <Text style={styles.sectionLabel}>Potreros / Geocercas</Text>
                <View style={styles.checkboxContainer}>
                  {potreros.map((p, index) => {
                    const isSelected = tempPotreros.includes(p.nombre);
                    const headCount = matchedAnimales.filter((a) => a.potrero === p.nombre).length;
                    return (
                      <View key={p.id}>
                        {index > 0 && <View style={styles.listSeparator} />}
                        <Pressable
                          style={styles.checkboxRow}
                          onPress={() => toggleTempPotrero(p.nombre)}
                        >
                          <View
                            style={[
                              styles.checkboxInput,
                              isSelected && styles.checkboxInputSelected,
                            ]}
                          >
                            {isSelected && (
                              <MaterialCommunityIcons name="check" size={14} color="#FFFFFF" />
                            )}
                          </View>
                          <Text style={styles.checkboxLabel}>{p.nombre}</Text>
                          <Text style={styles.checkboxCount}>
                            {headCount} {headCount === 1 ? 'cabeza' : 'cabezas'}
                          </Text>
                        </Pressable>
                      </View>
                    );
                  })}
                </View>
              </View>

              {/* Sección: Estado de Dispositivo */}
              <View style={styles.filterSection}>
                <Text style={styles.sectionLabel}>Estado de Alerta</Text>
                <View style={styles.chipContainer}>
                  {[
                    { id: 'ok', label: 'Estable', icon: 'check-circle', color: '#166534' },
                    { id: 'alerta', label: 'Fuera de límite', icon: 'error', color: colors.alert },
                    { id: 'bateria', label: 'Batería Crítica', icon: 'battery-alert', color: colors.warning },
                    { id: 'sin_senal', label: 'Sin Señal', icon: 'wifi-off', color: '#9A8B7E' },
                  ].map((est) => {
                    const isSelected = tempEstados.includes(est.id);
                    return (
                      <Pressable
                        key={est.id}
                        style={[styles.chip, isSelected && styles.chipActive]}
                        onPress={() => toggleTempEstado(est.id)}
                      >
                        <MaterialCommunityIcons
                          name={est.icon as any}
                          size={16}
                          color={isSelected ? '#7D491C' : est.color}
                          style={{ marginRight: 6 }}
                        />
                        <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                          {est.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Sección: Solo Alertas Toggle */}
              <View style={styles.alertToggleSection}>
                <View style={styles.alertToggleLeft}>
                  <View style={styles.alertToggleIconCircle}>
                    <MaterialCommunityIcons name="bell-ring" size={20} color={colors.alert} />
                  </View>
                  <View>
                    <Text style={styles.toggleTitle}>Mostrar solo alertas</Text>
                    <Text style={styles.toggleSubtitle}>Ocultar ganado en estado normal</Text>
                  </View>
                </View>
                <Switch
                  value={tempOnlyAlerts}
                  onValueChange={setTempOnlyAlerts}
                  trackColor={{ false: '#E5E7EB', true: '#7D491C' }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </ScrollView>

            {/* Acciones de Footer */}
            <View style={styles.footerContainer}>
              <Pressable style={styles.applyBtn} onPress={handleApplyFilters}>
                <MaterialCommunityIcons name="filter-variant" size={20} color="#FFFFFF" />
                <Text style={styles.applyBtnText}>Aplicar Filtros</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

function Detail({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={styles.detailItem}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={[styles.detailValue, { color }]} numberOfLines={1}>
        {value}
      </Text>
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
    backgroundColor: '#F4EFE6',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  markerWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 54,
    height: 54,
  },
  auraRingAlert: {
    position: 'absolute',
    borderRadius: 20,
    borderWidth: 2,
    height: 40,
    width: 40,
  },
  auraRingStatic: {
    position: 'absolute',
    borderRadius: 20,
    borderWidth: 2,
    borderStyle: 'dashed',
    height: 40,
    width: 40,
  },
  markerContainer: {
    alignItems: 'center',
    borderRadius: 17,
    height: 34,
    justifyContent: 'center',
    width: 34,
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
    backgroundColor: 'rgba(250, 247, 239, 0.94)',
    borderColor: 'rgba(125, 73, 28, 0.16)',
    borderRadius: radius.lg,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    ...shadow.card,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    color: '#101612',
    fontSize: 16,
    fontWeight: '800',
  },
  headerSubtitle: {
    color: 'rgba(16, 22, 18, 0.58)',
    fontSize: 12,
    marginTop: 2,
    fontWeight: '600',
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
  offlineBanner: {
    position: 'absolute',
    top: 114,
    left: spacing.lg,
    right: spacing.lg,
    backgroundColor: 'rgba(125, 73, 28, 0.92)',
    borderColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingVertical: 6,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    elevation: 6,
  },
  offlineBannerText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  alertContainer: {
    left: spacing.lg,
    position: 'absolute',
    right: spacing.lg,
    top: 148,
    elevation: 12,
    zIndex: 10,
  },
  alertCard: {
    alignItems: 'center',
    backgroundColor: 'rgba(211, 47, 47, 0.9)',
    borderColor: 'rgba(255, 255, 255, 0.15)',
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
    color: '#FFFFFF',
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
  },
  rightFloatingControls: {
    position: 'absolute',
    right: spacing.lg,
    bottom: 206,
    gap: 10,
    zIndex: 20,
  },
  floatingFilterBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#7D491C',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  floatingLayersBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(250, 247, 239, 0.94)',
    borderColor: 'rgba(125, 73, 28, 0.18)',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  filterBadge: {
    position: 'absolute',
    top: -3,
    right: -3,
    backgroundColor: '#D32F2F',
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  filterBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
  dashboardContainer: {
    bottom: 96,
    left: spacing.lg,
    position: 'absolute',
    right: spacing.lg,
    elevation: 12,
    zIndex: 10,
  },
  dashboardCard: {
    backgroundColor: 'rgba(250, 247, 239, 0.96)',
    borderColor: 'rgba(125, 73, 28, 0.14)',
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.md,
    ...shadow.card,
  },
  dashboardTitle: {
    color: '#101612',
    fontSize: 17,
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
    flex: 1,
  },
  miniBadge: {
    alignItems: 'center',
    borderRadius: radius.md,
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
  caravanaText: {
    color: 'rgba(16, 22, 18, 0.56)',
    fontSize: 12,
    marginTop: 2,
    fontWeight: '600',
  },
  closeCardButton: {
    alignItems: 'center',
    borderRadius: 16,
    height: 32,
    justifyContent: 'center',
    width: 32,
    backgroundColor: 'rgba(16, 22, 18, 0.06)',
  },
  detailDivider: {
    backgroundColor: 'rgba(125, 73, 28, 0.10)',
    height: 1,
    marginVertical: spacing.sm,
  },
  detailsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  detailItem: {
    flex: 1,
  },
  detailLabel: {
    color: 'rgba(16, 22, 18, 0.48)',
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailValue: {
    color: '#101612',
    fontSize: 14,
    fontWeight: '800',
    marginTop: 3,
  },
  batteryRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: 2,
  },
  lastRead: {
    color: 'rgba(16, 22, 18, 0.50)',
    fontSize: 11,
    marginTop: spacing.md,
    fontWeight: '600',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: spacing.md,
  },
  actionBtnSecondary: {
    flex: 1,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#F7F1E8',
    borderColor: 'rgba(125, 73, 28, 0.14)',
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  actionBtnAlert: {
    flex: 1.2,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#7D491C',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  actionBtnText: {
    color: '#7D491C',
    fontSize: 12,
    fontWeight: '700',
  },
  actionBtnTextAlert: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  statsRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: spacing.sm,
  },
  statColumn: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    color: '#101612',
    fontSize: 22,
    fontWeight: '900',
  },
  statLabel: {
    color: 'rgba(16, 22, 18, 0.48)',
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statDivider: {
    backgroundColor: 'rgba(125, 73, 28, 0.10)',
    height: 32,
    width: 1.5,
  },
  categoriesSummary: {
    backgroundColor: '#F7F1E8',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(125, 73, 28, 0.10)',
    padding: 10,
    marginTop: 14,
  },
  categoriesSummaryTitle: {
    fontSize: 10,
    fontWeight: '700',
    color: 'rgba(16, 22, 18, 0.48)',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  categorySummaryText: {
    fontSize: 13,
    color: '#101612',
    fontWeight: '600',
  },
  potreroActionBtn: {
    height: 40,
    backgroundColor: '#7D491C',
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 14,
  },
  potreroActionBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  webFallback: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  webFallbackTitle: {
    color: '#101612',
    fontSize: 18,
    fontWeight: '800',
  },
  webFallbackText: {
    color: 'rgba(16, 22, 18, 0.58)',
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  // Modal Estilo Carbon
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(16, 22, 18, 0.38)',
    justifyContent: 'flex-end',
  },
  modalBackgroundPressable: {
    ...StyleSheet.absoluteFillObject,
  },
  modalContent: {
    backgroundColor: '#FBF8F1',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    maxHeight: '85%',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.16,
    shadowRadius: 10,
    elevation: 10,
    borderWidth: 1,
    borderColor: 'rgba(125, 73, 28, 0.12)',
  },
  dragHandle: {
    width: 44,
    height: 5,
    backgroundColor: 'rgba(16, 22, 18, 0.14)',
    borderRadius: 3,
    alignSelf: 'center',
    marginVertical: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(125, 73, 28, 0.10)',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#101612',
  },
  closeModalBtn: {
    padding: 4,
  },
  clearBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  clearBtnText: {
    color: '#7D491C',
    fontSize: 14,
    fontWeight: '700',
  },
  modalScroll: {
    flexGrow: 0,
  },
  filterSection: {
    marginBottom: 22,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(16, 22, 18, 0.48)',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(125, 73, 28, 0.12)',
    backgroundColor: '#F7F1E8',
    minHeight: 40,
  },
  chipActive: {
    borderColor: '#7D491C',
    backgroundColor: 'rgba(125, 73, 28, 0.12)',
  },
  chipDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '700',
    color: 'rgba(16, 22, 18, 0.66)',
  },
  chipTextActive: {
    color: '#7D491C',
  },
  checkboxContainer: {
    backgroundColor: '#F7F1E8',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(125, 73, 28, 0.10)',
    paddingHorizontal: 14,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    minHeight: 48,
  },
  listSeparator: {
    height: 1,
    backgroundColor: 'rgba(125, 73, 28, 0.10)',
  },
  checkboxInput: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: 'rgba(16, 22, 18, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    backgroundColor: '#FFFFFF',
  },
  checkboxInputSelected: {
    backgroundColor: '#7D491C',
    borderColor: '#7D491C',
  },
  checkboxLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: '#101612',
  },
  checkboxCount: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(16, 22, 18, 0.48)',
  },
  alertToggleSection: {
    backgroundColor: 'rgba(211, 47, 47, 0.06)',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(211, 47, 47, 0.15)',
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  alertToggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 12,
  },
  alertToggleIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(211, 47, 47, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#101612',
  },
  toggleSubtitle: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(16, 22, 18, 0.52)',
    marginTop: 2,
  },
  footerContainer: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(125, 73, 28, 0.10)',
    paddingTop: 14,
    marginTop: 10,
  },
  applyBtn: {
    height: 48,
    backgroundColor: '#7D491C',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#7D491C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  applyBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  // Elementos del Mapa Customizados
  potreroLabelContainer: {
    backgroundColor: 'rgba(250, 247, 239, 0.86)',
    borderColor: 'rgba(125, 73, 28, 0.16)',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  potreroLabelSelected: {
    borderColor: '#C9823A',
    backgroundColor: 'rgba(16, 22, 18, 0.88)',
  },
  potreroLabelTitle: {
    fontSize: 9,
    fontWeight: '900',
    color: '#101612',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  potreroLabelTitleSelected: {
    color: '#FFFFFF',
  },
  potreroLabelSubtitle: {
    fontSize: 8,
    fontWeight: '700',
    color: 'rgba(16, 22, 18, 0.58)',
    marginTop: 1,
  },
  potreroLabelSubtitleSelected: {
    color: 'rgba(255, 255, 255, 0.72)',
  },
  gatewayMarker: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#7D491C',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  gatewayPulse: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#7D491C',
    opacity: 0.3,
  },
  globalConsoleBarContainer: {
    bottom: 96,
    left: spacing.lg,
    position: 'absolute',
    right: spacing.lg,
    elevation: 12,
    zIndex: 10,
    alignItems: 'center',
  },
  globalConsoleBar: {
    backgroundColor: 'rgba(250, 247, 239, 0.94)',
    borderColor: 'rgba(125, 73, 28, 0.16)',
    borderWidth: 1,
    borderRadius: 30,
    paddingHorizontal: 18,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    ...shadow.card,
  },
  consoleMetric: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  consoleDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  consoleValue: {
    color: '#101612',
    fontSize: 15,
    fontWeight: '800',
  },
  consoleLabel: {
    color: 'rgba(16, 22, 18, 0.58)',
    fontSize: 12,
    fontWeight: '600',
  },
  consoleDivider: {
    width: 1,
    height: 16,
    backgroundColor: 'rgba(125, 73, 28, 0.14)',
  },
  layerSwitchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(125, 73, 28, 0.10)',
  },
  layerSwitchLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  layerSwitchLabel: {
    color: '#101612',
    fontSize: 14,
    fontWeight: '700',
  },
  simulationBanner: {
    position: 'absolute',
    top: 90,
    left: 16,
    right: 16,
    backgroundColor: '#F59E0B',
    borderRadius: radius.md,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 99,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  simulationBannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  simulationBannerText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  escapeBtn: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  escapeBtnText: {
    color: '#F59E0B',
    fontSize: 11,
    fontWeight: '800',
  },
});
