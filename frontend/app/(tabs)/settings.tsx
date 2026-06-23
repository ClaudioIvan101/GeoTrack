import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable, ActivityIndicator, Linking } from 'react-native';
import { router, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { QrCode, Map, WifiOff, Radio, BellRing, Lock, Headphones, ChevronRight, LogOut } from 'lucide-react-native';
import { colors, spacing, typography } from '@/constants/colors';
import { Button, ConfirmModal } from '@/components/ui';
import { useAppState } from '@/state/AppContext';

type SupportViewType = 'idle' | 'redirecting' | 'done';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { session, logout } = useAppState();
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [offlineMap, setOfflineMap] = useState(true);
  const [gatewayNotif, setGatewayNotif] = useState(true);
  const [supportView, setSupportView] = useState<SupportViewType>('idle');

  function handleSupport() {
    setSupportView('redirecting');
    const number = '5491112345678';
    const msg = encodeURIComponent('Hola, necesito soporte técnico con Y-Alerta.');
    const url = `https://wa.me/${number}?text=${msg}`;

    setTimeout(() => {
      Linking.openURL(url).catch(() => {});
      setSupportView('done');
    }, 1800);
  }

  function getInitials(name: string) {
    if (!name) return 'GV';
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  // ── Soporte: redirigiendo ──
  if (supportView === 'redirecting') {
    return (
      <View style={styles.centeredContainer}>
        <View style={styles.whatsappIconCircle}>
          <MaterialCommunityIcons name="whatsapp" size={40} color="#25D366" />
        </View>
        <Text style={styles.centeredTitle}>Redirigiendo a WhatsApp</Text>
        <Text style={styles.centeredSubtitle}>Un momento…</Text>
        <View style={styles.dotsRow}>
          <ActivityIndicator size="small" color="#7D491C" />
        </View>
      </View>
    );
  }

  // ── Soporte: WhatsApp abierto ──
  if (supportView === 'done') {
    return (
      <View style={styles.centeredContainer}>
        <View style={styles.whatsappIconCircle}>
          <MaterialCommunityIcons name="whatsapp" size={40} color="#25D366" />
        </View>
        <Text style={styles.centeredTitle}>WhatsApp abierto</Text>
        <Text style={styles.centeredSubtitle}>
          Nuestro equipo le responderá a la brevedad.
        </Text>
        <Button
          label="Volver a Ajustes"
          onPress={() => setSupportView('idle')}
          fullWidth
        />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 110 }}
      showsVerticalScrollIndicator={false}
    >
      <Stack.Screen options={{ headerShown: false }} />

      {/* Cabecera */}
      <View style={styles.header}>
        <Text style={styles.title}>Mi Perfil</Text>
      </View>

      {/* Tarjeta de perfil */}
      <Pressable
        style={styles.profileCard}
        onPress={() => router.push('/settings/profile')}
      >
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {getInitials(session?.fullName || 'Gregorio Videla')}
          </Text>
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>{session?.fullName || 'Gregorio Videla'}</Text>
          <Text style={styles.profileRole}>
            {session?.role || 'Dueño de Estancia'} · {session?.farm || 'La Margarita'}
          </Text>
        </View>
        <ChevronRight size={18} color="rgba(15, 15, 16, 0.3)" />
      </Pressable>

      {/* SECCIÓN OPERATIVA */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Operativa</Text>
        <View style={styles.sectionBody}>
          {/* Fila 1 */}
          <Pressable
            style={styles.row}
            onPress={() => router.push('/inventory/new')}
          >
            <View style={styles.rowLeft}>
              <View style={styles.rowIconCircle}>
                <QrCode size={16} color="#000000" />
              </View>
              <View>
                <Text style={styles.rowTitle}>Caravanas Electrónicas</Text>
                <Text style={styles.rowSubtitle}>Vincular collar con nuevo animal</Text>
              </View>
            </View>
            <ChevronRight size={18} color="rgba(15, 15, 16, 0.3)" />
          </Pressable>

          <View style={styles.rowDivider} />

          {/* Fila 2 */}
          <Pressable
            style={styles.row}
            onPress={() => router.push('/geofences' as any)}
          >
            <View style={styles.rowLeft}>
              <View style={styles.rowIconCircle}>
                <Map size={16} color="#000000" />
              </View>
              <View>
                <Text style={styles.rowTitle}>Potreros y Lotes</Text>
                <Text style={styles.rowSubtitle}>Ver y administrar perímetros</Text>
              </View>
            </View>
            <ChevronRight size={18} color="rgba(15, 15, 16, 0.3)" />
          </Pressable>

          <View style={styles.rowDivider} />

          {/* Fila 3 - Interruptor */}
          <Pressable
            style={styles.row}
            onPress={() => setOfflineMap(!offlineMap)}
          >
            <View style={styles.rowLeft}>
              <View style={styles.rowIconCircle}>
                <WifiOff size={16} color="#000000" />
              </View>
              <View>
                <Text style={styles.rowTitle}>Mapas sin Internet</Text>
                <Text style={styles.rowSubtitle}>Modo sin señal activado</Text>
              </View>
            </View>
            <View
              style={[
                styles.toggleContainer,
                { backgroundColor: offlineMap ? '#7D491C' : '#E5E5E5' }
              ]}
            >
              <View style={[styles.toggleCircle, { alignSelf: offlineMap ? 'flex-end' : 'flex-start' }]} />
            </View>
          </Pressable>
        </View>
      </View>

      {/* SECCIÓN DATOS Y REPORTES */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Datos y Reportes</Text>
        <View style={styles.sectionBody}>
          {/* Fila 1 */}
          <Pressable
            style={styles.row}
            onPress={() => router.push('/settings/reports' as any)}
          >
            <View style={styles.rowLeft}>
              <View style={styles.rowIconCircle}>
                <MaterialCommunityIcons name="chart-bar" size={18} color="#000000" />
              </View>
              <View>
                <Text style={styles.rowTitle}>Reportes y Estadísticas</Text>
                <Text style={styles.rowSubtitle}>Análisis de rodeo y alertas</Text>
              </View>
            </View>
            <ChevronRight size={18} color="rgba(15, 15, 16, 0.3)" />
          </Pressable>

          <View style={styles.rowDivider} />

          {/* Fila 2 */}
          <Pressable
            style={styles.row}
            onPress={() => router.push('/settings/reports/export' as any)}
          >
            <View style={styles.rowLeft}>
              <View style={styles.rowIconCircle}>
                <MaterialCommunityIcons name="file-export-outline" size={18} color="#000000" />
              </View>
              <View>
                <Text style={styles.rowTitle}>Exportar Datos</Text>
                <Text style={styles.rowSubtitle}>Descargar registros del establecimiento</Text>
              </View>
            </View>
            <ChevronRight size={18} color="rgba(15, 15, 16, 0.3)" />
          </Pressable>
        </View>
      </View>

      {/* SECCIÓN HARDWARE LoRaWAN */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Hardware LoRaWAN</Text>
        <View style={styles.sectionBody}>
          {/* Fila 1 */}
          <Pressable style={styles.row}>
            <View style={styles.rowLeft}>
              <View style={styles.rowIconCircle}>
                <Radio size={16} color="#000000" />
              </View>
              <View>
                <Text style={styles.rowTitle}>Configuración de Gateway</Text>
                <Text style={styles.rowSubtitle}>Frecuencia 915 MHz · AR</Text>
              </View>
            </View>
            <ChevronRight size={18} color="rgba(15, 15, 16, 0.3)" />
          </Pressable>

          <View style={styles.rowDivider} />

          {/* Fila 2 - Interruptor */}
          <Pressable
            style={styles.row}
            onPress={() => setGatewayNotif(!gatewayNotif)}
          >
            <View style={styles.rowLeft}>
              <View style={styles.rowIconCircle}>
                <BellRing size={16} color="#000000" />
              </View>
              <View>
                <Text style={styles.rowTitle}>Notificaciones de Hardware</Text>
                <Text style={styles.rowSubtitle}>Alertas de conexión de antena</Text>
              </View>
            </View>
            <View
              style={[
                styles.toggleContainer,
                { backgroundColor: gatewayNotif ? '#7D491C' : '#E5E5E5' }
              ]}
            >
              <View style={[styles.toggleCircle, { alignSelf: gatewayNotif ? 'flex-end' : 'flex-start' }]} />
            </View>
          </Pressable>
        </View>
      </View>

      {/* SECCIÓN CUENTA */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Cuenta</Text>
        <View style={styles.sectionBody}>
          {/* Fila 1 */}
          <Pressable
            style={styles.row}
            onPress={() => router.push('/settings/password')}
          >
            <View style={styles.rowLeft}>
              <View style={styles.rowIconCircle}>
                <Lock size={16} color="#000000" />
              </View>
              <View>
                <Text style={styles.rowTitle}>Cambiar Contraseña</Text>
                <Text style={styles.rowSubtitle}>Actualizar clave de acceso</Text>
              </View>
            </View>
            <ChevronRight size={18} color="rgba(15, 15, 16, 0.3)" />
          </Pressable>

          <View style={styles.rowDivider} />

          {/* Fila 2 */}
          <Pressable
            style={styles.row}
            onPress={handleSupport}
          >
            <View style={styles.rowLeft}>
              <View style={styles.rowIconCircle}>
                <Headphones size={16} color="#000000" />
              </View>
              <View>
                <Text style={styles.rowTitle}>Soporte</Text>
                <Text style={styles.rowSubtitle}>Ayuda técnica por WhatsApp</Text>
              </View>
            </View>
            <ChevronRight size={18} color="rgba(15, 15, 16, 0.3)" />
          </Pressable>

          <View style={styles.rowDivider} />

          {/* Fila 3 */}
          <Pressable
            style={styles.row}
            onPress={() => router.push('/settings/about')}
          >
            <View style={styles.rowLeft}>
              <View style={styles.rowIconCircle}>
                <MaterialCommunityIcons name="information-outline" size={18} color="#000000" />
              </View>
              <View>
                <Text style={styles.rowTitle}>Acerca de</Text>
                <Text style={styles.rowSubtitle}>Términos, Privacidad y Licencias</Text>
              </View>
            </View>
            <ChevronRight size={18} color="rgba(15, 15, 16, 0.3)" />
          </Pressable>
        </View>
      </View>

      {/* Botón de cerrar sesión */}
      <View style={styles.logoutContainer}>
        <Pressable
          style={styles.logoutBtn}
          onPress={() => setConfirmLogout(true)}
        >
          <LogOut size={18} color="#D32F2F" />
          <Text style={styles.logoutBtnText}>Cerrar Sesión</Text>
        </Pressable>
      </View>

      <ConfirmModal
        visible={confirmLogout}
        title="Cerrar sesión"
        description="Vas a salir de tu cuenta en este dispositivo."
        tone="danger"
        confirmLabel="Salir"
        cancelLabel="Cancelar"
        onCancel={() => setConfirmLogout(false)}
        onConfirm={() => {
          setConfirmLogout(false);
          void logout().then(() => router.replace('/(auth)/login'));
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#000000',
  },
  profileCard: {
    backgroundColor: '#F2F2F2',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.1)',
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 32,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: '#7D491C',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#7D491C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 2,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  profileInfo: {
    marginLeft: 16,
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#000000',
  },
  profileRole: {
    fontSize: 13,
    color: 'rgba(15, 15, 16, 0.6)',
    fontWeight: '600',
    marginTop: 2,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: 'rgba(15, 15, 16, 0.4)',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
    marginLeft: 4,
  },
  sectionBody: {
    backgroundColor: '#F2F2F2',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.1)',
    borderRadius: 20,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  rowDivider: {
    height: 1,
    backgroundColor: 'rgba(6, 35, 34, 0.05)',
    marginHorizontal: 16,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  rowIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#000000',
  },
  rowSubtitle: {
    fontSize: 12,
    color: 'rgba(15, 15, 16, 0.6)',
    fontWeight: '600',
    marginTop: 2,
  },
  toggleContainer: {
    width: 40,
    height: 24,
    borderRadius: 12,
    padding: 4,
    justifyContent: 'center',
  },
  toggleCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 1,
  },
  logoutContainer: {
    marginTop: 8,
    marginBottom: 16,
  },
  logoutBtn: {
    height: 52,
    backgroundColor: '#FFEAE8',
    borderColor: 'rgba(211, 47, 47, 0.2)',
    borderWidth: 1,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#D32F2F',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  logoutBtnText: {
    color: '#D32F2F',
    fontSize: 15,
    fontWeight: '700',
  },
  centeredContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  whatsappIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F2F2F2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  centeredTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#000000',
    textAlign: 'center',
    marginBottom: 8,
  },
  centeredSubtitle: {
    fontSize: 14,
    color: 'rgba(15, 15, 16, 0.55)',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  dotsRow: {
    marginTop: 16,
  },
});
