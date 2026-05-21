import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/constants/colors';

interface StatCardProps {
  etiqueta: string;
  valor: string | number;
  cargando?: boolean;
  acento?: 'default' | 'alerta';
}

export function StatCard({ etiqueta, valor, cargando, acento = 'default' }: StatCardProps) {
  return (
    <View style={[styles.card, acento === 'alerta' && styles.cardAlerta]}>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
      {cargando ? (
        <ActivityIndicator color={colors.wheatGold} size="small" />
      ) : (
        <Text style={[styles.valor, acento === 'alerta' && styles.valorAlerta]}>{valor}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: colors.softCharcoalLight,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardAlerta: {
    borderColor: colors.dustyCrimson,
  },
  etiqueta: {
    color: colors.sageMist,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  valor: {
    color: colors.alabaster,
    fontSize: 28,
    fontWeight: '700',
  },
  valorAlerta: {
    color: colors.dustyCrimson,
  },
});
