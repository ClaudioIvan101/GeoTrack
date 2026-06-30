import type { ReactNode } from 'react';
import { Stack, router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const palette = {
  earth: '#7D491C',
  field: '#166534',
  alert: '#D32F2F',
  warmBg: '#F7F3EC',
  text: '#1F2933',
  secondary: '#6B7280',
  border: '#E5DED3',
  amber: '#D97706',
  white: '#FFFFFF',
  softGreen: '#E7F5EA',
  softAmber: '#FFF3E2',
  softRed: '#FDECEC',
  softGray: '#EFEBE4',
} as const;

const progress = 62;

const timeline = [
  { label: 'Salida iniciada', state: 'done', icon: 'gate-open' },
  { label: 'En traslado', state: 'current', icon: 'truck-fast-outline' },
  { label: 'Ingreso al destino', state: 'pending', icon: 'fence' },
] as const;

const metrics = [
  { icon: 'cow', value: '60', label: 'Total', tone: 'default' },
  { icon: 'check-decagram', value: '37', label: 'Llegaron', tone: 'success' },
  { icon: 'clock-outline', value: '23', label: 'Pendientes', tone: 'warning' },
  { icon: 'alert-circle', value: '1', label: 'Alertas', tone: 'alert' },
] as const;

const filters = ['Todos', 'Llegaron', 'Pendientes', 'Alertas'] as const;

const animals = [
  { tag: 'A-102', name: 'Vaca 102', status: 'Llego', time: 'hace 1 min', color: palette.field, bg: palette.softGreen, icon: 'check-circle' },
  { tag: 'A-118', name: 'Vaca 118', status: 'Fuera de ruta', time: 'hace 2 min', color: palette.alert, bg: palette.softRed, icon: 'alert-octagon' },
  { tag: 'A-126', name: 'Vaca 126', status: 'En traslado', time: 'hace 3 min', color: palette.amber, bg: palette.softAmber, icon: 'walk' },
  { tag: 'A-131', name: 'Vaca 131', status: 'Pendiente', time: 'hace 5 min', color: palette.secondary, bg: palette.softGray, icon: 'clock-outline' },
] as const;

export default function RotationDetailScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <MaterialCommunityIcons name="arrow-left" size={20} color={palette.text} />
        </Pressable>

        <View style={styles.headerText}>
          <Text style={styles.title}>Rotacion Norte</Text>
          <Text style={styles.subtitle}>Estancia Productor</Text>
        </View>

        <View style={styles.statusBadge}>
          <View style={styles.statusDot} />
          <Text style={styles.statusText}>En curso</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: 120 + insets.bottom }]}
      >
        <SectionCard>
          <View style={styles.routeHeader}>
            <LotPill icon="map-marker-radius" label="Potrero Norte" tone="earth" />
            <View style={styles.routeTrack}>
              <View style={styles.routeLine} />
              <MaterialCommunityIcons name="arrow-right-thin" size={18} color={palette.earth} />
            </View>
            <LotPill icon="pine-tree" label="Potrero Bajo" tone="field" />
          </View>

          <View style={styles.metaRow}>
            <MetaItem icon="clock-time-four-outline" label="Hoy, 16:30" />
            <MetaItem icon="timer-sand" label="45 min estimados" />
          </View>
          <View style={styles.metaRowSingle}>
            <MetaItem icon="account-hard-hat" label="Responsable: Gregorio Videla" />
          </View>
        </SectionCard>

        <SectionCard>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>Progreso</Text>
            <Text style={styles.sectionTiny}>{progress}%</Text>
          </View>

          <View style={styles.progressRail}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>

          <View style={styles.progressCopy}>
            <Text style={styles.progressMain}>37 de 60 animales llegaron</Text>
            <Text style={styles.progressSub}>23 pendientes</Text>
          </View>
        </SectionCard>

        <SectionCard>
          <Text style={styles.sectionTitle}>Estado de traslado</Text>
          <View style={styles.timelineRow}>
            {timeline.map((step, index) => {
              const isDone = step.state === 'done';
              const isCurrent = step.state === 'current';

              return (
                <View key={step.label} style={styles.timelineItem}>
                  <View style={styles.timelineTop}>
                    <View
                      style={[
                        styles.timelineNode,
                        isDone && styles.timelineNodeDone,
                        isCurrent && styles.timelineNodeCurrent,
                      ]}
                    >
                      <MaterialCommunityIcons
                        name={step.icon}
                        size={15}
                        color={isDone || isCurrent ? palette.white : '#9CA3AF'}
                      />
                    </View>
                    {index < timeline.length - 1 && (
                      <View style={[styles.timelineConnector, isDone && styles.timelineConnectorDone]} />
                    )}
                  </View>
                  <Text style={[styles.timelineLabel, isCurrent && styles.timelineLabelCurrent]}>
                    {step.label}
                  </Text>
                </View>
              );
            })}
          </View>
        </SectionCard>

        <View style={styles.metricsGrid}>
          {metrics.map((metric) => (
            <View
              key={metric.label}
              style={[
                styles.metricCard,
                metric.tone === 'success' && styles.metricSuccess,
                metric.tone === 'warning' && styles.metricWarning,
                metric.tone === 'alert' && styles.metricAlert,
              ]}
            >
              <View
                style={[
                  styles.metricIcon,
                  metric.tone === 'success' && styles.metricIconSuccess,
                  metric.tone === 'warning' && styles.metricIconWarning,
                  metric.tone === 'alert' && styles.metricIconAlert,
                ]}
              >
                <MaterialCommunityIcons
                  name={metric.icon}
                  size={16}
                  color={
                    metric.tone === 'success'
                      ? palette.field
                      : metric.tone === 'warning'
                        ? palette.amber
                        : metric.tone === 'alert'
                          ? palette.alert
                          : palette.earth
                  }
                />
              </View>
              <Text style={styles.metricValue}>{metric.value}</Text>
              <Text style={styles.metricLabel}>{metric.label}</Text>
            </View>
          ))}
        </View>

        <SectionCard style={styles.mapCard}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>Mini mapa operativo</Text>
            <Text style={styles.sectionTiny}>Geocerca activa</Text>
          </View>

          <View style={styles.mapSurface}>
            <View style={[styles.lotShape, styles.originLot]}>
              <Text style={styles.lotLabel}>Origen</Text>
              <Text style={styles.lotName}>Potrero Norte</Text>
            </View>

            <View style={[styles.lotShape, styles.destinationLot]}>
              <Text style={[styles.lotLabel, styles.destinationLabel]}>Destino</Text>
              <Text style={[styles.lotName, styles.destinationName]}>Potrero Bajo</Text>
            </View>

            <View style={styles.dottedRoute}>
              {Array.from({ length: 9 }).map((_, index) => (
                <View key={index} style={styles.routeDot} />
              ))}
            </View>

            <CowMarker style={{ left: 52, top: 104 }} />
            <CowMarker style={{ left: 82, top: 118 }} />
            <CowMarker style={{ left: 122, top: 128 }} />
            <CowMarker style={{ left: 160, top: 112 }} />
            <CowMarker style={{ left: 206, top: 96 }} />

            <View style={styles.outlierMarker}>
              <MaterialCommunityIcons name="alert" size={12} color={palette.white} />
            </View>
          </View>
        </SectionCard>

        <View style={styles.alertCard}>
          <View style={styles.alertCopy}>
            <Text style={styles.alertTitle}>1 animal fuera de ruta</Text>
            <Text style={styles.alertText}>A-118 se alejo del trayecto esperado</Text>
          </View>
          <View style={styles.alertActions}>
            <Pressable style={styles.alertGhostButton}>
              <Text style={styles.alertGhostText}>Ver en mapa</Text>
            </Pressable>
            <Pressable style={styles.alertPrimaryButton}>
              <Text style={styles.alertPrimaryText}>Resolver</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.filtersWrap}>
          {filters.map((filter, index) => {
            const active = index === 0;
            return (
              <Pressable key={filter} style={[styles.filterChip, active && styles.filterChipActive]}>
                <Text style={[styles.filterText, active && styles.filterTextActive]}>{filter}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.listWrap}>
          {animals.map((animal, index) => (
            <View key={animal.tag} style={[styles.animalRow, index === animals.length - 1 && styles.animalRowLast]}>
              <View style={styles.animalLeft}>
                <View style={styles.animalIcon}>
                  <MaterialCommunityIcons name="cow" size={18} color={palette.earth} />
                </View>
                <View style={styles.animalCopy}>
                  <View style={styles.animalHeadline}>
                    <Text style={styles.animalTag}>{animal.tag}</Text>
                    <Text style={styles.animalName}> · {animal.name}</Text>
                  </View>
                  <Text style={styles.animalTime}>{animal.time}</Text>
                </View>
              </View>

              <View style={[styles.animalStatus, { backgroundColor: animal.bg }]}>
                <MaterialCommunityIcons name={animal.icon} size={14} color={animal.color} />
                <Text style={[styles.animalStatusText, { color: animal.color }]}>{animal.status}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Pressable style={styles.bottomSecondary}>
          <MaterialCommunityIcons name="pause-circle-outline" size={18} color={palette.earth} />
          <Text style={styles.bottomSecondaryText}>Pausar</Text>
        </Pressable>
        <Pressable style={styles.bottomPrimary}>
          <Text style={styles.bottomPrimaryText}>Confirmar ingreso</Text>
        </Pressable>
      </View>
    </View>
  );
}

function SectionCard({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

function LotPill({
  icon,
  label,
  tone,
}: {
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  label: string;
  tone: 'earth' | 'field';
}) {
  const color = tone === 'earth' ? palette.earth : palette.field;
  const backgroundColor = tone === 'earth' ? '#F5ECE4' : '#EAF5EC';

  return (
    <View style={[styles.lotPill, { backgroundColor }]}>
      <MaterialCommunityIcons name={icon} size={15} color={color} />
      <Text style={[styles.lotPillText, { color }]}>{label}</Text>
    </View>
  );
}

function MetaItem({
  icon,
  label,
}: {
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  label: string;
}) {
  return (
    <View style={styles.metaItem}>
      <MaterialCommunityIcons name={icon} size={14} color={palette.secondary} />
      <Text style={styles.metaText}>{label}</Text>
    </View>
  );
}

function CowMarker({ style }: { style: ViewStyle }) {
  return (
    <View style={[styles.cowMarker, style]}>
      <MaterialCommunityIcons name="cow" size={11} color={palette.field} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.warmBg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: palette.border,
    backgroundColor: 'rgba(247,243,236,0.96)',
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.white,
  },
  headerText: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '800',
    color: palette.text,
  },
  subtitle: {
    marginTop: 2,
    fontSize: 12,
    lineHeight: 16,
    color: palette.secondary,
    fontWeight: '600',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: palette.softGreen,
    borderWidth: 1,
    borderColor: '#CFE6D4',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: palette.field,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '800',
    color: palette.field,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 14,
    gap: 12,
  },
  card: {
    backgroundColor: palette.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: palette.border,
    padding: 14,
  },
  routeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  routeTrack: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 8,
  },
  routeLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#D8C8B8',
  },
  lotPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 12,
    maxWidth: 128,
  },
  lotPillText: {
    fontSize: 12,
    fontWeight: '800',
    flexShrink: 1,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  metaRowSingle: {
    marginTop: 8,
  },
  metaItem: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: palette.warmBg,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  metaText: {
    fontSize: 12,
    color: palette.secondary,
    fontWeight: '700',
    flexShrink: 1,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: palette.text,
  },
  sectionTiny: {
    fontSize: 11,
    fontWeight: '700',
    color: palette.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  progressRail: {
    height: 10,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: '#EFE7DC',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: palette.field,
  },
  progressCopy: {
    marginTop: 10,
    gap: 2,
  },
  progressMain: {
    fontSize: 14,
    fontWeight: '800',
    color: palette.text,
  },
  progressSub: {
    fontSize: 12,
    fontWeight: '700',
    color: palette.secondary,
  },
  timelineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 4,
  },
  timelineItem: {
    flex: 1,
  },
  timelineTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timelineNode: {
    width: 34,
    height: 34,
    borderRadius: 999,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  timelineNodeDone: {
    backgroundColor: palette.field,
    borderColor: palette.field,
  },
  timelineNodeCurrent: {
    backgroundColor: palette.amber,
    borderColor: palette.amber,
  },
  timelineConnector: {
    flex: 1,
    height: 2,
    marginHorizontal: 6,
    backgroundColor: '#D1D5DB',
  },
  timelineConnectorDone: {
    backgroundColor: palette.field,
  },
  timelineLabel: {
    marginTop: 8,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
    color: palette.secondary,
  },
  timelineLabelCurrent: {
    color: palette.text,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  metricCard: {
    width: '47.8%',
    backgroundColor: palette.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: palette.border,
    padding: 12,
  },
  metricSuccess: {
    backgroundColor: '#FBFEFC',
  },
  metricWarning: {
    backgroundColor: '#FFFDF9',
  },
  metricAlert: {
    backgroundColor: '#FFF9F9',
  },
  metricIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5ECE4',
    marginBottom: 10,
  },
  metricIconSuccess: {
    backgroundColor: palette.softGreen,
  },
  metricIconWarning: {
    backgroundColor: palette.softAmber,
  },
  metricIconAlert: {
    backgroundColor: palette.softRed,
  },
  metricValue: {
    fontSize: 22,
    lineHeight: 24,
    fontWeight: '900',
    color: palette.text,
  },
  metricLabel: {
    marginTop: 3,
    fontSize: 12,
    fontWeight: '700',
    color: palette.secondary,
  },
  mapCard: {
    paddingBottom: 12,
  },
  mapSurface: {
    height: 220,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#F1ECE2',
    borderWidth: 1,
    borderColor: '#E7DED1',
    position: 'relative',
  },
  lotShape: {
    position: 'absolute',
    paddingTop: 10,
    paddingHorizontal: 10,
  },
  originLot: {
    left: 16,
    top: 22,
    width: 128,
    height: 84,
    borderWidth: 2,
    borderColor: palette.earth,
    borderRadius: 24,
    backgroundColor: 'rgba(125,73,28,0.08)',
    transform: [{ rotate: '-6deg' }],
  },
  destinationLot: {
    right: 14,
    bottom: 18,
    width: 136,
    height: 92,
    borderWidth: 2,
    borderColor: palette.field,
    borderRadius: 30,
    backgroundColor: 'rgba(22,101,52,0.08)',
    transform: [{ rotate: '8deg' }],
  },
  lotLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: palette.earth,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  destinationLabel: {
    color: palette.field,
  },
  lotName: {
    marginTop: 3,
    fontSize: 13,
    fontWeight: '800',
    color: palette.earth,
  },
  destinationName: {
    color: palette.field,
  },
  dottedRoute: {
    position: 'absolute',
    left: 106,
    top: 90,
    width: 128,
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    transform: [{ rotate: '-10deg' }],
  },
  routeDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: palette.earth,
    opacity: 0.55,
  },
  cowMarker: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.white,
    borderWidth: 1,
    borderColor: '#D5E6D8',
  },
  outlierMarker: {
    position: 'absolute',
    left: 228,
    top: 46,
    width: 24,
    height: 24,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.alert,
    borderWidth: 2,
    borderColor: palette.white,
  },
  alertCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#F1C7C7',
    backgroundColor: palette.softRed,
    padding: 14,
    gap: 12,
  },
  alertCopy: {
    gap: 2,
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: palette.alert,
  },
  alertText: {
    fontSize: 12,
    lineHeight: 17,
    color: '#8D2C2C',
    fontWeight: '700',
  },
  alertActions: {
    flexDirection: 'row',
    gap: 10,
  },
  alertGhostButton: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E8AFAF',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF8F8',
  },
  alertGhostText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#9F3A3A',
  },
  alertPrimaryButton: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.alert,
  },
  alertPrimaryText: {
    fontSize: 12,
    fontWeight: '800',
    color: palette.white,
  },
  filtersWrap: {
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.white,
  },
  filterChipActive: {
    backgroundColor: palette.field,
    borderColor: palette.field,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '800',
    color: palette.secondary,
  },
  filterTextActive: {
    color: palette.white,
  },
  listWrap: {
    backgroundColor: palette.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: palette.border,
    overflow: 'hidden',
  },
  animalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#EFE7DC',
  },
  animalRowLast: {
    borderBottomWidth: 0,
  },
  animalLeft: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  animalIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: '#F5ECE4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  animalCopy: {
    flex: 1,
    minWidth: 0,
  },
  animalHeadline: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  animalTag: {
    fontSize: 13,
    fontWeight: '900',
    color: palette.text,
  },
  animalName: {
    fontSize: 13,
    fontWeight: '700',
    color: palette.secondary,
  },
  animalTime: {
    marginTop: 3,
    fontSize: 11,
    fontWeight: '700',
    color: palette.secondary,
  },
  animalStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
  },
  animalStatusText: {
    fontSize: 11,
    fontWeight: '900',
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: 'rgba(247,243,236,0.98)',
    borderTopWidth: 1,
    borderTopColor: palette.border,
  },
  bottomSecondary: {
    width: 118,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D8C8B8',
    backgroundColor: palette.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  bottomSecondaryText: {
    fontSize: 13,
    fontWeight: '800',
    color: palette.earth,
  },
  bottomPrimary: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.field,
  },
  bottomPrimaryText: {
    fontSize: 13,
    fontWeight: '900',
    color: palette.white,
  },
});
