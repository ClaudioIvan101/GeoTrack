import { useMemo, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { Stack, router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, typography } from '@/constants/colors';
import { Button, ConfirmModal, TextField } from '@/components/ui';
import type { AnimalFormDraft } from '@/types/app.types';
import type { Animal, CategoriaAnimal } from '@/features/rodeo/types/animal.types';
import { EscanerCaravana } from '@/features/rodeo/components/EscanerCaravana';
import { useAppState } from '@/state/AppContext';
import { apiGet } from '@/api/client';

const CATEGORIES: CategoriaAnimal[] = ['Vaca', 'Vaquillona', 'Ternero', 'Toro', 'Novillo'];

type ResolvedDeviceResponse = {
  dispositivo: {
    id: number;
    codigo: string;
    tipo: string;
    fuente_datos: string;
  };
};

export default function NewAnimalScreen() {
  const { addAnimal } = useAppState();
  const [draft, setDraft] = useState<AnimalFormDraft>({
    nombre: '',
    caravana: '',
    categoria: 'Vaca',
    raza: '',
    lote: '',
    pesoKg: '',
    sensorLoRaId: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannerError, setScannerError] = useState('');
  const [scannerLoading, setScannerLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const dirty = useMemo(() => {
    return (
      draft.nombre.trim().length > 0 ||
      draft.caravana.trim().length > 0 ||
      draft.raza.trim().length > 0 ||
      draft.pesoKg.trim().length > 0 ||
      Boolean(draft.dispositivoId)
    );
  }, [draft]);

  function setField<K extends keyof AnimalFormDraft>(key: K, value: AnimalFormDraft[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: '' }));
  }

  function validate() {
    const nextErrors: Record<string, string> = {};
    if (!draft.caravana.trim()) nextErrors.caravana = 'Caravana obligatoria.';
    
    if (draft.pesoKg.trim()) {
      const weight = Number(draft.pesoKg);
      if (Number.isNaN(weight) || weight <= 0) {
        nextErrors.pesoKg = 'Peso invalido.';
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSave() {
    if (!validate()) return;
    setConfirmSaveOpen(true);
  }

  async function resolveQrDevice(rawCode: string) {
    if (scannerLoading) return;
    setScannerError('');
    setScannerLoading(true);

    let token = rawCode.trim();
    try {
      const parsed = JSON.parse(token) as { qr_token?: string; device_code?: string };
      token = parsed.qr_token || parsed.device_code || token;
    } catch {
      // QR simples siguen siendo validos para la demo.
    }

    try {
      const response = await apiGet<ResolvedDeviceResponse>(`/dispositivos/qr/${encodeURIComponent(token)}`);
      setField('sensorLoRaId', response.dispositivo.codigo);
      setField('dispositivoId', response.dispositivo.id);
      setScannerOpen(false);
    } catch {
      setScannerError('No pude resolver este QR contra el backend. Genera uno con php artisan demo:qr SIM-COLLAR-001.');
    } finally {
      setScannerLoading(false);
    }
  }

  async function executeSave() {
    setConfirmSaveOpen(false);
    setSaving(true);
    const animal: Animal = {
      id: `local-${Date.now()}`,
      nombre: draft.nombre.trim(),
      caravana: draft.caravana.trim(),
      categoria: draft.categoria,
      raza: draft.raza.trim(),
      lote: '', // Determinado por telemetría GPS
      pesoKg: draft.pesoKg ? Number(draft.pesoKg) : 0,
      bateria: 100,
      sensorLoRaId: draft.sensorLoRaId.trim() || undefined,
      dispositivoId: draft.dispositivoId,
    };
    try {
      await addAnimal(animal);
      setSuccessOpen(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Registrar animal',
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.background },
          headerBackVisible: false,
          headerLeft: () => (
            <Pressable
              onPress={() => {
                if (dirty) setConfirmCancelOpen(true);
                else {
                  if (router.canGoBack()) router.back();
                  else router.replace('/(tabs)/inventory');
                }
              }}
              style={styles.backBtn}
            >
              <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
            </Pressable>
          ),
        }}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Alta de animal</Text>
        <Text style={styles.subtitle}>Completa la ficha para incluirlo en monitoreo operativo.</Text>

        <TextField label="Nombre del animal" value={draft.nombre} onChangeText={(text) => setField('nombre', text)} error={errors.nombre} />
        <TextField
          label="Caravana"
          value={draft.caravana}
          onChangeText={(text) => setField('caravana', text)}
          error={errors.caravana}
        />
        <Button
          label={draft.dispositivoId ? 'Cambiar collar QR' : 'Vincular collar por QR'}
          variant="outline"
          icon="qrcode-scan"
          onPress={() => setScannerOpen(true)}
          fullWidth
        />
        <Button
          label="Usar collar demo"
          variant="ghost"
          icon="tag-outline"
          onPress={() => void resolveQrDevice('SIM-COLLAR-001')}
          fullWidth
        />
        {draft.dispositivoId ? (
          <View style={styles.deviceResolved}>
            <MaterialCommunityIcons name="check-circle" size={18} color={colors.success} />
            <Text style={styles.deviceResolvedText}>Collar vinculado: {draft.sensorLoRaId}</Text>
          </View>
        ) : (
          <Text style={styles.qrHint}>Opcional para cargar ficha, necesario para transmitir ubicacion con el celular.</Text>
        )}

        <View style={styles.categoryWrap}>
          <Text style={styles.categoryLabel}>Categoria</Text>
          <View style={styles.categoryRow}>
            {CATEGORIES.map((category) => {
              const selected = draft.categoria === category;
              return (
                <Button
                  key={category}
                  label={category}
                  variant={selected ? 'solid' : 'outline'}
                  onPress={() => setField('categoria', category)}
                  style={styles.categoryButton}
                />
              );
            })}
          </View>
        </View>

        <TextField label="Raza" value={draft.raza} onChangeText={(text) => setField('raza', text)} error={errors.raza} />
        <TextField label="Peso (kg) (Opcional)" value={draft.pesoKg} onChangeText={(text) => setField('pesoKg', text)} keyboardType="numeric" error={errors.pesoKg} />

        <View style={styles.actions}>
          <Button label={saving ? 'Guardando...' : 'Guardar registro'} icon="check" onPress={handleSave} />
          <Button
            label="Cancelar"
            variant="ghost"
            onPress={() => {
              if (dirty) setConfirmCancelOpen(true);
              else {
                if (router.canGoBack()) router.back();
                else router.replace('/(tabs)/inventory');
              }
            }}
          />
        </View>
      </ScrollView>

      <ConfirmModal
        visible={confirmCancelOpen}
        title="Descartar cambios"
        description="Perderás los datos cargados en este formulario."
        confirmLabel="Descartar"
        cancelLabel="Seguir editando"
        tone="danger"
        onCancel={() => setConfirmCancelOpen(false)}
        onConfirm={() => {
          setConfirmCancelOpen(false);
          if (router.canGoBack()) router.back();
          else router.replace('/(tabs)/inventory');
        }}
      />

      <ConfirmModal
        visible={confirmSaveOpen}
        title="Guardar cambios"
        description="¿Seguro que deseas guardar los cambios del animal?"
        confirmLabel="Guardar"
        cancelLabel="Cancelar"
        onCancel={() => setConfirmSaveOpen(false)}
        onConfirm={executeSave}
      />

      <ConfirmModal
        visible={successOpen}
        title="Guardado"
        description="La ficha se guardó correctamente y ya aparece en el listado."
        confirmLabel="Ir al listado"
        onCancel={() => {
          setSuccessOpen(false);
          router.replace('/(tabs)/inventory');
        }}
        onConfirm={() => {
          setSuccessOpen(false);
          router.replace('/(tabs)/inventory');
        }}
      />

      <Modal visible={scannerOpen} animationType="slide" onRequestClose={() => setScannerOpen(false)}>
        <View style={styles.scannerWrap}>
          <EscanerCaravana onDetected={(code) => void resolveQrDevice(code)} onCancel={() => setScannerOpen(false)} />
          {scannerLoading ? <Text style={styles.scannerStatus}>Resolviendo collar...</Text> : null}
          {scannerError ? <Text style={styles.scannerError}>{scannerError}</Text> : null}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  title: {
    ...typography.titleL,
    color: colors.text,
  },
  subtitle: {
    ...typography.bodyM,
    color: colors.textMuted,
    marginBottom: spacing.lg,
    marginTop: spacing.xs,
  },
  categoryWrap: {
    marginBottom: spacing.md,
  },
  categoryLabel: {
    ...typography.bodyS,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  categoryButton: {
    minWidth: 90,
    flexGrow: 0,
    flexShrink: 1,
  },
  actions: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  deviceResolved: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.md,
    marginTop: spacing.sm,
    padding: spacing.md,
  },
  deviceResolvedText: {
    ...typography.bodyS,
    color: colors.text,
    flex: 1,
  },
  scannerWrap: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scannerError: {
    ...typography.bodyS,
    backgroundColor: colors.surface,
    color: colors.alert,
    padding: spacing.md,
  },
  scannerStatus: {
    ...typography.bodyS,
    backgroundColor: colors.surface,
    color: colors.primary,
    padding: spacing.md,
  },
  qrHint: {
    ...typography.bodyS,
    color: colors.textMuted,
    marginBottom: spacing.md,
    marginTop: spacing.xs,
  },
});
