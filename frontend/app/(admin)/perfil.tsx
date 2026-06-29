import { useState } from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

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

      <AdminScroll bottom={100}>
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
          <DetailRow label="Rol asignado" value={session?.role === 'superadmin' ? 'Superadmin (Root)' : 'Dueno'} icon="shield-crown-outline" />
          <DetailRow label="Tenant ID" value={session?.tenantId || 'Demo'} icon="key-outline" last />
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
      <View style={styles.bottomNav}>
        <NavItem icon="account-group-outline" label="Cuentas" onPress={() => router.push('/(admin)/cuentas' as any)} />
        <NavItem icon="shield-crown-outline" label="Consola" onPress={() => router.push('/(admin)/' as any)} />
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
      <MaterialCommunityIcons name={icon} size={20} color={danger ? colors.alert : active ? colors.primary : adminTheme.sub} />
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
    backgroundColor: '#FFFFFF',
    borderColor: adminTheme.border,
    borderRadius: 26,
    borderWidth: 1,
    bottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    left: 16,
    padding: spacing.sm,
    position: 'absolute',
    right: 16,
    elevation: 4,
  },
  navItem: {
    alignItems: 'center',
    borderRadius: 18,
    flex: 1,
    paddingVertical: spacing.sm,
  },
  navItemActive: {
    backgroundColor: adminTheme.primarySoft,
  },
  navLabel: {
    color: adminTheme.sub,
    fontSize: 10,
    fontWeight: '800',
    marginTop: 4,
  },
  navLabelActive: {
    color: colors.primary,
  },
  navLabelDanger: {
    color: colors.alert,
  },
});
