import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { usePathname } from 'expo-router';
import { colors } from '@/constants/colors';
import { AppProvider } from '@/state/AppContext';

export default function RootLayout() {
  const pathname = usePathname();
  const useTopSafeArea = pathname !== '/' && !pathname.startsWith('/(auth)');
  const useBottomSafeArea = pathname.startsWith('/(admin)');
  const edges: ('top' | 'bottom')[] = [
    ...(useTopSafeArea ? ['top' as const] : []),
    ...(useBottomSafeArea ? ['bottom' as const] : []),
  ];

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={edges}>
        <AppProvider>
          {/*
            Root Stack controla el orden de navegación en la aplicación.
            Incluye las rutas principales: index, auth, admin y main.
            Todos los headers se ocultan para mantener una UI limpia.
          */}
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="select-establishment" />
          </Stack>
        </AppProvider>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
