import { CameraView, useCameraPermissions } from 'expo-camera';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/constants/colors';

export function EscanerCaravana() {
  const [permission, requestPermission] = useCameraPermissions();
  const [ultimoCodigo, setUltimoCodigo] = useState<string | null>(null);

  if (!permission) {
    return <View style={styles.centered} />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <Text style={styles.mensaje}>Se necesita acceso a la cámara para escanear caravanas LoRa.</Text>
        <Pressable style={styles.boton} onPress={requestPermission}>
          <Text style={styles.botonTexto}>Permitir cámara</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={styles.camara}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={({ data }) => setUltimoCodigo(data)}
      />
      <View style={styles.overlay}>
        <Text style={styles.instruccion}>Apuntá al QR de la caravana / sensor LoRa</Text>
        {ultimoCodigo && (
          <View style={styles.resultado}>
            <Text style={styles.resultadoLabel}>Código detectado</Text>
            <Text style={styles.resultadoCodigo}>{ultimoCodigo}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.ink },
  camara: { flex: 1 },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 24,
    backgroundColor: 'rgba(26, 28, 29, 0.85)',
  },
  instruccion: { color: colors.alabaster, fontSize: 15, textAlign: 'center' },
  resultado: { marginTop: 16, padding: 12, borderRadius: 8, backgroundColor: colors.softCharcoalLight },
  resultadoLabel: { color: colors.sageMist, fontSize: 11 },
  resultadoCodigo: { color: colors.wheatGold, fontSize: 18, fontWeight: '700', marginTop: 4 },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: colors.softCharcoal,
  },
  mensaje: { color: colors.alabaster, textAlign: 'center', marginBottom: 20 },
  boton: {
    backgroundColor: colors.wheatGold,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  botonTexto: { color: colors.ink, fontWeight: '700' },
});
