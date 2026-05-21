import { ChevronRight } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/constants/colors';

export type ActivityTone = 'alert' | 'warning' | 'info';

export interface ActivityEntry {
  id: string;
  title: string;
  subtitle: string;
  tone: ActivityTone;
  icon: LucideIcon;
}

interface ActivityItemProps extends ActivityEntry {
  onPress?: () => void;
}

const toneStyles: Record<
  ActivityTone,
  { bg: string; border: string; subtitle: string }
> = {
  alert: {
    bg: colors.alertSoft,
    border: colors.alertBorder,
    subtitle: colors.alert,
  },
  warning: {
    bg: colors.warningSoft,
    border: colors.warningBorder,
    subtitle: colors.warning,
  },
  info: {
    bg: colors.infoSoft,
    border: colors.infoBorder,
    subtitle: colors.info,
  },
};

export function ActivityItem({ title, subtitle, tone, icon: Icon, onPress }: ActivityItemProps) {
  const palette = toneStyles[tone];

  return (
    <Pressable
      style={[styles.card, { backgroundColor: palette.bg, borderColor: palette.border }]}
      onPress={onPress}
    >
      <View style={styles.iconWrap}>
        <Icon size={22} color={colors.text} strokeWidth={2} />
      </View>
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        <Text style={[styles.subtitle, { color: palette.subtitle }]}>{subtitle}</Text>
      </View>
      <ChevronRight size={20} color={colors.textMuted} strokeWidth={2} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: spacing.sm,
  },
  iconWrap: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1 },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    lineHeight: 20,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: spacing.xs,
  },
});
