import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colors } from '@/theme';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.softCharcoal },
          headerTintColor: colors.alabaster,
          headerTitleStyle: { fontWeight: '600' },
          contentStyle: { backgroundColor: colors.softCharcoal },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="mapa"
          options={{ title: 'Mapa y geocerca', presentation: 'fullScreenModal' }}
        />
        <Stack.Screen
          name="caravana-scan"
          options={{ title: 'Escanear caravana', presentation: 'fullScreenModal' }}
        />
      </Stack>
    </>
  );
}
