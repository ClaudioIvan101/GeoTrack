import { useMemo, useState, type ComponentProps } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Stack, router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, radius, spacing, typography, shadow } from '@/constants/colors';
import { Button, ConfirmModal } from '@/components/ui';
import { useAppState } from '@/state/AppContext';
import type { PerimeterVertex } from '@/types/app.types';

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

const initialRegion = {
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
  if (vertices === 0) return { tone: 'empty' as const, label: 'Marca el primer punto', helper: 'Toca el mapa para iniciar el alambrado.' };
  if (vertices < 3) return { tone: 'draft' as const, label: `Faltan ${3 - vertices} punto${3 - vertices === 1 ? '' : 's'}`, helper: 'Necesitas al menos 3 vertices.' };
  if (!hasName) return { tone: 'ready' as const, label: 'Perimetro listo', helper: 'Agrega un nombre para guardar.' };
  return { tone: 'complete' as const, label: 'Listo para guardar', helper: 'Revisa el area y confirma.' };
}

export default function NewGeofenceScreen() {
  const { addPerimeter } = useAppState();
  const [name, setName] = useState('');
  const [lotType, setLotType] = useState('Engorde');
  const [vertices, setVertices] = useState<PerimeterVertex[]>([]);
  const [error, setError] = useState('');
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);

  const areaHa = useMemo(() => {
    const rawArea = polygonArea(vertices);
    if (rawArea === 0) return 0;
    if (vertices[0] && Math.abs(vertices[0].y) > 1) {
      return Math.max(1, Math.round(rawArea * 1232100));
    }
    return Math.max(1, Math.round(rawArea / 1100));
  }, [vertices]);

  const status = useMemo(() => drawingStatus(vertices.length, Boolean(name.trim())), [vertices.length, name]);
  const canSave = vertices.length >= 3 && Boolean(name.trim());
  const dirty = useMemo(() => name.trim().length > 0 || vertices.length > 0, [name, vertices]);

  function addPoint(event: any) {
    if (event.nativeEvent.coordinate) {
      const { latitude, longitude } = event.nativeEvent.coordinate;
      setVertices((prev) => [...prev, { x: longitude, y: latitude }]);
    } else {
      const { locationX, locationY } = event.nativeEvent;
      setVertices((prev) => [...prev, { x: locationX, y: locationY }]);
    }
    setError('');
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

  function closePerimeter() {
    if (vertices.length < 3) {
      setError('Marca al menos 3 vertices antes de cerrar.');
      return;
    }
    setError('');
  }

  function handleSave() {
    if (vertices.length < 3) return setError('Marca al menos 3 vertices.');
    if (!name.trim()) return setError('Agrega un nombre para guardar.');
    setConfirmSaveOpen(true);
  }

  function executeSave() {
    setConfirmSaveOpen(false);
    void addPerimeter({
      name: name.trim(),
      lotType,
      vertices,
    });
    setSavedOpen(true);
  }

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Nueva geocerca',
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
            <Text style={styles.title}>Nueva geocerca</Text>
            <Text style={styles.subtitle}>Dibuja el contorno y completa la ficha del potrero.</Text>
          </View>
          <View style={[styles.statusPill, styles[`statusPill_${status.tone}`]]}>
            <MaterialCommunityIcons
              name={status.tone === 'complete' ? 'check-circle' : status.tone === 'empty' ? 'map-marker-plus' : 'vector-polygon'}
              size={15}
              color={status.tone === 'complete' ? colors.success : colors.primary}
            />
            <Text style={[styles.statusPillText, status.tone === 'complete' && styles.statusPillTextComplete]}>
              {status.label}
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

          {Platform.OS === 'web' || !MapView ? (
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
                provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
                style={styles.map}
                mapType="satellite"
                customMapStyle={mapStyle}
                initialRegion={initialRegion}
                onPress={addPoint}
              >
                {vertices.length >= 3 && (
                  <Polygon
                    coordinates={vertices.map((v) => ({ latitude: v.y, longitude: v.x }))}
                    fillColor="rgba(201, 130, 58, 0.22)"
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
                <Text style={styles.mapBadgeText}>Toca para sumar vertices</Text>
              </View>
            </View>
          )}

          <View style={styles.toolBar}>
            <ToolButton icon="undo" label="Deshacer" disabled={vertices.length === 0} onPress={undoPoint} />
            <ToolButton icon="vector-polyline" label="Cerrar" disabled={vertices.length < 3} onPress={closePerimeter} />
            <ToolButton icon="trash-can-outline" label="Limpiar" disabled={vertices.length === 0} onPress={clearDrawing} />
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
                    onPress={() => setLotType(type.label)}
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
          <Button label="Guardar geocerca" icon="content-save-outline" onPress={handleSave} disabled={!canSave} />
          <Button
            label="Cancelar"
            variant="ghost"
            onPress={() => {
              if (dirty) setConfirmCancelOpen(true);
              else router.back();
            }}
          />
        </View>
      </ScrollView>

      <ConfirmModal
        visible={confirmCancelOpen}
        title="Cancelar registro"
        description="Se perdera el dibujo actual de la geocerca."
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
        title="Guardar geocerca"
        description="Se registrara el perimetro con los vertices marcados."
        confirmLabel="Guardar"
        cancelLabel="Revisar"
        onCancel={() => setConfirmSaveOpen(false)}
        onConfirm={executeSave}
      />

      <ConfirmModal
        visible={savedOpen}
        title="Guardado"
        description="El nuevo lote ya quedo registrado en la app."
        confirmLabel="Ir al inicio"
        showCancel={false}
        onCancel={() => {
          setSavedOpen(false);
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
    maxWidth: 260,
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
    color: '#101612',
    fontSize: 16,
    fontWeight: '900',
  },
  mapSubtitle: {
    color: 'rgba(16, 22, 18, 0.56)',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  vertexCounter: {
    alignItems: 'center',
    backgroundColor: '#F7F1E8',
    borderRadius: radius.md,
    minWidth: 64,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  vertexCounterValue: {
    color: colors.primary,
    fontSize: 18,
    fontWeight: '900',
  },
  vertexCounterLabel: {
    color: 'rgba(16, 22, 18, 0.50)',
    fontSize: 9,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  canvas: {
    height: 380,
    borderRadius: radius.lg,
    backgroundColor: '#E8E0D0',
    overflow: 'hidden',
    position: 'relative',
  },
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#E8E0D0',
    borderColor: 'rgba(125, 73, 28, 0.14)',
    borderWidth: 1,
  },
  webGuideLine: {
    left: 24,
    position: 'absolute',
    right: 24,
    top: '50%',
    borderTopWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(125, 73, 28, 0.18)',
  },
  vertex: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: radius.full,
    backgroundColor: '#C9823A',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    ...shadow.card,
  },
  vertexStart: {
    backgroundColor: colors.success,
  },
  vertexLast: {
    backgroundColor: colors.primary,
  },
  vertexNumberText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  simulationBadge: {
    alignItems: 'center',
    backgroundColor: 'rgba(16, 22, 18, 0.78)',
    borderRadius: radius.full,
    bottom: spacing.sm,
    flexDirection: 'row',
    gap: spacing.xs,
    left: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    position: 'absolute',
  },
  simulationBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  canvasContainer: {
    height: 390,
    borderRadius: radius.lg,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#101612',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  vertexMarker: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#C9823A',
    borderColor: '#FFFFFF',
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadow.card,
  },
  vertexMarkerStart: {
    backgroundColor: colors.success,
  },
  vertexMarkerLast: {
    backgroundColor: colors.primary,
  },
  vertexNumber: {
    fontSize: 10,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  mapBadge: {
    position: 'absolute',
    bottom: spacing.sm,
    left: spacing.sm,
    backgroundColor: 'rgba(16, 22, 18, 0.78)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  mapBadgeText: {
    fontSize: 11,
    color: '#FFFFFF',
    fontWeight: '800',
  },
  toolBar: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  toolButton: {
    alignItems: 'center',
    backgroundColor: '#F7F1E8',
    borderColor: 'rgba(125, 73, 28, 0.14)',
    borderRadius: radius.md,
    borderWidth: 1,
    flex: 1,
    flexDirection: 'row',
    gap: spacing.xs,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: spacing.sm,
  },
  toolButtonDisabled: {
    opacity: 0.45,
  },
  toolButtonText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '900',
  },
  toolButtonTextDisabled: {
    color: 'rgba(16, 22, 18, 0.34)',
  },
  metricsRow: {
    backgroundColor: '#FBF8F1',
    borderColor: 'rgba(125, 73, 28, 0.10)',
    borderRadius: radius.lg,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
    padding: spacing.sm,
  },
  metricItem: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: spacing.xs,
    minWidth: 0,
  },
  metricLabel: {
    color: 'rgba(16, 22, 18, 0.48)',
    fontSize: 9,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  metricValue: {
    fontSize: 12,
    fontWeight: '900',
    marginTop: 1,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(125, 73, 28, 0.12)',
    borderRadius: radius.xl,
    borderWidth: 1,
    marginTop: spacing.md,
    padding: spacing.lg,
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
    backgroundColor: 'rgba(125, 73, 28, 0.10)',
    borderRadius: radius.sm,
    height: 34,
    justifyContent: 'center',
    width: 34,
  },
  sectionTitle: {
    color: '#101612',
    fontSize: 15,
    fontWeight: '900',
  },
  sectionSubtitle: {
    color: 'rgba(16, 22, 18, 0.52)',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
  },
  inputWrap: {
    marginTop: spacing.md,
  },
  label: {
    ...typography.bodyS,
    color: 'rgba(16, 22, 18, 0.58)',
    fontWeight: '800',
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
  },
  input: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: 'rgba(125, 73, 28, 0.14)',
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    ...typography.bodyL,
    color: '#101612',
    backgroundColor: '#F7F1E8',
  },
  typeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  typeChip: {
    alignItems: 'center',
    backgroundColor: '#F7F1E8',
    borderColor: 'rgba(125, 73, 28, 0.14)',
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: 54,
    minWidth: 122,
    paddingHorizontal: spacing.md,
  },
  typeChipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  typeChipText: {
    color: '#101612',
    fontSize: 13,
    fontWeight: '900',
  },
  typeChipTextSelected: {
    color: '#FFFFFF',
  },
  typeChipHelper: {
    color: 'rgba(16, 22, 18, 0.48)',
    fontSize: 10,
    fontWeight: '700',
  },
  typeChipHelperSelected: {
    color: 'rgba(255, 255, 255, 0.72)',
  },
  errorBox: {
    alignItems: 'center',
    backgroundColor: colors.alertSoft,
    borderColor: colors.alertBorder,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
    padding: spacing.md,
  },
  error: {
    ...typography.bodyS,
    color: colors.alert,
    flex: 1,
    fontWeight: '800',
  },
  actions: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
});
