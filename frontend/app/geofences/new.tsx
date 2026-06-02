import { useMemo, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type GestureResponderEvent } from 'react-native';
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

const mapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#f5f5f5' }] },
  { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#616161' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#f5f5f5' }] },
  { featureType: 'administrative.land_parcel', elementType: 'labels.text.fill', stylers: [{ color: '#bdbdbd' }] },
  { featureType: 'poi', elementType: 'geometry', stylers: [{ color: '#eeeeee' }] },
  { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#757575' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#c9c9c9' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#9e9e9e' }] },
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

export default function NewGeofenceScreen() {
  const { addPerimeter } = useAppState();
  const [name, setName] = useState('');
  const [lotType, setLotType] = useState('Engorde');
  const [vertices, setVertices] = useState<PerimeterVertex[]>([]);
  const [error, setError] = useState('');
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);

  const initialRegion = {
    latitude: -34.6037,
    longitude: -58.3816,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  };

  const areaHa = useMemo(() => {
    const rawArea = polygonArea(vertices);
    if (rawArea === 0) return 0;
    // Si las coordenadas son geográficas (lat/lng, donde y = lat, x = lng)
    if (vertices[0] && Math.abs(vertices[0].y) > 1) {
      // Conversión aproximada de grados cuadrados a hectáreas en Argentina
      return Math.max(1, Math.round(rawArea * 1232100));
    }
    // Si son coordenadas de canvas píxel antiguas
    return Math.max(1, Math.round(rawArea / 1100));
  }, [vertices]);

  function addPoint(event: any) {
    // Si es una pulsación sobre el mapa de react-native-maps
    if (event.nativeEvent.coordinate) {
      const { latitude, longitude } = event.nativeEvent.coordinate;
      setVertices((prev) => [...prev, { x: longitude, y: latitude }]);
    } else {
      // Fallback para toque en lienzo plano (Web o sin mapa)
      const { locationX, locationY } = event.nativeEvent;
      setVertices((prev) => [...prev, { x: locationX, y: locationY }]);
    }
    setError('');
  }

  function handleSave() {
    if (vertices.length < 3) return setError('Debes marcar al menos 3 vértices.');
    if (!name.trim()) return setError('Ingresa un nombre para el perímetro.');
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

  const dirty = useMemo(() => {
    return name.trim().length > 0 || vertices.length > 0;
  }, [name, vertices]);

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Registrar perímetro',
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.background },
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
        <Text style={styles.title}>Editor de Geocerca</Text>
        <Text style={styles.subtitle}>Toca el mapa interactivo para agregar los vértices del contorno.</Text>

        {Platform.OS === 'web' || !MapView ? (
          <Pressable style={styles.canvas} onPress={addPoint}>
            <View style={styles.gridOverlay} />
            {vertices.map((point, index) => (
              <View key={`${point.x}-${point.y}-${index}`} style={[styles.vertex, { left: point.x - 6, top: point.y - 6 }]}>
                <Text style={styles.vertexNumberText}>{index + 1}</Text>
              </View>
            ))}
            <Text style={styles.canvasHint}>Tap para agregar vértices (Lienzo 2D)</Text>
          </Pressable>
        ) : (
          <View style={styles.canvasContainer}>
            <MapView
              provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
              style={styles.map}
              customMapStyle={mapStyle}
              initialRegion={initialRegion}
              onPress={addPoint}
            >
              {/* Dibujar Polígono en tiempo real */}
              {vertices.length >= 3 && (
                <Polygon
                  coordinates={vertices.map((v) => ({ latitude: v.y, longitude: v.x }))}
                  fillColor="rgba(125, 73, 28, 0.2)"
                  strokeColor={colors.primary}
                  strokeWidth={2.5}
                />
              )}

              {/* Dibujar Líneas guía */}
              {vertices.length >= 2 && (
                <Polyline
                  coordinates={vertices.map((v) => ({ latitude: v.y, longitude: v.x }))}
                  strokeColor={colors.primary}
                  strokeWidth={2}
                />
              )}

              {/* Dibujar Marcadores de Vértices */}
              {vertices.map((point, index) => (
                <Marker
                  key={`${point.x}-${point.y}-${index}`}
                  coordinate={{ latitude: point.y, longitude: point.x }}
                  anchor={{ x: 0.5, y: 0.5 }}
                >
                  <View style={styles.vertexMarker}>
                    <Text style={styles.vertexNumber}>{index + 1}</Text>
                  </View>
                </Marker>
              ))}
            </MapView>
            <View style={styles.mapBadge}>
              <Text style={styles.mapBadgeText}>Toque el mapa para agregar vértices</Text>
            </View>
          </View>
        )}

        <View style={styles.canvasTools}>
          <Button label="Deshacer" icon="undo" variant="outline" onPress={() => setVertices((prev) => prev.slice(0, -1))} />
          <Button label="Limpiar" icon="trash-can-outline" variant="ghost" onPress={() => setVertices([])} />
        </View>

        <View style={styles.inputWrap}>
          <Text style={styles.label}>Nombre del perímetro</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej: Potrero Norte"
            placeholderTextColor={`${colors.textMuted}99`}
            value={name}
            onChangeText={setName}
          />
        </View>

        <View style={styles.inputWrap}>
          <Text style={styles.label}>Tipo de lote</Text>
          <View style={styles.typeRow}>
            {['Invernada', 'Cría', 'Engorde'].map((type) => {
              const selected = lotType === type;
              return (
                <Button key={type} label={type} variant={selected ? 'solid' : 'outline'} onPress={() => setLotType(type)} style={styles.typeButton} />
              );
            })}
          </View>
        </View>

        <View style={styles.metaRow}>
          <MaterialCommunityIcons name="ruler-square-compass" size={16} color={colors.brown} />
          <Text style={styles.metaText}>Área aproximada: {areaHa} ha</Text>
          <Text style={styles.metaText}>Vértices: {vertices.length}</Text>
        </View>

        {!!error && <Text style={styles.error}>{error}</Text>}

        <View style={styles.actions}>
          <Button label="Guardar perímetro" icon="content-save-outline" onPress={handleSave} />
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
        description="Se perderá el dibujo actual del perímetro."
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
        title="Guardar cambios"
        description="¿Seguro que deseas guardar los cambios del perímetro?"
        confirmLabel="Guardar"
        cancelLabel="Cancelar"
        onCancel={() => setConfirmSaveOpen(false)}
        onConfirm={executeSave}
      />

      <ConfirmModal
        visible={savedOpen}
        title="Guardado"
        description="El nuevo lote ya quedó registrado en la app."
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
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
  title: {
    ...typography.titleL,
    color: colors.text,
  },
  subtitle: {
    ...typography.bodyM,
    color: colors.textMuted,
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  canvas: {
    height: 260,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: `${colors.border}88`,
    backgroundColor: '#F9FAFB',
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'flex-end',
  },
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
    borderWidth: 0,
  },
  vertex: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  vertexNumberText: {
    fontSize: 7,
    fontWeight: '800',
    color: colors.white,
  },
  canvasHint: {
    ...typography.bodyS,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  // Canvas de Mapa
  canvasContainer: {
    height: 300,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: `${colors.border}88`,
    position: 'relative',
    ...shadow.card,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  vertexMarker: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.primary,
    borderColor: colors.white,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadow.card,
  },
  vertexNumber: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.white,
  },
  mapBadge: {
    position: 'absolute',
    bottom: spacing.sm,
    left: spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.xs,
  },
  mapBadgeText: {
    fontSize: 10,
    color: colors.white,
    fontWeight: '600',
  },
  canvasTools: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  inputWrap: {
    marginTop: spacing.md,
  },
  label: {
    ...typography.bodyS,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  input: {
    minHeight: 50,
    borderWidth: 1.5,
    borderColor: `${colors.border}88`,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    ...typography.bodyL,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  typeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  typeButton: {
    minWidth: 90,
    flexGrow: 0,
  },
  metaRow: {
    marginTop: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: `${colors.brown}55`,
    backgroundColor: `${colors.brown}10`,
    padding: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  metaText: {
    ...typography.bodyS,
    color: colors.brown,
    fontWeight: '700',
  },
  error: {
    ...typography.bodyS,
    color: colors.alert,
    marginTop: spacing.sm,
  },
  actions: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
});
