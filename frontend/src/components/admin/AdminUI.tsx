import type { ComponentProps, ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, Modal, type TextInputProps } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { colors, radius, shadow, spacing, typography } from '@/constants/colors';

export type AdminIcon = ComponentProps<typeof MaterialCommunityIcons>['name'];

export const adminTheme = {
  page: '#FBF8F1',
  card: '#FFFFFF',
  muted: '#F7F1E8',
  ink: '#101612',
  sub: 'rgba(16, 22, 18, 0.58)',
  border: 'rgba(125, 73, 28, 0.12)',
  line: 'rgba(125, 73, 28, 0.10)',
  primary: colors.primary,
  primarySoft: 'rgba(125, 73, 28, 0.10)',
};

type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'primary';

const TONES: Record<Tone, { fg: string; bg: string; border: string }> = {
  neutral: { fg: 'rgba(16, 22, 18, 0.66)', bg: '#F7F1E8', border: 'rgba(125, 73, 28, 0.12)' },
  success: { fg: colors.success, bg: colors.successSoft, border: 'rgba(22, 101, 52, 0.14)' },
  warning: { fg: colors.warning, bg: colors.warningSoft, border: colors.warningBorder },
  danger: { fg: colors.alert, bg: colors.alertSoft, border: colors.alertBorder },
  info: { fg: colors.info, bg: colors.infoSoft, border: colors.infoBorder },
  primary: { fg: colors.primary, bg: 'rgba(125, 73, 28, 0.10)', border: 'rgba(125, 73, 28, 0.16)' },
};

export function toneForStatus(status: string): Tone {
  if (status.includes('activa') || status === 'activo') return 'success';
  if (status.includes('pendiente')) return 'warning';
  if (status.includes('inactiva') || status === 'inactivo') return 'danger';
  return 'neutral';
}

export function AdminPage({ children }: { children: ReactNode }) {
  return <View style={styles.page}>{children}</View>;
}

export function AdminHeader({
  title,
  subtitle,
  onBack,
  action,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  action?: { icon: AdminIcon; label?: string; onPress: () => void };
}) {
  return (
    <View style={styles.header}>
      {onBack ? (
        <Pressable style={styles.iconButton} onPress={onBack}>
          <MaterialCommunityIcons name="arrow-left" size={22} color={adminTheme.ink} />
        </Pressable>
      ) : null}
      <View style={styles.headerText}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {action ? (
        <Pressable style={action.label ? styles.headerActionWide : styles.headerAction} onPress={action.onPress}>
          <MaterialCommunityIcons name={action.icon} size={20} color="#FFFFFF" />
          {action.label ? <Text style={styles.headerActionText}>{action.label}</Text> : null}
        </Pressable>
      ) : null}
    </View>
  );
}

export function AdminScroll({ children, bottom = 36 }: { children: ReactNode; bottom?: number }) {
  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingBottom: bottom }]} showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  );
}

export function AdminCard({ children, style }: { children: ReactNode; style?: object }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function AdminBadge({ label, tone = 'neutral' }: { label: string; tone?: Tone }) {
  const cfg = TONES[tone];
  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg, borderColor: cfg.border }]}>
      <View style={[styles.badgeDot, { backgroundColor: cfg.fg }]} />
      <Text style={[styles.badgeText, { color: cfg.fg }]}>{label}</Text>
    </View>
  );
}

export function AdminSearch({ value, onChangeText, placeholder }: Pick<TextInputProps, 'value' | 'onChangeText' | 'placeholder'>) {
  return (
    <View style={styles.search}>
      <MaterialCommunityIcons name="magnify" size={20} color={adminTheme.sub} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="rgba(16, 22, 18, 0.38)"
        style={styles.searchInput}
      />
    </View>
  );
}

