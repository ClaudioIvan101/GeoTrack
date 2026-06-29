import { useMemo, useState, useEffect, useRef, type ComponentProps } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, ActivityIndicator } from 'react-native';
import { Stack, router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, radius, spacing, typography, shadow } from '@/constants/colors';
import { Button, ConfirmModal } from '@/components/ui';
import { useAppState } from '@/state/AppContext';
import { getJsonStorage } from '@/lib/storage';
import type { PerimeterVertex } from '@/types/app.types';

// Servicios de geometria y base de datos
import { loadEstanciaMap, savePotrero, DEFAULT_TENANT_ID } from '@/features/estancia-map/estanciaMap.service';
import { fromGeoJsonPolygon, toGeoJsonPolygon, validatePotrero, getInitialRegion } from '@/features/estancia-map/geo';
import type { LatLngPoint, Potrero } from '@/features/estancia-map/types';

const Maps = Platform.OS === 'web' ? null : require('react-native-maps');
const MapView = Maps?.default;
const Marker = Maps?.Marker;
const Polygon = Maps?.Polygon;
const Polyline = Maps?.Polyline;
const PROVIDER_GOOGLE = Maps?.PROVIDER_GOOGLE;

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

const LOT_TYPES: Array<{ label: string; icon: IconName; helper: string }> = [
  { label: 'Invernada', icon: 'grass', helper: 'Pastura' },
  { label: 'Cria', icon: 'cow', helper: 'Rodeo' },
  { label: 'Engorde', icon: 'scale-balance', helper: 'Carga' },
];

const defaultInitialRegion = {
  latitude: -34.6037,
  longitude: -58.3816,
  latitudeDelta: 0.01,
  longitudeDelta: 0.01,
};

