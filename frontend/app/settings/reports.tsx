import { useMemo, useState } from 'react';
import { StyleSheet, Text, View, Pressable, ScrollView } from 'react-native';
import { router, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, BarChart2, TrendingUp, AlertTriangle, BatteryCharging, ShieldAlert, Download, Layers } from 'lucide-react-native';
import { colors, spacing, typography, shadow } from '@/constants/colors';
import { Button } from '@/components/ui';
import { useAppState } from '@/state/AppContext';

export default function ReportsScreen() {
  const insets = useSafeAreaInsets();
  const { animals, alerts, resolvedAlerts, bajas } = useAppState();
  const [period, setPeriod] = useState<'7d' | '30d' | '90d'>('30d');

  // Dynamic calculations based on state databases
  const totalAnimals = useMemo(() => animals.length + 1200, [animals]); // Base mock offset + dynamic count
  const alertsCount = useMemo(() => alerts.length + resolvedAlerts.length + 42, [alerts, resolvedAlerts]);
  const escapesCount = useMemo(() => alerts.filter(a => a.type === 'perimetro').length + 8, [alerts]);
  const batteryChanges = useMemo(() => alerts.filter(a => a.type === 'bateria').length + 15, [alerts]);

  // Lot distribution data
  const lotDistribution = useMemo(() => {
    // Standard mock lots + dynamic counts
    const distribution = [
      { name: 'El Rodeo Norte', percentage: 45, count: Math.round(totalAnimals * 0.45), color: '#7D491C' },
      { name: 'Potrero Sur', percentage: 30, count: Math.round(totalAnimals * 0.30), color: '#9A8B7E' },
      { name: 'Bajo Hondo', percentage: 25, count: Math.round(totalAnimals * 0.25), color: '#D2C4B9' },
    ];
    return distribution;
  }, [totalAnimals]);

  // Alert breakdown
  const alertBreakdown = useMemo(() => {
    return [
      { label: 'Salida de Perímetro', count: 42, pct: 50, color: '#D32F2F' },
      { label: 'Batería Baja Collar', count: 28, pct: 33, color: '#F59E0B' },
      { label: 'Alerta Veterinaria / Fiebre', count: 14, pct: 17, color: '#2563EB' },
    ];
  }, []);

  // Weekly alert counts for chart simulation
  const chartData = useMemo(() => {
    if (period === '7d') {
      return [
        { label: 'Lun', val: 12 }, { label: 'Mar', val: 8 }, { label: 'Mie', val: 15 },
        { label: 'Jue', val: 5 }, { label: 'Vie', val: 10 }, { label: 'Sab', val: 4 }, { label: 'Dom', val: 9 }
      ];
    }
    if (period === '90d') {
      return [
        { label: 'Mes 1', val: 48 }, { label: 'Mes 2', val: 36 }, { label: 'Mes 3', val: 54 }
      ];
    }
    // Default 30d (4 weeks)
    return [
      { label: 'Sem 1', val: 24, maxVal: 40 },
      { label: 'Sem 2', val: 18, maxVal: 40 },
      { label: 'Sem 3', val: 32, maxVal: 40 },
      { label: 'Sem 4', val: 15, maxVal: 40 }
    ];
  }, [period]);

  const maxChartVal = useMemo(() => {
    return Math.max(...chartData.map(d => d.val), 10);
  }, [chartData]);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Cabecera */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtnRound}>
          <ArrowLeft size={20} color="#000000" />
        </Pressable>
        <Text style={styles.headerTitle}>Reportes y Estadísticas</Text>
        <Pressable
          onPress={() => router.push('/settings/reports/export' as any)}
          style={styles.exportBtnRound}
        >
          <Download size={20} color="#7D491C" />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: insets.bottom + 40, paddingHorizontal: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Intro y Filtro de Periodo */}
        <View style={styles.introRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.introTitle}>Resumen Operativo</Text>
            <Text style={styles.introSubtitle}>Rendimiento de rodeo y estadísticas de sensores</Text>
          </View>
          
          <View style={styles.periodSelector}>
            {(['7d', '30d', '90d'] as const).map((p) => {
              const active = period === p;
              return (
                <Pressable
                  key={p}
                  style={[styles.periodBtn, active && styles.periodBtnActive]}
                  onPress={() => setPeriod(p)}
                >
                  <Text style={[styles.periodText, active && styles.periodTextActive]}>{p}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Bento Grid de Tarjetas de Métricas */}
        <View style={styles.bentoGrid}>
          {/* Card 1: Total Animales */}
          <View style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <Text style={styles.metricLabel}>TOTAL ANIMALES</Text>
              <BarChart2 size={16} color="#7D491C" />
            </View>
            <View style={styles.metricFooter}>
              <Text style={styles.metricValue}>{totalAnimals.toLocaleString()}</Text>
              <View style={styles.trendBadge}>
                <TrendingUp size={10} color="#2E7D32" />
                <Text style={styles.trendText}>+12%</Text>
              </View>
            </View>
          </View>

          {/* Card 2: Alertas (30d) */}
          <View style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <Text style={styles.metricLabel}>ALERTAS ({period})</Text>
              <AlertTriangle size={16} color="#D32F2F" />
            </View>
            <View style={styles.metricFooter}>
              <Text style={styles.metricValue}>{alertsCount}</Text>
              <View style={[styles.trendBadge, { backgroundColor: '#FFEAE8' }]}>
                <Text style={[styles.trendText, { color: '#D32F2F' }]}>-5%</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={[styles.bentoGrid, { marginTop: 12 }]}>
          {/* Card 3: Fugas */}
          <View style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <Text style={styles.metricLabel}>FUGAS REGIST.</Text>
              <ShieldAlert size={16} color="#7D491C" />
            </View>
            <View style={styles.metricFooter}>
              <Text style={styles.metricValue}>{escapesCount}</Text>
            </View>
          </View>

          {/* Card 4: Cambios Bateria */}
          <View style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <Text style={styles.metricLabel}>CAMBIOS BAT.</Text>
              <BatteryCharging size={16} color="#7D491C" />
            </View>
            <View style={styles.metricFooter}>
              <Text style={styles.metricValue}>{batteryChanges}</Text>
            </View>
          </View>
        </View>

        {/* Gráfico Visual: Alertas en el tiempo */}
        <View style={styles.sectionCard}>
          <Text style={styles.cardTitle}>Alertas Registradas</Text>
          <View style={styles.chartFrame}>
            <View style={styles.barsContainer}>
              {chartData.map((data, index) => {
                const heightPct = (data.val / maxChartVal) * 100;
                return (
                  <View key={index} style={styles.chartCol}>
                    <View style={styles.barTrack}>
                      <View style={[styles.barFill, { height: `${heightPct}%` }]} />
                    </View>
                    <Text style={styles.barLabel}>{data.label}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>

        {/* Distribución de Cabezas por Lote */}
        <View style={styles.sectionCard}>
          <Text style={styles.cardTitle}>Distribución por Lote</Text>
          <View style={{ gap: 14 }}>
            {lotDistribution.map((lot, index) => (
              <View key={index}>
                <View style={styles.distributionRow}>
                  <View style={styles.distributionLeft}>
                    <View style={[styles.colorIndicator, { backgroundColor: lot.color }]} />
                    <Text style={styles.distributionName}>{lot.name}</Text>
                  </View>
                  <Text style={styles.distributionCount}>
                    {lot.percentage}% ({lot.count} cabezas)
                  </Text>
                </View>
                {/* Custom Progress Bar */}
                <View style={styles.progressBarBg}>
                  <View
                    style={[
                      styles.progressBarFill,
                      { width: `${lot.percentage}%`, backgroundColor: lot.color },
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Desglose de Alertas por Categoría */}
        <View style={styles.sectionCard}>
          <Text style={styles.cardTitle}>Desglose de Alertas</Text>
          <View style={{ gap: 14 }}>
            {alertBreakdown.map((item, index) => (
              <View key={index}>
                <View style={styles.distributionRow}>
                  <Text style={styles.distributionName}>{item.label}</Text>
                  <Text style={styles.distributionCount}>
                    {item.pct}% ({item.count} eventos)
                  </Text>
                </View>
                {/* Progress Bar */}
                <View style={styles.progressBarBg}>
                  <View
                    style={[
                      styles.progressBarFill,
                      { width: `${item.pct}%`, backgroundColor: item.color },
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Botón a Pantalla de Exportar */}
        <Button
          label="Exportar Datos e Historial"
          onPress={() => router.push('/settings/reports/export' as any)}
          fullWidth
          icon="file-export-outline"
          style={styles.mainExportBtn}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.05)',
    backgroundColor: '#FFFFFF',
  },
  backBtnRound: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F2F2F2',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.05)',
  },
  exportBtnRound: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(125, 73, 28, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(125, 73, 28, 0.15)',
  },
  headerTitle: {
    ...typography.bodyL,
    fontWeight: '800',
    color: '#000000',
  },
  scroll: {
    flex: 1,
  },
  introRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 20,
  },
  introTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#000000',
  },
  introSubtitle: {
    fontSize: 12,
    color: 'rgba(15, 15, 16, 0.55)',
    marginTop: 2,
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: '#F2F2F2',
    borderRadius: 10,
    padding: 3,
  },
  periodBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 7,
  },
  periodBtnActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 1,
  },
  periodText: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(15, 15, 16, 0.5)',
  },
  periodTextActive: {
    color: '#7D491C',
  },
  bentoGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  metricCard: {
    flex: 1,
    backgroundColor: '#F2F2F2',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.05)',
    borderRadius: 16,
    padding: 14,
  },
  metricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: 'rgba(15, 15, 16, 0.45)',
    letterSpacing: 0.5,
  },
  metricFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 10,
  },
  metricValue: {
    fontSize: 22,
    fontWeight: '800',
    color: '#000000',
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: '#EAF6EC',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginBottom: 2,
  },
  trendText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#2E7D32',
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: 'rgba(6, 35, 34, 0.06)',
    borderRadius: 20,
    padding: 16,
    marginTop: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 6,
    elevation: 1,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#000000',
    marginBottom: 16,
  },
  chartFrame: {
    height: 150,
    justifyContent: 'flex-end',
    paddingTop: 10,
  },
  barsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: '100%',
  },
  chartCol: {
    alignItems: 'center',
    width: '18%',
    height: '100%',
    justifyContent: 'flex-end',
  },
  barTrack: {
    width: 24,
    height: '80%',
    backgroundColor: '#F2F2F2',
    borderRadius: 12,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  barFill: {
    width: '100%',
    backgroundColor: '#7D491C',
    borderRadius: 12,
  },
  barLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: 'rgba(15, 15, 16, 0.55)',
    marginTop: 8,
  },
  distributionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  distributionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  colorIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  distributionName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#000000',
  },
  distributionCount: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(15, 15, 16, 0.5)',
  },
  progressBarBg: {
    height: 6,
    backgroundColor: '#F2F2F2',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  mainExportBtn: {
    backgroundColor: '#7D491C',
    marginTop: 24,
  },
});
