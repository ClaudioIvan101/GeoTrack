import { Platform } from 'react-native';
import { Redirect, Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '@/constants/colors';
import { useAppState } from '@/state/AppContext';

export default function TabsLayout() {
  const { session, hydrating } = useAppState();
  const insets = useSafeAreaInsets();

  if (!hydrating && !session) {
    return <Redirect href="/(auth)/login" />;
  }

  // Safe bottom padding fallback to push buttons above Samsung's bar
  const safeBottom = Math.max(insets.bottom, Platform.OS === 'android' ? 24 : 0);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          height: 60 + safeBottom,
          paddingBottom: safeBottom + 6,
          paddingTop: 8,
          borderTopWidth: 1,
          borderTopColor: 'rgba(6, 35, 34, 0.06)',
          shadowColor: '#000000',
          shadowOffset: { width: 0, height: -3 },
          shadowOpacity: 0.04,
          shadowRadius: 8,
          elevation: 8,
        },
        tabBarLabelStyle: { fontSize: 9, fontWeight: '700', letterSpacing: 0.5 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="home" size={20} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="inventory"
        options={{
          title: 'Listado',
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="format-list-bulleted" size={20} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          title: 'Mapa',
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="map" size={20} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="alerts"
        options={{
          title: 'Alertas',
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="bell" size={20} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Ajustes',
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="cog" size={20} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
