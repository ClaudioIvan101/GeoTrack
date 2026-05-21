import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { Stack, router } from 'expo-router';
import { colors, spacing, radius } from '@/constants/colors';
import { Button } from '@/components/ui/Button';

export default function NewAnimalScreen() {
  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{ 
          title: 'Nuevo Animal',
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.background }
        }} 
      />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Registrar Nuevo Animal</Text>
        <Text style={styles.subtitle}>Complete los datos para dar de alta un nuevo integrante al rodeo.</Text>
        
        {/* Placeholder form area */}
        <View style={styles.formPlaceholder}>
          <Text style={styles.placeholderText}>Formulario de Registro Pre-visualización</Text>
        </View>

        <View style={styles.actions}>
          <Button 
            label="Guardar Registro" 
            variant="solid" 
            color="brown" 
            onPress={() => router.back()} 
          />
          <Button 
            label="Cancelar" 
            variant="ghost" 
            color="brown" 
            onPress={() => router.back()} 
          />
        </View>
      </ScrollView>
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
  subtitle: {
    fontSize: 14,
    color: colors.textMuted,
    marginBottom: spacing.xl,
  },
  formPlaceholder: {
    height: 300,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  placeholderText: {
    color: colors.textMuted,
    fontSize: 14,
  },
  actions: {
    gap: spacing.md,
  },
});