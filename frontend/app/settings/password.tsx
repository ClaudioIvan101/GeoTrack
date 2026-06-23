import { useState } from 'react';
import { StyleSheet, Text, View, Pressable, TextInput, ScrollView } from 'react-native';
import { router, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, Eye, EyeOff, CheckCircle2, Lock } from 'lucide-react-native';
import { colors, spacing, typography, shadow } from '@/constants/colors';
import { Button } from '@/components/ui';

type ViewType = 'form' | 'success';

export default function ChangePasswordScreen() {
  const insets = useSafeAreaInsets();
  const [view, setView] = useState<ViewType>('form');

  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNext, setShowNext] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [errors, setErrors] = useState<{
    current?: string;
    next?: string;
    confirm?: string;
  }>({});

  function validate() {
    const errs: typeof errors = {};
    if (!current.trim()) errs.current = 'Ingrese su contraseña actual';
    if (!next.trim()) errs.next = 'Ingrese la nueva contraseña';
    else if (next.length < 6) errs.next = 'Debe tener al menos 6 caracteres';
    if (!confirm.trim()) errs.confirm = 'Repita la nueva contraseña';
    else if (next && confirm && next !== confirm) errs.confirm = 'Las contraseñas no coinciden';
    return errs;
  }

  function handleSave() {
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    setView('success');
  }

  if (view === 'success') {
    return (
      <View style={[styles.successContainer, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 40 }]}>
        <Stack.Screen options={{ headerShown: false }} />
        
        {/* Cabecera */}
        <View style={styles.successHeader}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backBtnRound}
          >
            <ArrowLeft size={20} color="#000000" />
          </Pressable>
        </View>

        <View style={styles.successContent}>
          <View style={styles.successIconCircle}>
            <CheckCircle2 size={52} color="#7D491C" strokeWidth={1.5} />
          </View>
          <Text style={styles.successTitle}>Contraseña cambiada</Text>
          <Text style={styles.successSubtitle}>
            La próxima vez que ingrese, use su nueva contraseña.
          </Text>
        </View>

        <Button
          label="Volver a Ajustes"
          onPress={() => router.replace('/(tabs)/settings')}
          fullWidth
        />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 40, flexGrow: 1 }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <Stack.Screen options={{ headerShown: false }} />

      {/* Cabecera */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backBtnRound}
        >
          <ArrowLeft size={20} color="#000000" />
        </Pressable>
        <Text style={styles.headerTitle}>Cambiar Contraseña</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.introSection}>
        <Text style={styles.introTitle}>Nueva contraseña</Text>
        <Text style={styles.introSubtitle}>
          Ingrese su contraseña actual y elija una nueva.
        </Text>
      </View>

      <View style={styles.formContainer}>
        {/* Contraseña actual */}
        <PasswordField
          label="Contraseña actual"
          value={current}
          onChangeText={(v) => {
            setCurrent(v);
            setErrors((p) => ({ ...p, current: undefined }));
          }}
          show={showCurrent}
          onToggleShow={() => setShowCurrent(!showCurrent)}
          error={errors.current}
          placeholder="••••••••"
        />

        <View style={styles.divider} />

        {/* Nueva contraseña */}
        <PasswordField
          label="Nueva contraseña"
          value={next}
          onChangeText={(v) => {
            setNext(v);
            setErrors((p) => ({ ...p, next: undefined, confirm: undefined }));
          }}
          show={showNext}
          onToggleShow={() => setShowNext(!showNext)}
          error={errors.next}
          placeholder="Mínimo 6 caracteres"
        />

        {/* Repetir nueva contraseña */}
        <PasswordField
          label="Repetir nueva contraseña"
          value={confirm}
          onChangeText={(v) => {
            setConfirm(v);
            setErrors((p) => ({ ...p, confirm: undefined }));
          }}
          show={showConfirm}
          onToggleShow={() => setShowConfirm(!showConfirm)}
          error={errors.confirm}
          placeholder="••••••••"
        />
      </View>

      <View style={styles.footerBtnWrap}>
        <Button
          label="Guardar contraseña"
          onPress={handleSave}
          icon="lock-outline"
          fullWidth
        />
      </View>
    </ScrollView>
  );
}

interface PasswordFieldProps {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  show: boolean;
  onToggleShow: () => void;
  error?: string;
  placeholder: string;
}

function PasswordField({
  label,
  value,
  onChangeText,
  show,
  onToggleShow,
  error,
  placeholder,
}: PasswordFieldProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.inputWrapper}>
        <TextInput
          secureTextEntry={!show}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="rgba(15, 15, 16, 0.4)"
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          style={[
            styles.input,
            error ? styles.inputError : (isFocused && styles.inputFocused)
          ]}
        />
        <Pressable
          onPress={onToggleShow}
          style={styles.eyeBtn}
        >
          <MaterialCommunityIcons
            name={show ? 'eye-off-outline' : 'eye-outline'}
            size={18}
            color="rgba(15, 15, 16, 0.3)"
          />
        </Pressable>
      </View>
      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

// Importación de MaterialCommunityIcons desde expo vector icons
import { MaterialCommunityIcons } from '@expo/vector-icons';

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  backBtnRound: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F2F2F2',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000000',
  },
  introSection: {
    marginBottom: 28,
  },
  introTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#000000',
    marginBottom: 6,
  },
  introSubtitle: {
    fontSize: 14,
    color: 'rgba(15, 15, 16, 0.6)',
    lineHeight: 20,
  },
  formContainer: {
    gap: 20,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(6, 35, 34, 0.05)',
    marginVertical: 4,
  },
  fieldWrap: {
    flexDirection: 'column',
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(15, 15, 16, 0.6)',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  inputWrapper: {
    position: 'relative',
    justifyContent: 'center',
  },
  input: {
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.1)',
    backgroundColor: '#F2F2F2',
    paddingLeft: 16,
    paddingRight: 48,
    fontSize: 14,
    color: '#000000',
    fontWeight: '500',
  },
  inputFocused: {
    borderColor: 'rgba(125, 73, 28, 0.5)',
  },
  inputError: {
    borderWidth: 2,
    borderColor: '#D32F2F',
  },
  eyeBtn: {
    position: 'absolute',
    right: 14,
    height: '100%',
    width: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontSize: 12,
    color: '#D32F2F',
    fontWeight: '500',
    marginTop: 6,
  },
  footerBtnWrap: {
    marginTop: 'auto',
    paddingTop: 32,
  },
  successContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
  },
  successHeader: {
    alignItems: 'flex-start',
    marginBottom: 40,
  },
  successContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successIconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(125, 73, 28, 0.1)',
    borderWidth: 4,
    borderColor: 'rgba(125, 73, 28, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
    ...shadow.card,
  },
  successTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#000000',
    textAlign: 'center',
    marginBottom: 12,
  },
  successSubtitle: {
    fontSize: 15,
    color: 'rgba(15, 15, 16, 0.6)',
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 260,
  },
});
