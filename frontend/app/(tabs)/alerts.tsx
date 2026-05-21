import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, ScrollView } from 'react-native';
import { Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, spacing } from '@/constants/colors';
import { useAlerts } from '@/features/alertas/hooks/useAlerts';
import { Alerta, AlertaTipo } from '@/features/alertas/types/alerta.types';
import { AlertCard } from '@/features/alertas/components/AlertCard';
import { FilterChip } from '@/features/alertas/components/FilterChip';
import { SearchBar } from '@/features/alertas/components/SearchBar';
import { Button } from '@/components/ui/Button';

export default function AlertsScreen() {
  const insets = useSafeAreaInsets();
  const { alertas, loading, unreadCount } = useAlerts();
  const [activeFilter, setActiveFilter] = useState<AlertaTipo | null>(null);

  const filteredAlerts = activeFilter
    ? alertas.filter((a) => a.tipo === activeFilter)
    : alertas;

  const handleFilterPress = (tipo: AlertaTipo) => {
    setActiveFilter((prev: AlertaTipo | null) => prev === tipo ? null : tipo);
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Alertas</Text>
          <Text style={styles.subtitle}>{unreadCount} sin revisar</Text>
        </View>
        <Button label="Sin leer" variant="outline" icon="filter-variant" />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersContainer}>
        <FilterChip tipo="perimetro" label="Perímetro" onPress={() => handleFilterPress('perimetro')} isActive={activeFilter === 'perimetro'} />
        <FilterChip tipo="bateria" label="Batería" onPress={() => handleFilterPress('bateria')} isActive={activeFilter === 'bateria'} />
        <FilterChip tipo="veterinaria" label="Veterinaria" onPress={() => handleFilterPress('veterinaria')} isActive={activeFilter === 'veterinaria'} />
      </ScrollView>

      <SearchBar />

      <FlatList
        data={filteredAlerts}
        renderItem={({ item }) => <AlertCard alerta={item} />}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + spacing.lg }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { 
    flex: 1, 
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  title: { 
    fontSize: 32, 
    fontWeight: '800', 
    color: colors.text 
  },
  subtitle: { 
    fontSize: 16, 
    color: colors.textMuted, 
    marginTop: 2 
  },
  filtersContainer: {
    paddingVertical: spacing.sm,
  },
});
