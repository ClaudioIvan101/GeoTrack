import { ChevronDown, MapPin } from 'lucide-react-native';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, radius, shadow, spacing } from '@/constants/colors';

interface LocationSelectorProps {
  label: string;
  onPress?: () => void;
}

export function LocationSelector({ label, onPress }: LocationSelectorProps) {
  return (
    <Pressable style={styles.selector} onPress={onPress}>
      <MapPin size={20} color={colors.primary} strokeWidth={2} />
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
      <ChevronDown size={20} color={colors.textMuted} strokeWidth={2} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  selector: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    marginRight: spacing.md,
    ...shadow.card,
  },
  label: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
});
