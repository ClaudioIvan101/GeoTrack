import React from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, radius, shadow } from '@/constants/colors';

interface CriticalAlertBannerProps {
  alerta: {
    mensaje: string;
    tipo: 'peligro' | 'advertencia';
  };
}

export const CriticalAlertBanner = ({ alerta }: CriticalAlertBannerProps) => {
  return (
    <View style={styles.container}>
      <View style={[
        styles.banner,
        alerta.tipo === 'peligro' ? styles.peligro : styles.advertencia
      ]}>
        <MaterialCommunityIcons 
          name={alerta.tipo === 'peligro' ? 'alert-octagon' : 'alert'} 
          size={20} 
          color={colors.white} 
        />
        <Text style={styles.text}>{alerta.mensaje}</Text>
        <Pressable style={styles.closeBtn}>
          <MaterialCommunityIcons name="close" size={16} color={colors.white} />
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    left: spacing.lg,
    right: spacing.lg,
    zIndex: 10,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.md,
    ...shadow.card,
  },
  peligro: {
    backgroundColor: colors.alert,
  },
  advertencia: {
    backgroundColor: colors.warning,
  },
  text: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
    marginLeft: spacing.sm,
  },
  closeBtn: {
    padding: 2,
  }
});
