import { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { Redirect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '@/constants/colors';
import { useAppState } from '@/state/AppContext';

export default function RootRedirect() {
  const { hydrating, session } = useAppState();
  const insets = useSafeAreaInsets();
  const [minSplashDone, setMinSplashDone] = useState(false);

  // Animaciones
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;
  const loaderProgress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // 1. Desvanecimiento y deslizamiento del logo y marca
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 800,
        easing: Easing.out(Easing.bezier(0.16, 1, 0.3, 1)),
        useNativeDriver: true,
      }),
    ]).start();

    // 2. Bucle de escaneo para la barra de progreso personalizada
    Animated.loop(
      Animated.timing(loaderProgress, {
        toValue: 1,
        duration: 1500,
        easing: Easing.bezier(0.4, 0, 0.2, 1),
        useNativeDriver: true,
      })
    ).start();

    // 3. Tiempo de espera mínimo para flujo visual fluido (2 segundos)
    const timer = setTimeout(() => {
      setMinSplashDone(true);
    }, 2200);

    return () => clearTimeout(timer);
  }, [opacity, translateY, loaderProgress]);

  // Interpolación para el desplazamiento del cargador (-70 a 180 de ancho)
  const translateX = loaderProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [-70, 180],
  });

  // Muestra la pantalla de bienvenida durante la hidratación o el temporizador mínimo
  if (hydrating || !minSplashDone) {
    return (
      <View style={[styles.container, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
        <StatusBar style="light" />
        
        {/* Espaciador superior */}
        <View style={styles.spacer} />

        {/* Área de marca */}
        <Animated.View style={[styles.brandContainer, { opacity, transform: [{ translateY }] }]}>
          {/* Logo Escudo + Wifi */}
          <View style={styles.logoContainer}>
            <MaterialCommunityIcons name="security" size={90} color="#FFFFFF" />
            <View style={styles.logoOverlay}>
              <MaterialCommunityIcons name="wifi" size={32} color={colors.primary} />
            </View>
          </View>

          {/* Títulos de la app */}
          <Text style={styles.title}>Y-Alerta</Text>
          <Text style={styles.subtitle}>Monitoreo Ganadero Inteligente</Text>

          {/* Barra de progreso */}
          <View style={styles.loaderBg}>
            <Animated.View style={[styles.loaderFill, { transform: [{ translateX }] }]} />
          </View>
        </Animated.View>

        {/* Área de pie de página */}
        <View style={styles.footerContainer}>
          <Text style={styles.footerText}>v1.0.0 • CARGANDO</Text>
        </View>
      </View>
    );
  }

  // Redirige según el estado de la sesión al terminar la carga
  if (!session) return <Redirect href="/(auth)/login" />;
  return <Redirect href="/(tabs)" />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary, // #7D491C
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
  },
  spacer: {
    flex: 1,
  },
  brandContainer: {
    flex: 2,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  logoContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  logoOverlay: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 4, // Ajuste visual para centrar perfectamente dentro del escudo
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
  loaderBg: {
    width: 180,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 2,
    marginTop: 36,
    overflow: 'hidden',
  },
  loaderFill: {
    width: 70,
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 2,
  },
  footerContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.5)',
    letterSpacing: 2,
  },
});
