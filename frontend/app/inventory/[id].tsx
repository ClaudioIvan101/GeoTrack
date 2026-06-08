import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, typography } from '@/constants/colors';
import { Badge, Button, ConfirmModal, TextField } from '@/components/ui';
import { useAppState } from '@/state/AppContext';
import { MobileTelemetryControl } from '@/features/simulation/components/MobileTelemetryControl';

export default function AnimalDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { animals, updateAnimal, deleteAnimal } = useAppState();
  const animal = useMemo(() => animals.find((item) => item.id === id), [animals, id]);

  const [editing, setEditing] = useState(false);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);
  const [draftName, setDraftName] = useState(animal?.nombre ?? '');
  const [draftLot, setDraftLot] = useState(animal?.lote ?? '');
  const [draftWeight, setDraftWeight] = useState(String(animal?.pesoKg ?? ''));

  const dirty = useMemo(() => {
    return (
      draftName.trim() !== (animal?.nombre ?? '') ||
      draftLot.trim() !== (animal?.lote ?? '') ||
      draftWeight.trim() !== String(animal?.pesoKg ?? '')
    );
  }, [draftName, draftLot, draftWeight, animal]);

  if (!animal) {
    return (
      <View style={styles.center}>
        <Text style={styles.missingTitle}>Animal no encontrado</Text>
        <Button label="Volver" onPress={() => router.back()} />
      </View>
    );
  }

  const batteryColor = animal.bateria < 20 ? colors.alert : animal.bateria < 60 ? colors.warning : colors.success;

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Detalle del animal',
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.background },
          headerBackVisible: false,
          headerLeft: () => (
            <Pressable
              onPress={() => {
                if (editing) {
                  if (dirty) setConfirmCancelOpen(true);
                  else setEditing(false);
                } else {
                  router.back();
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
        <Text style={styles.title}>{animal.nombre}</Text>
        <Text style={styles.subtitle}>{animal.caravana}</Text>
        <Badge label={`${animal.bateria}% bateria`} color={batteryColor} icon="battery" />

        {editing ? (
          <View style={styles.editWrap}>
            <TextField label="Nombre" value={draftName} onChangeText={setDraftName} />
            <TextField label="Lote" value={draftLot} onChangeText={setDraftLot} />
            <TextField label="Peso (kg)" value={draftWeight} onChangeText={setDraftWeight} keyboardType="numeric" />
          </View>
        ) : (
          <View style={styles.dataWrap}>
            <Item label="Categoria" value={animal.categoria} />
            <Item label="Raza" value={animal.raza} />
            <Item label="Lote" value={animal.lote} />
            <Item label="Peso" value={`${animal.pesoKg} kg`} />
            <Item label="Sensor LoRa" value={animal.sensorLoRaId ?? 'Sin sensor vinculado'} />
          </View>
        )}

        {!editing && animal.sensorLoRaId ? <MobileTelemetryControl deviceCode={animal.sensorLoRaId} /> : null}

        <View style={styles.actions}>
          {!editing ? (
            <>
              <Button label="Editar datos" icon="pencil-outline" onPress={() => setEditing(true)} />
              <Button label="Ver en mapa" variant="outline" icon="map-marker-outline" onPress={() => router.push('/map' as any)} />
              <Button label="Eliminar animal" color="danger" variant="ghost" icon="delete-outline" onPress={() => setConfirmDeleteOpen(true)} />
            </>
          ) : (
            <>
              <Button label="Guardar cambios" icon="content-save-outline" onPress={() => setConfirmSaveOpen(true)} />
              <Button label="Cancelar" variant="ghost" onPress={() => setEditing(false)} />
            </>
          )}
        </View>
      </ScrollView>

      <ConfirmModal
        visible={confirmCancelOpen}
        title="Descartar cambios"
        description="Perderás las modificaciones realizadas en este animal."
        confirmLabel="Descartar"
        cancelLabel="Seguir editando"
        tone="danger"
        onCancel={() => setConfirmCancelOpen(false)}
        onConfirm={() => {
          setConfirmCancelOpen(false);
          setEditing(false);
        }}
      />

      <ConfirmModal
        visible={confirmDeleteOpen}
        title="Eliminar animal"
        description="Esta accion no se puede deshacer."
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
        tone="danger"
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={() => {
          setConfirmDeleteOpen(false);
          void deleteAnimal(animal.id).then(() => router.replace('/(tabs)/inventory'));
        }}
      />

      <ConfirmModal
        visible={confirmSaveOpen}
        title="Guardar cambios"
        description="Se actualizara la ficha del animal."
        confirmLabel="Guardar"
        cancelLabel="Revisar"
        onCancel={() => setConfirmSaveOpen(false)}
        onConfirm={() => {
          setConfirmSaveOpen(false);
          void updateAnimal(animal.id, {
            nombre: draftName.trim() || animal.nombre,
            lote: draftLot.trim() || animal.lote,
            pesoKg: Number(draftWeight) || animal.pesoKg,
          }).then(() => setEditing(false));
        }}
      />
    </View>
  );
}

function Item({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.dataItem}>
      <Text style={styles.dataLabel}>{label}</Text>
      <Text style={styles.dataValue}>{value}</Text>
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
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  missingTitle: {
    ...typography.titleM,
    color: colors.text,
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
    marginBottom: spacing.sm,
  },
  dataWrap: {
    marginTop: spacing.lg,
    borderWidth: 1,
    borderColor: `${colors.border}66`,
    borderRadius: 20,
    padding: spacing.md,
    gap: spacing.sm,
    backgroundColor: colors.surface,
  },
  dataItem: {
    borderBottomWidth: 1,
    borderBottomColor: `${colors.border}44`,
    paddingBottom: spacing.sm,
  },
  dataLabel: {
    ...typography.bodyS,
    color: colors.textMuted,
  },
  dataValue: {
    ...typography.bodyL,
    color: colors.text,
    marginTop: spacing.xxs,
    fontWeight: '700',
  },
  actions: {
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  editWrap: {
    marginTop: spacing.lg,
  },
});
