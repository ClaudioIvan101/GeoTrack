import { useMemo, useState } from 'react';
import { StyleSheet, Text, View, Pressable, ScrollView, ActivityIndicator, Linking, Platform, Alert } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, ShieldAlert, Calendar, Tag, Layers, Map, CheckCircle, Archive, Clock, PlayCircle } from 'lucide-react-native';
import { colors, spacing, typography, shadow } from '@/constants/colors';
import { useAppState } from '@/state/AppContext';
import { useMapData } from '@/features/mapa-geocerca/hooks/useMapData';
import { Button } from '@/components/ui';

const Maps = Platform.OS === 'web' ? null : require('react-native-maps');
const MapView = Maps?.default;
const Polygon = Maps?.Polygon;
const Marker = Maps?.Marker;
const PROVIDER_GOOGLE = Maps?.PROVIDER_GOOGLE;

const TYPE_CONFIG = {
  perimetro: { color: '#D32F2F', bg: '#FFEAE8', icon: 'shield-alert', label: 'Salida de Perímetro', priority: 'Alta Prioridad' },
  bateria: { color: '#F59E0B', bg: '#FEF3C7', icon: 'battery-alert', label: 'Batería Crítica', priority: 'Media Prioridad' },
  veterinaria: { color: '#2563EB', bg: '#EFF6FF', icon: 'medical-bag', label: 'Alerta Sanitaria', priority: 'Alta Prioridad' },
  temperatura: { color: '#D32F2F', bg: '#FFEAE8', icon: 'thermometer', label: 'Fiebre Detectada', priority: 'Alta Prioridad' },
  offline: { color: '#7D491C', bg: '#F5F0EB', icon: 'wifi-off', label: 'Dispositivo Offline', priority: 'Baja Prioridad' },
  inactividad: { color: '#7D491C', bg: '#F5F0EB', icon: 'clock', label: 'Inactividad Prolongada', priority: 'Media Prioridad' },
  sin_animales: { color: '#7D491C', bg: '#F5F0EB', icon: 'cow-off', label: 'Sin Animales', priority: 'Baja Prioridad' },
} as const;

