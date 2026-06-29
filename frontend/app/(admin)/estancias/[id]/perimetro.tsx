import { useCallback, useEffect, useMemo, useRef, useState, type ComponentProps } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import MapView, { Marker, Polygon, Polyline, PROVIDER_GOOGLE, type Region } from 'react-native-maps';

import { adminTheme } from '@/components/admin/AdminUI';
import { colors, radius, shadow, spacing } from '@/constants/colors';
import { useAppState } from '@/state/AppContext';
import { useAdminEstancia } from '@/features/admin-real';
import {
  deleteEstanciaPerimeter,
  deletePotrero,
  DEFAULT_TENANT_ID,
  loadEstanciaMap,
  saveEstanciaPerimeter,
  savePotrero,
} from '@/features/estancia-map/estanciaMap.service';
import {
  fromGeoJsonPolygon,
  getInitialRegion,
  polygonAreaHa,
  polygonCentroid,
  toGeoJsonPolygon,
  validatePerimeter,
  validatePotrero,
} from '@/features/estancia-map/geo';
import type { EditorMode, EstanciaPerimeter, LatLngPoint, Potrero } from '@/features/estancia-map/types';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];
type MapUiMode = 'vista' | 'edicion';

const MODE_LABELS: Record<EditorMode, string> = {
  ver: 'Vista',
  'dibujar-perimetro': 'Dibujar perimetro',
  'editar-perimetro': 'Editar perimetro',
  'dibujar-potrero': 'Nuevo potrero',
  'editar-potrero': 'Editar potrero',
};

const visualSeedPerimeter: LatLngPoint[] = [
  { latitude: -27.4388, longitude: -58.9912 },
  { latitude: -27.4428, longitude: -58.9815 },
  { latitude: -27.4502, longitude: -58.9768 },
  { latitude: -27.4628, longitude: -58.9814 },
  { latitude: -27.4686, longitude: -58.9912 },
  { latitude: -27.4594, longitude: -59.0015 },
  { latitude: -27.4482, longitude: -59.0043 },
];

const visualSeedPotreros: Array<{ nombre: string; points: LatLngPoint[] }> = [
  { nombre: 'PV1', points: [{ latitude: -27.4410, longitude: -58.9897 }, { latitude: -27.4438, longitude: -58.9845 }, { latitude: -27.4473, longitude: -58.9865 }, { latitude: -27.4453, longitude: -58.9920 }] },
  { nombre: 'PV2', points: [{ latitude: -27.4453, longitude: -58.9920 }, { latitude: -27.4473, longitude: -58.9865 }, { latitude: -27.4512, longitude: -58.9870 }, { latitude: -27.4500, longitude: -58.9935 }] },
  { nombre: 'PV3', points: [{ latitude: -27.4438, longitude: -58.9845 }, { latitude: -27.4466, longitude: -58.9808 }, { latitude: -27.4515, longitude: -58.9822 }, { latitude: -27.4512, longitude: -58.9870 }, { latitude: -27.4473, longitude: -58.9865 }] },
  { nombre: 'A1', points: [{ latitude: -27.4500, longitude: -58.9935 }, { latitude: -27.4512, longitude: -58.9870 }, { latitude: -27.4550, longitude: -58.9866 }, { latitude: -27.4556, longitude: -58.9930 }] },
  { nombre: 'A2', points: [{ latitude: -27.4480, longitude: -59.0000 }, { latitude: -27.4500, longitude: -58.9935 }, { latitude: -27.4556, longitude: -58.9930 }, { latitude: -27.4542, longitude: -59.0002 }] },
  { nombre: 'A3', points: [{ latitude: -27.4556, longitude: -58.9930 }, { latitude: -27.4550, longitude: -58.9866 }, { latitude: -27.4594, longitude: -58.9858 }, { latitude: -27.4605, longitude: -58.9922 }] },
  { nombre: 'A4', points: [{ latitude: -27.4542, longitude: -59.0002 }, { latitude: -27.4556, longitude: -58.9930 }, { latitude: -27.4605, longitude: -58.9922 }, { latitude: -27.4616, longitude: -58.9980 }] },
  { nombre: 'A5', points: [{ latitude: -27.4605, longitude: -58.9922 }, { latitude: -27.4594, longitude: -58.9858 }, { latitude: -27.4638, longitude: -58.9840 }, { latitude: -27.4660, longitude: -58.9900 }, { latitude: -27.4636, longitude: -58.9940 }] },
  { nombre: 'C2', points: [{ latitude: -27.4636, longitude: -58.9940 }, { latitude: -27.4660, longitude: -58.9900 }, { latitude: -27.4672, longitude: -58.9860 }, { latitude: -27.4682, longitude: -58.9918 }, { latitude: -27.4660, longitude: -58.9962 }] },
  { nombre: 'D1', points: [{ latitude: -27.4616, longitude: -58.9980 }, { latitude: -27.4636, longitude: -58.9940 }, { latitude: -27.4660, longitude: -58.9962 }, { latitude: -27.4645, longitude: -59.0000 }, { latitude: -27.4597, longitude: -59.0010 }] },
];