const mapStyle = [
  { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#d8d1bf' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#9fb8bf' }] },
];

function polygonArea(vertices: PerimeterVertex[]) {
  if (vertices.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < vertices.length; i += 1) {
    const a = vertices[i];
    const b = vertices[(i + 1) % vertices.length];
    sum += a.x * b.y - b.x * a.y;
  }
  return Math.abs(sum / 2);
}

function drawingStatus(vertices: number, hasName: boolean) {
  if (vertices === 0) return { tone: 'empty' as const, label: 'Marca el primer punto', helper: 'Toca el mapa dentro del limite de tu estancia para iniciar.' };
  if (vertices < 3) return { tone: 'draft' as const, label: `Faltan ${3 - vertices} punto${3 - vertices === 1 ? '' : 's'}`, helper: 'Necesitas al menos 3 vertices.' };
  if (!hasName) return { tone: 'ready' as const, label: 'Limites listos', helper: 'Agrega un nombre al potrero para guardar.' };
  return { tone: 'complete' as const, label: 'Listo para registrar', helper: 'Revisa el area y confirma.' };
}

export default function NewGeofenceScreen() {
  const { addPerimeter, session } = useAppState();
  const mapRef = useRef<any>(null);

  // States
  const [name, setName] = useState('');
  const [lotType, setLotType] = useState('Engorde');
  const [vertices, setVertices] = useState<PerimeterVertex[]>([]);
  const [error, setError] = useState('');
  const [loadingMap, setLoadingMap] = useState(true);
  
  // Real Estancia Data
  const [estanciaId, setEstanciaId] = useState<string>('');
  const [mainPerimeterPoints, setMainPerimeterPoints] = useState<LatLngPoint[]>([]);
  const [mainPerimeterGeoJson, setMainPerimeterGeoJson] = useState<any>(null);
  const [existingPotreros, setExistingPotreros] = useState<Potrero[]>([]);
  const [mapFocused, setMapFocused] = useState(false);

  // Modales
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // Load estancia perimeter and existing potreros
  useEffect(() => {
    async function loadGeometry() {
      setLoadingMap(true);
      setError('');
      try {
        const est = await getJsonStorage<any>('geotrack/selectedEstablishment');
        if (!est?.id) {
          setError('No hay una estancia seleccionada. Vuelve y selecciona un campo.');
          setLoadingMap(false);
          return;
        }

        const estId = String(est.id);
        setEstanciaId(estId);

        const data = await loadEstanciaMap(estId, session?.tenantId ?? DEFAULT_TENANT_ID);
        
        if (data.perimeter) {
          setMainPerimeterGeoJson(data.perimeter.coordinates);
          const points = fromGeoJsonPolygon(data.perimeter.coordinates);
          setMainPerimeterPoints(points);
        }
        
        if (data.potreros) {
          setExistingPotreros(data.potreros);
        }
      } catch (err: any) {
        setError(err?.message || 'No se pudo cargar el perimetro de la estancia.');
      } finally {
        setLoadingMap(false);
      }
    }

    void loadGeometry();
  }, [session?.tenantId]);

  // Center map on main perimeter once loaded
  useEffect(() => {
    if (mainPerimeterPoints.length > 0 && mapRef.current && !mapFocused && !loadingMap) {
      const region = getInitialRegion(mainPerimeterPoints);
      setTimeout(() => {
        mapRef.current?.animateToRegion(region, 800);
        setMapFocused(true);
      }, 300);
    }
  }, [mainPerimeterPoints, loadingMap, mapFocused]);

  const areaHa = useMemo(() => {
    const rawArea = polygonArea(vertices);
    if (rawArea === 0) return 0;
    if (vertices[0] && Math.abs(vertices[0].y) > 1) {
      return Math.max(1, Math.round(rawArea * 1232100));
    }
    return Math.max(1, Math.round(rawArea / 1100));
  }, [vertices]);

  const status = useMemo(() => drawingStatus(vertices.length, Boolean(name.trim())), [vertices.length, name]);
  const canSave = vertices.length >= 3 && Boolean(name.trim()) && !loadingMap;
  const dirty = useMemo(() => name.trim().length > 0 || vertices.length > 0, [name, vertices]);

  // Map Initial Region based on main perimeter
  const mapInitialRegion = useMemo(() => {
    if (mainPerimeterPoints.length > 0) {
      return getInitialRegion(mainPerimeterPoints);
    }
    return defaultInitialRegion;
  }, [mainPerimeterPoints]);

  function addPoint(event: any) {
    if (loadingMap || saving) return;
    setError('');

    let latitude = 0;
    let longitude = 0;

    if (event.nativeEvent.coordinate) {
      latitude = event.nativeEvent.coordinate.latitude;
      longitude = event.nativeEvent.coordinate.longitude;
    } else {
      const { locationX, locationY } = event.nativeEvent;
      // Fallback para web
      latitude = locationY;
      longitude = locationX;
    }

    // Validacion rapida: si hay perimetro de estancia, avisar si el punto esta afuera
    if (mainPerimeterPoints.length > 0 && event.nativeEvent.coordinate) {
      const testPolygon = toGeoJsonPolygon(mainPerimeterPoints);
      const { point: turfHelper, polygon: turfPoly } = require('@turf/helpers');
      const booleanPointInPolygon = require('@turf/boolean-point-in-polygon').default;
      
      try {
        const polyFeature = turfPoly([testPolygon.coordinates[0]]);
        const pointFeature = turfHelper([longitude, latitude]);
        const isInside = booleanPointInPolygon(pointFeature, polyFeature);
        
        if (!isInside) {
          Alert.alert(
            'Fuera de limite',
            'El punto que intentas marcar esta fuera del perimetro principal de tu estancia.',
            [{ text: 'Entendido', style: 'default' }]
          );
          return;
        }
      } catch (err) {
        // Fallback si falla turf
      }
    }

    setVertices((prev) => [...prev, { x: longitude, y: latitude }]);
  }

  function undoPoint() {
    setVertices((prev) => prev.slice(0, -1));
    setError('');
  }

  function clearDrawing() {
    if (vertices.length >= 3) {
      Alert.alert('Limpiar dibujo', 'Se borraran todos los vertices marcados.', [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Limpiar', style: 'destructive', onPress: () => setVertices([]) },
      ]);
      return;
    }
    setVertices([]);
    setError('');
  }

  function closePotrero() {
    if (vertices.length < 3) {
      setError('Marca al menos 3 vertices antes de cerrar.');
      return;
    }
    setError('');
  }

  function handleSave() {
    if (vertices.length < 3) return setError('Marca al menos 3 vertices.');
    if (!name.trim()) return setError('Agrega un nombre para guardar.');
    
    // Validaciones espaciales con geo.ts
    const latLngPoints = vertices.map((v) => ({ latitude: v.y, longitude: v.x }));
    const validation = validatePotrero(latLngPoints, mainPerimeterGeoJson, existingPotreros);
    
    if (!validation.valid) {
      setError(validation.message ?? 'El potrero no es valido.');
      Alert.alert('Trazado invalido', validation.message ?? 'El potrero no cumple con las reglas espaciales.');
      return;
    }

    setConfirmSaveOpen(true);
  }

  async function executeSave() {
    setConfirmSaveOpen(false);
    setSaving(true);
    setError('');
    
    try {
      const latLngPoints = vertices.map((v) => ({ latitude: v.y, longitude: v.x }));
      const geojson = toGeoJsonPolygon(latLngPoints);
      
      // Guardar en base de datos real (Supabase)
      await savePotrero({
        estanciaId: estanciaId,
        tenantId: session?.tenantId ?? DEFAULT_TENANT_ID,
        nombre: name.trim(),
        coordinates: geojson,
        userId: session?.id ?? null,
      });

      // Guardar tambien en drafts locales por compatibilidad
      await addPerimeter({
        name: name.trim(),
        lotType,
        vertices,
      });

      setSavedOpen(true);
    } catch (err: any) {
      const errMsg = err?.message || 'No se pudo registrar el potrero en el servidor.';
      setError(errMsg);
      Alert.alert('Error al guardar', errMsg);
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Registrar Potrero',
          headerShadowVisible: false,
          headerStyle: { backgroundColor: '#FBF8F1' },
          headerBackVisible: false,
          headerLeft: () => (
            <Pressable
              onPress={() => {
                if (dirty) setConfirmCancelOpen(true);
                else router.back();
              }}
              style={styles.backBtn}
            >
              <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
            </Pressable>
          ),
        }}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.heroRow}>
          <View>
            <Text style={styles.title}>Registrar Potrero</Text>
            <Text style={styles.subtitle}>Dibuja el contorno dentro del perimetro de tu estancia.</Text>
          </View>
          <View style={[styles.statusPill, styles[`statusPill_${status.tone}`]]}>
            <MaterialCommunityIcons
              name={status.tone === 'complete' ? 'check-circle' : status.tone === 'empty' ? 'map-marker-plus' : 'vector-polygon'}
              size={15}
              color={status.tone === 'complete' ? colors.success : colors.primary}
            />
            <Text style={[styles.statusPillText, status.tone === 'complete' && styles.statusPillTextComplete]}>
              {status.tone === 'complete' ? 'Listo' : status.label}
            </Text>
          </View>
        </View>

        <View style={styles.editorCard}>
          <View style={styles.mapHeader}>
            <View>
              <Text style={styles.mapTitle}>Editor de alambrado</Text>
              <Text style={styles.mapSubtitle}>{status.helper}</Text>
            </View>
            <View style={styles.vertexCounter}>
              <Text style={styles.vertexCounterValue}>{vertices.length}</Text>
              <Text style={styles.vertexCounterLabel}>vertices</Text>
            </View>
          </View>

          {loadingMap ? (
            <View style={[styles.canvasContainer, styles.centered]}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.loadingText}>Cargando mapa satelital del campo...</Text>
            </View>
          ) : Platform.OS === 'web' || !MapView ? (
            <Pressable style={styles.canvas} onPress={addPoint}>
              <View style={styles.gridOverlay} />
              {vertices.length >= 2 && <View style={styles.webGuideLine} />}
              {vertices.map((point, index) => (
                <View
                  key={`${point.x}-${point.y}-${index}`}
                  style={[
                    styles.vertex,
                    index === 0 && styles.vertexStart,
                    index === vertices.length - 1 && styles.vertexLast,
                    { left: point.x - 11, top: point.y - 11 },
                  ]}
                >
                  <Text style={styles.vertexNumberText}>{index + 1}</Text>
                </View>
              ))}
              <View style={styles.simulationBadge}>
                <MaterialCommunityIcons name="monitor" size={14} color="#FFFFFF" />
                <Text style={styles.simulationBadgeText}>Simulacion web</Text>
              </View>
            </Pressable>
          ) : (
            <View style={styles.canvasContainer}>
              <MapView
                ref={mapRef}
                provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
                style={styles.map}
                mapType="satellite"
                customMapStyle={mapStyle}
                initialRegion={mapInitialRegion}
                onPress={addPoint}
              >
                {/* Dibujar el perimetro principal como limite visual */}
                {mainPerimeterPoints.length >= 3 && (
                  <Polygon
                    coordinates={mainPerimeterPoints}
                    fillColor="rgba(255, 255, 255, 0.05)"
                    strokeColor="#FFFFFF"
                    strokeWidth={2.5}
                    lineDashPattern={[5, 5]}
                  />
                )}

                {/* Dibujar potreros existentes para evitar superposiciones */}
                {existingPotreros.map((pot) => {
                  const pts = fromGeoJsonPolygon(pot.coordinates);
                  if (pts.length < 3) return null;
                  return (
                    <Polygon
                      key={pot.id}
                      coordinates={pts}
                      fillColor="rgba(0, 0, 0, 0.35)"
                      strokeColor="rgba(255, 255, 255, 0.4)"
                      strokeWidth={1.5}
                    />
                  );
                })}

                {/* Dibujar el nuevo potrero que el usuario esta trazando */}
                {vertices.length >= 3 && (
                  <Polygon
                    coordinates={vertices.map((v) => ({ latitude: v.y, longitude: v.x }))}
                    fillColor="rgba(201, 130, 58, 0.25)"
                    strokeColor="#C9823A"
                    strokeWidth={3}
                  />
                )}

                {vertices.length >= 2 && (
                  <Polyline
                    coordinates={vertices.map((v) => ({ latitude: v.y, longitude: v.x }))}
                    strokeColor="#F8F4E9"
                    strokeWidth={4}
                  />
                )}

                {vertices.map((point, index) => (
                  <Marker
                    key={`${point.x}-${point.y}-${index}`}
                    coordinate={{ latitude: point.y, longitude: point.x }}
                    anchor={{ x: 0.5, y: 0.5 }}
                  >
                    <View style={[styles.vertexMarker, index === 0 && styles.vertexMarkerStart, index === vertices.length - 1 && styles.vertexMarkerLast]}>
                      <Text style={styles.vertexNumber}>{index + 1}</Text>
                    </View>
                  </Marker>
                ))}
              </MapView>
              <View style={styles.mapBadge}>
                <MaterialCommunityIcons name="gesture-tap" size={14} color="#FFFFFF" />
                <Text style={styles.mapBadgeText}>Toca dentro del limite guia</Text>
              </View>
            </View>
          )}

          <View style={styles.toolBar}>
            <ToolButton icon="undo" label="Deshacer" disabled={vertices.length === 0 || saving} onPress={undoPoint} />
            <ToolButton icon="vector-polyline" label="Cerrar" disabled={vertices.length < 3 || saving} onPress={closePotrero} />
            <ToolButton icon="trash-can-outline" label="Limpiar" disabled={vertices.length === 0 || saving} onPress={clearDrawing} />
          </View>

          <View style={styles.metricsRow}>
            <Metric icon="ruler-square-compass" label="Area" value={`${areaHa} ha`} />
            <Metric icon="vector-point" label="Vertices" value={`${vertices.length}/3 min.`} />
            <Metric icon={canSave ? 'check-circle-outline' : 'progress-pencil'} label="Estado" value={canSave ? 'Valido' : 'Borrador'} tone={canSave ? 'success' : 'warning'} />
          </View>
        </View>

        <View style={styles.formCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIcon}>
              <MaterialCommunityIcons name="clipboard-text-outline" size={18} color={colors.primary} />
            </View>
            <View>
              <Text style={styles.sectionTitle}>Datos del potrero</Text>
              <Text style={styles.sectionSubtitle}>Esta ficha aparece cuando consultes la geocerca.</Text>
            </View>
          </View>

          <View style={styles.inputWrap}>
            <Text style={styles.label}>Nombre</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej: Potrero Norte"
              placeholderTextColor={`${colors.textMuted}99`}
              value={name}
              onChangeText={(value) => {
                setName(value);
                setError('');
              }}
              editable={!saving}
            />
          </View>

          <View style={styles.inputWrap}>
            <Text style={styles.label}>Tipo de lote</Text>
            <View style={styles.typeRow}>
              {LOT_TYPES.map((type) => {
                const selected = lotType === type.label;
                return (
                  <Pressable
                    key={type.label}
                    style={[styles.typeChip, selected && styles.typeChipSelected]}
                    onPress={() => !saving && setLotType(type.label)}
                  >
                    <MaterialCommunityIcons name={type.icon} size={18} color={selected ? '#FFFFFF' : colors.primary} />
                    <View>
                      <Text style={[styles.typeChipText, selected && styles.typeChipTextSelected]}>{type.label}</Text>
                      <Text style={[styles.typeChipHelper, selected && styles.typeChipHelperSelected]}>{type.helper}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        {!!error && (
          <View style={styles.errorBox}>
            <MaterialCommunityIcons name="alert-circle-outline" size={18} color={colors.alert} />
            <Text style={styles.error}>{error}</Text>
          </View>
        )}

        <View style={styles.actions}>
          {saving ? (
            <ActivityIndicator size="small" color={colors.primary} style={{ marginBottom: 12 }} />
          ) : (
            <Button label="Guardar Potrero" icon="content-save-outline" onPress={handleSave} disabled={!canSave} />
          )}
          <Button
            label="Cancelar"
            variant="ghost"
            onPress={() => {
              if (dirty) setConfirmCancelOpen(true);
              else router.back();
            }}
            disabled={saving}
          />
        </View>
      </ScrollView>

      <ConfirmModal
        visible={confirmCancelOpen}
        title="Cancelar registro"
        description="Se perdera el dibujo actual del potrero."
        confirmLabel="Descartar"
        cancelLabel="Seguir editando"
        tone="danger"
        onCancel={() => setConfirmCancelOpen(false)}
        onConfirm={() => {
          setConfirmCancelOpen(false);
          router.back();
        }}
      />

      <ConfirmModal
        visible={confirmSaveOpen}
        title="Guardar Potrero"
        description="Se registrara el potrero con los limites marcados."
        confirmLabel="Guardar"
        cancelLabel="Revisar"
        onCancel={() => setConfirmSaveOpen(false)}
        onConfirm={executeSave}
      />

      <ConfirmModal
        visible={savedOpen}
        title="Guardado"
        description="El nuevo potrero ya quedo registrado en la app."
        confirmLabel="Ir al inicio"
        showCancel={false}
        onCancel={() => {
          savedOpen && setSavedOpen(false);
          router.replace('/(tabs)');
        }}
        onConfirm={() => {
          setSavedOpen(false);
          router.replace('/(tabs)');
        }}
      />
    </View>
  );
}

function ToolButton({
  icon,
  label,
  disabled,
  onPress,
}: {
  icon: IconName;
  label: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable disabled={disabled} style={[styles.toolButton, disabled && styles.toolButtonDisabled]} onPress={onPress}>
      <MaterialCommunityIcons name={icon} size={18} color={disabled ? 'rgba(16, 22, 18, 0.28)' : colors.primary} />
      <Text style={[styles.toolButtonText, disabled && styles.toolButtonTextDisabled]}>{label}</Text>
    </Pressable>
  );
}

function Metric({
  icon,
  label,
  value,
  tone,
}: {
  icon: IconName;
  label: string;
  value: string;
  tone?: 'success' | 'warning';
}) {
  const color = tone === 'success' ? colors.success : tone === 'warning' ? colors.warning : colors.primary;

  return (
    <View style={styles.metricItem}>
      <MaterialCommunityIcons name={icon} size={17} color={color} />
      <View>
        <Text style={styles.metricLabel}>{label}</Text>
        <Text style={[styles.metricValue, { color }]}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FBF8F1',
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  heroRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.titleL,
    color: '#101612',
  },
  subtitle: {
    ...typography.bodyM,
    color: 'rgba(16, 22, 18, 0.58)',
    marginTop: spacing.xs,
    maxWidth: 240,
  },
  statusPill: {
    alignItems: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  statusPill_empty: {
    backgroundColor: '#F7F1E8',
    borderColor: 'rgba(125, 73, 28, 0.16)',
  },
  statusPill_draft: {
    backgroundColor: colors.warningSoft,
    borderColor: colors.warningBorder,
  },
  statusPill_ready: {
    backgroundColor: 'rgba(201, 130, 58, 0.12)',
    borderColor: 'rgba(201, 130, 58, 0.22)',
  },
  statusPill_complete: {
    backgroundColor: colors.successSoft,
    borderColor: 'rgba(22, 101, 52, 0.16)',
  },
  statusPillText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '900',
  },
  statusPillTextComplete: {
    color: colors.success,
  },
  editorCard: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(125, 73, 28, 0.12)',
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.md,
    ...shadow.card,
  },
  mapHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  mapTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#101612',
  },
  mapSubtitle: {
    fontSize: 11,
    color: 'rgba(16, 22, 18, 0.48)',
    fontWeight: '700',
    marginTop: 2,
    maxWidth: 200,
  },
  vertexCounter: {
    alignItems: 'center',
    backgroundColor: '#F7F1E8',
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  vertexCounterValue: {
    fontSize: 15,
    fontWeight: '900',
    color: colors.primary,
  },
  vertexCounterLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: 'rgba(125, 73, 28, 0.6)',
    textTransform: 'uppercase',
  },
  canvasContainer: {
    borderRadius: radius.lg,
    height: 280,
    overflow: 'hidden',
    position: 'relative',
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EAE5DB',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  canvas: {
    backgroundColor: '#EAE5DB',
    borderRadius: radius.lg,
    height: 280,
    overflow: 'hidden',
    position: 'relative',
  },
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderColor: 'rgba(16, 22, 18, 0.05)',
    borderWidth: 1,
    opacity: 0.35,
  },
  webGuideLine: {
    backgroundColor: 'transparent',
    borderColor: '#C9823A',
    borderStyle: 'dashed',
    borderWidth: 2,
    bottom: 40,
    left: 40,
    position: 'absolute',
    right: 40,
    top: 40,
  },
  vertex: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderColor: colors.primary,
    borderRadius: 11,
    borderWidth: 2,
    height: 22,
    justifyContent: 'center',
    position: 'absolute',
    width: 22,
    zIndex: 5,
  },
  vertexStart: {
    borderColor: colors.success,
  },
  vertexLast: {
    borderColor: colors.warning,
  },
  vertexNumberText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#101612',
  },
  vertexMarker: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderColor: colors.primary,
    borderRadius: 12,
    borderWidth: 2.5,
    height: 24,
    justifyContent: 'center',
    width: 24,
  },
  vertexMarkerStart: {
    borderColor: colors.success,
  },
  vertexMarkerLast: {
    borderColor: colors.warning,
  },
  vertexNumber: {
    fontSize: 10,
    fontWeight: '900',
    color: '#101612',
  },
  simulationBadge: {
    alignItems: 'center',
    backgroundColor: 'rgba(16, 22, 18, 0.65)',
    borderRadius: radius.sm,
    bottom: 8,
    flexDirection: 'row',
    gap: 4,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    position: 'absolute',
  },
  simulationBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  mapBadge: {
    alignItems: 'center',
    backgroundColor: 'rgba(16, 22, 18, 0.72)',
    borderRadius: radius.sm,
    bottom: 8,
    flexDirection: 'row',
    gap: 4,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    position: 'absolute',
  },
  mapBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  toolBar: {
    borderBottomColor: 'rgba(16, 22, 18, 0.05)',
    borderBottomWidth: 1,
    flexDirection: 'row',
    paddingVertical: spacing.md,
  },
  toolButton: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    paddingVertical: 4,
  },
  toolButtonDisabled: {
    opacity: 0.35,
  },
  toolButtonText: {
    color: '#101612',
    fontSize: 12,
    fontWeight: '900',
  },
  toolButtonTextDisabled: {
    color: 'rgba(16, 22, 18, 0.38)',
  },
  metricsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingTop: spacing.md,
  },
  metricItem: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 8,
  },
  metricLabel: {
    color: 'rgba(16, 22, 18, 0.48)',
    fontSize: 9,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  metricValue: {
    fontSize: 13,
    fontWeight: '900',
    marginTop: 1,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(125, 73, 28, 0.12)',
    borderRadius: radius.xl,
    borderWidth: 1,
    marginTop: spacing.md,
    padding: spacing.md,
    ...shadow.card,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  sectionIcon: {
    alignItems: 'center',
    backgroundColor: '#F7F1E8',
    borderRadius: radius.md,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#101612',
  },
  sectionSubtitle: {
    fontSize: 11,
    color: 'rgba(16, 22, 18, 0.48)',
    fontWeight: '700',
    marginTop: 1,
  },
  inputWrap: {
    marginBottom: spacing.md,
  },
  label: {
    color: '#101612',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
  },
  input: {
    backgroundColor: '#F7F1E8',
    borderRadius: radius.md,
    color: '#101612',
    fontSize: 14,
    fontWeight: '700',
    minHeight: 46,
    paddingHorizontal: spacing.md,
  },
  typeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  typeChip: {
    alignItems: 'center',
    backgroundColor: '#F7F1E8',
    borderRadius: radius.md,
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 8,
    paddingVertical: spacing.sm,
  },
  typeChipSelected: {
    backgroundColor: colors.primary,
  },
  typeChipText: {
    color: '#101612',
    fontSize: 12,
    fontWeight: '900',
  },
  typeChipTextSelected: {
    color: '#FFFFFF',
  },
  typeChipHelper: {
    color: 'rgba(16, 22, 18, 0.48)',
    fontSize: 9,
    fontWeight: '800',
    marginTop: 1,
  },
  typeChipHelperSelected: {
    color: 'rgba(255, 255, 255, 0.65)',
  },
  errorBox: {
    alignItems: 'center',
    backgroundColor: colors.alertSoft,
    borderColor: colors.alertBorder,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.md,
    padding: spacing.md,
  },
  error: {
    color: colors.alert,
    flex: 1,
    fontSize: 12,
    fontWeight: '800',
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  loadingText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '800',
    marginTop: 8,
  },
});
