import { useState } from 'react';
import { Platform, StyleSheet, Text, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AdminCard,
  AdminHeader,
  AdminPage,
  AdminScroll,
  SectionHeader,
  AdminAlert,
  adminTheme,
} from '@/components/admin/AdminUI';
import { colors, radius, spacing } from '@/constants/colors';
import { useAppState } from '@/state/AppContext';

export default function AdminPerfilScreen() {
  const router = useRouter();
  const { session, logout } = useAppState();
  const [logoutAlertVisible, setLogoutAlertVisible] = useState(false);
  const insets = useSafeAreaInsets();

  // Calcula iniciales para el avatar
  const initials = session?.fullName
    ? session.fullName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'AD';

  const handleLogout = () => {
    setLogoutAlertVisible(false);
    void logout().then(() => {
      router.replace('/(auth)/login');
    });
  };

  return (
    <AdminPage>
      <AdminHeader
        title="Mi Perfil"
        subtitle="Configuración de tu cuenta administrativa"
        onBack={() => router.back()}
      />

      <AdminScroll bottom={130 + insets.bottom}>
        <View style={styles.avatarSection}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.userName}>{session?.fullName || 'Axel Administrador'}</Text>
          <Text style={styles.userEmail}>{session?.email || 'admin@geotrack.com'}</Text>
        </View>

        <SectionHeader icon="card-account-details-outline" title="Datos de cuenta" />
        <AdminCard style={styles.detailsCard}>
          <DetailRow label="Nombre completo" value={session?.fullName || 'Axel Administrador'} icon="account-outline" />
          <DetailRow label="Correo electrónico" value={session?.email || 'admin@geotrack.com'} icon="email-outline" />
          <DetailRow label="Rol asignado" value={session?.role === 'superadmin' ? 'Superadmin (Root)' : 'Dueño'} icon="shield-crown-outline" last />
        </AdminCard>

        <SectionHeader icon="security" title="Acciones de sesión" />
        <Pressable
          style={({ pressed }) => [
            styles.logoutBtn,
            pressed && styles.logoutBtnPressed
          ]}
          onPress={() => setLogoutAlertVisible(true)}
        >
          <MaterialCommunityIcons name="logout" size={20} color="#FFFFFF" style={styles.btnIcon} />
          <Text style={styles.logoutBtnText}>Cerrar Sesión</Text>
        </Pressable>
      </AdminScroll>

      {/* Barra de navegación inferior */}
      <View style={[styles.bottomNav, { paddingBottom: insets.bottom + 6, height: 68 + insets.bottom }]}>
        <NavItem icon="account-group-outline" label="Cuentas" onPress={() => router.push('/(admin)/cuentas' as any)} />
        <NavItem icon="shield-crown-outline" label="Panel" onPress={() => router.push('/(admin)/' as any)} />
        <NavItem icon="barn" label="Estancias" onPress={() => router.push('/(admin)/estancias' as any)} />
        <NavItem icon="account-circle-outline" label="Perfil" active onPress={() => {}} />
      </View>

      {/* Alerta de confirmación personalizada */}
      <AdminAlert
        visible={logoutAlertVisible}
        title="¿Cerrar Sesión?"
        message="Vas a salir de la consola en este dispositivo. Deberás volver a iniciar sesión para ingresar."
        buttons={[
          {
            text: 'Cancelar',
            style: 'cancel',
            onPress: () => setLogoutAlertVisible(false),
          },
          {
            text: 'Salir',
            style: 'destructive',
            onPress: handleLogout,
          },
        ]}
      />
    </AdminPage>
  );
}

function DetailRow({ label, value, icon, last }: { label: string; value: string; icon: string; last?: boolean }) {
  return (
    <View style={[styles.detailRow, last && styles.detailRowLast]}>
      <View style={styles.detailIconBg}>
        <MaterialCommunityIcons name={icon as any} size={20} color={colors.primary} />
      </View>
      <View style={styles.detailTextContainer}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue} numberOfLines={1}>{value}</Text>
      </View>
    </View>
  );
}

function NavItem({ icon, label, active, danger, onPress }: { icon: any; label: string; active?: boolean; danger?: boolean; onPress: () => void }) {
  return (
    <Pressable style={[styles.navItem, active && styles.navItemActive]} onPress={onPress}>
      <MaterialCommunityIcons name={icon} size={20} color={danger ? colors.alert : active ? '#FFFFFF' : 'rgba(255,255,255,0.45)'} />
      <Text style={[styles.navLabel, active && styles.navLabelActive, danger && styles.navLabelDanger]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  avatarSection: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    marginBottom: spacing.md,
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: adminTheme.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.primary,
    marginBottom: spacing.md,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.primary,
  },
  userName: {
    fontSize: 20,
    fontWeight: '900',
    color: adminTheme.ink,
    textAlign: 'center',
  },
  userEmail: {
    fontSize: 13,
    fontWeight: '600',
    color: adminTheme.sub,
    marginTop: 4,
    textAlign: 'center',
  },
  detailsCard: {
    padding: spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderBottomColor: adminTheme.line,
    borderBottomWidth: 1,
    paddingVertical: spacing.md,
  },
  detailRowLast: {
    borderBottomWidth: 0,
  },
  detailIconBg: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    backgroundColor: adminTheme.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailTextContainer: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: adminTheme.sub,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '800',
    color: adminTheme.ink,
    marginTop: 2,
  },
  logoutBtn: {
    backgroundColor: colors.alert,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.md,
    shadowColor: colors.alert,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  logoutBtnPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  logoutBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
  btnIcon: {
    marginRight: 8,
  },
  bottomNav: {
    alignItems: 'center',
    backgroundColor: '#3B1E0A',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.sm,
    paddingTop: 6,
    paddingBottom: 8,
    height: 60,
    borderTopWidth: 1,
    borderTopColor: '#5A3214',
    elevation: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
  },
  navItem: {
    alignItems: 'center',
    borderRadius: 18,
    flex: 1,
    paddingVertical: spacing.sm,
  },
  navItemActive: { },
  navLabel: {
    color: 'rgba(255,255,255,0.40)',
    fontSize: 10,
    fontWeight: '800',
    marginTop: 4,
  },
  navLabelActive: {
    color: '#FFFFFF',
  },
  navLabelDanger: {
    color: colors.alert,
  },
});