function collectMapPoints(perimeterPoints: LatLngPoint[], potreros: Potrero[]) {
  return [
    ...perimeterPoints,
    ...potreros.flatMap((potrero) => fromGeoJsonPolygon(potrero.coordinates)),
  ];
}

export default function PerimetroEstanciaScreen() {
  const router = useRouter();
  const mapRef = useRef<MapView | null>(null);
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session } = useAppState();
  const estanciaId = id ?? 'est-ombu';
  const tenantId = session?.tenantId ?? DEFAULT_TENANT_ID;
  const estanciaState = useAdminEstancia(estanciaId, tenantId);
  const estanciaName = estanciaState.data?.nombre ?? 'Estancia';

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [perimeter, setPerimeter] = useState<EstanciaPerimeter | null>(null);
  const [potreros, setPotreros] = useState<Potrero[]>([]);
  const [mode, setMode] = useState<EditorMode>('ver');
  const [draftPoints, setDraftPoints] = useState<LatLngPoint[]>([]);
  const [draftName, setDraftName] = useState('');
  const [editingPotreroId, setEditingPotreroId] = useState<string | null>(null);
  const [selectedPotreroId, setSelectedPotreroId] = useState<string | null>(null);
  const [mapUiMode, setMapUiMode] = useState<MapUiMode>('vista');
  const [searchQuery, setSearchQuery] = useState('');

  const isSuperadmin = session?.role !== 'dueno';
  const canEditPerimeter = isSuperadmin;
  const canEditPotreros = isSuperadmin || session?.role === 'dueno';
  const userId = session?.id ?? null;
  const isDrafting = mode !== 'ver';

  const perimeterPoints = useMemo(() => fromGeoJsonPolygon(perimeter?.coordinates), [perimeter]);
  const selectedPotrero = useMemo(() => potreros.find((potrero) => potrero.id === selectedPotreroId) ?? null, [potreros, selectedPotreroId]);
  const initialRegion = useMemo<Region>(() => getInitialRegion(perimeterPoints), [perimeterPoints]);
  const draftArea = useMemo(() => polygonAreaHa(draftPoints.length >= 3 ? toGeoJsonPolygon(draftPoints) : null), [draftPoints]);
  const hasMapContent = Boolean(perimeter || potreros.length);

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await loadEstanciaMap(estanciaId, tenantId);
      setPerimeter(data.perimeter);
      setPotreros(data.potreros);
      setSelectedPotreroId(data.potreros[0]?.id ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cargar el mapa de la estancia.');
    } finally {
      setLoading(false);
    }
  }, [estanciaId, tenantId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  useEffect(() => {
    if (!perimeterPoints.length) return;
    const timer = setTimeout(() => {
      mapRef.current?.animateToRegion(getInitialRegion(perimeterPoints), 450);
    }, 200);
    return () => clearTimeout(timer);
  }, [perimeterPoints]);

  function handleMapPress(event: { nativeEvent: { coordinate: LatLngPoint } }) {
    if (!isDrafting || saving) return;
    const coordinate = event.nativeEvent.coordinate;
    setError('');
    setDraftPoints((current) => [...current, coordinate]);
  }

  function updateDraftPoint(index: number, point: LatLngPoint) {
    setDraftPoints((current) => current.map((item, itemIndex) => (itemIndex === index ? point : item)));
  }

  function resetDraft() {
    setMode('ver');
    setMapUiMode('vista');
    setDraftPoints([]);
    setDraftName('');
    setEditingPotreroId(null);
    setError('');
  }

  function enterEditMode() {
    setMapUiMode('edicion');
    setError('');
  }

  function startDrawPerimeter() {
    if (!canEditPerimeter) {
      setError('Solo superadmin puede modificar el perimetro principal.');
      return;
    }
    setMapUiMode('edicion');
    setMode('dibujar-perimetro');
    setDraftPoints([]);
    setDraftName('Perimetro principal');
    setEditingPotreroId(null);
    setError('');
  }

  function startEditPerimeter() {
    if (!canEditPerimeter || !perimeter) return;
    setMapUiMode('edicion');
    setMode('editar-perimetro');
    setDraftPoints(fromGeoJsonPolygon(perimeter.coordinates));
    setDraftName('Perimetro principal');
    setEditingPotreroId(null);
    setError('');
  }

  function startDrawPotrero() {
    if (!canEditPotreros) {
      setError('Tu cuenta no puede editar potreros.');
      return;
    }
    if (!perimeter) {
      setError('Primero dibuja y guarda el perimetro principal.');
      return;
    }
    setMapUiMode('edicion');
    setMode('dibujar-potrero');
    setDraftPoints([]);
    setDraftName(`Potrero ${potreros.length + 1}`);
    setEditingPotreroId(null);
    setError('');
  }

  function startEditPotrero(potrero: Potrero) {
    if (!canEditPotreros) return;
    setMapUiMode('edicion');
    setMode('editar-potrero');
    setDraftPoints(fromGeoJsonPolygon(potrero.coordinates));
    setDraftName(potrero.nombre);
    setEditingPotreroId(potrero.id);
    setSelectedPotreroId(potrero.id);
    setError('');
  }

  async function persistDraft() {
    setError('');

    if (mode === 'dibujar-perimetro' || mode === 'editar-perimetro') {
      const validation = validatePerimeter(draftPoints);
      if (!validation.valid) {
        setError(validation.message ?? 'El perimetro no es valido.');
        return;
      }
      setSaving(true);
      try {
        const saved = await saveEstanciaPerimeter({
          estanciaId,
          tenantId,
          coordinates: toGeoJsonPolygon(draftPoints),
          userId,
        });
        setPerimeter(saved);
        resetDraft();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'No se pudo guardar el perimetro.');
      } finally {
        setSaving(false);
      }
      return;
    }

    const trimmedName = draftName.trim();
    if (!trimmedName) {
      setError('Agrega un nombre para el potrero.');
      return;
    }

    const validation = validatePotrero(draftPoints, perimeter?.coordinates ?? null, potreros, editingPotreroId);
    if (!validation.valid) {
      setError(validation.message ?? 'El potrero no es valido.');
      return;
    }

    setSaving(true);
    try {
      const saved = await savePotrero({
        id: editingPotreroId,
        tenantId,
        estanciaId,
        nombre: trimmedName,
        coordinates: toGeoJsonPolygon(draftPoints),
        userId,
      });
      setPotreros((current) => {
        const exists = current.some((potrero) => potrero.id === saved.id);
        if (exists) return current.map((potrero) => (potrero.id === saved.id ? saved : potrero));
        return [...current, saved].sort((a, b) => a.nombre.localeCompare(b.nombre));
      });
      setSelectedPotreroId(saved.id);
      resetDraft();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar el potrero.');
    } finally {
      setSaving(false);
    }
  }

  function confirmDeletePerimeter() {
    if (!canEditPerimeter || !perimeter) return;
    Alert.alert(
      'Borrar perimetro',
      'El limite principal quedara pendiente. Los potreros existentes no se borran, pero no se podran validar hasta crear un nuevo perimetro.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Borrar',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              setSaving(true);
              setError('');
              try {
                await deleteEstanciaPerimeter(estanciaId, tenantId);
                setPerimeter(null);
                resetDraft();
              } catch (err) {
                setError(err instanceof Error ? err.message : 'No se pudo borrar el perimetro.');
              } finally {
                setSaving(false);
              }
            })();
          },
        },
      ],
    );
  }

  function confirmDeletePotrero() {
    if (!selectedPotrero) return;
    Alert.alert('Borrar potrero', `Se borrara ${selectedPotrero.nombre}.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Borrar',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            setSaving(true);
            setError('');
            try {
              await deletePotrero(selectedPotrero.id);
              setPotreros((current) => current.filter((potrero) => potrero.id !== selectedPotrero.id));
              setSelectedPotreroId(null);
            } catch (err) {
              setError(err instanceof Error ? err.message : 'No se pudo borrar el potrero.');
            } finally {
              setSaving(false);
            }
          })();
        },
      },
    ]);
  }

  function centerMap() {
    const allPoints = collectMapPoints(perimeterPoints, potreros);
    const target = draftPoints.length ? getInitialRegion(draftPoints) : getInitialRegion(allPoints.length ? allPoints : perimeterPoints);
    mapRef.current?.animateToRegion(target, 450);
  }

  function searchPotreroByName(text: string) {
    setSearchQuery(text);
    const query = text.trim().toLowerCase();
    if (!query) return;
    const match = potreros.find((potrero) => potrero.nombre.toLowerCase().includes(query));
    if (!match) return;
    setSelectedPotreroId(match.id);
    mapRef.current?.animateToRegion(getInitialRegion(fromGeoJsonPolygon(match.coordinates)), 450);
  }

  async function seedVisualMapForEstancia() {
    if (potreros.length > 0 || saving) return;
    setSaving(true);
    setError('');
    try {
      const savedPerimeter = perimeter ?? (await saveEstanciaPerimeter({
        estanciaId,
        tenantId,
        coordinates: toGeoJsonPolygon(visualSeedPerimeter),
        userId,
      }));

      const savedPotreros: Potrero[] = [];
      for (const item of visualSeedPotreros) {
        const saved = await savePotrero({
          tenantId,
          estanciaId,
          nombre: item.nombre,
          coordinates: toGeoJsonPolygon(item.points),
          userId,
        });
        savedPotreros.push(saved);
      }

      setPerimeter(savedPerimeter);
      setPotreros(savedPotreros);
      setSelectedPotreroId(savedPotreros[0]?.id ?? null);
      setMapUiMode('vista');
      setTimeout(() => mapRef.current?.animateToRegion(getInitialRegion(visualSeedPerimeter), 450), 200);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cargar el ejemplo visual.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.page}>
      <MapView
        ref={mapRef}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        mapType="satellite"
        style={styles.map}
        initialRegion={initialRegion}
        onPress={handleMapPress}
      >
        {perimeterPoints.length >= 3 && <Polygon coordinates={perimeterPoints} strokeColor="#FFFFFF" strokeWidth={3} fillColor="rgba(255,255,255,0.02)" />}

        {perimeter && potreros.map((potrero) => {
          const coordinates = fromGeoJsonPolygon(potrero.coordinates);
          const selected = potrero.id === selectedPotreroId;
          return (
            <Polygon
              key={potrero.id}
              coordinates={coordinates}
              strokeColor={selected ? '#8BE68B' : '#FFFFFF'}
              strokeWidth={selected ? 3 : 2}
              fillColor={selected ? 'rgba(139,230,139,0.10)' : 'rgba(255,255,255,0.03)'}
              tappable
              onPress={() => setSelectedPotreroId(potrero.id)}
            />
          );
        })}

        {perimeter && potreros.map((potrero) => (
          <Marker key={`${potrero.id}-label`} coordinate={polygonCentroid(potrero.coordinates)} anchor={{ x: 0.5, y: 0.5 }}>
            <Pressable style={[styles.mapLabel, potrero.id === selectedPotreroId && styles.mapLabelSelected]} onPress={() => setSelectedPotreroId(potrero.id)}>
              <Text style={[styles.mapLabelText, potrero.id === selectedPotreroId && styles.mapLabelTextSelected]}>{potrero.nombre}</Text>
            </Pressable>
          </Marker>
        ))}

        {mapUiMode === 'edicion' && draftPoints.length >= 3 && (
          <Polygon coordinates={draftPoints} strokeColor="#F59E0B" strokeWidth={3} fillColor="rgba(245,158,11,0.20)" />
        )}
        {mapUiMode === 'edicion' && draftPoints.length >= 2 && <Polyline coordinates={draftPoints} strokeColor="#FDE68A" strokeWidth={3} />}
        {mapUiMode === 'edicion' && draftPoints.map((point, index) => (
          <Marker
            key={`${point.latitude}-${point.longitude}-${index}`}
            coordinate={point}
            draggable
            anchor={{ x: 0.5, y: 0.5 }}
            onDragEnd={(event) => updateDraftPoint(index, event.nativeEvent.coordinate)}
          >
            <View style={[styles.vertex, index === 0 && styles.vertexStart, index === draftPoints.length - 1 && styles.vertexLast]}>
              <Text style={styles.vertexText}>{index + 1}</Text>
            </View>
          </Marker>
        ))}
      </MapView>

      {mapUiMode === 'vista' ? (
        <>
          <View style={styles.cleanSearchBar}>
            <Pressable style={styles.cleanBackButton} onPress={() => router.back()}>
              <MaterialCommunityIcons name="chevron-left" size={22} color="#101612" />
            </Pressable>
            <TextInput
              value={searchQuery}
              onChangeText={searchPotreroByName}
              placeholder="Buscar zona, area o lote"
              placeholderTextColor="rgba(16,22,18,0.48)"
              style={styles.cleanSearchInput}
            />
            <MaterialCommunityIcons name="magnify" size={19} color="#101612" />
          </View>

          <View style={styles.cleanSideTools}>
            <RoundTool icon="layers-outline" onPress={centerMap} />
            <RoundTool icon="eye-outline" active={Boolean(selectedPotrero)} disabled={potreros.length === 0} onPress={() => setSelectedPotreroId((current) => current ? null : potreros[0]?.id ?? null)} />
            <RoundTool icon="pencil-outline" disabled={saving} onPress={enterEditMode} />
          </View>

          <View style={styles.cleanBottomTools}>
            <RoundTool icon="crosshairs-gps" onPress={centerMap} />
          </View>
        </>
      ) : (
        <>
          <View style={styles.topPanel}>
            <Pressable style={styles.iconButton} onPress={resetDraft}>
              <MaterialCommunityIcons name="arrow-left" size={22} color={adminTheme.ink} />
            </Pressable>
            <View style={styles.titleWrap}>
              <Text style={styles.title}>{estanciaName}</Text>
              <Text style={styles.subtitle}>{MODE_LABELS[mode]} · {perimeter ? `${potreros.length} potreros` : 'sin perimetro'}</Text>
            </View>
            <Pressable style={styles.iconButton} onPress={centerMap}>
              <MaterialCommunityIcons name="crosshairs-gps" size={20} color={adminTheme.ink} />
            </Pressable>
          </View>

          <View style={styles.sideTools}>
            <RoundTool icon="reload" disabled={loading || saving} onPress={() => void reload()} />
            <RoundTool icon="vector-polygon" active={mode.includes('perimetro')} disabled={!canEditPerimeter || saving} onPress={perimeter ? startEditPerimeter : startDrawPerimeter} />
            <RoundTool icon="shape-polygon-plus" active={mode.includes('potrero')} disabled={!canEditPotreros || !perimeter || saving} onPress={startDrawPotrero} />
          </View>
        </>
      )}

      {loading ? (
        <View style={styles.loadingPanel}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.loadingText}>Cargando mapa...</Text>
        </View>
      ) : null}

      {mapUiMode === 'vista' && !loading ? (
        <>
          {error ? <Text style={styles.cleanError}>{error}</Text> : null}

          {!hasMapContent ? (
            <View style={styles.emptyMapCard}>
              <Text style={styles.emptyMapTitle}>Mapa pendiente</Text>
              <Text style={styles.emptyMapText}>Dibuja el perimetro principal o carga un ejemplo visual editable para probar la estancia con potreros.</Text>
              <View style={styles.cleanActionRow}>
                <Pressable style={[styles.cleanPrimaryButton, (!canEditPerimeter || saving) && styles.disabled]} disabled={!canEditPerimeter || saving} onPress={startDrawPerimeter}>
                  <Text style={styles.cleanPrimaryText}>Dibujar perimetro</Text>
                </Pressable>
                <Pressable style={[styles.cleanSecondaryButton, saving && styles.disabled]} disabled={saving} onPress={seedVisualMapForEstancia}>
                  <Text style={styles.cleanSecondaryText}>{saving ? 'Cargando...' : 'Cargar ejemplo visual'}</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <View style={styles.cleanStatusPill}>
              <Text style={styles.cleanStatusText}>{selectedPotrero?.nombre ?? estanciaName}</Text>
              <Text style={styles.cleanStatusMeta}>{potreros.length} potreros · {perimeter ? 'perimetro activo' : 'sin perimetro'}</Text>
            </View>
          )}
        </>
      ) : null}

      {mapUiMode === 'edicion' && isDrafting ? (
        <View style={styles.bottomPanel}>
          <View style={styles.dragHandle} />
          <View style={styles.panelHeader}>
            <View>
              <Text style={styles.panelTitle}>{MODE_LABELS[mode]}</Text>
              <Text style={styles.panelText}>Toca el mapa para agregar vertices. Arrastra un punto para corregirlo.</Text>
            </View>
            <View style={styles.counter}>
              <Text style={styles.counterValue}>{draftPoints.length}</Text>
              <Text style={styles.counterLabel}>pts</Text>
            </View>
          </View>

          {mode.includes('potrero') ? (
            <TextInput
              value={draftName}
              onChangeText={setDraftName}
              placeholder="Nombre del potrero"
              placeholderTextColor="rgba(16,22,18,0.38)"
              style={styles.input}
            />
          ) : null}

          <View style={styles.metricsRow}>
            <MiniMetric label="Area" value={draftArea ? `${draftArea} ha` : '-'} />
            <MiniMetric label="Estado" value={draftPoints.length >= 3 ? 'Cerrable' : 'Borrador'} />
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <View style={styles.actionRow}>
            <ToolButton icon="close" label="Cancelar" disabled={saving} onPress={resetDraft} />
            <ToolButton icon="undo" label="Deshacer" disabled={saving || draftPoints.length === 0} onPress={() => setDraftPoints((current) => current.slice(0, -1))} />
            <ToolButton icon="trash-can-outline" label="Limpiar" disabled={saving || draftPoints.length === 0} onPress={() => setDraftPoints([])} />
          </View>

          <Pressable style={[styles.saveButton, (saving || draftPoints.length < 3) && styles.saveButtonDisabled]} disabled={saving || draftPoints.length < 3} onPress={persistDraft}>
            {saving ? <ActivityIndicator color="#FFFFFF" /> : <MaterialCommunityIcons name="content-save-outline" size={20} color="#FFFFFF" />}
            <Text style={styles.saveButtonText}>{saving ? 'Guardando...' : 'Guardar'}</Text>
          </Pressable>
        </View>
      ) : mapUiMode === 'edicion' ? (
        <View style={styles.bottomPanel}>
          <View style={styles.dragHandle} />
          <View style={styles.panelHeader}>
            <View style={styles.panelTitleWrap}>
              <Text style={styles.panelTitle}>{perimeter ? 'Mapa de estancia' : 'Perimetro pendiente'}</Text>
              <Text style={styles.panelText}>
                {perimeter ? 'El limite principal lo administra superadmin. Los potreros internos se editan dentro de ese limite.' : 'Dibuja el limite fijo para habilitar potreros internos.'}
              </Text>
            </View>
            <View style={[styles.statusBadge, perimeter ? styles.statusOk : styles.statusWarn]}>
              <Text style={[styles.statusText, perimeter ? styles.statusTextOk : styles.statusTextWarn]}>{perimeter ? 'Activo' : 'Pendiente'}</Text>
            </View>
          </View>

          <View style={styles.metricsRow}>
            <MiniMetric label="Perimetro" value={perimeter ? `${polygonAreaHa(perimeter.coordinates)} ha` : '-'} />
            <MiniMetric label="Potreros" value={potreros.length} />
            <MiniMetric label="Seleccion" value={selectedPotrero?.nombre ?? '-'} />
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <View style={styles.actionRow}>
            <ToolButton icon="map-marker-plus-outline" label={perimeter ? 'Editar limite' : 'Dibujar limite'} disabled={!canEditPerimeter || saving} onPress={perimeter ? startEditPerimeter : startDrawPerimeter} />
            <ToolButton icon="shape-polygon-plus" label="Nuevo potrero" disabled={!canEditPotreros || !perimeter || saving} onPress={startDrawPotrero} />
          </View>

          {potreros.length === 0 ? (
            <Pressable style={[styles.seedButton, saving && styles.disabled]} disabled={saving} onPress={seedVisualMapForEstancia}>
              <MaterialCommunityIcons name="map-plus" size={18} color={colors.primary} />
              <Text style={styles.seedButtonText}>{saving ? 'Cargando ejemplo...' : 'Cargar ejemplo visual'}</Text>
            </Pressable>
          ) : null}

          {selectedPotrero ? (
            <View style={styles.actionRow}>
              <ToolButton icon="pencil-outline" label="Editar potrero" disabled={!canEditPotreros || saving} onPress={() => startEditPotrero(selectedPotrero)} />
              <ToolButton icon="trash-can-outline" label="Borrar potrero" danger disabled={!canEditPotreros || saving} onPress={confirmDeletePotrero} />
            </View>
          ) : null}

          {perimeter && canEditPerimeter ? (
            <Pressable style={styles.deletePerimeterButton} disabled={saving} onPress={confirmDeletePerimeter}>
              <MaterialCommunityIcons name="delete-outline" size={18} color={colors.alert} />
              <Text style={styles.deletePerimeterText}>Borrar perimetro principal</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

function MiniMetric({ label, value }: { label: string; value: string | number }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

function RoundTool({ icon, active, disabled, onPress }: { icon: IconName; active?: boolean; disabled?: boolean; onPress: () => void }) {
  return (
    <Pressable style={[styles.roundTool, active && styles.roundToolActive, disabled && styles.disabled]} disabled={disabled} onPress={onPress}>
      <MaterialCommunityIcons name={icon} size={20} color={active ? '#FFFFFF' : colors.primary} />
    </Pressable>
  );
}

function ToolButton({
  icon,
  label,
  danger,
  disabled,
  onPress,
}: {
  icon: IconName;
  label: string;
  danger?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={[styles.toolButton, disabled && styles.disabled]} disabled={disabled} onPress={onPress}>
      <MaterialCommunityIcons name={icon} size={17} color={danger ? colors.alert : colors.primary} />
      <Text style={[styles.toolButtonText, danger && styles.toolButtonDanger]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#101612' },
  map: { flex: 1 },
  topPanel: {
    alignItems: 'center',
    backgroundColor: 'rgba(250,247,239,0.96)',
    borderColor: 'rgba(125,73,28,0.16)',
    borderRadius: 22,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    left: 12,
    padding: 12,
    position: 'absolute',
    right: 12,
    top: 14,
    ...shadow.card,
  },
  iconButton: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: adminTheme.border, borderRadius: 15, borderWidth: 1, height: 40, justifyContent: 'center', width: 40 },
  titleWrap: { flex: 1 },
  title: { color: adminTheme.ink, fontSize: 16, fontWeight: '900' },
  subtitle: { color: adminTheme.sub, fontSize: 12, fontWeight: '800', marginTop: 2 },
  sideTools: { gap: spacing.sm, position: 'absolute', right: 12, top: 96 },
  roundTool: { alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.94)', borderColor: 'rgba(125,73,28,0.14)', borderRadius: 20, borderWidth: 1, height: 42, justifyContent: 'center', width: 42, ...shadow.card },
  roundToolActive: { backgroundColor: colors.primary },
  cleanSearchBar: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderColor: 'rgba(16,22,18,0.18)',
    borderRadius: 6,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 6,
    height: 34,
    left: 8,
    paddingHorizontal: 8,
    position: 'absolute',
    right: 8,
    top: 10,
  },
  cleanBackButton: { alignItems: 'center', height: 28, justifyContent: 'center', marginLeft: -5, width: 28 },
  cleanSearchInput: { color: '#101612', flex: 1, fontSize: 12, fontWeight: '800', height: 34, padding: 0 },
  cleanSideTools: { gap: spacing.sm, position: 'absolute', right: 10, top: 62 },
  cleanBottomTools: { bottom: 18, position: 'absolute', right: 10 },
  cleanError: {
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderColor: colors.alertBorder,
    borderRadius: 8,
    borderWidth: 1,
    bottom: 76,
    color: colors.alert,
    fontSize: 12,
    fontWeight: '800',
    left: 12,
    lineHeight: 17,
    padding: spacing.sm,
    position: 'absolute',
    right: 12,
  },
  emptyMapCard: {
    backgroundColor: 'rgba(250,247,239,0.96)',
    borderColor: 'rgba(16,22,18,0.14)',
    borderRadius: 14,
    borderWidth: 1,
    bottom: 16,
    left: 12,
    padding: spacing.md,
    position: 'absolute',
    right: 12,
    ...shadow.card,
  },
  emptyMapTitle: { color: adminTheme.ink, fontSize: 15, fontWeight: '900' },
  emptyMapText: { color: adminTheme.sub, fontSize: 12, fontWeight: '700', lineHeight: 17, marginTop: 4 },
  cleanActionRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  cleanPrimaryButton: { alignItems: 'center', backgroundColor: colors.primary, borderRadius: 10, flex: 1, height: 42, justifyContent: 'center' },
  cleanPrimaryText: { color: '#FFFFFF', fontSize: 12, fontWeight: '900' },
  cleanSecondaryButton: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: adminTheme.border, borderRadius: 10, borderWidth: 1, flex: 1, height: 42, justifyContent: 'center' },
  cleanSecondaryText: { color: colors.primary, fontSize: 12, fontWeight: '900' },
  cleanStatusPill: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderColor: 'rgba(16,22,18,0.14)',
    borderRadius: 8,
    borderWidth: 1,
    bottom: 14,
    left: 12,
    paddingHorizontal: 10,
    paddingVertical: 7,
    position: 'absolute',
    ...shadow.card,
  },
  cleanStatusText: { color: '#101612', fontSize: 12, fontWeight: '900' },
  cleanStatusMeta: { color: 'rgba(16,22,18,0.58)', fontSize: 10, fontWeight: '800', marginTop: 1 },
  loadingPanel: { alignItems: 'center', backgroundColor: 'rgba(250,247,239,0.95)', borderRadius: 18, flexDirection: 'row', gap: spacing.sm, left: 16, padding: spacing.md, position: 'absolute', right: 16, top: 100 },
  loadingText: { color: adminTheme.ink, fontSize: 13, fontWeight: '800' },
  bottomPanel: {
    backgroundColor: 'rgba(250,247,239,0.97)',
    borderColor: 'rgba(125,73,28,0.16)',
    borderRadius: 24,
    borderWidth: 1,
    bottom: 14,
    left: 12,
    padding: 14,
    position: 'absolute',
    right: 12,
    ...shadow.card,
  },
  dragHandle: { alignSelf: 'center', backgroundColor: 'rgba(16,22,18,0.18)', borderRadius: 999, height: 4, marginBottom: spacing.sm, width: 44 },
  panelHeader: { alignItems: 'flex-start', flexDirection: 'row', gap: spacing.md, marginBottom: spacing.sm },
  panelTitleWrap: { flex: 1 },
  panelTitle: { color: adminTheme.ink, fontSize: 16, fontWeight: '900' },
  panelText: { color: adminTheme.sub, fontSize: 12, fontWeight: '700', lineHeight: 17, marginTop: 3 },
  counter: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: adminTheme.border, borderRadius: radius.md, borderWidth: 1, minWidth: 54, padding: spacing.sm },
  counterValue: { color: adminTheme.ink, fontSize: 16, fontWeight: '900' },
  counterLabel: { color: adminTheme.sub, fontSize: 10, fontWeight: '900', textTransform: 'uppercase' },
  input: { backgroundColor: '#FFFFFF', borderColor: adminTheme.border, borderRadius: radius.md, borderWidth: 1, color: adminTheme.ink, fontSize: 14, fontWeight: '800', height: 46, marginBottom: spacing.sm, paddingHorizontal: 12 },
  metricsRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  metric: { backgroundColor: '#FFFFFF', borderColor: adminTheme.border, borderRadius: radius.md, borderWidth: 1, flex: 1, minHeight: 54, padding: spacing.sm },
  metricValue: { color: adminTheme.ink, fontSize: 15, fontWeight: '900' },
  metricLabel: { color: adminTheme.sub, fontSize: 10, fontWeight: '900', marginTop: 2, textTransform: 'uppercase' },
  actionRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  toolButton: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: adminTheme.border, borderRadius: radius.md, borderWidth: 1, flex: 1, flexDirection: 'row', gap: 7, height: 44, justifyContent: 'center', paddingHorizontal: spacing.xs },
  toolButtonText: { color: colors.primary, fontSize: 11, fontWeight: '900' },
  toolButtonDanger: { color: colors.alert },
  saveButton: { alignItems: 'center', backgroundColor: colors.primary, borderRadius: radius.md, flexDirection: 'row', gap: spacing.sm, height: 50, justifyContent: 'center' },
  saveButtonDisabled: { opacity: 0.58 },
  saveButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '900' },
  disabled: { opacity: 0.45 },
  error: { backgroundColor: colors.alertSoft, borderColor: colors.alertBorder, borderRadius: radius.md, borderWidth: 1, color: colors.alert, fontSize: 12, fontWeight: '800', lineHeight: 17, marginBottom: spacing.sm, padding: spacing.sm },
  statusBadge: { borderRadius: radius.full, borderWidth: 1, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  statusOk: { backgroundColor: colors.successSoft, borderColor: 'rgba(22,101,52,0.14)' },
  statusWarn: { backgroundColor: colors.warningSoft, borderColor: colors.warningBorder },
  statusText: { fontSize: 11, fontWeight: '900' },
  statusTextOk: { color: colors.success },
  statusTextWarn: { color: colors.warning },
  seedButton: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: adminTheme.border, borderRadius: radius.md, borderWidth: 1, flexDirection: 'row', gap: spacing.sm, height: 42, justifyContent: 'center', marginBottom: spacing.sm },
  seedButtonText: { color: colors.primary, fontSize: 12, fontWeight: '900' },
  deletePerimeterButton: { alignItems: 'center', borderColor: colors.alertBorder, borderRadius: radius.md, borderWidth: 1, flexDirection: 'row', gap: spacing.sm, height: 42, justifyContent: 'center' },
  deletePerimeterText: { color: colors.alert, fontSize: 12, fontWeight: '900' },
  vertex: { alignItems: 'center', backgroundColor: colors.primary, borderColor: '#FFFFFF', borderRadius: 14, borderWidth: 3, height: 28, justifyContent: 'center', width: 28 },
  vertexStart: { backgroundColor: colors.success },
  vertexLast: { backgroundColor: colors.warning },
  vertexText: { color: '#FFFFFF', fontSize: 10, fontWeight: '900' },
  mapLabel: { alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.94)', borderColor: 'rgba(16,22,18,0.18)', borderRadius: 4, borderWidth: 1, minWidth: 26, paddingHorizontal: 5, paddingVertical: 2 },
  mapLabelSelected: { backgroundColor: '#8BE68B', borderColor: 'rgba(16,22,18,0.2)' },
  mapLabelText: { color: '#101612', fontSize: 9, fontWeight: '900' },
  mapLabelTextSelected: { color: '#101612' },
});

