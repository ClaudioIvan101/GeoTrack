import React, { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, Dimensions } from 'react-native'
import MapView, { Polygon, Marker } from 'react-native-maps'
import { useRouter } from 'expo-router'
import { Save, RotateCcw, Trash2 } from 'lucide-react-native'

const { width, height } = Dimensions.get('window')

export default function TrazarPotreroScreen() {
  const router = useRouter()
  const [points, setPoints] = useState<Array<{ latitude: number; longitude: number }>>([])
  const [name, setName] = useState('')

  const initialRegion = {
    latitude: -27.4516,
    longitude: -58.9869,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  }

  function handleMapPress(e: any) {
    const { coordinate } = e.nativeEvent
    setPoints((p) => [...p, { latitude: coordinate.latitude, longitude: coordinate.longitude }])
  }

  function undoLast() {
    setPoints((p) => (p.length ? p.slice(0, -1) : p))
  }

  function clearAll() {
    setPoints([])
  }

  function savePotrero() {
    if (points.length < 3) {
      console.log('Need at least 3 points to form a polygon')
      return
    }

    // Build WKT POLYGON((lng lat, lng lat, ...)) and ensure closed ring
    const coords = [...points]
    const first = coords[0]
    const last = coords[coords.length - 1]
    if (first.latitude !== last.latitude || first.longitude !== last.longitude) {
      coords.push(first)
    }
    const wktCoords = coords.map((c) => `${c.longitude} ${c.latitude}`).join(', ')
    const wkt = `POLYGON((${wktCoords}))`
    console.log('WKT Polygon:', wkt)
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#1A1A1A' }}>
      <MapView
        provider={"google"}
        mapType="satellite"
        style={{ flex: 1 }}
        initialRegion={initialRegion}
        onPress={handleMapPress}
      >
        {points.length > 0 && (
          <Polygon
            coordinates={points}
            strokeColor="#10B981"
            strokeWidth={3}
            fillColor="rgba(16, 185, 129, 0.2)"
          />
        )}

        {points.map((pt, idx) => (
          <Marker
            key={`pt-${idx}`}
            coordinate={{ latitude: pt.latitude, longitude: pt.longitude }}
          />
        ))}
      </MapView>

      {/* Top floating panel */}
      <View
        style={{
          position: 'absolute',
          top: 16,
          left: 12,
          right: 12,
          backgroundColor: '#262626',
          borderRadius: 12,
          padding: 12,
        }}
      >
        <Text style={{ color: '#FDFDFD', fontSize: 16, fontWeight: '700', marginBottom: 6 }}>Nombre del Potrero</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Potrero de Toros"
          placeholderTextColor="#737373"
          style={{
            backgroundColor: '#1A1A1A',
            borderColor: '#3D3D3D',
            borderWidth: 1,
            borderRadius: 12,
            padding: 10,
            color: '#FDFDFD',
            marginBottom: 8,
          }}
        />
        <Text style={{ color: '#D1D1D1' }}>Puntos marcados: {points.length}</Text>
      </View>

      {/* Floating action buttons container */}
      <View
        style={{
          position: 'absolute',
          bottom: 16,
          left: 12,
          right: 12,
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <TouchableOpacity
          onPress={savePotrero}
          activeOpacity={0.9}
          style={{
            backgroundColor: '#10B981',
            paddingVertical: 14,
            paddingHorizontal: 18,
            borderRadius: 14,
            flexDirection: 'row',
            alignItems: 'center',
            width: (width - 48) * 0.58,
          }}
        >
          <Save color="#000" width={20} height={20} />
          <Text style={{ color: '#000', fontWeight: '700', marginLeft: 10 }}>Guardar Potrero</Text>
        </TouchableOpacity>

        <View style={{ flexDirection: 'row', gap: 10 }}>
          <TouchableOpacity
            onPress={undoLast}
            style={{
              backgroundColor: '#262626',
              padding: 12,
              borderRadius: 12,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <RotateCcw color="#FDFDFD" width={18} height={18} />
            <Text style={{ color: '#FDFDFD', fontSize: 12, marginTop: 4 }}>Undo</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={clearAll}
            style={{
              backgroundColor: '#262626',
              padding: 12,
              borderRadius: 12,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Trash2 color="#FDFDFD" width={18} height={18} />
            <Text style={{ color: '#FDFDFD', fontSize: 12, marginTop: 4 }}>Clear</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  )
}
