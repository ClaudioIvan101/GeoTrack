import { useMemo, useState } from 'react';
import { StyleSheet, Text, View, Pressable, ScrollView, Alert, Modal, FlatList } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, Map, Users, Compass, ShieldAlert, Award, ChevronRight, Check } from 'lucide-react-native';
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
  return Math.max(1, Math.round(rawArea * 1232100));
}

export default function GeofenceDetailScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { perimeters, animals, alerts, updateAnimal } = useAppState();
  const { potreros: apiPotreros } = useMapData();

  // Modals for actions
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [moveModalOpen, setMoveModalOpen] = useState(false);

  // Combine Mock/API potreros with local draft perimeters to find by ID
  const potrero = useMemo(() => {
    const list = apiPotreros.map((pot) => {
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

    // Fallback pot-1
    if (list.length === 0 || !list.some((item) => item.id === id)) {
      const defaultPot = {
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
      };
      if (id === 'pot-1') return defaultPot;
      return list.find((item) => item.id === id) || defaultPot;
    }

    return list.find((item) => item.id === id)!;
  }, [apiPotreros, perimeters, id]);

  // Animals inside this pasture
  const animalsInLot = useMemo(() => {
    return animals.filter(
      (a) => a.lote && a.lote.toLowerCase() === potrero.nombre.toLowerCase()
    );
  }, [animals, potrero]);

  // Animals outside this pasture (for assignment)
  const animalsOutside = useMemo(() => {
    return animals.filter(
      (a) => !a.lote || a.lote.toLowerCase() !== potrero.nombre.toLowerCase()
    );
  }, [animals, potrero]);

  // Other lots available (for movement)
  const otherLots = useMemo(() => {
    const allNames = Array.from(
      new Set([
        ...apiPotreros.map((p) => p.nombre),
        ...perimeters.map((p) => p.name),
        'Potrero Sur',
        'Bajo Hondo',
      ])
    );
    return allNames.filter((name) => name.toLowerCase() !== potrero.nombre.toLowerCase());
  }, [apiPotreros, perimeters, potrero]);

  // Stats
  const stats = useMemo(() => {
    const count = animalsInLot.length;
    const avgWeight =
      count > 0
        ? Math.round(animalsInLot.reduce((sum, a) => sum + (a.pesoKg || 0), 0) / count)
        : 0;

    const areaHa = calculatePolygonArea(potrero.vertices);

    const activeAlerts = alerts.filter((al) => {
      const matchingAnimal = animals.find(
        (sa) => sa.caravana === al.animalId || sa.id === al.animalId
      );
      return (
        matchingAnimal &&
        matchingAnimal.lote &&
        matchingAnimal.lote.toLowerCase() === potrero.nombre.toLowerCase()
      );
    });

    return {
      count,
      avgWeight,
      areaHa,
      alertsCount: activeAlerts.length,
    };
  }, [animalsInLot, potrero, alerts, animals]);

  // Assign animal simulation
  function handleAssignAnimal(animalId: string) {
    void updateAnimal(animalId, { lote: potrero.nombre });
    setAssignModalOpen(false);
    Alert.alert('Éxito', 'Animal asignado correctamente a este lote.');
  }

  // Move animals simulation
  function handleMoveAllAnimals(targetLot: string) {
    animalsInLot.forEach((a) => {
      void updateAnimal(a.id, { lote: targetLot });
    });
    setMoveModalOpen(false);
    Alert.alert('Éxito', `Se trasladaron ${animalsInLot.length} animales a ${targetLot}.`);
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtnRound}>
          <ArrowLeft size={20} color="#000000" />
        </Pressable>
        <Text style={styles.headerTitle}>Detalle de Lote</Text>
        <Pressable
          onPress={() => router.push(`/geofences/perimeter/${potrero.id}` as any)}
          style={styles.mapBtnRound}
        >
          <Map size={20} color="#7D491C" />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Banner de Info Principal */}
        <View style={styles.banner}>
          <Text style={styles.bannerSubtitle}>{potrero.lotType}</Text>
          <Text style={styles.bannerTitle}>{potrero.nombre}</Text>
          {potrero.isDraft && (
            <View style={styles.localBadge}>
              <Text style={styles.localBadgeText}>Perímetro Local</Text>
            </View>
          )}
        </View>

        {/* Métricas Principales */}
        <View style={styles.metricsContainer}>
          {/* Card 1: Animales */}
          <View style={styles.metricCard}>
            <Users size={20} color="#7D491C" />
            <Text style={styles.metricValue}>{stats.count}</Text>
            <Text style={styles.metricLabel}>Cabezas</Text>
          </View>

          {/* Card 2: Superficie */}
          <View style={styles.metricCard}>
            <Compass size={20} color="#7D491C" />
            <Text style={styles.metricValue}>{stats.areaHa} ha</Text>
            <Text style={styles.metricLabel}>Superficie</Text>
          </View>

          {/* Card 3: Peso Promedio */}
          <View style={styles.metricCard}>
            <Award size={20} color="#7D491C" />
            <Text style={styles.metricValue}>{stats.avgWeight} kg</Text>
            <Text style={styles.metricLabel}>Peso Prom.</Text>
          </View>
        </View>

        {/* Ficha Resumen de Alertas */}
        {stats.alertsCount > 0 && (
          <View style={styles.alertBanner}>
            <ShieldAlert size={20} color="#D32F2F" />
            <View style={{ flex: 1 }}>
              <Text style={styles.alertBannerTitle}>Atención: {stats.alertsCount} Alertas Activas</Text>
              <Text style={styles.alertBannerSubtitle}>Hay animales fuera de geocerca o con anomalías en este lote.</Text>
            </View>
          </View>
        )}

        {/* Botones de Acción */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Acciones de Gestión</Text>
          <View style={styles.actionRow}>
            <Button
              label="Asignar Animal"
              onPress={() => setAssignModalOpen(true)}
              variant="outline"
              color="primary"
              style={styles.actionBtn}
            />
            <Button
              label="Mover Lote"
              onPress={() => setMoveModalOpen(true)}
              variant="outline"
              color="primary"
              style={styles.actionBtn}
              disabled={animalsInLot.length === 0}
            />
          </View>

          <Button
            label="Ver en Mapa Satelital"
            onPress={() => router.push(`/geofences/perimeter/${potrero.id}` as any)}
            style={styles.fullActionBtn}
            icon="map-search"
          />
        </View>

        {/* Listado de Animales */}
        <View style={[styles.section, { marginTop: 8 }]}>
          <Text style={styles.sectionTitle}>Animales Registrados ({animalsInLot.length})</Text>

          {animalsInLot.length === 0 ? (
            <View style={styles.emptyHerd}>
              <Text style={styles.emptyHerdText}>No hay animales asignados a este potrero.</Text>
              <Pressable onPress={() => setAssignModalOpen(true)} style={styles.assignLink}>
                <Text style={styles.assignLinkText}>Asignar un animal ahora</Text>
              </Pressable>
            </View>
          ) : (
            animalsInLot.map((animal) => (
              <View key={animal.id} style={styles.animalRow}>
                <View style={styles.animalIconBg}>
                  <Text style={styles.animalIconText}>{animal.categoria[0]}</Text>
                </View>
                <View style={styles.animalInfo}>
                  <Text style={styles.animalName}>{animal.nombre} ({animal.raza})</Text>
                  <Text style={styles.animalCaravana}>Caravana: {animal.caravana}</Text>
                </View>
                <View style={styles.animalBadge}>
                  <Text style={styles.animalBadgeText}>{animal.pesoKg} kg</Text>
                </View>
              </View>
            ))
          )}
        </View>

        {/* Resumen Técnico */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Detalles del Perímetro</Text>
          <View style={styles.detailsCard}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Vértices Marcados</Text>
              <Text style={styles.detailValue}>{potrero.vertices.length} puntos</Text>
            </View>
            <View style={styles.detailDivider} />
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Uso del Lote</Text>
              <Text style={styles.detailValue}>{potrero.lotType}</Text>
            </View>
            <View style={styles.detailDivider} />
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>ID de Geocerca</Text>
              <Text style={styles.detailValue}>{potrero.id}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Modal: Asignar Animal */}
      <Modal
        visible={assignModalOpen}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setAssignModalOpen(false)}
      >
        <View style={styles.modalBg}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Asignar Animal al Lote</Text>
            <Text style={styles.modalSubtitle}>Selecciona un animal para moverlo a {potrero.nombre}</Text>

            {animalsOutside.length === 0 ? (
              <View style={styles.modalEmpty}>
                <Text style={styles.modalEmptyText}>Todos los animales ya se encuentran en este lote.</Text>
                <Button label="Cerrar" onPress={() => setAssignModalOpen(false)} fullWidth />
              </View>
            ) : (
              <FlatList
                data={animalsOutside}
                keyExtractor={(item) => item.id}
                style={{ maxHeight: 300, marginBottom: 16 }}
                renderItem={({ item }) => (
                  <Pressable
                    style={styles.modalItem}
                    onPress={() => handleAssignAnimal(item.id)}
                  >
                    <View>
                      <Text style={styles.modalItemName}>{item.nombre} ({item.categoria})</Text>
                      <Text style={styles.modalItemSub}>Caravana: {item.caravana} · Lote actual: {item.lote || 'Ninguno'}</Text>
                    </View>
                    <ChevronRight size={18} color="rgba(15, 15, 16, 0.3)" />
                  </Pressable>
                )}
              />
            )}

            <Button
              label="Cancelar"
              variant="outline"
              onPress={() => setAssignModalOpen(false)}
              fullWidth
            />
          </View>
        </View>
      </Modal>

      {/* Modal: Mover Lote Completo */}
      <Modal
        visible={moveModalOpen}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setMoveModalOpen(false)}
      >
        <View style={styles.modalBg}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Trasladar Lote</Text>
            <Text style={styles.modalSubtitle}>Mover los {animalsInLot.length} animales de {potrero.nombre} hacia:</Text>

            <FlatList
              data={otherLots}
              keyExtractor={(item) => item}
              style={{ maxHeight: 300, marginBottom: 16 }}
              renderItem={({ item }) => (
                <Pressable
                  style={styles.modalItem}
                  onPress={() => handleMoveAllAnimals(item)}
                >
                  <View>
                    <Text style={styles.modalItemName}>{item}</Text>
                  </View>
                  <Check size={18} color="#7D491C" />
                </Pressable>
              )}
            />

            <Button
              label="Cancelar"
              variant="outline"
              onPress={() => setMoveModalOpen(false)}
              fullWidth
            />
          </View>
        </View>
      </Modal>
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
  mapBtnRound: {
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
  banner: {
    padding: 24,
    backgroundColor: '#F2F2F2',
    borderBottomWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.08)',
  },
  bannerSubtitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#7D491C',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  bannerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#000000',
  },
  localBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(125, 73, 28, 0.1)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginTop: 8,
  },
  localBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#7D491C',
  },
  metricsContainer: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
  },
  metricCard: {
    flex: 1,
    backgroundColor: '#F2F2F2',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.06)',
    padding: 12,
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#000000',
    marginTop: 8,
    marginBottom: 2,
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(15, 15, 16, 0.5)',
  },
  alertBanner: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#FFEAE8',
    borderWidth: 1,
    borderColor: 'rgba(211, 47, 47, 0.15)',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 20,
    alignItems: 'center',
  },
  alertBannerTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#D32F2F',
  },
  alertBannerSubtitle: {
    fontSize: 12,
    color: 'rgba(211, 47, 47, 0.8)',
    fontWeight: '600',
    marginTop: 2,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: 'rgba(15, 15, 16, 0.4)',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  actionBtn: {
    flex: 1,
  },
  fullActionBtn: {
    backgroundColor: '#7D491C',
  },
  emptyHerd: {
    backgroundColor: '#F2F2F2',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  emptyHerdText: {
    fontSize: 13,
    color: 'rgba(15, 15, 16, 0.5)',
    fontWeight: '600',
    textAlign: 'center',
  },
  assignLink: {
    marginTop: 8,
  },
  assignLinkText: {
    fontSize: 14,
    color: '#7D491C',
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  animalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F2F2',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.05)',
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
  },
  animalIconBg: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#7D491C',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  animalIconText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  animalInfo: {
    flex: 1,
  },
  animalName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#000000',
  },
  animalCaravana: {
    fontSize: 11,
    color: 'rgba(15, 15, 16, 0.5)',
    fontWeight: '600',
    marginTop: 1,
  },
  animalBadge: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.08)',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  animalBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#000000',
  },
  detailsCard: {
    backgroundColor: '#F2F2F2',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.06)',
    borderRadius: 20,
    padding: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  detailLabel: {
    ...typography.bodyS,
    color: 'rgba(15, 15, 16, 0.5)',
    fontWeight: '600',
  },
  detailValue: {
    ...typography.bodyS,
    color: '#000000',
    fontWeight: '700',
  },
  detailDivider: {
    height: 1,
    backgroundColor: 'rgba(6, 35, 34, 0.04)',
    marginVertical: 4,
  },
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 40,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#000000',
    marginBottom: 6,
  },
  modalSubtitle: {
    fontSize: 13,
    color: 'rgba(15, 15, 16, 0.6)',
    marginBottom: 16,
  },
  modalEmpty: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  modalEmptyText: {
    fontSize: 13,
    color: 'rgba(15, 15, 16, 0.5)',
    textAlign: 'center',
    marginBottom: 16,
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(6, 35, 34, 0.05)',
  },
  modalItemName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#000000',
  },
  modalItemSub: {
    fontSize: 11,
    color: 'rgba(15, 15, 16, 0.5)',
    marginTop: 2,
  },
});
