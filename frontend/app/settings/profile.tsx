import { useState } from 'react';
import { StyleSheet, Text, View, Pressable, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { router, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, User, Mail, Phone, Landmark, MapPin, Briefcase, Camera, Check } from 'lucide-react-native';
import { colors, spacing, typography, shadow } from '@/constants/colors';
import { Button, TextField } from '@/components/ui';
import { useAppState } from '@/state/AppContext';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { session, updateProfile } = useAppState();

  // Initialize fields with current session values or defaults
  const [fullName, setFullName] = useState(session?.fullName || 'Gregorio Videla');
  const [email, setEmail] = useState(session?.email || 'gregorio.videla@geotrack.com');
  const [phone, setPhone] = useState(session?.phone || '+54 9 11 9876-5432');
  const [farm, setFarm] = useState(session?.farm || 'La Margarita');
  const [location, setLocation] = useState(session?.defaultLocation || 'Buenos Aires, Argentina');
  const [role, setRole] = useState(session?.role || 'Dueño de Estancia');

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  function validate() {
    const errs: typeof errors = {};
    if (!fullName.trim()) errs.fullName = 'El nombre completo es requerido';
    if (!email.trim()) errs.email = 'El correo electrónico es requerido';
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = 'Ingrese un correo electrónico válido';
    return errs;
  }

  async function handleSave() {
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setIsSaving(true);
    try {
      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 800));
      
      await updateProfile({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        farm: farm.trim(),
        defaultLocation: location.trim(),
        role: role.trim(),
      });

      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        router.back();
      }, 1200);
    } catch (e) {
      Alert.alert('Error', 'No se pudo guardar la información del perfil.');
    } finally {
      setIsSaving(false);
    }
  }

  function getInitials(name: string) {
    if (!name) return 'GV';
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  if (saveSuccess) {
    return (
      <View style={[styles.successContainer, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 40 }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.successContent}>
          <View style={styles.successIconCircle}>
            <Check size={52} color="#FFFFFF" strokeWidth={2.5} />
          </View>
          <Text style={styles.successTitle}>Perfil guardado</Text>
          <Text style={styles.successSubtitle}>
            Tus datos de usuario fueron actualizados correctamente.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.screen}
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 40,
          flexGrow: 1,
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Stack.Screen options={{ headerShown: false }} />

        {/* Cabecera */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtnRound}>
            <ArrowLeft size={20} color="#000000" />
          </Pressable>
          <Text style={styles.headerTitle}>Editar Perfil</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Sección de Foto de Perfil / Avatar */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatarBig}>
              <Text style={styles.avatarBigText}>{getInitials(fullName)}</Text>
            </View>
            <Pressable
              style={styles.cameraBadge}
              onPress={() => Alert.alert('Actualizar foto', 'Esta función simula la carga de una foto de perfil.')}
            >
              <Camera size={16} color="#FFFFFF" />
            </Pressable>
          </View>
          <Text style={styles.avatarHelp}>Toca la cámara para cambiar foto</Text>
        </View>

        {/* Formulario */}
        <View style={styles.formContainer}>
          {/* Nombre Completo */}
          <View style={styles.inputGroup}>
            <User size={18} color="rgba(15, 15, 16, 0.4)" style={styles.inputIcon} />
            <View style={{ flex: 1 }}>
              <TextField
                label="Nombre Completo"
                value={fullName}
                onChangeText={setFullName}
                error={errors.fullName}
                placeholder="Ej. Carlos Mendoza"
              />
            </View>
          </View>

          {/* Correo Electrónico */}
          <View style={styles.inputGroup}>
            <Mail size={18} color="rgba(15, 15, 16, 0.4)" style={styles.inputIcon} />
            <View style={{ flex: 1 }}>
              <TextField
                label="Correo Electrónico"
                value={email}
                onChangeText={setEmail}
                error={errors.email}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="Ej. carlos.mendoza@geotrack.com"
              />
            </View>
          </View>

          {/* Teléfono */}
          <View style={styles.inputGroup}>
            <Phone size={18} color="rgba(15, 15, 16, 0.4)" style={styles.inputIcon} />
            <View style={{ flex: 1 }}>
              <TextField
                label="Teléfono de Contacto"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                placeholder="Ej. +54 9 11 1234-5678"
              />
            </View>
          </View>

          {/* Puesto / Rol */}
          <View style={styles.inputGroup}>
            <Briefcase size={18} color="rgba(15, 15, 16, 0.4)" style={styles.inputIcon} />
            <View style={{ flex: 1 }}>
              <TextField
                label="Puesto o Cargo"
                value={role}
                onChangeText={setRole}
                placeholder="Ej. Encargado de Campo"
              />
            </View>
          </View>

          {/* Establecimiento Principal */}
          <View style={styles.inputGroup}>
            <Landmark size={18} color="rgba(15, 15, 16, 0.4)" style={styles.inputIcon} />
            <View style={{ flex: 1 }}>
              <TextField
                label="Establecimiento Principal"
                value={farm}
                onChangeText={setFarm}
                placeholder="Ej. El Rodeo Norte"
              />
            </View>
          </View>

          {/* Ubicación Predeterminada */}
          <View style={styles.inputGroup}>
            <MapPin size={18} color="rgba(15, 15, 16, 0.4)" style={styles.inputIcon} />
            <View style={{ flex: 1 }}>
              <TextField
                label="Ubicación Predeterminada"
                value={location}
                onChangeText={setLocation}
                placeholder="Ej. Corrientes, Argentina"
              />
            </View>
          </View>
        </View>

        {/* Acciones */}
        <View style={styles.actionsContainer}>
          <Button
            label={isSaving ? 'Guardando...' : 'Guardar Cambios'}
            onPress={handleSave}
            disabled={isSaving}
            fullWidth
            style={styles.saveBtn}
          />
          <Pressable
            onPress={() => router.back()}
            disabled={isSaving}
            style={styles.cancelBtn}
          >
            <Text style={styles.cancelBtnText}>Cancelar</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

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
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.05)',
  },
  headerTitle: {
    ...typography.bodyL,
    fontWeight: '800',
    color: '#000000',
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 28,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 10,
  },
  avatarBig: {
    width: 96,
    height: 96,
    borderRadius: 24,
    backgroundColor: '#7D491C',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#7D491C',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 3,
  },
  avatarBigText: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  cameraBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#7D491C',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 2,
  },
  avatarHelp: {
    ...typography.bodyS,
    color: 'rgba(15, 15, 16, 0.45)',
    fontWeight: '600',
  },
  formContainer: {
    backgroundColor: '#F2F2F2',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.08)',
    borderRadius: 24,
    padding: 16,
    marginBottom: 28,
  },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  inputIcon: {
    marginTop: 38, // Centered with input box vertically
  },
  actionsContainer: {
    gap: 12,
    alignItems: 'center',
  },
  saveBtn: {
    backgroundColor: '#7D491C',
  },
  cancelBtn: {
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  cancelBtnText: {
    ...typography.bodyM,
    color: 'rgba(15, 15, 16, 0.5)',
    fontWeight: '700',
  },
  successContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  successContent: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  successIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#7D491C',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    shadowColor: '#7D491C',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#000000',
    textAlign: 'center',
    marginBottom: 10,
  },
  successSubtitle: {
    fontSize: 15,
    color: 'rgba(15, 15, 16, 0.6)',
    textAlign: 'center',
    lineHeight: 22,
  },
});
