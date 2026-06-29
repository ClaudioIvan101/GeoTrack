import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { router, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, shadow } from '@/constants/colors';
import { useAppState } from '@/state/AppContext';
import { setJsonStorage } from '@/lib/storage';
import { supabase } from '@/lib/supabase';

const ESTABLECIMIENTOS = [
  {
    id: 'ombu',
    nombre: 'Estancia El Ombú',
    provincia: 'Pampa Húmeda, Buenos Aires',
    cabezas: 142,
    hectareas: '1.200',
    icon: 'tractor', // Representa agricultura
  },
  {
    id: 'los_talares',
    nombre: 'Los Talares',
    provincia: 'Río Cuarto, Córdoba',
    cabezas: 380,
    hectareas: '2.500',
    icon: 'terrain', // Representa paisaje/sierras
  },
  {
    id: 'la_margarita',
    nombre: 'La Margarita',
    provincia: 'Tandil, Buenos Aires',
    cabezas: 85,
    hectareas: '450',
    icon: 'tree', // Representa bosques/arboledas
  },
] as const;

type EstablishmentId = (typeof ESTABLECIMIENTOS)[number]['id'];

export default function SelectEstablishmentScreen() {
  const insets = useSafeAreaInsets();
  const { session } = useAppState();
  const [establishments, setEstablishments] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Calcula iniciales para el avatar
  const userInitials = session?.fullName
    ? session.fullName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'US';

  useEffect(() => {
    async function loadEstancias() {
      if (!session) return;
      setLoading(true);
      setError('');
      try {
        const client = supabase;
        if (!client) throw new Error('Supabase no configurado');
        
        let list = [];
        if (session.role === 'superadmin') {
          const { data, error: err } = await client
            .from('estancias')
            .select('*')
            .eq('tenant_id', session.tenantId)
            .eq('estado', 'activa');
          if (err) throw err;
          list = data || [];
        } else {
          // 'dueno'
          const { data: links, error: linksErr } = await client
            .from('estancia_accounts')
            .select('estancia_id')
            .eq('account_id', session.accountId);
          if (linksErr) throw linksErr;
          
          const estanciaIds = (links || []).map(l => l.estancia_id);
          if (estanciaIds.length > 0) {
            const { data, error: err } = await client
              .from('estancias')
              .select('*')
              .in('id', estanciaIds)
              .eq('estado', 'activa');
            if (err) throw err;
            list = data || [];
          }
        }
        
        const icons = ['tractor', 'terrain', 'tree'];
        const formatted = list.map((est, index) => ({
          id: est.id,
          nombre: est.nombre || 'Estancia sin nombre',
          provincia: est.provincia ? `${est.localidad || ''}, ${est.provincia}` : 'Sin ubicación',
          cabezas: Math.floor(Math.random() * 150) + 50,
          hectareas: Number(est.hectareas).toLocaleString('es-AR'),
          icon: icons[index % icons.length]
        }));
        
        setEstablishments(formatted);
        if (formatted.length > 0) {
          setSelectedId(formatted[0].id);
        }
      } catch (err) {
        console.error('Error loading estancias:', err);
        setError('No se pudieron cargar tus estancias reales.');
      } finally {
        setLoading(false);
      }
    }
    void loadEstancias();
  }, [session]);

  const handleConfirm = async () => {
    const selected = establishments.find((e) => e.id === selectedId);
    if (selected) {
      await setJsonStorage('geotrack/selectedEstablishment', selected);
    }
    router.replace('/(tabs)');
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Barra de cabecera */}
      <View style={[styles.header, { paddingTop: insets.top + 14 }]}>
        <View style={styles.avatarCircle}>
          <MaterialCommunityIcons name="account" size={20} color="#7D491C" />
        </View>
        <Text style={styles.headerTitle}>GeoTrack</Text>
        <View style={styles.headerIconWrapper}>
          <MaterialCommunityIcons name="map-marker-radius" size={24} color="#7D491C" />
        </View>
      </View>

      {/* Área de contenido principal */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 96 } // Espacio para la barra flotante de confirmación
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.introSection}>
          <Text style={styles.pageTitle}>Seleccioná tu establecimiento</Text>
          <Text style={styles.pageSubtitle}>Elegí la estancia con la que vas a trabajar hoy.</Text>
        </View>

        {/* Grupo de tarjetas de selección */}
        <View style={styles.listContainer}>
          {loading && (
            <View style={{ paddingVertical: 40, alignItems: 'center' }}>
              <ActivityIndicator size="large" color="#7D491C" />
              <Text style={{ marginTop: 12, color: 'rgba(15, 15, 16, 0.5)', fontWeight: '600' }}>Cargando estancias reales...</Text>
            </View>
          )}

          {!!error && (
            <View style={{ paddingVertical: 40, alignItems: 'center' }}>
              <MaterialCommunityIcons name="alert-circle-outline" size={32} color="#D32F2F" />
              <Text style={{ marginTop: 12, color: '#D32F2F', fontWeight: '700', textAlign: 'center' }}>{error}</Text>
            </View>
          )}

          {!loading && !error && establishments.length === 0 && (
            <View style={{ paddingVertical: 40, alignItems: 'center' }}>
              <MaterialCommunityIcons name="map-marker-off-outline" size={32} color="rgba(15, 15, 16, 0.4)" />
              <Text style={{ marginTop: 12, color: 'rgba(15, 15, 16, 0.6)', fontWeight: '700', textAlign: 'center' }}>No tienes estancias asignadas.</Text>
            </View>
          )}

          {!loading && !error && establishments.map((est) => {
            const isSelected = selectedId === est.id;

            return (
              <Pressable
                key={est.id}
                onPress={() => setSelectedId(est.id)}
                style={[
                  styles.card,
                  isSelected && styles.cardSelected,
                ]}
              >
                {/* Columna del icono */}
                <View style={[
                  styles.iconBg,
                  isSelected && styles.iconBgSelected
                ]}>
                  <MaterialCommunityIcons
                    name={est.icon as any}
                    size={28}
                    color={isSelected ? '#7D491C' : 'rgba(15, 15, 16, 0.5)'}
                  />
                </View>

                {/* Columna de información */}
                <View style={styles.infoCol}>
                  <Text style={styles.estName}>{est.nombre}</Text>
                  <View style={styles.locationRow}>
                    <MaterialCommunityIcons name="map-marker" size={14} color="rgba(15, 15, 16, 0.45)" />
                    <Text style={styles.estLocation} numberOfLines={1}>{est.provincia}</Text>
                  </View>
                </View>

                {/* Columna de estadísticas */}
                <View style={styles.statsCol}>
                  <View style={[
                    styles.badge,
                    isSelected && styles.badgeSelected
                  ]}>
                    <Text style={[
                      styles.badgeText,
                      isSelected && styles.badgeTextSelected
                    ]}>
                      {est.cabezas} cabezas
                    </Text>
                  </View>
                  <Text style={styles.haText}>{est.hectareas} ha</Text>
                </View>

                {/* Insignia de verificación activa superior derecha */}
                {isSelected && (
                  <View style={styles.checkBadge}>
                    <MaterialCommunityIcons name="check" size={14} color="#FFFFFF" />
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {/* Área de acción flotante inferior */}
      <View 
        pointerEvents="box-none"
        style={[
          styles.bottomBar,
          { paddingBottom: insets.bottom > 0 ? insets.bottom : 16 }
        ]}
      >
        <View style={styles.bottomBarContent}>
          <Pressable
            onPress={handleConfirm}
            style={({ pressed }) => [
              styles.confirmBtn,
              pressed && styles.confirmBtnPressed
            ]}
          >
            <Text style={styles.confirmBtnText}>Confirmar Selección</Text>
            <MaterialCommunityIcons name="arrow-right" size={20} color="#FFFFFF" style={styles.arrowIcon} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scroll: {
    flex: 1,
  },
  header: {
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(6, 35, 34, 0.06)',
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    zIndex: 10,
  },
  avatarCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(125, 73, 28, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#7D491C',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#7D491C',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#7D491C',
    letterSpacing: -0.5,
  },
  headerIconWrapper: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  introSection: {
    marginBottom: 28,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#000000',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  pageSubtitle: {
    fontSize: 15,
    color: 'rgba(15, 15, 16, 0.6)',
    lineHeight: 22,
  },
  listContainer: {
    gap: 16,
  },
  card: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    height: 92,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(6, 35, 34, 0.08)',
    ...shadow.card,
  },
  cardSelected: {
    borderColor: '#7D491C',
    shadowColor: '#7D491C',
    shadowOpacity: 0.06,
  },
  iconBg: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: '#F5F5F7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  iconBgSelected: {
    backgroundColor: 'rgba(125, 73, 28, 0.1)',
  },
  infoCol: {
    flex: 1,
    justifyContent: 'center',
    marginRight: 8,
  },
  estName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000000',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  estLocation: {
    fontSize: 13,
    color: 'rgba(15, 15, 16, 0.5)',
    marginLeft: 4,
  },
  statsCol: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  badge: {
    backgroundColor: '#F1F1F3',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 6,
  },
  badgeSelected: {
    backgroundColor: 'rgba(125, 73, 28, 0.15)',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(15, 15, 16, 0.65)',
  },
  badgeTextSelected: {
    color: '#7D491C',
  },
  haText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(15, 15, 16, 0.4)',
  },
  checkBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#7D491C',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(6, 35, 34, 0.08)',
    paddingHorizontal: 20,
    paddingTop: 16,
    zIndex: 10,
  },
  bottomBarContent: {
    width: '100%',
    alignItems: 'center',
  },
  confirmBtn: {
    width: '100%',
    height: 48,
    backgroundColor: '#7D491C',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#7D491C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  confirmBtnPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  confirmBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  arrowIcon: {
    marginLeft: 6,
    marginTop: 1,
  },
});
