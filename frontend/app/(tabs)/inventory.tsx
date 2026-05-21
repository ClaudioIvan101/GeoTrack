import { Pressable, StyleSheet } from 'react-native';
import { Link, Stack } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { RodeoContent } from '@/features/rodeo';
import { colors, radius, spacing } from '@/constants/colors';

export default function InventoryScreen() {
  return (
    <>
      <Stack.Screen
        options={{
          headerTitle: 'Listado',
          headerLargeTitle: true,
          headerShadowVisible: false,
          headerStyle: {
            backgroundColor: colors.background,
          },
          headerRight: () => (
            <Link href="/inventory/new" asChild>
              <Pressable style={styles.addButton}>
                <MaterialCommunityIcons name="plus" size={24} color={colors.white} />
              </Pressable>
            </Link>
          ),
        }}
      />
      <RodeoContent />
    </>
  );
}

const styles = StyleSheet.create({
  addButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.full,
    padding: spacing.sm,
    marginRight: spacing.sm,
  },
});
