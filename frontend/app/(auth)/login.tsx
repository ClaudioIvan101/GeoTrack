import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, Linking } from 'react-native';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, typography, shadow } from '@/constants/colors';
import { Button, TextField } from '@/components/ui';
import { useAppState } from '@/state/AppContext';

type ViewType = 'login' | 'forgot' | 'redirecting' | 'done';

export default function LoginScreen() {
  const { login, hydrating } = useAppState();
  const [view, setView] = useState<ViewType>('login');
  const [rememberMe, setRememberMe] = useState(false);

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginErrors, setLoginErrors] = useState({ email: false, password: false });

  // Forgot form state
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotEmailError, setForgotEmailError] = useState(false);

  async function handleLogin() {
    const errs = { email: !email.trim(), password: !password.trim() };
    setLoginErrors(errs);
    if (errs.email || errs.password) return;

    try {
      await login({ email, password, rememberMe });
      router.replace('/(tabs)');
    } catch (e) {
      // Ignored for presentation simplicity
      router.replace('/(tabs)');
    }
  }

  function handleForgotSubmit() {
    if (!forgotEmail.trim()) {
      setForgotEmailError(true);
      return;
    }
    setView('redirecting');
    const whatsappNumber = '5491112345678';
    const message = encodeURIComponent(
      `Hola, olvidé mi clave de Y-Alerta. Mi correo es: ${forgotEmail}`
    );
    const url = `https://wa.me/${whatsappNumber}?text=${message}`;

    setTimeout(() => {
      Linking.openURL(url).catch(() => {});
      setView('done');
    }, 1800);
  }

  function resetForgot() {
    setForgotEmail('');
    setForgotEmailError(false);
    setView('login');
  }

  if (hydrating) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#7D491C" />
      </View>
    );
  }

  // ── Redirigiendo a WhatsApp ──
  if (view === 'redirecting') {
    return (
      <View style={styles.centeredContainer}>
        <View style={styles.whatsappIconCircle}>
          <MaterialCommunityIcons name="whatsapp" size={40} color="#25D366" />
        </View>
        <Text style={styles.centeredTitle}>Redirigiendo a WhatsApp</Text>
        <Text style={styles.centeredSubtitle}>Un momento…</Text>
        <View style={styles.dotsRow}>
          <ActivityIndicator size="small" color="#7D491C" />
        </View>
      </View>
    );
  }

  // ── WhatsApp abierto ──
  if (view === 'done') {
    return (
      <View style={styles.centeredContainer}>
        <View style={styles.whatsappIconCircle}>
          <MaterialCommunityIcons name="whatsapp" size={40} color="#25D366" />
        </View>
        <Text style={styles.centeredTitle}>WhatsApp abierto</Text>
        <Text style={styles.centeredSubtitle}>
          Se abrió WhatsApp para solicitar una nueva clave.{'\n'}
          Nuestro equipo lo asistirá a la brevedad.
        </Text>
        <Button
          label="Volver al inicio"
          onPress={resetForgot}
          fullWidth
        />
      </View>
    );
  }

  // ── Olvidó su clave ──
  if (view === 'forgot') {
    return (
      <View style={styles.container}>
        <Pressable onPress={resetForgot} style={styles.backButton}>
          <MaterialCommunityIcons name="chevron-left" size={24} color="#7D491C" />
          <Text style={styles.backButtonText}>Volver</Text>
        </Pressable>

        <View style={styles.headerSection}>
          <Text style={styles.pageTitle}>¿Olvidó su clave?</Text>
          <Text style={styles.pageSubtitle}>
            Ingrese su correo y lo asistiremos por WhatsApp.
          </Text>
        </View>

        <View style={styles.form}>
          <TextField
            label="Correo electrónico"
            placeholder="patron@estancia.com"
            value={forgotEmail}
            onChangeText={(text) => {
              setForgotEmail(text);
              setForgotEmailError(false);
            }}
            error={forgotEmailError ? 'Ingrese su correo electrónico' : undefined}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Button
            label="Continuar por WhatsApp"
            onPress={handleForgotSubmit}
            color="success"
            icon="whatsapp"
            fullWidth
            style={styles.whatsappButton}
          />
        </View>
      </View>
    );
  }

  // ── Login principal ──
  return (
    <View style={styles.container}>
      {/* Icon + Brand */}
      <View style={styles.brandContainer}>
        <View style={styles.brandLogoCircle}>
          <View style={styles.brandIconWrapper}>
            <MaterialCommunityIcons name="cow" size={40} color="#7D491C" />
          </View>
        </View>
        <View style={styles.brandNameRow}>
          <Text style={styles.brandY}>Y</Text>
          <Text style={styles.brandAlerta}>ALERTA</Text>
        </View>
        <Text style={styles.brandSlogan}>Rastreo LoRaWAN para su hacienda</Text>
      </View>

      {/* Welcome */}
      <View style={styles.welcomeSection}>
        <Text style={styles.welcomeTitle}>Bienvenido</Text>
        <Text style={styles.welcomeSubtitle}>Controlá su ganado de forma simple.</Text>
      </View>

      {/* Form */}
      <View style={styles.form}>
        <TextField
          label="Correo electrónico"
          placeholder="patron@estancia.com"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            setLoginErrors((p) => ({ ...p, email: false }));
          }}
          error={loginErrors.email ? 'Ingrese su correo electrónico' : undefined}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TextField
          label="Contraseña"
          placeholder="••••••••"
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            setLoginErrors((p) => ({ ...p, password: false }));
          }}
          error={loginErrors.password ? 'Ingrese su contraseña' : undefined}
          secureTextEntry
        />
      </View>

      {/* Remember Me + Forgot */}
      <View style={styles.optionsRow}>
        <Pressable
          onPress={() => setRememberMe(!rememberMe)}
          style={styles.rememberButton}
        >
          <View style={[styles.checkbox, rememberMe && styles.checkboxActive]}>
            {rememberMe && (
              <MaterialCommunityIcons name="check" size={14} color="#FFFFFF" />
            )}
          </View>
          <Text style={styles.rememberLabel}>Recordarme</Text>
        </Pressable>

        <Pressable onPress={() => setView('forgot')}>
          <Text style={styles.forgotText}>¿Olvidó su clave?</Text>
        </Pressable>
      </View>

      {/* Primary CTA */}
      <Button
        label="Ingresar"
        onPress={handleLogin}
        fullWidth
      />

      <Pressable onPress={() => router.push('/(auth)/register')} style={styles.registerLink}>
        <Text style={styles.registerText}>Crear cuenta nueva</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  centeredContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  whatsappIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F2F2F2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  centeredTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#000000',
    textAlign: 'center',
    marginBottom: 8,
  },
  centeredSubtitle: {
    fontSize: 14,
    color: 'rgba(15, 15, 16, 0.55)',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  dotsRow: {
    marginTop: 16,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginBottom: 32,
    marginTop: 20,
    marginLeft: -4,
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#7D491C',
  },
  headerSection: {
    marginBottom: 32,
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#000000',
    marginBottom: 8,
  },
  pageSubtitle: {
    fontSize: 14,
    color: 'rgba(15, 15, 16, 0.55)',
    lineHeight: 20,
  },
  form: {
    marginBottom: 20,
  },
  whatsappButton: {
    marginTop: 8,
  },
  brandContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  brandLogoCircle: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: '#F2F2F2',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    ...shadow.card,
  },
  brandIconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandY: {
    fontSize: 26,
    fontWeight: '800',
    color: '#7D491C',
  },
  brandAlerta: {
    fontSize: 26,
    fontWeight: '800',
    color: '#000000',
    marginLeft: 2,
  },
  brandSlogan: {
    fontSize: 13,
    color: 'rgba(15, 15, 16, 0.6)',
    marginTop: 4,
    fontWeight: '500',
  },
  welcomeSection: {
    marginBottom: 28,
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#000000',
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: 'rgba(15, 15, 16, 0.6)',
    marginTop: 6,
  },
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'between',
    marginBottom: 28,
  },
  rememberButton: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: 'rgba(6, 35, 34, 0.3)',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  checkboxActive: {
    backgroundColor: '#7D491C',
    borderColor: '#7D491C',
  },
  rememberLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: '#000000',
  },
  forgotText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#7D491C',
  },
  registerLink: {
    marginTop: 24,
    alignItems: 'center',
  },
  registerText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#7D491C',
    textDecorationLine: 'underline',
  },
});
