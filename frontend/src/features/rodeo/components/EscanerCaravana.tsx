import { CameraView, useCameraPermissions } from 'expo-camera';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '@/constants/colors';

interface EscanerCaravanaProps {
  onDetected: (code: string) => void;
  onCancel: () => void;
  active?: boolean;
}

export function EscanerCaravana({ onDetected, onCancel, active = true }: EscanerCaravanaProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [lastCode, setLastCode] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);

  if (!permission) return <View style={styles.centered} />;

  if (!active) {
    return <View style={styles.cameraOff} />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <Text style={styles.helpText}>Se necesita acceso a la camara para escanear QR de caravana.</Text>
        <Pressable style={styles.primaryButton} onPress={requestPermission}>
          <Text style={styles.primaryButtonText}>Permitir camara</Text>
        </Pressable>
        <Pressable style={styles.secondaryButton} onPress={onCancel}>
          <Text style={styles.secondaryButtonText}>Cancelar</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={styles.camera}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={locked ? undefined : ({ data }) => {
          if (locked) return;
          setLocked(true);
          setLastCode(data);
          onDetected(data);
        }}
      />
      <View style={styles.overlay}>
        <Text style={styles.overlayTitle}>Escanear collar</Text>
        <Text style={styles.overlayText}>Apunta al QR del collar simulado para vincularlo al animal.</Text>
        {!!lastCode && <Text style={styles.detectedCode}>Detectado: {lastCode}</Text>}
        <Pressable style={styles.secondaryButton} onPress={onCancel}>
          <Text style={styles.secondaryButtonText}>Cerrar</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.ink,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(1,0,5,0.8)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    padding: spacing.md,
  },
  overlayTitle: {
    ...typography.titleM,
    color: colors.white,
    marginBottom: spacing.xs,
  },
  overlayText: {
    ...typography.bodyS,
    color: 'rgba(255,255,255,0.85)',
  },
  detectedCode: {
    ...typography.bodyM,
    color: colors.primaryLight,
    marginTop: spacing.sm,
    fontWeight: '700',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    padding: spacing.xl,
  },
  cameraOff: {
    flex: 1,
    backgroundColor: colors.ink,
  },
  helpText: {
    ...typography.bodyM,
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  primaryButton: {
    minWidth: 200,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  primaryButtonText: {
    ...typography.label,
    color: colors.white,
  },
  secondaryButton: {
    marginTop: spacing.sm,
    minWidth: 200,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  secondaryButtonText: {
    ...typography.label,
    color: colors.white,
  },
});
