import { useState } from 'react';
import { StyleSheet, Text, View, Pressable, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { router, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, CheckSquare, Square, FileText, Database, Calendar, CheckCircle } from 'lucide-react-native';
import { colors, spacing, typography, shadow } from '@/constants/colors';
import { Button } from '@/components/ui';

type FormatOption = 'csv' | 'xlsx' | 'pdf';
type RangeOption = '7d' | '30d' | 'all';
type ExportState = 'form' | 'loading' | 'success';

export default function ExportDataScreen() {
  const insets = useSafeAreaInsets();

  // Export states
  const [exportState, setExportState] = useState<ExportState>('form');
  const [progress, setProgress] = useState(0);

  // Selected Modules
  const [modules, setModules] = useState({
    inventory: true,
    alerts: true,
    location: false,
    geofences: false,
  });

  // Selected format and range
  const [format, setFormat] = useState<FormatOption>('csv');
  const [range, setRange] = useState<RangeOption>('30d');

  function toggleModule(key: keyof typeof modules) {
    setModules((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function handleExport() {
    const noneSelected = !modules.inventory && !modules.alerts && !modules.location && !modules.geofences;
    if (noneSelected) {
      Alert.alert('Atención', 'Debes seleccionar al menos un módulo de datos para exportar.');
      return;
    }

    setExportState('loading');
    setProgress(10);

    // Simulate progress updates
    const intervals = [
      setTimeout(() => setProgress(35), 400),
      setTimeout(() => setProgress(60), 800),
      setTimeout(() => setProgress(85), 1200),
      setTimeout(() => {
        setProgress(100);
        setExportState('success');
      }, 1600),
    ];

    return () => intervals.forEach(clearTimeout);
  }

  if (exportState === 'loading') {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top, paddingBottom: insets.bottom + 40 }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color="#7D491C" />
          <Text style={styles.loadingTitle}>Generando Reporte</Text>
          <Text style={styles.loadingSubtitle}>Procesando registros de telemetría y geocercas...</Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>
          <Text style={styles.progressText}>{progress}% completado</Text>
        </View>
      </View>
    );
  }

  if (exportState === 'success') {
    return (
      <View style={[styles.successContainer, { paddingTop: insets.top, paddingBottom: insets.bottom + 40 }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.successBox}>
          <View style={styles.successIconCircle}>
            <CheckCircle size={52} color="#FFFFFF" strokeWidth={2.5} />
          </View>
          <Text style={styles.successTitle}>Reporte Exportado</Text>
          <Text style={styles.successSubtitle}>
            El archivo <Text style={{ fontWeight: '800' }}>geotrack_reporte_30d.{format}</Text> fue generado y guardado en tu carpeta de descargas locales.
          </Text>
        </View>
        <Button
          label="Volver a Reportes"
          onPress={() => setExportState('form')}
          fullWidth
          style={styles.backBtn}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Cabecera */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtnRound}>
          <ArrowLeft size={20} color="#000000" />
        </Pressable>
        <Text style={styles.headerTitle}>Exportar Datos</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: insets.bottom + 40, paddingHorizontal: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Intro */}
        <View style={styles.introSection}>
          <Text style={styles.introTitle}>Configurar Exportación</Text>
          <Text style={styles.introSubtitle}>
            Selecciona los módulos, el rango y el formato.
          </Text>
        </View>

        {/* Módulos de datos (Checkbox list cards) */}
        <Text style={styles.sectionHeading}>Seleccionar Módulos de Datos</Text>
        <View style={styles.modulesGrid}>
          {/* Inventario */}
          <Pressable
            style={[styles.moduleCard, modules.inventory && styles.moduleCardActive]}
            onPress={() => toggleModule('inventory')}
          >
            {modules.inventory ? (
              <CheckSquare size={20} color="#7D491C" />
            ) : (
              <Square size={20} color="rgba(15, 15, 16, 0.3)" />
            )}
            <View style={styles.moduleCardText}>
              <Text style={styles.moduleTitle}>Inventario Ganadero</Text>
              <Text style={styles.moduleDesc}>Listado de animales, razas y pesos.</Text>
            </View>
          </Pressable>

          {/* Alertas */}
          <Pressable
            style={[styles.moduleCard, modules.alerts && styles.moduleCardActive]}
            onPress={() => toggleModule('alerts')}
          >
            {modules.alerts ? (
              <CheckSquare size={20} color="#7D491C" />
            ) : (
              <Square size={20} color="rgba(15, 15, 16, 0.3)" />
            )}
            <View style={styles.moduleCardText}>
              <Text style={styles.moduleTitle}>Historial de Alertas</Text>
              <Text style={styles.moduleDesc}>Registro de salidas de perímetro y baterías.</Text>
            </View>
          </Pressable>

          {/* Ubicacion */}
          <Pressable
            style={[styles.moduleCard, modules.location && styles.moduleCardActive]}
            onPress={() => toggleModule('location')}
          >
            {modules.location ? (
              <CheckSquare size={20} color="#7D491C" />
            ) : (
              <Square size={20} color="rgba(15, 15, 16, 0.3)" />
            )}
            <View style={styles.moduleCardText}>
              <Text style={styles.moduleTitle}>Historial GPS / Ubicación</Text>
              <Text style={styles.moduleDesc}>Puntos geográficos de collares LoRa.</Text>
            </View>
          </Pressable>

          {/* Geocercas */}
          <Pressable
            style={[styles.moduleCard, modules.geofences && styles.moduleCardActive]}
            onPress={() => toggleModule('geofences')}
          >
            {modules.geofences ? (
              <CheckSquare size={20} color="#7D491C" />
            ) : (
              <Square size={20} color="rgba(15, 15, 16, 0.3)" />
            )}
            <View style={styles.moduleCardText}>
              <Text style={styles.moduleTitle}>Geocercas y Potreros</Text>
              <Text style={styles.moduleDesc}>Límites y vértices de parcelas.</Text>
            </View>
          </Pressable>
        </View>

        {/* Formato de Archivo */}
        <Text style={styles.sectionHeading}>Formato de Archivo</Text>
        <View style={styles.optionsRow}>
          {(['csv', 'xlsx', 'pdf'] as const).map((f) => {
            const active = format === f;
            return (
              <Pressable
                key={f}
                style={[styles.optionBtn, active && styles.optionBtnActive]}
                onPress={() => setFormat(f)}
              >
                <FileText size={16} color={active ? '#7D491C' : 'rgba(15,15,16,0.5)'} />
                <Text style={[styles.optionText, active && styles.optionTextActive]}>
                  {f.toUpperCase()}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Rango de tiempo */}
        <Text style={styles.sectionHeading}>Rango de Tiempo</Text>
        <View style={styles.optionsRow}>
          {([
            { id: '7d', label: '7 días' },
            { id: '30d', label: '30 días' },
            { id: 'all', label: 'Todo' },
          ] as const).map((r) => {
            const active = range === r.id;
            return (
              <Pressable
                key={r.id}
                style={[styles.optionBtn, active && styles.optionBtnActive]}
                onPress={() => setRange(r.id)}
              >
                <Calendar size={16} color={active ? '#7D491C' : 'rgba(15,15,16,0.5)'} />
                <Text style={[styles.optionText, active && styles.optionTextActive]}>
                  {r.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Action Button */}
        <Button
          label="Generar y Descargar Reporte"
          onPress={handleExport}
          fullWidth
          style={styles.mainExportBtn}
          icon="file-download"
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
  headerTitle: {
    ...typography.bodyL,
    fontWeight: '800',
    color: '#000000',
  },
  scroll: {
    flex: 1,
  },
  introSection: {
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
  sectionHeading: {
    fontSize: 12,
    fontWeight: '800',
    color: 'rgba(15, 15, 16, 0.4)',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 12,
    marginTop: 16,
  },
  modulesGrid: {
    gap: 12,
  },
  moduleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F2F2',
    borderWidth: 1.5,
    borderColor: 'rgba(6, 35, 34, 0.04)',
    borderRadius: 16,
    padding: 14,
    gap: 12,
  },
  moduleCardActive: {
    backgroundColor: '#FFFFFF',
    borderColor: '#7D491C',
  },
  moduleCardText: {
    flex: 1,
  },
  moduleTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#000000',
  },
  moduleDesc: {
    fontSize: 11,
    color: 'rgba(15, 15, 16, 0.5)',
    fontWeight: '600',
    marginTop: 2,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  optionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 48,
    backgroundColor: '#F2F2F2',
    borderWidth: 1.5,
    borderColor: 'transparent',
    borderRadius: 12,
  },
  optionBtnActive: {
    backgroundColor: '#FFFFFF',
    borderColor: '#7D491C',
  },
  optionText: {
    fontSize: 13,
    fontWeight: '700',
    color: 'rgba(15, 15, 16, 0.5)',
  },
  optionTextActive: {
    color: '#7D491C',
  },
  mainExportBtn: {
    backgroundColor: '#7D491C',
    marginTop: 32,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  loadingBox: {
    alignItems: 'center',
    width: '100%',
  },
  loadingTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#000000',
    marginTop: 24,
    marginBottom: 6,
  },
  loadingSubtitle: {
    fontSize: 13,
    color: 'rgba(15, 15, 16, 0.5)',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 18,
  },
  progressTrack: {
    width: '100%',
    height: 6,
    backgroundColor: '#F2F2F2',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#7D491C',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    color: 'rgba(15, 15, 16, 0.6)',
    fontWeight: '700',
  },
  successContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  successBox: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  successIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#7D491C',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    shadowColor: '#7D491C',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#000000',
    marginBottom: 10,
  },
  successSubtitle: {
    fontSize: 14,
    color: 'rgba(15, 15, 16, 0.6)',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 16,
  },
  backBtn: {
    backgroundColor: '#7D491C',
  },
});
