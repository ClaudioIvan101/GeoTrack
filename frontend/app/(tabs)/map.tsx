import React, { useState } from 'react';
import { StyleSheet, View, Platform, Text, Alert } from 'react-native';
import MapView, { Marker, Polygon, Polyline, PROVIDER_GOOGLE, LatLng } from 'react-native-maps';
import { Stack } from 'expo-router';
import { colors, radius, spacing, shadow } from '@/constants/colors';
import { useMapData } from '@/features/mapa-geocerca/hooks/useMapData';
import { Button } from '@/components/ui/Button';

// ... (mapStyle remains the same)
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
  const { animales } = useMapData();
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPerimeterPoints, setCurrentPerimeterPoints] = useState<LatLng[]>([]);
  const [savedPerimeters, setSavedPerimeters] = useState<LatLng[][]>([]);

  const initialRegion = {
    latitude: -34.6037,
    longitude: -58.3816,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  };

  const handleMapPress = (event: { nativeEvent: { coordinate: LatLng } }) => {
    if (isDrawing) {
      setCurrentPerimeterPoints([...currentPerimeterPoints, event.nativeEvent.coordinate]);
    }
  };

  const handleSavePerimeter = () => {
    if (currentPerimeterPoints.length < 3) {
      Alert.alert("Error", "Se necesitan al menos 3 puntos para guardar un perímetro.");
      return;
    }
    setSavedPerimeters([...savedPerimeters, currentPerimeterPoints]);
    setCurrentPerimeterPoints([]);
    setIsDrawing(false);
  };

  const handleCancelDrawing = () => {
    setCurrentPerimeterPoints([]);
    setIsDrawing(false);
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
          onPress={handleMapPress}
        >
          {/* Render saved perimeters */}
          {savedPerimeters.map((perimeter, index) => (
            <Polygon
              key={`saved-${index}`}
              coordinates={perimeter}
              fillColor="rgba(107, 66, 38, 0.2)"
              strokeColor={colors.primary}
              strokeWidth={2}
            />
          ))}

          {/* Render current drawing */}
          {isDrawing && currentPerimeterPoints.length > 0 && (
            <>
              <Polyline
                coordinates={currentPerimeterPoints}
                strokeColor={colors.primaryDark}
                strokeWidth={3}
              />
              {currentPerimeterPoints.map((point, index) => (
                <Marker
                  key={`drawing-${index}`}
                  coordinate={point}
                  anchor={{ x: 0.5, y: 0.5 }}
                >
                  <View style={styles.drawingMarker} />
                </Marker>
              ))}
            </>
          )}

          {/* Render animal markers */}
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

        {isDrawing && (
          <View style={styles.drawingOverlay}>
            <Text style={styles.drawingText}>Modo Edición: Toque el mapa para definir vértices</Text>
          </View>
        )}

        <View style={styles.bottomActions}>
          {isDrawing ? (
            <>
              <Button label="Cancelar" variant="outline" onPress={handleCancelDrawing} style={{ flex: 1 }} />
              <Button label="Guardar Perímetro" onPress={handleSavePerimeter} style={{ flex: 1 }} />
            </>
          ) : (
            <Button
              label="Registrar Perímetro"
              icon="map-marker-path"
              onPress={() => setIsDrawing(true)}
              fullWidth
            />
          )}
        </View>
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
    ...shadow.card,
  },
  markerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  drawingMarker: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.primaryDark,
    borderColor: colors.white,
    borderWidth: 2,
  },
  bottomActions: {
    position: 'absolute',
    bottom: 30,
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: 'row',
    gap: spacing.md,
  },
  drawingOverlay: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  drawingText: {
    backgroundColor: 'rgba(0,0,0,0.6)',
    color: 'white',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    fontSize: 14,
    fontWeight: '600',
  }
});


