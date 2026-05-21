import { StyleSheet, View, Platform } from 'react-native';
import MapView, { Marker, Polygon, PROVIDER_GOOGLE } from 'react-native-maps';
import { Stack } from 'expo-router';
import { colors } from '@/constants/colors';
import { useMapData } from '@/features/mapa-geocerca/hooks/useMapData';
import { MapStatusCard } from '@/features/mapa-geocerca/components/MapStatusCard';
import { CriticalAlertBanner } from '@/features/mapa-geocerca/components/CriticalAlertBanner';

// Estilo personalizado para un look "SaaS Agrícola" elegante (Muted/Clean)
const mapStyle = [
  {
    "elementType": "geometry",
    "stylers": [{ "color": "#f5f5f5" }]
  },
  {
    "elementType": "labels.icon",
    "stylers": [{ "visibility": "off" }]
  },
  {
    "elementType": "labels.text.fill",
    "stylers": [{ "color": "#616161" }]
  },
  {
    "elementType": "labels.text.stroke",
    "stylers": [{ "color": "#f5f5f5" }]
  },
  {
    "featureType": "administrative.land_parcel",
    "elementType": "labels.text.fill",
    "stylers": [{ "color": "#bdbdbd" }]
  },
  {
    "featureType": "poi",
    "elementType": "geometry",
    "stylers": [{ "color": "#eeeeee" }]
  },
  {
    "featureType": "poi",
    "elementType": "labels.text.fill",
    "stylers": [{ "color": "#757575" }]
  },
  {
    "featureType": "road",
    "elementType": "geometry",
    "stylers": [{ "color": "#ffffff" }]
  },
  {
    "featureType": "water",
    "elementType": "geometry",
    "stylers": [{ "color": "#c9c9c9" }]
  },
  {
    "featureType": "water",
    "elementType": "labels.text.fill",
    "stylers": [{ "color": "#9e9e9e" }]
  }
];

export default function MapScreen() {
  const { animales, potreros, criticalAlert } = useMapData();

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
        <MapView
          provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
          style={styles.map}
          customMapStyle={mapStyle}
          initialRegion={initialRegion}
        >
          {potreros.map((p) => (
            <Polygon
              key={p.id}
              coordinates={p.vertices}
              fillColor={p.color}
              strokeColor={colors.success}
              strokeWidth={2}
            />
          ))}

          {animales.map((a) => (
            <Marker
              key={a.id}
              coordinate={a.coordenadas}
              title={a.nombre}
              description={`Estado: ${a.estado}`}
            >
              <View style={[styles.markerContainer, { borderColor: a.color }]}>
                <View style={[styles.markerDot, { backgroundColor: a.color }]} />
              </View>
            </Marker>
          ))}
        </MapView>

        {criticalAlert && <CriticalAlertBanner alerta={criticalAlert} />}
        
        <MapStatusCard stats={animales} />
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
  markerContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  markerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});

