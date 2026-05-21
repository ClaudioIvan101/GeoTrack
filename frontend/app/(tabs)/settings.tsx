import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, spacing } from '@/constants/colors';
import { UserProfileCard } from '@/components/settings/UserProfileCard';
import { SettingsSection } from '@/components/settings/SettingsSection';
import { SettingsItem } from '@/components/settings/SettingsItem';
import { Button } from '@/components/ui/Button';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const [notifications, setNotifications] = useState({
    offlineMaps: true,
    hardware: false,
  });

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingBottom: insets.bottom + spacing.lg }}
    >
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <Text style={styles.title}>Mi Perfil</Text>
      </View>

      <UserProfileCard />

      <SettingsSection title="Operativa">
        <SettingsItem icon="qrcode-scan" label="Caravanas Electrónicas" description="Vincular con nuevo animal" type="navigation" />
        <SettingsItem icon="map-marker-path" label="Potreros y Lotes" description="Editar alambrado virtual" type="navigation" />
        <SettingsItem 
          icon="access-point-network-off" 
          label="Mapas sin Internet" 
          description="Modo sin señal activado" 
          type="toggle"
          value={notifications.offlineMaps}
          onValueChange={(value) => setNotifications(prev => ({ ...prev, offlineMaps: value }))}
        />
      </SettingsSection>

      <SettingsSection title="Hardware LoRaWAN">
        <SettingsItem icon="access-point-network" label="Configuración de Gateway" description="Frecuencia 915 Mhz - AR" type="navigation" />
        <SettingsItem 
          icon="bell-ring-outline" 
          label="Notificaciones de Hardware" 
          description="Alertas de conexión de antena" 
          type="toggle"
          value={notifications.hardware}
          onValueChange={(value) => setNotifications(prev => ({ ...prev, hardware: value }))}
        />
      </SettingsSection>

      <SettingsSection title="Cuenta">
        <SettingsItem icon="lock-outline" label="Cambiar PIN" description="Clave rápida de 4 números" type="navigation" />
        <SettingsItem icon="face-agent" label="Soporte" description="Ayuda técnica y emergencias" type="navigation" />
      </SettingsSection>

      <Button label="Cerrar Sesión" variant="ghost" style={{ backgroundColor: colors.alertSoft }} />
      
      <Text style={styles.footerText}>Y-Alerta v1.0.0 · LoRaWAN Argentina 915 Mhz</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
  },
  header: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.text,
  },
  footerText: {
    textAlign: 'center',
    color: colors.textMuted,
    fontSize: 12,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
});
