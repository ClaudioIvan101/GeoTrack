import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { colors, spacing, typography, shadow } from '@/constants/colors';
import { Button, ConfirmModal, TextField } from '@/components/ui';
import { useAppState } from '@/state/AppContext';

export default function RegisterScreen() {
  const { register } = useAppState();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [successOpen, setSuccessOpen] = useState(false);

  async function onRegister() {
    setError('');
    if (fullName.trim().length < 3) return setError('Ingresa nombre completo.');
    if (!email.includes('@')) return setError('Ingresa email valido.');
    if (password.length < 6) return setError('La clave debe tener al menos 6 caracteres.');
    if (password !== confirmPassword) return setError('Las contrasenas no coinciden.');

    await register({ fullName, email, password, confirmPassword });
    setSuccessOpen(true);
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerSection}>
        <Text style={styles.pageTitle}>Crear cuenta</Text>
        <Text style={styles.pageSubtitle}>Configura tu acceso para gestionar la estancia.</Text>
      </View>

      <View style={styles.form}>
        <TextField
          label="Nombre completo"
          placeholder="Juan Pérez"
          value={fullName}
          onChangeText={setFullName}
        />
        <TextField
          label="Email"
          placeholder="patron@estancia.com"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextField
          label="Contraseña"
          placeholder="••••••••"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <TextField
          label="Confirmar contraseña"
          placeholder="••••••••"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
        />
        {!!error && <Text style={styles.errorText}>{error}</Text>}

        <Button
          label="Crear cuenta"
          onPress={onRegister}
          fullWidth
          style={styles.submitBtn}
        />

        <Pressable style={styles.backLink} onPress={() => router.back()}>
          <Text style={styles.backText}>Ya tengo cuenta, volver a ingresar</Text>
        </Pressable>
      </View>

      <ConfirmModal
        visible={successOpen}
        title="Cuenta creada"
        description="Tu usuario ya esta listo. Vamos a iniciar sesion."
        confirmLabel="Continuar"
        cancelLabel="Cerrar"
        onCancel={() => {
          setSuccessOpen(false);
          router.replace('/select-establishment');
        }}
        onConfirm={() => {
          setSuccessOpen(false);
          router.replace('/select-establishment');
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  headerSection: {
    marginBottom: 28,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#000000',
    marginBottom: 8,
  },
  pageSubtitle: {
    fontSize: 14,
    color: 'rgba(15, 15, 16, 0.6)',
    lineHeight: 20,
  },
  form: {
    marginTop: 8,
  },
  submitBtn: {
    marginTop: 8,
  },
  errorText: {
    fontSize: 13,
    color: '#D32F2F',
    fontWeight: '500',
    marginBottom: 16,
    marginTop: -4,
  },
  backLink: {
    marginTop: 24,
    alignItems: 'center',
  },
  backText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#7D491C',
    textDecorationLine: 'underline',
  },
});
