import { useMemo } from 'react';
import { StyleSheet, Text, View, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { router, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, Plus, MapPin, ChevronRight, AlertCircle, Eye } from 'lucide-react-native';
import { colors, spacing, typography, shadow } from '@/constants/colors';
import { Button } from '@/components/ui';
import { useAppState } from '@/state/AppContext';
import { useMapData } from '@/features/mapa-geocerca/hooks/useMapData';

// Polygon area helper (coordinates to hectares)
function calculatePolygonArea(vertices: { latitude: number; longitude: number }[]) {
  if (vertices.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < vertices.length; i += 1) {
    const a = vertices[i];
    const b = vertices[(i + 1) % vertices.length];
    sum += a.longitude * b.latitude - b.longitude * a.latitude;
  }
  const rawArea = Math.abs(sum / 2);
  // Approximation of degrees squared to hectares (ha)
  return Math.max(1, Math.round(rawArea * 1232100));
}

export default function GeofencesListScreen() {
  const insets = useSafeAreaInsets();
  const { perimeters, animals, alerts } = useAppState();
  const { potreros: apiPotreros, animales: apiMapAnimals } = useMapData();

  // Combine Mock/API potreros with local draft perimeters
  const allPotreros = useMemo(() => {
    const list = apiPotreros.map((pot) => {
      // Find matching perimeter draft to get the lotType, default to 'Pastura General'
      const matchedDraft = perimeters.find((p) => p.name.toLowerCase() === pot.nombre.toLowerCase());
      return {
        id: pot.id,
        nombre: pot.nombre,
        vertices: pot.vertices,
        lotType: matchedDraft?.lotType || 'Cría',
        isDraft: false,
      };
    });

    perimeters.forEach((p, idx) => {
      if (!list.some((item) => item.nombre.toLowerCase() === p.name.toLowerCase())) {
        list.push({
          id: `draft-${idx}`,
          nombre: p.name,
          vertices: p.vertices.map((v) => ({ latitude: v.y, longitude: v.x })),
          lotType: p.lotType,
          isDraft: true,
        });
      }
    });

    // Fallback if empty
    if (list.length === 0) {
      list.push({
        id: 'pot-1',
        nombre: 'El Rodeo Norte',
        vertices: [
          { latitude: -34.61, longitude: -58.38 },
          { latitude: -34.612, longitude: -58.375 },
          { latitude: -34.615, longitude: -58.382 },
          { latitude: -34.613, longitude: -58.39 },
        ],
        lotType: 'Engorde',
        isDraft: false,
      });
    }

    return list;
  }, [apiPotreros, perimeters]);

  // Compute stats for each potrero
  const potreroStats = useMemo(() => {
    return allPotreros.map((pot) => {
      // Animals matching this pasture name
      const matchingAnimals = animals.filter(
        (a) => a.lote && a.lote.toLowerCase() === pot.nombre.toLowerCase()
      );

      // Alerts inside this pasture
      const activeAlerts = alerts.filter((al) => {
        const matchingAnimal = animals.find(
          (sa) => sa.caravana === al.animalId || sa.id === al.animalId
        );
        return (
          matchingAnimal &&
          matchingAnimal.lote &&
          matchingAnimal.lote.toLowerCase() === pot.nombre.toLowerCase()
        );
      });

      const areaHa = calculatePolygonArea(pot.vertices);

      return {
        ...pot,
        animalCount: matchingAnimals.length,
        alertCount: activeAlerts.length,
        areaHa,
      };
    });
  }, [allPotreros, animals, alerts]);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtnRound}>
          <ArrowLeft size={20} color="#000000" />
        </Pressable>
        <Text style={styles.headerTitle}>Lista de Lotes</Text>
        <Pressable
          onPress={() => router.push('/geofences/new')}
          style={styles.addBtnRound}
        >
          <Plus size={20} color="#FFFFFF" />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: insets.bottom + 40, paddingHorizontal: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Intro */}
        <View style={styles.introContainer}>
          <Text style={styles.introTitle}>Tus Potreros y Lotes</Text>
          <Text style={styles.introSubtitle}>
            Monitorea geocercas activas, áreas en hectáreas y animales asignados en tiempo real.
          </Text>
        </View>

        {/* List of lots */}
        {potreroStats.length === 0 ? (
          <View style={styles.emptyState}>
            <MapPin size={48} color="rgba(15, 15, 16, 0.2)" />
            <Text style={styles.emptyTitle}>No hay lotes creados</Text>
            <Text style={styles.emptySubtitle}>
              Crea tu primer potrero para monitorear el ganado.
            </Text>
            <Button
              label="Crear Perímetro"
              onPress={() => router.push('/geofences/new')}
              style={{ marginTop: 16 }}
            />
          </View>
        ) : (
          potreroStats.map((lot) => (
            <Pressable
              key={lot.id}
              style={styles.lotCard}
              onPress={() => router.push(`/geofences/${lot.id}` as any)}
            >
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.lotName}>{lot.nombre}</Text>
                  <Text style={styles.lotType}>{lot.lotType} · {lot.areaHa} ha</Text>
                </View>
                {lot.isDraft && (
                  <View style={styles.draftBadge}>
                    <Text style={styles.draftBadgeText}>Local</Text>
                  </View>
                )}
              </View>

              <View style={styles.cardDivider} />

              <View style={styles.cardFooter}>
                <View style={styles.statColumn}>
                  <Text style={styles.statLabel}>ANIMALES</Text>
                  <Text style={styles.statValue}>
                    {lot.animalCount} {lot.animalCount === 1 ? 'cabeza' : 'cabezas'}
                  </Text>
                </View>

                <View style={styles.statColumn}>
                  <Text style={styles.statLabel}>ALERTAS ACTIVAS</Text>
                  <View style={styles.alertRow}>
                    {lot.alertCount > 0 ? (
                      <>
                        <AlertCircle size={14} color="#D32F2F" />
                        <Text style={[styles.statValue, { color: '#D32F2F' }]}>
                          {lot.alertCount} críticas
                        </Text>
                      </>
                    ) : (
                      <Text style={[styles.statValue, { color: '#2E7D32' }]}>Ninguna</Text>
                    )}
                  </View>
                </View>

                <View style={styles.detailsBtn}>
                  <ChevronRight size={18} color="rgba(15, 15, 16, 0.4)" />
                </View>
              </View>
            </Pressable>
          ))
        )}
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
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.05)',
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
  addBtnRound: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#7D491C',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#7D491C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  headerTitle: {
    ...typography.bodyL,
    fontWeight: '800',
    color: '#000000',
  },
  scroll: {
    flex: 1,
  },
  introContainer: {
    marginVertical: 20,
  },
  introTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#000000',
    marginBottom: 6,
  },
  introSubtitle: {
    ...typography.bodyM,
    color: 'rgba(15, 15, 16, 0.6)',
    lineHeight: 20,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#000000',
    marginTop: 12,
  },
  emptySubtitle: {
    ...typography.bodyS,
    color: 'rgba(15, 15, 16, 0.5)',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 16,
    paddingHorizontal: 24,
  },
  lotCard: {
    backgroundColor: '#F2F2F2',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.08)',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lotName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#000000',
  },
  lotType: {
    ...typography.bodyS,
    color: 'rgba(15, 15, 16, 0.5)',
    fontWeight: '600',
    marginTop: 2,
  },
  draftBadge: {
    backgroundColor: 'rgba(125, 73, 28, 0.1)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  draftBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#7D491C',
  },
  cardDivider: {
    height: 1,
    backgroundColor: 'rgba(6, 35, 34, 0.05)',
    marginVertical: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statColumn: {
    flex: 1,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: 'rgba(15, 15, 16, 0.4)',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  statValue: {
    ...typography.bodyS,
    fontWeight: '700',
    color: '#000000',
  },
  alertRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailsBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.05)',
  },
});