export function AdminChip<T extends string>({
  label,
  value,
  selected,
  onPress,
}: {
  label: string;
  value: T;
  selected: boolean;
  onPress: (value: T) => void;
}) {
  return (
    <Pressable style={[styles.chip, selected && styles.chipActive]} onPress={() => onPress(value)}>
      <Text style={[styles.chipText, selected && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

export function AdminMetric({
  icon,
  label,
  value,
  helper,
  tone = 'primary',
}: {
  icon: AdminIcon;
  label: string;
  value: string | number;
  helper: string;
  tone?: Tone;
}) {
  const cfg = TONES[tone];
  return (
    <View style={[styles.metricCard, { borderLeftColor: cfg.fg, borderRightColor: cfg.fg }]}>
      <View style={styles.metricTop}>
        <MaterialCommunityIcons name={icon} size={22} color={cfg.fg} />
        <Text style={styles.metricLabel}>{label}</Text>
        <Text style={[styles.metricValue, { color: cfg.fg }]}>{value}</Text>
      </View>
      <Text style={styles.metricHelper}>{helper}</Text>
    </View>
  );
}

export function SectionHeader({ icon, title, action }: { icon: AdminIcon; title: string; action?: ReactNode }) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionTitleRow}>
        <View style={styles.sectionIcon}>
          <MaterialCommunityIcons name={icon} size={17} color={colors.primary} />
        </View>
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {action}
    </View>
  );
}

export function Field({
  label,
  icon,
  ...props
}: { label: string; icon?: AdminIcon } & TextInputProps) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.inputBox}>
        {icon ? <MaterialCommunityIcons name={icon} size={19} color={adminTheme.primary} /> : null}
        <TextInput
          {...props}
          placeholderTextColor="rgba(16, 22, 18, 0.38)"
          style={[styles.input, props.style]}
        />
      </View>
    </View>
  );
}

export function AdminPrimaryButton({
  icon,
  label,
  onPress,
  tone = 'primary',
}: {
  icon: AdminIcon;
  label: string;
  onPress: () => void;
  tone?: 'primary' | 'danger' | 'success';
}) {
  const bg = tone === 'danger' ? colors.alert : tone === 'success' ? colors.success : colors.primary;
  return (
    <Pressable style={[styles.primaryButton, { backgroundColor: bg }]} onPress={onPress}>
      <MaterialCommunityIcons name={icon} size={20} color="#FFFFFF" />
      <Text style={styles.primaryButtonText}>{label}</Text>
    </Pressable>
  );
}

export function EmptyState({ icon, title, text }: { icon: AdminIcon; title: string; text: string }) {
  return (
    <AdminCard style={styles.empty}>
      <MaterialCommunityIcons name={icon} size={26} color={colors.primary} />
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyText}>{text}</Text>
    </AdminCard>
  );
}

