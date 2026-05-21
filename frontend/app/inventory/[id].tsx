import { StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { colors, spacing } from '@/constants/colors';

export default function AnimalDetailScreen() {
  const { id } = useLocalSearchParams();

  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{ 
          title: 'Detalle del Animal',
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.background }
        }} 
      />
      <View style={styles.content}>
        <Text style={styles.title}>Ficha de Animal</Text>
        <Text style={styles.id}>ID: {id}</Text>
        <Text style={styles.comingSoon}>Próximamente: Información detallada de salud, ubicación histórica y métricas del sensor.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  id: {
    fontSize: 16,
    color: colors.textMuted,
    marginBottom: spacing.xl,
  },
  comingSoon: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
});