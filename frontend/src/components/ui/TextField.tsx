import { useState } from 'react';
import { StyleSheet, Text, TextInput, type TextInputProps, View } from 'react-native';
import { colors, radius, spacing, typography } from '@/constants/colors';

interface TextFieldProps extends TextInputProps {
  label: string;
  error?: string;
}

export function TextField({ label, error, style, ...props }: TextFieldProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[
          styles.input,
          error && styles.inputError,
          isFocused && styles.inputFocused,
          style
        ]}
        placeholderTextColor="rgba(15, 15, 16, 0.4)"
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        {...props}
      />
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: spacing.md,
  },
  label: {
    ...typography.bodyS,
    color: 'rgba(15, 15, 16, 0.6)',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.xs,
  },
  input: {
    minHeight: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.1)',
    backgroundColor: '#F2F2F2',
    paddingHorizontal: spacing.lg,
    ...typography.bodyM,
    color: '#000000',
  },
  inputFocused: {
    borderColor: 'rgba(125, 73, 28, 0.5)',
  },
  inputError: {
    borderWidth: 2,
    borderColor: '#D32F2F',
  },
  error: {
    ...typography.bodyS,
    color: '#D32F2F',
    fontWeight: '500',
    marginTop: spacing.xs,
  },
});