export function AdminAlert({
  visible,
  title,
  message,
  buttons,
}: {
  visible: boolean;
  title: string;
  message: string;
  buttons: Array<{ text: string; style?: 'cancel' | 'destructive' | 'default'; onPress: () => void }>;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.alertOverlay}>
        <View style={styles.alertBox}>
          <Text style={styles.alertTitle}>{title}</Text>
          <Text style={styles.alertMessage}>{message}</Text>
          <View style={styles.alertButtonRow}>
            {buttons.map((btn, idx) => {
              const isDestructive = btn.style === 'destructive';
              const isCancel = btn.style === 'cancel';
              return (
                <Pressable
                  key={idx}
                  style={[
                    styles.alertButton,
                    isDestructive && styles.alertButtonDestructive,
                    isCancel && styles.alertButtonCancel,
                    { flex: 1 }
                  ]}
                  onPress={btn.onPress}
                >
                  <Text
                    style={[
                      styles.alertButtonText,
                      isDestructive && styles.alertButtonTextDestructive,
                      isCancel && styles.alertButtonTextCancel
                    ]}
                  >
                    {btn.text}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: adminTheme.page,
  },
  header: {
    alignItems: 'center',
    borderBottomColor: adminTheme.line,
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  iconButton: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderColor: adminTheme.border,
    borderRadius: radius.md,
    borderWidth: 1,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  headerText: {
    flex: 1,
  },
  title: {
    color: adminTheme.ink,
    fontSize: 24,
    fontWeight: '900',
  },
  subtitle: {
    color: adminTheme.sub,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 3,
  },
  headerAction: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    height: 44,
    justifyContent: 'center',
    width: 44,
    ...shadow.card,
  },
  headerActionWide: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    flexDirection: 'row',
    gap: spacing.xs,
    minHeight: 44,
    paddingHorizontal: spacing.md,
    ...shadow.card,
  },
  headerActionText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },
  content: {
    padding: spacing.lg,
  },
  card: {
    backgroundColor: adminTheme.card,
    borderColor: adminTheme.border,
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.lg,
    ...shadow.card,
  },
  badge: {
    alignItems: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  badgeDot: {
    borderRadius: 4,
    height: 8,
    width: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '900',
  },
  search: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderColor: adminTheme.border,
    borderRadius: radius.lg,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    height: 52,
    marginBottom: spacing.md,
    paddingHorizontal: spacing.md,
  },
  searchInput: {
    color: adminTheme.ink,
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
  },
  chip: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderColor: adminTheme.border,
    borderRadius: radius.full,
    borderWidth: 1,
    height: 38,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  chipActive: {
    backgroundColor: adminTheme.primarySoft,
    borderColor: 'rgba(125, 73, 28, 0.24)',
  },
  chipText: {
    color: adminTheme.sub,
    fontSize: 12,
    fontWeight: '900',
  },
  chipTextActive: {
    color: colors.primary,
  },
  metricCard: {
    backgroundColor: adminTheme.card,
    borderLeftWidth: 4,
    borderRightWidth: 4,
    borderRadius: radius.lg,
    flex: 1,
    minWidth: '47%',
    padding: spacing.md,
  },
  metricTop: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  metricValue: {
    fontSize: 26,
    fontWeight: '900',
  },
  metricLabel: {
    color: adminTheme.ink,
    flex: 1,
    fontSize: 13,
    fontWeight: '800',
  },
  metricHelper: {
    color: adminTheme.sub,
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 30,
    marginTop: 6,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    marginTop: spacing.lg,
  },
  sectionTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  sectionIcon: {
    alignItems: 'center',
    backgroundColor: adminTheme.primarySoft,
    borderRadius: radius.sm,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  sectionTitle: {
    color: adminTheme.ink,
    fontSize: 16,
    fontWeight: '900',
  },
  fieldWrap: {
    marginBottom: spacing.md,
  },
  fieldLabel: {
    ...typography.bodyS,
    color: adminTheme.sub,
    fontWeight: '800',
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
  },
  inputBox: {
    alignItems: 'center',
    backgroundColor: adminTheme.muted,
    borderColor: adminTheme.border,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: 52,
    paddingHorizontal: spacing.md,
  },
  input: {
    color: adminTheme.ink,
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
  },
  primaryButton: {
    alignItems: 'center',
    borderRadius: radius.md,
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'center',
    minHeight: 52,
    paddingHorizontal: spacing.lg,
    ...shadow.card,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },
  empty: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xl,
  },
  emptyTitle: {
    color: adminTheme.ink,
    fontSize: 16,
    fontWeight: '900',
  },
  emptyText: {
    color: adminTheme.sub,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  alertOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  alertBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.lg,
    width: '100%',
    maxWidth: 320,
    elevation: 5,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  alertTitle: {
    color: adminTheme.ink,
    fontSize: 18,
    fontWeight: '900',
    marginBottom: spacing.xs,
  },
  alertMessage: {
    color: adminTheme.sub,
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
    marginBottom: spacing.lg,
  },
  alertButtonRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  alertButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    justifyContent: 'center',
  },
  alertButtonDestructive: {
    backgroundColor: colors.alert,
  },
  alertButtonCancel: {
    backgroundColor: '#F5F5F7',
  },
  alertButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  alertButtonTextDestructive: {
    color: '#FFFFFF',
  },
  alertButtonTextCancel: {
    color: adminTheme.sub,
  },
});
