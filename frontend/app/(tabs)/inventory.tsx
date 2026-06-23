import { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  Image,
  LayoutAnimation,
  Platform,
  UIManager,
  ScrollView,
} from 'react-native';
import { Stack, router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, typography, shadow } from '@/constants/colors';
import { useAppState } from '@/state/AppContext';

// Habilitar animaciones en Android
if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

const CATEGORY_FILTERS = [
  { label: 'Todos', value: null },
  { label: 'Toros', value: 'Toro' },
  { label: 'Vacas', value: 'Vaca' },
  { label: 'Vaquillonas', value: 'Vaquillona' },
  { label: 'Terneros', value: 'Ternero' },
  { label: 'Novillos', value: 'Novillo' },
];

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
    return { color: '#166534', bg: '#F0FDF4', icon: 'battery' };
  }
};

const cowImage = require('../../assets/cow_icon.jpg');

export default function InventoryScreen() {
  const { animals } = useAppState();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return animals.filter((animal) => {
      const matchSearch =
        !term ||
        animal.nombre.toLowerCase().includes(term) ||
        animal.caravana.toLowerCase().includes(term) ||
        animal.raza.toLowerCase().includes(term);

      const matchCategory =
        !selectedCategory ||
        animal.categoria.toLowerCase() === selectedCategory.toLowerCase();

      return matchSearch && matchCategory;
    });
  }, [animals, searchTerm, selectedCategory]);

  const toggleExpand = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedId(expandedId === id ? null : id);
  };

  const hasQuery = searchTerm.trim().length > 0;

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Cabecera */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Inventario</Text>
          <Text style={styles.subtitle}>
            {filtered.length} {filtered.length === 1 ? 'animal' : 'animales'}
          </Text>
        </View>
        <View style={styles.headerActions}>
          <Pressable
            style={styles.historyButton}
            onPress={() => router.push('/inventory/baja/history')}
          >
            <MaterialCommunityIcons name="archive-outline" size={20} color="#7D491C" />
            <Text style={styles.historyButtonText}>Historial</Text>
          </Pressable>
          <Pressable
            style={styles.addButton}
            onPress={() => router.push('/inventory/new')}
          >
            <MaterialCommunityIcons name="plus" size={22} color="#FFFFFF" />
          </Pressable>
        </View>
      </View>

      {/* Barra de búsqueda */}
      <View style={styles.searchWrap}>
        <MaterialCommunityIcons name="magnify" size={20} color="rgba(125, 73, 28, 0.5)" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por nombre, caravana o raza..."
          placeholderTextColor="rgba(125, 73, 28, 0.4)"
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

      {/* Chips de filtro por categoría */}
      <View style={styles.tabsContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersList}
        >
          {CATEGORY_FILTERS.map((item) => {
            const active = selectedCategory === item.value;
            return (
              <Pressable
                key={item.label}
                onPress={() => {
                  LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                  setSelectedCategory(item.value);
                }}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{item.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Lista de animales */}
      {filtered.length > 0 ? (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const isExpanded = expandedId === item.id;
            const batteryCfg = GET_BATTERY_CONFIG(item.bateria);

            return (
              <View style={[styles.rowCard, isExpanded && styles.rowCardExpanded]}>
                <Pressable
                  style={styles.cardHeaderPressable}
                  onPress={() => toggleExpand(item.id)}
                >
                  {/* Foto de vaca Hereford */}
                  <View style={styles.avatarContainer}>
                    <Image source={cowImage} style={styles.avatarImage} />
                  </View>

                  {/* Detalles del Animal */}
                  <View style={styles.rowTextWrap}>
                    <View style={styles.titleRow}>
                      <Text style={styles.rowTitle} numberOfLines={1}>
                        {item.nombre}
                      </Text>
                      <View style={styles.idBadge}>
                        <Text style={styles.idBadgeText}>ID: {item.caravana}</Text>
                      </View>
                    </View>
                    <View style={styles.locationRow}>
                      <MaterialCommunityIcons
                        name="map-marker-outline"
                        size={16}
                        color="rgba(15, 15, 16, 0.45)"
                      />
                      <Text style={styles.locationText} numberOfLines={1}>
                        {item.lote || 'Sin lote asignado'}
                      </Text>
                    </View>
                  </View>

                  {/* Estado de conectividad y batería */}
                  <View style={styles.statusContainer}>
                    <MaterialCommunityIcons
                      name={batteryCfg.icon as any}
                      size={20}
                      color={batteryCfg.color}
                      title={`Batería: ${item.bateria}%`}
                    />
                    <MaterialCommunityIcons
                      name={item.sensorLoRaId ? 'wifi' : 'wifi-off'}
                      size={20}
                      color={item.sensorLoRaId ? '#166534' : 'rgba(15, 15, 16, 0.3)'}
                      title={item.sensorLoRaId ? 'Conectado LoRa' : 'Desconectado'}
                    />
                  </View>
                </Pressable>

                {/* Subpanel de acciones expandibles con animación */}
                {isExpanded && (
                  <View style={styles.expandedContent}>
                    <View style={styles.divider} />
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
                        onPress={() =>
                          router.push({
                            pathname: '/inventory/[id]',
                            params: { id: item.id },
                          })
                        }
                      >
                        <Text style={styles.actionBtnOutlineText}>Ver detalle</Text>
                        <MaterialCommunityIcons name="chevron-right" size={14} color="#7D491C" />
                      </Pressable>
                    </View>
                  </View>
                )}
              </View>
            );
          }}
        />
      ) : (
        /* Estado vacío */
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconCircle}>
            <MaterialCommunityIcons name="magnify-minus" size={36} color="rgba(125, 73, 28, 0.3)" />
          </View>
          <Text style={styles.emptyTitle}>No se encontraron animales</Text>
          <Text style={styles.emptyText}>Revisá los filtros o el término de búsqueda</Text>
          <Pressable
            style={styles.clearSearchBtn}
            onPress={() => {
              LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
              setSearchTerm('');
              setSelectedCategory(null);
            }}
          >
            <Text style={styles.clearSearchBtnText}>Restablecer filtros</Text>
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  historyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 40,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: 'rgba(125, 73, 28, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(125, 73, 28, 0.15)',
    gap: 4,
  },
  historyButtonText: {
    color: '#7D491C',
    fontSize: 13,
    fontWeight: '700',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#000000',
  },
  subtitle: {
    fontSize: 14,
    color: '#7D491C',
    fontWeight: '600',
    marginTop: 2,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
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
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.08)',
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 16,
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
    backgroundColor: 'rgba(6, 35, 34, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: 'rgba(15, 15, 16, 0.5)',
  },
  tabsContainer: {
    marginBottom: 20,
  },
  filtersList: {
    gap: 8,
    paddingBottom: 4,
  },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'rgba(125, 73, 28, 0.25)',
    backgroundColor: '#FFFFFF',
  },
  chipActive: {
    borderColor: '#7D491C',
    backgroundColor: 'rgba(125, 73, 28, 0.08)',
  },
  chipText: {
    fontSize: 12,
    color: 'rgba(15, 15, 16, 0.6)',
    fontWeight: '700',
  },
  chipTextActive: {
    color: '#7D491C',
  },
  list: {
    paddingBottom: 110,
    gap: 12,
  },
  rowCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: 'rgba(6, 35, 34, 0.08)',
    borderRadius: 18,
    overflow: 'hidden',
    ...shadow.card,
  },
  rowCardExpanded: {
    borderColor: 'rgba(125, 73, 28, 0.3)',
    borderWidth: 1.8,
  },
  cardHeaderPressable: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  avatarContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#F3F4F6',
    marginRight: 12,
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.08)',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  rowTextWrap: {
    flex: 1,
    minWidth: 0,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#000000',
    flexShrink: 1,
  },
  idBadge: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  idBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#4B5563',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    fontSize: 12,
    color: 'rgba(15, 15, 16, 0.5)',
    fontWeight: '600',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginLeft: 8,
  },
  expandedContent: {
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(6, 35, 34, 0.06)',
    marginBottom: 12,
  },
  rowActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtnSolid: {
    flex: 1,
    height: 40,
    backgroundColor: '#7D491C',
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    elevation: 1,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  actionBtnSolidText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  actionBtnOutline: {
    flex: 1,
    height: 40,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: 'rgba(125, 73, 28, 0.3)',
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  actionBtnOutlineText: {
    color: '#7D491C',
    fontSize: 12,
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
    paddingHorizontal: 16,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: 'rgba(125, 73, 28, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#000000',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: 'rgba(15, 15, 16, 0.5)',
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 20,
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
