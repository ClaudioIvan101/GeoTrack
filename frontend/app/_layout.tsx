import { useEffect, useState, useRef } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { usePathname } from 'expo-router';
import { StyleSheet, View, Text, Animated } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as SplashScreen from 'expo-splash-screen';
import { colors } from '@/constants/colors';
import { AppProvider, useAppState } from '@/state/AppContext';

// Prevent the native splash screen from hiding immediately.
SplashScreen.preventAutoHideAsync().catch(() => {});

function CustomSplashScreen({ onAnimationComplete }: { onAnimationComplete: () => void }) {
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  // Infinite progress bar animation loop
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(progressAnim, {
          toValue: 1,
          duration: 1800,
          useNativeDriver: true,
        }),
        Animated.timing(progressAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [progressAnim]);

  // Fade out screen when parent triggers complete
  return (
    <Animated.View style={[styles.splashContainer, { opacity: fadeAnim }]}>
      <View style={styles.centerContainer}>
        {/* Logo Shield + Wifi from Stitch */}
        <View style={styles.logoWrapper}>
          <MaterialCommunityIcons name="security" size={90} color="#FFFFFF" />
          <View style={styles.wifiIconContainer}>
            <MaterialCommunityIcons name="wifi" size={32} color="#3B1E0A" />
          </View>
        </View>

        {/* Brand details */}
        <Text style={styles.brandTitle}>GeoTrack</Text>
        <Text style={styles.brandTagline}>Monitoreo Ganadero Inteligente</Text>

        {/* Pulsing loading bar */}
        <View style={styles.progressBarTrack}>
          <Animated.View
            style={[
              styles.progressBarActive,
              {
                transform: [
                  {
                    translateX: progressAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-180, 180],
                    }),
                  },
                ],
              },
            ]}
          />
        </View>
      </View>

      <View style={styles.footerContainer}>
        <Text style={styles.footerText}>v1.0.0 • Cargando...</Text>
      </View>
    </Animated.View>
  );
}

function RootContent() {
  const { hydrating } = useAppState();
  const pathname = usePathname();
  const [showCustomSplash, setShowCustomSplash] = useState(true);
  const splashFadeAnim = useRef(new Animated.Value(1)).current;

  const useTopSafeArea = pathname !== '/' && !pathname.startsWith('/(auth)');
  const useBottomSafeArea = pathname.startsWith('/(admin)');
  const edges: ('top' | 'bottom')[] = [
    ...(useTopSafeArea ? ['top' as const] : []),
    ...(useBottomSafeArea ? ['bottom' as const] : []),
  ];

  const splashStartTime = useRef(Date.now()).current;
  const MIN_SPLASH_MS = 2500;

  useEffect(() => {
    if (!hydrating) {
      SplashScreen.hideAsync().catch(() => {});
      const elapsed = Date.now() - splashStartTime;
      const remaining = Math.max(0, MIN_SPLASH_MS - elapsed);
      const timer = setTimeout(() => {
        Animated.timing(splashFadeAnim, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }).start(() => {
          setShowCustomSplash(false);
        });
      }, remaining);
      return () => clearTimeout(timer);
    }
  }, [hydrating, splashFadeAnim, splashStartTime]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={edges}>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="select-establishment" />
        </Stack>
      </SafeAreaView>

      {showCustomSplash && (
        <Animated.View
          style={[
            StyleSheet.absoluteFillObject,
            { opacity: splashFadeAnim, zIndex: 99999 },
          ]}
          pointerEvents="none"
        >
          <CustomSplashScreen onAnimationComplete={() => {}} />
        </Animated.View>
      )}
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <AppProvider>
        <RootContent />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#3B1E0A', // Brand Espresso Brown
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 40,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  logoWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    width: 120,
    height: 120,
    marginBottom: 20,
  },
  wifiIconContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 99,
    width: 44,
    height: 44,
    top: 40,
    // Soft offset to look centered inside shield
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 4,
  },
  brandTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  brandTagline: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.70)',
    textAlign: 'center',
    marginBottom: 32,
  },
  progressBarTrack: {
    width: 180,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarActive: {
    width: 180,
    height: '100%',
    backgroundColor: '#F5C469', // Warm gold accent color
    borderRadius: 2,
  },
  footerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerText: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.50)',
    letterSpacing: 0.5,
  },
});
