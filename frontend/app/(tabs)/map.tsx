import { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  ScrollView,
  Switch,
  Modal,
  Dimensions,
} from 'react-native';
import { Stack, router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { colors, radius, shadow, spacing } from '@/constants/colors';
import { useMapData, type MapAnimal, type MapPotrero } from '@/features/mapa-geocerca/hooks/useMapData';
import { useAppState } from '@/state/AppContext';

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
  if (estado === 'alerta') return 'Fuera de perímetro';
  if (estado === 'bateria') return 'Batería baja';
  if (estado === 'sin_senal') return 'Sin señal';
  return 'Estable';
};

const CATEGORIES = ['Toro', 'Vaca', 'Vaquillona', 'Ternero', 'Novillo'];

export default function MapScreen() {
  const { animales, potreros, criticalAlert } = useMapData();
  const { animals: stateAnimals } = useAppState();

  const [selectedAnimal, setSelectedAnimal] = useState<(MapAnimal & { categoria: string; raza: string }) | null>(null);
  const [selectedPotrero, setSelectedPotrero] = useState<MapPotrero | null>(null);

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

  // Vinculación de datos de mapa con la base de datos de inventario
  const matchedAnimales = useMemo(() => {
    return animales.map((animal) => {
      const dbAnimal = stateAnimals.find(
        (sa) => sa.caravana === animal.caravana || sa.id === String(animal.id)
      );
      return {
        ...animal,
        categoria: dbAnimal?.categoria || 'Vaca',
        raza: dbAnimal?.raza || 'Hereford',
      };
    });
  }, [animales, stateAnimals]);

  // Lógica de filtrado de animales
  const filteredAnimales = useMemo(() => {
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
  }, [matchedAnimales, appliedCategories, appliedPotreros, appliedEstados, appliedOnlyAlerts]);

  // Contador de filtros activos
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (appliedCategories.length > 0) count++;
    if (appliedPotreros.length > 0) count++;
    if (appliedEstados.length > 0) count++;
    if (appliedOnlyAlerts) count++;
    return count;
  }, [appliedCategories, appliedPotreros, appliedEstados, appliedOnlyAlerts]);

  // Inicializar región en el primer animal filtrado
  const initialRegion = useMemo(() => {
    const firstAnimal = filteredAnimales[0]?.coordenadas || animales[0]?.coordenadas;
    return {
      latitude: firstAnimal?.latitude ?? -34.6037,
      longitude: firstAnimal?.longitude ?? -58.3816,
      latitudeDelta: 0.02,
      longitudeDelta: 0.02,
    };
  }, [animales]);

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
            provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
            style={styles.map}
            customMapStyle={mapStyle}
            initialRegion={initialRegion}
            onPress={() => {
              setSelectedAnimal(null);
              setSelectedPotrero(null);
            }}
          >
            {/* Polígonos de Potreros */}
            {potreros.map((potrero) => {
              const isSelected = selectedPotrero?.id === potrero.id;
              return (
                <Polygon
                  key={potrero.id}
                  coordinates={potrero.vertices}
                  fillColor={isSelected ? 'rgba(125, 73, 28, 0.35)' : potrero.color}
                  strokeColor={isSelected ? '#7D491C' : colors.primary}
                  strokeWidth={isSelected ? 3.5 : 2.5}
                  tappable={true}
                  onPress={(event: any) => {
                    event.stopPropagation();
                    setSelectedPotrero(potrero);
                    setSelectedAnimal(null);
                  }}
                />
              );
            })}

            {/* Marcadores de Animales */}
            {filteredAnimales.map((animal) => {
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
                    setSelectedPotrero(null);
                  }}
                >
                  <View
                    style={[
                      styles.auraRing,
                      { backgroundColor: auraColor, borderColor: `${animal.color}25` },
                    ]}
                  >
                    <View style={[styles.markerContainer, { borderColor: animal.color }]}>
                      <MaterialCommunityIcons name="cow" size={13} color={animal.color} />
                    </View>
                  </View>
                </Marker>
              );
            })}
          </MapView>
        )}

        {/* Cabecera Overlay */}
        <View style={styles.headerOverlay}>
          <View style={styles.headerContent}>
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>Monitoreo Geocerca</Text>
              <Text style={styles.headerSubtitle}>
                {potreros.length} {potreros.length === 1 ? 'Lote' : 'Lotes'} - {filteredAnimales.length}{' '}
                {filteredAnimales.length === 1 ? 'Animal activo' : 'Animales activos'}
              </Text>
            </View>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: criticalAlert ? colors.alertSoft : colors.successSoft },
              ]}
            >
              <View style={[styles.badgeDot, { backgroundColor: criticalAlert ? colors.alert : colors.success }]} />
              <Text style={[styles.badgeText, { color: criticalAlert ? colors.alert : colors.success }]}>
                {criticalAlert ? 'Alerta' : 'Seguro'}
              </Text>
            </View>
          </View>
        </View>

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

        {/* Botón flotante para abrir Filtros Avanzados */}
        <Pressable style={styles.floatingFilterBtn} onPress={handleOpenFilters}>
          <MaterialCommunityIcons name="filter-variant" size={24} color="#FFFFFF" />
          {activeFiltersCount > 0 && (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{activeFiltersCount}</Text>
            </View>
          )}
        </Pressable>

        {/* --- CARDS DE DETALLE AL PIE --- */}
        {selectedAnimal ? (
          /* 1. FICHA DE ANIMAL SELECCIONADO */
          <View style={styles.dashboardContainer}>
            <View style={styles.dashboardCard}>
              <View style={styles.cardHeader}>
                <View style={styles.animalTitleRow}>
                  <View style={[styles.miniBadge, { backgroundColor: `${selectedAnimal.color}15` }]}>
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
                      style={{ marginRight: 3 }}
                    />
                    <Text style={styles.detailValue}>{selectedAnimal.bateria ?? '--'}%</Text>
                  </View>
                </View>
              </View>

              <Text style={styles.lastRead}>Última lectura: {selectedAnimal.ultimaLectura ?? 'sin datos'}</Text>
            </View>
          </View>
        ) : selectedPotrero && potreroStats ? (
          /* 2. FICHA DEL POTRERO SELECCIONADO (NUEVA MEJORA) */
          <View style={styles.dashboardContainer}>
            <View style={styles.dashboardCard}>
              <View style={styles.cardHeader}>
                <View style={styles.animalTitleRow}>
                  <View style={[styles.miniBadge, { backgroundColor: 'rgba(125, 73, 28, 0.1)' }]}>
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
                  <Text style={styles.categoriesSummaryTitle}>Composición:</Text>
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
          /* 3. RESUMEN GLOBAL DEL LOTE */
          <View style={styles.dashboardContainer}>
            <View style={styles.dashboardCard}>
              <Text style={styles.dashboardTitle}>Resumen del lote</Text>
              <View style={styles.statsRow}>
                <Stat value={String(potreros.length)} label="Perímetros" />
                <View style={styles.statDivider} />
                <Stat value={String(filteredAnimales.length)} label="Animales" color="#7D491C" />
                <View style={styles.statDivider} />
                <Stat
                  value={String(filteredAnimales.filter((a) => a.estado !== 'ok').length)}
                  label="Alertas"
                  color={
                    filteredAnimales.some((a) => a.estado !== 'ok') ? colors.alert : colors.success
                  }
                />
              </View>
            </View>
          </View>
        )}
      </View>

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
    borderColor: 'rgba(6, 35, 34, 0.08)',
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
  floatingFilterBtn: {
    position: 'absolute',
    right: spacing.lg,
    bottom: 260,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#7D491C',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    zIndex: 20,
  },
  filterBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#D32F2F',
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  filterBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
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
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderColor: 'rgba(6, 35, 34, 0.08)',
    borderRadius: radius.xl,
    borderWidth: 1.5,
    padding: spacing.lg,
    ...shadow.card,
  },
  dashboardTitle: {
    color: colors.text,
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
    color: colors.textMuted,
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
    backgroundColor: '#F3F4F6',
  },
  detailDivider: {
    backgroundColor: 'rgba(6, 35, 34, 0.06)',
    height: 1.5,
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
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailValue: {
    color: colors.text,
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
    color: colors.textMuted,
    fontSize: 11,
    marginTop: spacing.md,
    fontWeight: '600',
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
    color: colors.text,
    fontSize: 22,
    fontWeight: '900',
  },
  statLabel: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statDivider: {
    backgroundColor: 'rgba(6, 35, 34, 0.06)',
    height: 32,
    width: 1.5,
  },
  categoriesSummary: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.05)',
    padding: 10,
    marginTop: 14,
  },
  categoriesSummaryTitle: {
    fontSize: 10,
    fontWeight: '700',
    color: 'rgba(15, 15, 16, 0.45)',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  categorySummaryText: {
    fontSize: 13,
    color: '#000000',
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
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  webFallbackText: {
    color: colors.textMuted,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  // Modal de Filtro
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 15, 16, 0.4)',
    justifyContent: 'flex-end',
  },
  modalBackgroundPressable: {
    ...StyleSheet.absoluteFillObject,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    maxHeight: '85%',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 10,
  },
  dragHandle: {
    width: 44,
    height: 5,
    backgroundColor: '#E5E7EB',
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
    borderBottomColor: 'rgba(6, 35, 34, 0.06)',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#000000',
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
    color: 'rgba(15, 15, 16, 0.45)',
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
    borderColor: 'rgba(6, 35, 34, 0.08)',
    backgroundColor: '#FFFFFF',
    minHeight: 40,
  },
  chipActive: {
    borderColor: '#7D491C',
    backgroundColor: 'rgba(125, 73, 28, 0.08)',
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
    color: 'rgba(15, 15, 16, 0.65)',
  },
  chipTextActive: {
    color: '#7D491C',
  },
  checkboxContainer: {
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.06)',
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
    backgroundColor: 'rgba(6, 35, 34, 0.05)',
  },
  checkboxInput: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: 'rgba(6, 35, 34, 0.25)',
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
    color: '#000000',
  },
  checkboxCount: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(15, 15, 16, 0.45)',
  },
  alertToggleSection: {
    backgroundColor: 'rgba(211, 47, 47, 0.03)',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(211, 47, 47, 0.1)',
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
    backgroundColor: '#FFEAE8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#000000',
  },
  toggleSubtitle: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(15, 15, 16, 0.5)',
    marginTop: 2,
  },
  footerContainer: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(6, 35, 34, 0.06)',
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
});
