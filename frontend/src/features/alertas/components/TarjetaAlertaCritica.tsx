import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/constants/colors';
import type { AlertaRural } from '../types/alerta.types';

interface TarjetaAlertaCriticaProps {
  alerta: AlertaRural;
}

export function TarjetaAlertaCritica({ alerta }: TarjetaAlertaCriticaProps) {
  const esCritica = alerta.severidad === 'critica';

  return (
    <View style={[styles.card, esCritica && styles.cardCritica]}>
      <View style={styles.cabecera}>
        <Text style={[styles.tipo, esCritica && styles.tipoCritica]}>{alerta.tipo}</Text>
        <Text style={styles.fecha}>{formatearFecha(alerta.timestamp)}</Text>
      </View>
      <Text style={[styles.titulo, esCritica && styles.tituloCritica]}>{alerta.titulo}</Text>
      <Text style={styles.mensaje}>{alerta.mensaje}</Text>
      {alerta.animalCaravana && (
        <Text style={styles.caravana}>Caravana {alerta.animalCaravana}</Text>
      )}
    </View>
  );
}

function formatearFecha(iso: string) {
  return new Date(iso).toLocaleString('es-AR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.softCharcoalLight,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardCritica: {
    borderColor: colors.dustyCrimson,
    backgroundColor: colors.dustyCrimsonMuted,
  },
  cabecera: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  tipo: {
    color: colors.sageMist,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  tipoCritica: { color: colors.alabaster },
  fecha: { color: colors.sageMist, fontSize: 11 },
  titulo: { color: colors.alabaster, fontSize: 17, fontWeight: '700' },
  tituloCritica: { color: colors.alabaster },
  mensaje: { color: colors.sageMist, fontSize: 14, marginTop: 6, lineHeight: 20 },
  caravana: { color: colors.wheatGold, fontSize: 12, marginTop: 10, fontWeight: '600' },
});
