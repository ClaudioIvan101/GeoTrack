import React, { useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, radius, shadow, spacing } from '@/constants/colors';
import { useMapData } from '@/features/mapa-geocerca/hooks/useMapData';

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
  { featureType: 'administrative.land_parcel', elementType: 'labels.text.fill', stylers: [{ color: '#bdbdbd' }] },
  { featureType: 'poi', elementType: 'geometry', stylers: [{ color: '#eeeeee' }] },
  { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#757575' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#c9c9c9' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#9e9e9e' }] },
];

export default function MapScreen() {
  const { animales, potreros, criticalAlert } = useMapData();
  const [selectedAnimal, setSelectedAnimal] = useState<any>(null);

  const initialRegion = {
    latitude: -34.6037,
    longitude: -58.3816,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.container}>
        {Platform.OS === 'web' || !MapView ? (
          <View style={styles.webFallback}>
            <Text style={styles.webFallbackTitle}>Mapa no disponible en Web</Text>
            <Text style={styles.webFallbackText}>
              Abri esta pantalla en Android/iOS con Expo Go para usar el mapa interactivo.
            </Text>
          </View>
        ) : (
          <MapView
            provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
            style={styles.map}
            customMapStyle={mapStyle}
            initialRegion={initialRegion}
            onPress={() => setSelectedAnimal(null)}
          >
            {/* Renderizar potreros/perímetros simulados */}
            {potreros.map((potrero) => (
              <Polygon
                key={potrero.id}
                coordinates={potrero.vertices}
                fillColor={potrero.color || 'rgba(74, 124, 89, 0.15)'}
                strokeColor={colors.primary}
                strokeWidth={2.5}
              />
            ))}

            {/* Renderizar marcadores de animales con iconos de vaquitas y aura de conexión */}
            {animales.map((animal) => {
              const auraColor = animal.color === colors.success 
                ? 'rgba(22, 101, 52, 0.18)' 
                : animal.color === colors.alert 
                ? 'rgba(211, 47, 47, 0.18)' 
                : 'rgba(154, 139, 126, 0.18)';

              return (
                <Marker
                  key={animal.id}
                  coordinate={animal.coordenadas}
                  onPress={(e) => {
                    e.stopPropagation();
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

        {/* Panel Superior: Información del Monitoreo */}
        <View style={styles.headerOverlay}>
          <View style={styles.headerContent}>
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>Monitoreo Geocerca</Text>
              <Text style={styles.headerSubtitle}>
                {potreros.length} {potreros.length === 1 ? 'Lote' : 'Lotes'} • {animales.length} Animales activos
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

        {/* Alerta Crítica Flotante si existe y no hay un animal seleccionado */}
        {criticalAlert && !selectedAnimal && (
          <View style={styles.alertContainer}>
            <View style={styles.alertCard}>
              <MaterialCommunityIcons name="alert-decagram" size={16} color={colors.alert} style={styles.alertIcon} />
              <Text style={styles.alertMessage} numberOfLines={1}>
                {criticalAlert.mensaje}
              </Text>
            </View>
          </View>
        )}

        {/* Ficha del Animal Seleccionado (Dinámica) */}
        {selectedAnimal && (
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
                      Caravana: {selectedAnimal.id === '1' ? 'AR-1024' : selectedAnimal.id === '2' ? 'AR-1025' : 'AR-1026'}
                    </Text>
                  </View>
                </View>
                <Pressable onPress={() => setSelectedAnimal(null)} style={styles.closeCardButton}>
                  <MaterialCommunityIcons name="close" size={16} color={colors.textMuted} />
                </Pressable>
              </View>

              <View style={styles.detailDivider} />

              <View style={styles.detailsRow}>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>Perímetro</Text>
                  <Text style={[styles.detailValue, { color: selectedAnimal.id === '2' ? colors.alert : colors.success }]}>
                    {selectedAnimal.id === '2' ? 'Fuera de Límite' : 'Lote Norte'}
                  </Text>
                </View>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>Raza</Text>
                  <Text style={styles.detailValue}>
                    {selectedAnimal.id === '1' ? 'Hereford' : selectedAnimal.id === '2' ? 'Angus' : 'Brangus'}
                  </Text>
                </View>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>Estado</Text>
                  <Text style={[styles.detailValue, { color: selectedAnimal.color }]}>
                    {selectedAnimal.estado === 'ok' ? 'Estable' : selectedAnimal.estado === 'alerta' ? 'Alerta' : 'Sin Señal'}
                  </Text>
                </View>
              </View>

              <View style={[styles.detailsRow, { marginBottom: 0 }]}>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>Categoría</Text>
                  <Text style={styles.detailValue}>
                    {selectedAnimal.id === '1' ? 'Ternero' : selectedAnimal.id === '2' ? 'Vaca' : 'Novillo'}
                  </Text>
                </View>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>Peso Estimado</Text>
                  <Text style={styles.detailValue}>
                    {selectedAnimal.id === '1' ? '160 kg' : selectedAnimal.id === '2' ? '420 kg' : '280 kg'}
                  </Text>
                </View>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>Collar Batería</Text>
                  <View style={styles.batteryRow}>
                    <MaterialCommunityIcons 
                      name={selectedAnimal.id === '3' ? "battery-10" : "battery-80"} 
                      size={14} 
                      color={selectedAnimal.id === '3' ? colors.alert : colors.success} 
                    />
                    <Text style={[styles.detailValue, { marginLeft: 3 }]}>
                      {selectedAnimal.id === '1' ? '98%' : selectedAnimal.id === '2' ? '84%' : '12%'}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Resumen del Campo en la parte inferior (Por Defecto) */}
        {!selectedAnimal && (
          <View style={styles.dashboardContainer}>
            <View style={styles.dashboardCard}>
              <Text style={styles.dashboardTitle}>Resumen del Lote</Text>
              <View style={styles.statsRow}>
                <View style={styles.statColumn}>
                  <Text style={styles.statValue}>{potreros.length}</Text>
                  <Text style={styles.statLabel}>Perímetros</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statColumn}>
                  <Text style={[styles.statValue, { color: colors.primary }]}>{animales.length}</Text>
                  <Text style={styles.statLabel}>Animales</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statColumn}>
                  <Text style={[styles.statValue, { color: criticalAlert ? colors.alert : colors.success }]}>
                    {criticalAlert ? '1' : '0'}
                  </Text>
                  <Text style={styles.statLabel}>Alertas</Text>
                </View>
              </View>
            </View>
          </View>
        )}
      </View>
    </>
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
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderStyle: 'dashed',
  },
  markerContainer: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadow.card,
  },
  // Panel Superior
  headerOverlay: {
    position: 'absolute',
    top: 50,
    left: spacing.lg,
    right: spacing.lg,
    zIndex: 10,
  },
  headerContent: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
  },
  headerSubtitle: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    gap: 6,
  },
  badgeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  // Alerta Flotante
  alertContainer: {
    position: 'absolute',
    top: 118,
    left: spacing.lg,
    right: spacing.lg,
    zIndex: 10,
  },
  alertCard: {
    backgroundColor: colors.alertSoft,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.alertBorder,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    ...shadow.card,
  },
  alertIcon: {
    marginTop: -1,
  },
  alertMessage: {
    flex: 1,
    fontSize: 12,
    color: colors.softCharcoal,
    fontWeight: '700',
  },
  // Dashboard Inferior (Contenedores y Comunes)
  dashboardContainer: {
    position: 'absolute',
    bottom: 30,
    left: spacing.lg,
    right: spacing.lg,
    zIndex: 10,
  },
  dashboardCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.modal,
  },
  dashboardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.text,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statColumn: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.success,
  },
  statLabel: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 4,
    fontWeight: '700',
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: colors.border,
  },
  // Ficha Detalle del Animal
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  animalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  miniBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  caravanaText: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 1,
    fontWeight: '600',
  },
  closeCardButton: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  detailItem: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 10,
    color: colors.textMuted,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailValue: {
    fontSize: 13,
    color: colors.text,
    fontWeight: '800',
    marginTop: 2,
  },
  batteryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  webFallback: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  webFallbackTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  webFallbackText: {
    color: colors.textMuted,
    fontSize: 14,
    textAlign: 'center',
  },
});
