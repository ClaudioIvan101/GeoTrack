import { Platform } from 'react-native';
import { Redirect, Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppState } from '@/state/AppContext';

// ── Premium color palette ──────────────────────────────────────────
const TAB_COLORS = {
  barBackground: '#3B1E0A',          // Deep espresso brown
  activeIcon: '#FFFFFF',             // White – clean contrast on dark brown
  activeLabel: '#FFFFFF',
  inactiveIcon: 'rgba(255,255,255,0.40)', // Soft white
  inactiveLabel: 'rgba(255,255,255,0.35)',
  topBorder: '#5A3214',              // Slightly lighter brown ridge
} as const;

export default function TabsLayout() {
  const { session, hydrating } = useAppState();
  const insets = useSafeAreaInsets();

  if (!hydrating && !session) {
    return <Redirect href="/(auth)/login" />;
  }

  // Safe bottom padding fallback to push buttons above Samsung's bar
  const safeBottom = Math.max(insets.bottom, Platform.OS === 'android' ? 24 : 0);

  /** Renders a tab icon */
  const renderIcon = (
    iconName: React.ComponentProps<typeof MaterialCommunityIcons>['name'],
    color: string,
  ) => (
    <MaterialCommunityIcons name={iconName} size={22} color={color} />
  );

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: TAB_COLORS.activeLabel,
        tabBarInactiveTintColor: TAB_COLORS.inactiveLabel,
        tabBarStyle: {
          backgroundColor: TAB_COLORS.barBackground,
          height: 68 + safeBottom,
          paddingBottom: safeBottom + 6,
          paddingTop: 6,
          borderTopWidth: 1,
          borderTopColor: TAB_COLORS.topBorder,
          // Upward shadow for depth
          shadowColor: '#000000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.25,
          shadowRadius: 12,
          elevation: 16,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
          letterSpacing: 0.6,
          marginTop: 2,
        },
        tabBarIconStyle: {
          marginBottom: -2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          tabBarIcon: ({ color }) => renderIcon('home', color),
        }}
      />
      <Tabs.Screen
        name="inventory"
        options={{
          title: 'Listado',
          tabBarIcon: ({ color }) => renderIcon('format-list-bulleted', color),
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          title: 'Mapa',
          tabBarIcon: ({ color }) => renderIcon('map-marker-radius', color),
        }}
      />
      <Tabs.Screen
        name="alerts"
        options={{
          title: 'Alertas',
          tabBarIcon: ({ color }) => renderIcon('bell-ring', color),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Ajustes',
          tabBarIcon: ({ color }) => renderIcon('cog-outline', color),
        }}
      />
    </Tabs>
  );
}


