import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  Linking,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, typography, shadow } from '@/constants/colors';
import { Button } from '@/components/ui';
import { useAppState } from '@/state/AppContext';

type ViewType = 'login' | 'forgot' | 'redirecting' | 'done';

const { height: screenHeight } = Dimensions.get('window');

// Propiedades para los campos de texto minimalistas estilo Fintech
interface CustomInputProps {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  iconName: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address';
  autoCapitalize?: 'none' | 'sentences';
  error?: string;
}

// Componente local para los inputs minimalistas premium
function CustomInput({
  label,
  placeholder,
  value,
  onChangeText,
  iconName,
  secureTextEntry,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  error,
}: CustomInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [isSecure, setIsSecure] = useState(secureTextEntry);

  return (
    <View style={styles.inputWrap}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View
        style={[
          styles.inputContainer,
          error ? styles.inputContainerError : null,
          isFocused ? styles.inputContainerFocused : null,
        ]}
      >
        <MaterialCommunityIcons
          name={iconName as any}
          size={20}
          color={isFocused ? '#7D491C' : 'rgba(15, 15, 16, 0.4)'}
          style={styles.inputIcon}
        />
        <TextInput
          placeholder={placeholder}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={isSecure}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          placeholderTextColor="rgba(15, 15, 16, 0.35)"
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          style={styles.textInput}
        />
        {secureTextEntry !== undefined && (
          <Pressable
            onPress={() => setIsSecure(!isSecure)}
            style={styles.eyeIcon}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <MaterialCommunityIcons
              name={isSecure ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color="rgba(15, 15, 16, 0.4)"
            />
          </Pressable>
        )}
      </View>
      {!!error && <Text style={styles.inputErrorText}>{error}</Text>}
    </View>
  );
}

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { login, hydrating } = useAppState();
  const [view, setView] = useState<ViewType>('login');
  const [rememberMe, setRememberMe] = useState(false);

  // Formulario de login
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginErrors, setLoginErrors] = useState({ email: false, password: false });

  // Formulario de recuperación
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotEmailError, setForgotEmailError] = useState(false);

  async function handleLogin() {
    const errs = { email: !email.trim(), password: !password.trim() };
    setLoginErrors(errs);
    if (errs.email || errs.password) return;

    try {
      await login({ email, password, rememberMe });
      router.replace('/select-establishment');
    } catch (e) {
      router.replace('/select-establishment');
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

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.rootContainer}
    >
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[
          styles.scrollContainer,
          { paddingBottom: insets.bottom + 32 }
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Foto de vaca Hereford cinemática de fondo superior (33% del alto) */}
        <Image
          source={require('../../assets/cow_login.jpg')}
          style={styles.topImage}
        />

        {/* Contenedor del Formulario (Efecto Bottom Sheet superpuesto) */}
        <View style={styles.bottomSheetContainer}>
          {/* Logo tipográfico corporativo YALERTA */}
          <View style={styles.logoWrapper}>
            <View style={styles.logoRow}>
              <View style={styles.logoYContainer}>
                <Text style={styles.logoY}>Y</Text>
                <MaterialCommunityIcons name="leaf" size={14} color="#2E7D32" style={styles.logoLeaf} />
              </View>
              <Text style={styles.logoText}>ALERTA</Text>
            </View>
            <View style={styles.logoSubtitleRow}>
              <View style={styles.logoLine} />
              <Text style={styles.logoSubtitle}>Monitoreo Ganadero</Text>
              <View style={styles.logoLine} />
            </View>
          </View>

          {view === 'forgot' ? (
            // Vista Olvidó su clave
            <View>
              <Pressable onPress={resetForgot} style={styles.backButton}>
                <MaterialCommunityIcons name="chevron-left" size={24} color="#7D491C" />
                <Text style={styles.backButtonText}>Volver al login</Text>
              </Pressable>

              {/* Fila de Bienvenida con Ilustración Circular */}
              <View style={styles.welcomeRow}>
                <View style={styles.welcomeLeft}>
                  <Text style={styles.welcomeTitle}>¿Olvidó su clave?</Text>
                  <Text style={styles.welcomeSubtitle}>
                    Te asistiremos por WhatsApp.
                  </Text>
                </View>
                <View style={styles.welcomeIconWrapper}>
                  <Image
                    source={require('../../assets/cow_icon.jpg')}
                    style={styles.welcomeIcon}
                  />
                </View>
              </View>

              <View style={styles.form}>
                <CustomInput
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
                  iconName="email-outline"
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
          ) : (
            // Vista Login Principal
            <View>
              {/* Fila de Bienvenida con Ilustración Circular */}
              <View style={styles.welcomeRow}>
                <View style={styles.welcomeLeft}>
                  <Text style={styles.welcomeTitle}>Bienvenido</Text>
                  <Text style={styles.welcomeSubtitle}>
                    Controlá tu ganado de forma simple.
                  </Text>
                </View>
                <View style={styles.welcomeIconWrapper}>
                  <Image
                    source={require('../../assets/cow_icon.jpg')}
                    style={styles.welcomeIcon}
                  />
                </View>
              </View>

              {/* Inputs minimalistas premium */}
              <View style={styles.form}>
                <CustomInput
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
                  iconName="email-outline"
                />

                <CustomInput
                  label="Contraseña"
                  placeholder="••••••••"
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    setLoginErrors((p) => ({ ...p, password: false }));
                  }}
                  error={loginErrors.password ? 'Ingrese su contraseña' : undefined}
                  secureTextEntry
                  autoCapitalize="none"
                  iconName="lock-outline"
                />
              </View>

              {/* Recordarme y olvido de contraseña */}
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

              {/* Botón principal de acceso */}
              <Button
                label="Ingresar"
                onPress={handleLogin}
                fullWidth
              />

              <Pressable onPress={() => router.push('/(auth)/register')} style={styles.registerLink}>
                <Text style={styles.registerText}>Crear cuenta nueva</Text>
              </Pressable>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  screen: {
    flex: 1,
    backgroundColor: '#F3F4F6', // Fondo gris claro sutil detrás de la imagen
  },
  scrollContainer: {
    flexGrow: 1,
  },
  topImage: {
    width: '100%',
    height: 240,
    minHeight: 200,
    resizeMode: 'cover',
  },
  bottomSheetContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 48,
    borderTopRightRadius: 48,
    marginTop: -40, // Superposición sobre la fotografía superior
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 40,
    elevation: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  eyeIcon: {
    padding: 4,
  },
  logoWrapper: {
    alignItems: 'center',
    marginBottom: 28,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoYContainer: {
    position: 'relative',
  },
  logoY: {
    fontSize: 34,
    fontWeight: '900',
    color: '#7D491C',
  },
  logoLeaf: {
    position: 'absolute',
    top: 0,
    right: -7,
    transform: [{ rotate: '15deg' }],
  },
  logoText: {
    fontSize: 34,
    fontWeight: '900',
    color: '#000000',
    letterSpacing: -1,
  },
  logoSubtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 250,
    marginTop: 8,
    gap: 10,
  },
  logoLine: {
    flex: 1,
    height: 1.2,
    backgroundColor: 'rgba(15, 15, 16, 0.15)',
  },
  logoSubtitle: {
    fontSize: 9.5,
    color: 'rgba(15, 15, 16, 0.45)',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    textAlign: 'center',
  },
  welcomeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 28,
    gap: 16,
  },
  welcomeLeft: {
    flex: 1,
  },
  welcomeTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#000000',
    letterSpacing: -0.5,
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: 'rgba(15, 15, 16, 0.48)',
    lineHeight: 20,
    marginTop: 6,
  },
  welcomeIconWrapper: {
    width: 76,
    height: 76,
    borderRadius: 38,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.08)',
    backgroundColor: '#F3F4F6',
  },
  welcomeIcon: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  form: {
    marginBottom: 24,
  },
  inputWrap: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(15, 15, 16, 0.55)',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.12)',
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  inputContainerFocused: {
    borderColor: '#7D491C',
  },
  inputContainerError: {
    borderColor: '#D32F2F',
    borderWidth: 1.5,
  },
  inputIcon: {
    marginRight: 12,
  },
  textInput: {
    flex: 1,
    height: '100%',
    fontSize: 15,
    color: '#000000',
    fontWeight: '500',
  },
  inputErrorText: {
    fontSize: 12,
    color: '#D32F2F',
    fontWeight: '500',
    marginTop: 6,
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
    marginBottom: 24,
    marginLeft: -4,
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#7D491C',
    marginLeft: 4,
  },
  headerSection: {
    marginBottom: 24,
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
  whatsappButton: {
    marginTop: 8,
  },
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
    borderRadius: 6,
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