export default function ActiveAlertDetailScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { alerts, animals, markAlertRead } = useAppState();
  const { potreros: apiPotreros, animales: apiMapAnimals } = useMapData();

  const alertItem = useMemo(() => alerts.find((a) => String(a.id) === id), [alerts, id]);
  
  const animal = useMemo(() => {
    if (!alertItem) return null;
    return animals.find((a) => a.caravana === alertItem.animalId || a.id === alertItem.animalId);
  }, [animals, alertItem]);

  // Find map tracking animal to get coordinates
  const mapAnimal = useMemo(() => {
    if (!alertItem) return null;
    return apiMapAnimals.find(
      (a) => a.caravana === alertItem.animalId || String(a.id) === String(alertItem.animalId)
    );
  }, [apiMapAnimals, alertItem]);

  // Find matching geofence polygon if any
  const matchedPotrero = useMemo(() => {
    if (!animal?.lote) return null;
    return apiPotreros.find((p) => p.nombre.toLowerCase() === animal.lote.toLowerCase());
  }, [apiPotreros, animal]);

  const [isReading, setIsReading] = useState(false);

  const cfg = alertItem ? (TYPE_CONFIG[alertItem.type] || TYPE_CONFIG.offline) : TYPE_CONFIG.offline;

  const handleMarkAsRead = async () => {
    if (!alertItem) return;
    setIsReading(true);
    try {
      await markAlertRead(alertItem.id);
      Alert.alert('Éxito', 'La alerta fue marcada como leída.');
      router.back();
    } catch (e) {
      Alert.alert('Error', 'No se pudo actualizar el estado de la alerta.');
    } finally {
      setIsReading(false);
    }
  };

  const mapCoords = useMemo(() => {
    if (mapAnimal?.coordenadas) {
      return mapAnimal.coordenadas;
    }
    if (matchedPotrero?.vertices && matchedPotrero.vertices.length > 0) {
      return matchedPotrero.vertices[0];
    }
    return { latitude: -34.611, longitude: -58.381 };
  }, [mapAnimal, matchedPotrero]);

  if (!alertItem) {
    return (
      <View style={styles.center}>
        <ShieldAlert size={48} color="#D32F2F" />
        <Text style={styles.missingTitle}>Alerta no encontrada</Text>
        <Text style={styles.missingDesc}>Es posible que ya haya sido resuelta o archivada.</Text>
        <Button label="Volver al panel" onPress={() => router.back()} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Cabecera */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtnRound}>
          <ArrowLeft size={20} color="#000000" />
        </Pressable>
        <Text style={styles.headerTitle}>Detalle de Alerta</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: insets.bottom + 40, paddingHorizontal: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Banner de Estado e Icono */}
        <View style={styles.alertHeaderSection}>
          <View style={[styles.alertHeaderCircle, { backgroundColor: cfg.bg }]}>
            <ShieldAlert size={32} color={cfg.color} />
          </View>
          <View style={styles.alertHeaderTexts}>
            <Text style={styles.alertHeaderTitle}>{cfg.label}</Text>
            <View style={styles.badgeRow}>
              <View style={[styles.priorityBadge, { backgroundColor: cfg.color }]}>
                <Text style={styles.priorityBadgeText}>{cfg.priority}</Text>
              </View>
              <Text style={styles.statusBadgeText}>
                {alertItem.read ? 'Leída / Pendiente' : 'Crítica / No leída'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.timeSection}>
          <Calendar size={14} color="rgba(15, 15, 16, 0.4)" />
          <Text style={styles.timeText}>{alertItem.timestamp} hrs</Text>
        </View>

        {/* Ficha del Animal Afectado (Stitch Premium Card) */}
        <Text style={styles.sectionTitle}>Animal Involucrado</Text>
        <View style={styles.animalCard}>
          <View style={styles.animalIconCircle}>
            <Text style={styles.animalIconText}>{animal?.categoria[0] || 'C'}</Text>
          </View>
          <View style={styles.animalInfo}>
            <Text style={styles.animalName}>{animal?.nombre || 'Dispositivo Autónomo'}</Text>
            <View style={styles.animalMetaRow}>
              <Tag size={12} color="rgba(15, 15, 16, 0.4)" />
              <Text style={styles.animalMetaText}>
                Caravana: {animal?.caravana || alertItem.animalId}
              </Text>
            </View>
            <View style={styles.animalMetaRow}>
              <Layers size={12} color="rgba(15, 15, 16, 0.4)" />
              <Text style={styles.animalMetaText}>
                Lote: {animal?.lote || 'Sin Lote Asignado'}
              </Text>
            </View>
          </View>
          {animal && (
            <Pressable
              onPress={() => router.push(`/inventory/${animal.id}` as any)}
              style={styles.profileLinkBtn}
            >
              <Text style={styles.profileLinkBtnText}>Ver Perfil</Text>
            </Pressable>
          )}
        </View>

        {/* Detalles del Evento / Mensaje */}
        <Text style={styles.sectionTitle}>Detalles del Evento</Text>
        <View style={styles.messageCard}>
          <Text style={styles.alertMsgTitle}>{alertItem.title}</Text>
          <Text style={styles.alertMsgText}>{alertItem.message}</Text>
        </View>

        {/* Mini Mapa de Ubicación */}
        {alertItem.type !== 'sin_animales' && (
          <View style={styles.mapSection}>
            <Text style={styles.sectionTitle}>Ubicación / Telemetría del Collar</Text>
            <View style={styles.mapFrame}>
              {MapView ? (
                <MapView
                  style={StyleSheet.absoluteFillObject}
                  provider={PROVIDER_GOOGLE}
                  initialRegion={{
                    ...mapCoords,
                    latitudeDelta: 0.008,
                    longitudeDelta: 0.008,
                  }}
                  mapType="satellite"
                  scrollEnabled={false}
                  zoomEnabled={false}
                  pitchEnabled={false}
                  rotateEnabled={false}
                >
                  {matchedPotrero && (
                    <Polygon
                      coordinates={matchedPotrero.vertices}
                      fillColor="rgba(46, 125, 50, 0.15)"
                      strokeColor="#2E7D32"
                      strokeWidth={2}
                    />
                  )}
                  <Marker coordinate={mapCoords}>
                    <View style={[styles.mapMarker, { backgroundColor: cfg.color }]}>
                      <Text style={styles.mapMarkerText}>{animal?.nombre.slice(0, 2) || 'IQ'}</Text>
                    </View>
                  </Marker>
                </MapView>
              ) : (
                <View style={styles.mapFallback}>
                  <Text style={styles.mapFallbackText}>[ Satélite: Pampas - Estancia La Margarita ]</Text>
                  <Text style={styles.mapFallbackCoords}>
                    Coordenadas: {mapCoords.latitude.toFixed(5)}, {mapCoords.longitude.toFixed(5)}
                  </Text>
                </View>
              )}
              {/* Coords overlay */}
              <View style={styles.coordsOverlay}>
                <Text style={styles.coordsOverlayText}>
                  {mapCoords.latitude.toFixed(6)}, {mapCoords.longitude.toFixed(6)}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Acciones de Mitigación */}
        <Text style={styles.sectionTitle}>Acciones de Mitigación</Text>
        <View style={styles.actionsContainer}>
          {/* Primary Action Card: Rastrear en Mapa */}
          <Pressable
            style={[styles.primaryActionCard, { backgroundColor: '#7D491C' }]}
            onPress={() => router.push(`/map?animalId=${alertItem.animalId}` as any)}
          >
            <Map size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
            <Text style={styles.primaryActionCardText}>Rastrear en Mapa</Text>
          </Pressable>

          {/* Secondary Action Row */}
          <View style={styles.secondaryActionsRow}>
            {!alertItem.read ? (
              <>
                <Pressable
                  style={[styles.secondaryActionCard, { backgroundColor: '#FFFFFF', borderColor: 'rgba(6, 35, 34, 0.1)' }]}
                  onPress={handleMarkAsRead}
                >
                  <CheckCircle size={18} color="#4B5563" style={{ marginRight: 6 }} />
                  <Text style={[styles.secondaryActionCardText, { color: '#4B5563' }]}>Marcar Leída</Text>
                </Pressable>

                <Pressable
                  style={[styles.secondaryActionCard, { backgroundColor: '#FFEAE8', borderColor: '#FCA5A5' }]}
                  onPress={() =>
                    router.push({ pathname: '/alerts/resolve/[id]', params: { id: alertItem.id } } as any)
                  }
                >
                  <Archive size={18} color="#D32F2F" style={{ marginRight: 6 }} />
                  <Text style={[styles.secondaryActionCardText, { color: '#D32F2F' }]}>Resolver</Text>
                </Pressable>
              </>
            ) : (
              <Pressable
                style={[styles.primaryActionCard, { backgroundColor: '#FFEAE8', borderColor: '#FCA5A5', borderWidth: 1, flex: 1, marginVertical: 0 }]}
                onPress={() =>
                  router.push({ pathname: '/alerts/resolve/[id]', params: { id: alertItem.id } } as any)
                }
              >
                <Archive size={18} color="#D32F2F" style={{ marginRight: 8 }} />
                <Text style={[styles.primaryActionCardText, { color: '#D32F2F' }]}>Resolver Alerta</Text>
              </Pressable>
            )}
          </View>
        </View>

        {/* Timeline del Evento */}
        <Text style={styles.sectionTitle}>Historial del Evento</Text>
        <View style={styles.timelineCard}>
          <View style={styles.timelineLine} />

          {/* Timeline Item 1 */}
          <View style={styles.timelineItem}>
            <View style={[styles.timelineDot, { backgroundColor: cfg.color }]} />
            <View style={styles.timelineContent}>
              <Text style={styles.timelineTitle}>Alerta Creada por Sensor</Text>
              <Text style={styles.timelineSubtitle}>
                {alertItem.timestamp} - Sistema Automático
              </Text>
              <Text style={styles.timelineDesc}>
                El collar detectó una anomalía y disparó el evento al servidor central de GeoTrack.
              </Text>
            </View>
          </View>

          {/* Timeline Item 2 */}
          <View style={styles.timelineItem}>
            <View style={[styles.timelineDot, { backgroundColor: '#7D491C' }]} />
            <View style={styles.timelineContent}>
              <Text style={styles.timelineTitle}>Notificación Enviada</Text>
              <Text style={styles.timelineSubtitle}>Mismo horario - Servidor de Correo</Text>
              <Text style={styles.timelineDesc}>
                Se notificó a los operadores del establecimiento principal.
              </Text>
            </View>
          </View>

          {/* Timeline Item 3 (Pending) */}
          <View style={[styles.timelineItem, { opacity: alertItem.read ? 1 : 0.4 }]}>
            <View style={[styles.timelineDot, { backgroundColor: alertItem.read ? '#2E7D32' : 'rgba(15,15,16,0.2)' }]} />
            <View style={styles.timelineContent}>
              <Text style={styles.timelineTitle}>
                {alertItem.read ? 'Revisión Iniciada' : 'Revisión Pendiente'}
              </Text>
              <Text style={styles.timelineSubtitle}>
                {alertItem.read ? 'Alerta marcada como leída' : 'Esperando acción del operador'}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.05)',
    backgroundColor: '#FFFFFF',
  },
  backBtnRound: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F2F2F2',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.05)',
  },
  headerTitle: {
    ...typography.bodyL,
    fontWeight: '800',
    color: '#000000',
  },
  scroll: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    backgroundColor: '#FFFFFF',
    gap: 12,
  },
  missingTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#000000',
  },
  missingDesc: {
    ...typography.bodyS,
    color: 'rgba(15, 15, 16, 0.5)',
    textAlign: 'center',
    marginBottom: 16,
  },
  alertHeaderSection: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  alertHeaderCircle: {
    width: 60,
    height: 60,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  alertHeaderTexts: {
    flex: 1,
  },
  alertHeaderTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#000000',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  priorityBadge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  priorityBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  statusBadgeText: {
    fontSize: 11,
    color: 'rgba(15, 15, 16, 0.5)',
    fontWeight: '600',
  },
  timeSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 14,
    marginBottom: 20,
  },
  timeText: {
    fontSize: 12,
    color: 'rgba(15, 15, 16, 0.5)',
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: 'rgba(15, 15, 16, 0.4)',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 10,
    marginTop: 16,
  },
  animalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F2F2',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.08)',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
  },
  animalIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#7D491C',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  animalIconText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
  },
  animalInfo: {
    flex: 1,
  },
  animalName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#000000',
  },
  animalMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 3,
  },
  animalMetaText: {
    fontSize: 12,
    color: 'rgba(15, 15, 16, 0.6)',
    fontWeight: '600',
  },
  profileLinkBtn: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.08)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  profileLinkBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#7D491C',
  },
  messageCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: 'rgba(6, 35, 34, 0.08)',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
  },
  alertMsgTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#000000',
    marginBottom: 6,
  },
  alertMsgText: {
    fontSize: 13,
    color: 'rgba(15, 15, 16, 0.65)',
    lineHeight: 18,
    fontWeight: '500',
  },
  mapSection: {
    marginBottom: 16,
  },
  mapFrame: {
    height: 180,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.08)',
    position: 'relative',
  },
  mapMarker: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  mapMarkerText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  mapFallback: {
    flex: 1,
    backgroundColor: '#1E2522',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapFallbackText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
  },
  mapFallbackCoords: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 11,
    marginTop: 4,
  },
  coordsOverlay: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.08)',
  },
  coordsOverlayText: {
    fontSize: 10,
    color: '#000000',
    fontWeight: '700',
  },
  actionsContainer: {
    gap: 8,
    marginBottom: 20,
  },
  primaryActionCard: {
    height: 52,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.card,
  },
  primaryActionCardText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  secondaryActionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  secondaryActionCard: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    ...shadow.card,
  },
  secondaryActionCardText: {
    fontSize: 13,
    fontWeight: '700',
  },
  timelineCard: {
    backgroundColor: '#F2F2F2',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.06)',
    borderRadius: 20,
    padding: 16,
    position: 'relative',
  },
  timelineLine: {
    position: 'absolute',
    left: 21,
    top: 24,
    bottom: 24,
    width: 2,
    backgroundColor: 'rgba(6, 35, 34, 0.08)',
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginHorizontal: 4,
    marginTop: 4,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    zIndex: 2,
  },
  timelineContent: {
    marginLeft: 12,
    flex: 1,
  },
  timelineTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#000000',
  },
  timelineSubtitle: {
    fontSize: 10,
    color: 'rgba(15, 15, 16, 0.55)',
    fontWeight: '700',
    marginTop: 2,
  },
  timelineDesc: {
    fontSize: 11,
    color: 'rgba(15, 15, 16, 0.6)',
    marginTop: 4,
    lineHeight: 15,
  },
});
