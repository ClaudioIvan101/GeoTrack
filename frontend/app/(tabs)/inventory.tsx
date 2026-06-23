import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Stack, router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, typography } from '@/constants/colors';
import { useAppState } from '@/state/AppContext';

interface BatteryCfg {
  color: string;
  bg: string;
  icon: string;
}

const GET_BATTERY_CONFIG = (percentage: number): BatteryCfg => {
  if (percentage < 20) {
    return { color: '#D32F2F', bg: '#FFEAE8', icon: 'battery-alert' };
  } else if (percentage < 60) {
    return { color: '#F59E0B', bg: '#FEF3C7', icon: 'battery-medium' };
  } else {
    return { color: '#2E7D32', bg: '#EAF5EB', icon: 'battery' };
  }
};

export default function InventoryScreen() {
  const { animals } = useAppState();
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return animals;
    return animals.filter(
      (animal) =>
        animal.nombre.toLowerCase().includes(term) ||
        animal.caravana.toLowerCase().includes(term)
    );
  }, [animals, searchTerm]);

  const hasQuery = searchTerm.trim().length > 0;

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Cabecera */}
      <View style={styles.header}>
        <Text style={styles.title}>Listado</Text>
        <Pressable
          style={styles.addButton}
          onPress={() => router.push('/inventory/new')}
        >
          <MaterialCommunityIcons name="plus" size={22} color="#FFFFFF" />
        </Pressable>
      </View>

      {/* Barra de búsqueda */}
      <View style={styles.searchWrap}>
        <MaterialCommunityIcons name="magnify" size={20} color="rgba(15, 15, 16, 0.4)" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por nombre o collar"
          placeholderTextColor="rgba(15, 15, 16, 0.4)"
          value={searchTerm}
          onChangeText={setSearchTerm}
        />
        {hasQuery && (
          <Pressable
            style={styles.clearBtn}
            onPress={() => setSearchTerm('')}
          >
            <Text style={styles.clearBtnText}>✕</Text>
          </Pressable>
        )}
      </View>

      {!hasQuery && (
        <Text style={styles.countLabel}>
          {animals.length} animales registrados
        </Text>
      )}

      {/* Lista de animales */}
      {filtered.length > 0 ? (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const cfg = GET_BATTERY_CONFIG(item.bateria);
            return (
              <View
                style={[
                  styles.rowCard,
                  { borderLeftWidth: 4, borderLeftColor: cfg.color }
                ]}
              >
                <View style={styles.cardPadding}>
                  {/* Información del animal */}
                  <View style={styles.rowHeader}>
                    <View style={styles.rowIcon}>
                      <MaterialCommunityIcons name="paw" size={22} color="#7D491C" />
                    </View>
                    <View style={styles.rowTextWrap}>
                      <Text style={styles.rowTitle}>{item.nombre}</Text>
                      <Text style={styles.rowSubtitle}>{item.caravana}</Text>
                    </View>
                    {/* Indicador de batería */}
                    <View style={[styles.batteryPill, { backgroundColor: cfg.bg }]}>
                      <MaterialCommunityIcons name={cfg.icon as any} size={13} color={cfg.color} />
                      <Text style={[styles.batteryText, { color: cfg.color }]}>
                        {item.bateria}%
                      </Text>
                    </View>
                  </View>

                  {/* Fila de acciones */}
                  <View style={styles.rowActions}>
                    <Pressable
                      style={styles.actionBtnSolid}
                      onPress={() => router.push('/map')}
                    >
                      <MaterialCommunityIcons name="map-marker" size={14} color="#FFFFFF" />
                      <Text style={styles.actionBtnSolidText}>Ver en mapa</Text>
                    </Pressable>

                    <Pressable
                      style={styles.actionBtnOutline}
                      onPress={() => router.push(`/inventory/${item.id}`)}
                    >
                      <Text style={styles.actionBtnOutlineText}>Ver detalle</Text>
                      <MaterialCommunityIcons name="chevron-right" size={14} color="#7D491C" />
                    </Pressable>
                  </View>
                </View>
              </View>
            );
          }}
        />
      ) : (
        /* Estado vacío / no encontrado */
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconCircle}>
            <MaterialCommunityIcons name="magnify-minus" size={36} color="rgba(15, 15, 16, 0.2)" />
          </View>
          <Text style={styles.emptyTitle}>
            No encontramos un animal con ese nombre
          </Text>
          <Text style={styles.emptyText}>
            Revisá el nombre del collar
          </Text>
          <Pressable
            style={styles.clearSearchBtn}
            onPress={() => setSearchTerm('')}
          >
            <Text style={styles.clearSearchBtnText}>Limpiar búsqueda</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#000000',
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#7D491C',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#7D491C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  searchWrap: {
    height: 48,
    backgroundColor: '#F2F2F2',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.1)',
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#000000',
    fontWeight: '500',
  },
  clearBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(6, 35, 34, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(15, 15, 16, 0.5)',
  },
  countLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(15, 15, 16, 0.5)',
    marginBottom: 16,
    marginLeft: 4,
  },
  list: {
    paddingBottom: 110,
    gap: 12,
  },
  rowCard: {
    backgroundColor: '#F2F2F2',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.1)',
    borderRadius: 16,
    overflow: 'hidden',
  },
  cardPadding: {
    padding: 16,
  },
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  rowIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(125, 73, 28, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  rowTextWrap: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#000000',
  },
  rowSubtitle: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(15, 15, 16, 0.6)',
    marginTop: 2,
  },
  batteryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  batteryText: {
    fontSize: 11,
    fontWeight: '700',
  },
  rowActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtnSolid: {
    flex: 1,
    height: 42,
    backgroundColor: '#7D491C',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    shadowColor: '#7D491C',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  actionBtnSolidText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  actionBtnOutline: {
    flex: 1,
    height: 42,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.1)',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  actionBtnOutlineText: {
    color: '#7D491C',
    fontSize: 13,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
    paddingHorizontal: 16,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F2F2F2',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#000000',
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 24,
  },
  emptyText: {
    fontSize: 14,
    color: 'rgba(15, 15, 16, 0.6)',
    fontWeight: '600',
    marginBottom: 28,
  },
  clearSearchBtn: {
    height: 44,
    paddingHorizontal: 24,
    backgroundColor: '#7D491C',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#7D491C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  clearSearchBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
