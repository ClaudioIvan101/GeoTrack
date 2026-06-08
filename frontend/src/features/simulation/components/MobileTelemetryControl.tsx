import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';

import { Button } from '@/components/ui';
import { colors, spacing, typography } from '@/constants/colors';
import { apiPost } from '@/api/client';

type MobileTelemetryControlProps = {
  deviceCode?: string;
};

export function MobileTelemetryControl({ deviceCode }: MobileTelemetryControlProps) {
  const [transmitting, setTransmitting] = useState(false);
  const [status, setStatus] = useState('Listo para transmitir ubicacion desde este celular.');
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const stop = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = null;
    setTransmitting(false);
    setStatus('Transmision detenida.');
  };

  const sendPoint = async () => {
    if (!deviceCode) {
      setStatus('Primero vincula un collar simulado por QR.');
      stop();
      return;
    }

    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== Location.PermissionStatus.GRANTED) {
        setStatus('Permiso de ubicacion denegado.');
        stop();
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      await apiPost('/telemetria', {
        device_code: deviceCode,
        source_type: 'simulada_celular',
        lat: position.coords.latitude,
        lng: position.coords.longitude,
        battery_pct: 86,
        recorded_at: new Date().toISOString(),
        payload: {
          accuracy_m: position.coords.accuracy ?? null,
          mobile_source: true,
        },
      });
      setStatus(`Ultima ubicacion enviada: ${new Date().toLocaleTimeString()}`);
    } catch {
      setStatus('No pude enviar la ubicacion al backend. Revisa la IP LAN en EXPO_PUBLIC_API_URL.');
    }
  };

  const start = () => {
    setTransmitting(true);
    setStatus('Transmitiendo ubicacion cada 5 segundos...');
    void sendPoint();
    intervalRef.current = setInterval(() => void sendPoint(), 5000);
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <MaterialCommunityIcons name="cellphone-marker" size={22} color={colors.primary} />
        <Text style={styles.title}>Simular con este celular</Text>
      </View>
      <Text style={styles.body}>{status}</Text>
      <Button
        label={transmitting ? 'Detener transmision' : 'Transmitir ubicacion'}
        icon={transmitting ? 'stop-circle-outline' : 'crosshairs-gps'}
        variant={transmitting ? 'outline' : 'solid'}
        onPress={transmitting ? stop : start}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: `${colors.border}66`,
    borderRadius: 20,
    borderWidth: 1,
    gap: spacing.sm,
    marginTop: spacing.lg,
    padding: spacing.md,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  title: {
    ...typography.bodyL,
    color: colors.text,
    fontWeight: '800',
  },
  body: {
    ...typography.bodyS,
    color: colors.textMuted,
  },
});
