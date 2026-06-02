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

const CATEGORIES: CategoriaAnimal[] = ['Vaca', 'Vaquillona', 'Ternero', 'Toro', 'Novillo'];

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

  const dirty = useMemo(() => {
    return (
      draft.nombre.trim().length > 0 ||
      draft.caravana.trim().length > 0 ||
      draft.raza.trim().length > 0 ||
      draft.lote.trim().length > 0 ||
      draft.pesoKg.trim().length > 0 ||
      draft.sensorLoRaId.trim().length > 0
    );
  }, [draft]);

  function setField<K extends keyof AnimalFormDraft>(key: K, value: AnimalFormDraft[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: '' }));
  }

  function validate() {
    const nextErrors: Record<string, string> = {};
    if (!draft.nombre.trim()) nextErrors.nombre = 'Nombre obligatorio.';
    if (!draft.caravana.trim()) nextErrors.caravana = 'Caravana obligatoria.';
    if (!draft.raza.trim()) nextErrors.raza = 'Raza obligatoria.';
    if (!draft.lote.trim()) nextErrors.lote = 'Lote obligatorio.';
    const weight = Number(draft.pesoKg);
    if (!draft.pesoKg.trim() || Number.isNaN(weight) || weight <= 0) nextErrors.pesoKg = 'Peso invalido.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSave() {
    if (!validate()) return;
    setConfirmSaveOpen(true);
  }

  function executeSave() {
    setConfirmSaveOpen(false);
    const animal: Animal = {
      id: `local-${Date.now()}`,
      nombre: draft.nombre.trim(),
      caravana: draft.caravana.trim(),
      categoria: draft.categoria,
      raza: draft.raza.trim(),
      lote: draft.lote.trim(),
      pesoKg: Number(draft.pesoKg),
      bateria: 100,
      sensorLoRaId: draft.sensorLoRaId.trim() || undefined,
    };
    void addAnimal(animal);
    setSuccessOpen(true);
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
                else router.back();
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
          label="Caravana / ID collar"
          value={draft.caravana}
          onChangeText={(text) => setField('caravana', text)}
          error={errors.caravana}
        />
        <Button label="Escanear QR" variant="outline" icon="qrcode-scan" onPress={() => setScannerOpen(true)} fullWidth />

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
        <TextField label="Lote" value={draft.lote} onChangeText={(text) => setField('lote', text)} error={errors.lote} />
        <TextField label="Peso (kg)" value={draft.pesoKg} onChangeText={(text) => setField('pesoKg', text)} keyboardType="numeric" error={errors.pesoKg} />
        <TextField
          label="Sensor LoRa ID (opcional)"
          value={draft.sensorLoRaId}
          onChangeText={(text) => setField('sensorLoRaId', text)}
        />

        <View style={styles.actions}>
          <Button label="Guardar registro" icon="check" onPress={handleSave} />
          <Button
            label="Cancelar"
            variant="ghost"
            onPress={() => {
              if (dirty) setConfirmCancelOpen(true);
              else router.back();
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
          router.back();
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
        showCancel={false}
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
        <EscanerCaravana
          onDetected={(code) => {
            setField('caravana', code);
            setScannerOpen(false);
          }}
          onCancel={() => setScannerOpen(false)}
        />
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
});
