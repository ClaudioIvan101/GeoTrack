import { useState, useCallback } from 'react';
import { Activity, Bell, ChevronDown, Map, MapPin, Plus, ShieldAlert, Battery, Calendar } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, shadow, spacing, typography } from '@/constants/colors';
import { useAppState } from '@/state/AppContext';
import { getJsonStorage } from '@/lib/storage';

export function DashboardScreen() {
  const { animals, alerts } = useAppState();
  const insets = useSafeAreaInsets();
  const unreadCount = alerts.filter((item) => !item.read).length;
  const [selectedEstancia, setSelectedEstancia] = useState<any>(null);

  useFocusEffect(
    useCallback(() => {
      async function loadSelected() {
        try {
          const est = await getJsonStorage<any>('geotrack/selectedEstablishment');
          if (est) {
            setSelectedEstancia(est);
          }
        } catch (err) {
          console.error('Error loading selected establishment:', err);
        }
      }
      void loadSelected();
    }, [])
  );

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 16 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        
        {/* Establecimiento Selector */}
        <View style={styles.headerRow}>
          <Pressable style={styles.locationPill} onPress={() => router.push('/select-establishment')}>
            <MapPin size={15} color="#7D491C" />
            <Text style={styles.locationText}>{selectedEstancia?.nombre || 'Estancia La Margarita'}</Text>
            <ChevronDown size={15} color="rgba(15, 15, 16, 0.4)" />
          </Pressable>
          <Pressable style={styles.bell} onPress={() => router.push('/(tabs)/alerts')}>
            <Bell size={18} color="#000000" />
            {unreadCount > 0 && <View style={styles.bellDot} />}
          </Pressable>
        </View>

        {/* Tarjetas de métricas */}
        <View style={styles.metricsRow}>
          <View style={styles.metricCard}>
            <View style={[styles.iconWrapper, styles.primaryIconBg]}>
              <Activity size={18} color="#7D491C" />
            </View>
            <View style={styles.metricTexts}>
              <Text style={styles.metricValue}>{animals.length > 0 ? animals.length : 124}</Text>
              <Text style={styles.metricLabel}>Animales rastreados</Text>
            </View>
          </View>

          <View style={styles.metricCard}>
            <View style={[styles.iconWrapper, styles.primaryIconBg]}>
              <MapPin size={18} color="#7D491C" />
            </View>
            <View style={styles.metricTexts}>
              <Text style={styles.metricValue}>{selectedEstancia?.hectareas || '850'}</Text>
              <Text style={styles.metricLabel}>Hectáreas totales</Text>
            </View>
          </View>
        </View>

        {/* Botones de acción rápida */}
        <View style={styles.quickActionsRow}>
          <Pressable
            style={[styles.actionBtn, styles.shadowPrimary]}
            onPress={() => router.push('/inventory/new')}
          >
            <Plus size={18} color="#FFFFFF" />
            <Text style={styles.actionBtnText}>Registrar Animal</Text>
          </Pressable>

          <Pressable
            style={[styles.actionBtn, styles.shadowPrimary]}
            onPress={() => router.push('/geofences/new')}
          >
            <Map size={18} color="#FFFFFF" />
            <Text style={styles.actionBtnText}>Registrar Perímetro</Text>
          </Pressable>
        </View>

        {/* Barra de estado */}
        <View style={styles.statusStrip}>
          <View style={styles.statusBox}>
            <Text style={styles.statusValue}>118</Text>
            <Text style={styles.statusLabel}>En orden</Text>
          </View>
          <View style={[styles.statusBox, styles.alertStatusBox]}>
            <Text style={[styles.statusValue, styles.alertText]}>2</Text>
            <Text style={[styles.statusLabel, styles.alertText]}>Alertas</Text>
          </View>
          <View style={styles.statusBox}>
            <Text style={styles.statusValue}>4</Text>
            <Text style={styles.statusLabel}>Sin señal</Text>
          </View>
        </View>

        {/* Actividad reciente */}
        <View style={styles.activitySection}>
          <Text style={styles.activityTitle}>Actividad reciente</Text>
          <View style={styles.alertsList}>
            {/* Alerta 1 */}
            <Pressable
              style={[styles.alertListItem, styles.dangerAlertBg]}
              onPress={() => router.push('/(tabs)/alerts')}
            >
              <View style={[styles.alertIconCircle, styles.dangerAlertIconBg]}>
                <ShieldAlert size={18} color="#D32F2F" />
              </View>
              <View style={styles.alertContent}>
                <Text style={styles.alertItemTitle}>SF-323 fuera del perímetro</Text>
                <Text style={[styles.alertItemTime, styles.dangerText]}>Hace 15 min</Text>
              </View>
              <ChevronDown size={14} color="rgba(15, 15, 16, 0.3)" style={{ transform: [{ rotate: '-90deg' }] }} />
            </Pressable>

            {/* Alerta 2 */}
            <Pressable
              style={[styles.alertListItem, styles.warningAlertBg]}
              onPress={() => router.push('/(tabs)/alerts')}
            >
              <View style={[styles.alertIconCircle, styles.warningAlertIconBg]}>
                <Battery size={18} color="#F59E0B" />
              </View>
              <View style={styles.alertContent}>
                <Text style={styles.alertItemTitle}>TAG-4094 batería crítica: 12%</Text>
                <Text style={[styles.alertItemTime, styles.warningText]}>Hace 1 hora</Text>
              </View>
              <ChevronDown size={14} color="rgba(15, 15, 16, 0.3)" style={{ transform: [{ rotate: '-90deg' }] }} />
            </Pressable>

            {/* Alerta 3 */}
            <Pressable
              style={[styles.alertListItem, styles.infoAlertBg]}
              onPress={() => router.push('/(tabs)/alerts')}
            >
              <View style={[styles.alertIconCircle, styles.infoAlertIconBg]}>
                <Calendar size={18} color="#2563EB" />
              </View>
              <View style={styles.alertContent}>
                <Text style={styles.alertItemTitle}>Vacunación antiparasitaria — mañana</Text>
                <Text style={[styles.alertItemTime, styles.infoText]}>Recordatorio</Text>
              </View>
              <ChevronDown size={14} color="rgba(15, 15, 16, 0.3)" style={{ transform: [{ rotate: '-90deg' }] }} />
            </Pressable>
          </View>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 110,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 12,
  },
  locationPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    backgroundColor: '#F2F2F2',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.1)',
    borderRadius: 16,
    paddingHorizontal: 16,
    gap: 8,
  },
  locationText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '800',
    color: '#000000',
  },
  bell: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F2F2F2',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#D32F2F',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  metricCard: {
    flex: 1,
    backgroundColor: '#F2F2F2',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.1)',
    borderRadius: 20,
    padding: 20,
    height: 130,
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  iconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  primaryIconBg: {
    backgroundColor: 'rgba(125, 73, 28, 0.1)',
  },
  metricTexts: {
    marginTop: 8,
  },
  metricValue: {
    fontSize: 38,
    fontWeight: '800',
    color: '#000000',
    letterSpacing: -1,
    lineHeight: 38,
  },
  metricLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(15, 15, 16, 0.6)',
    marginTop: 4,
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  actionBtn: {
    flex: 1,
    height: 56,
    backgroundColor: '#7D491C',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  shadowPrimary: {
    shadowColor: '#7D491C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  statusStrip: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
  },
  statusBox: {
    flex: 1,
    backgroundColor: '#F2F2F2',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.1)',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertStatusBox: {
    backgroundColor: '#FFEAE8',
    borderColor: 'rgba(211, 47, 47, 0.1)',
  },
  statusValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#000000',
    lineHeight: 20,
  },
  statusLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(15, 15, 16, 0.6)',
    marginTop: 4,
  },
  alertText: {
    color: '#D32F2F',
  },
  activitySection: {
    marginBottom: 8,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#000000',
    marginBottom: 12,
  },
  alertsList: {
    gap: 8,
  },
  alertListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  alertIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertContent: {
    flex: 1,
  },
  alertItemTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#000000',
  },
  alertItemTime: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  dangerAlertBg: {
    backgroundColor: '#FFEAE8',
    borderColor: 'rgba(211, 47, 47, 0.1)',
  },
  dangerAlertIconBg: {
    backgroundColor: 'rgba(211, 47, 47, 0.12)',
  },
  dangerText: {
    color: '#D32F2F',
  },
  warningAlertBg: {
    backgroundColor: '#FEF3C7',
    borderColor: 'rgba(245, 158, 11, 0.1)',
  },
  warningAlertIconBg: {
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
  },
  warningText: {
    color: '#F59E0B',
  },
  infoAlertBg: {
    backgroundColor: '#EFF6FF',
    borderColor: 'rgba(37, 99, 235, 0.1)',
  },
  infoAlertIconBg: {
    backgroundColor: 'rgba(37, 99, 235, 0.12)',
  },
  infoText: {
    color: '#2563EB',
  },
});
