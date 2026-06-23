import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { colors } from '@/constants/colors';
import { AppProvider } from '@/state/AppContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AppProvider>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="select-establishment" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="geofences/new" />
          <Stack.Screen name="inventory/baja/history" />
          <Stack.Screen name="alerts/active/[id]" />
          <Stack.Screen name="alerts/resolve/[id]" />
          <Stack.Screen name="alerts/archive" />
          <Stack.Screen name="settings/about" />
          <Stack.Screen name="settings/profile" />
          <Stack.Screen name="geofences/index" />
          <Stack.Screen name="geofences/[id]" />
          <Stack.Screen name="geofences/perimeter/[id]" />
          <Stack.Screen name="settings/reports" />
          <Stack.Screen name="settings/reports/export" />
        </Stack>
      </AppProvider>
    </SafeAreaProvider>
  );
}
