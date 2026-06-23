import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Alerta } from '../types/alerta.types';
import { colors, radius, spacing, shadow } from '@/constants/colors';
import { Button } from '@/components/ui/Button';

interface AlertCardProps {
  alerta: Alerta;
}

const cardStyles = {
  perimetro: {
    bg: colors.alertSoft,
    icon: 'shield-alert-outline',
    iconColor: colors.alert,
  },
  bateria: {
    bg: colors.warningSoft,
    icon: 'battery-alert-variant-outline',
    iconColor: colors.warning,
  },
  veterinaria: {
    bg: colors.infoSoft,
    icon: 'medical-bag',
    iconColor: colors.info,
  },
  geocerca: {
    bg: colors.alertSoft,
    icon: 'map-marker-alert-outline',
    iconColor: colors.alert,
  },
  sensor: {
    bg: colors.warningSoft,
    icon: 'access-point-alert',
    iconColor: colors.warning,
  },
};

export const AlertCard = ({ alerta }: AlertCardProps) => {
  const styles = cardStyles[alerta.tipo];

  return (
    <View style={[card.container, { backgroundColor: styles.bg }]}>
      <View style={card.header}>
        <View style={[card.iconContainer, { backgroundColor: styles.iconColor+'20'}]}>
          <MaterialCommunityIcons name={styles.icon as any} size={24} color={styles.iconColor} />
        </View>
        <View style={card.titleContainer}>
          <Text style={card.title}>{alerta.titulo}</Text>
          <Text style={card.animalId}>{alerta.animalId}</Text>
        </View>
        {!alerta.leida && <View style={card.unreadDot} />}
      </View>
      <Text style={card.description}>{alerta.descripcion}</Text>
      <View style={card.footer}>
        {alerta.tipo === 'perimetro' && (
          <View style={card.actions}>
            <Button label="Ver en mapa" icon="map-marker" />
            <Button label="Ver detalles" variant="ghost" iconRight="arrow-right" />
          </View>
        )}
        <Text style={card.timestamp}>{alerta.timestamp}</Text>
      </View>
    </View>
  );
};

const card = StyleSheet.create({
  container: {
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadow.card,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  animalId: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.alert,
    marginLeft: spacing.sm,
  },
  description: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
    marginBottom: spacing.md,
    marginLeft: 56, // alinear con el título
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginLeft: 56, // alinear con el título
  },
  timestamp: {
    fontSize: 12,
    color: colors.textMuted,
    position: 'absolute',
    right: 0,
    bottom: 0,
  },
});
