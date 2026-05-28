import React from 'react';
import { Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '@/constants/colors';

export default function MapScreenWeb() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.container}>
        <Text style={styles.title}>Mapa no disponible en Web</Text>
        <Text style={styles.text}>
          Esta pantalla usa funcionalidades nativas. Abrila en Android o iOS con Expo Go.
        </Text>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.background,
  },
  title: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  text: {
    color: colors.textMuted,
    fontSize: 14,
    textAlign: 'center',
  },
});
