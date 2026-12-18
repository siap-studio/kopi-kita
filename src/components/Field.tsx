import { useState } from 'react';
import { StyleSheet, TextInput, TextInputProps, View } from 'react-native';
import { colors, fonts, radius, space } from '../lib/theme';
import { Txt } from './ui';

export function Field({ label, error, hint, multiline, ...input }: TextInputProps & { label: string; error?: string; hint?: string }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.wrap}>
      <Txt variant="label" style={{ color: colors.ink }}>{label}</Txt>
      <TextInput
        {...input}
        multiline={multiline}
        accessibilityLabel={label}
        placeholderTextColor={colors.faint}
        onFocus={(e) => { setFocused(true); input.onFocus?.(e); }}
        onBlur={(e) => { setFocused(false); input.onBlur?.(e); }}
        style={[styles.input, multiline && styles.multi, focused && styles.focused, !!error && styles.errored]}
      />
      {error ? <Txt variant="caption" style={{ color: colors.chili }}>{error}</Txt> : hint ? <Txt variant="caption">{hint}</Txt> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  input: { fontFamily: fonts.regular, fontSize: 15, color: colors.ink, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, paddingHorizontal: space.md, height: 50, outlineStyle: 'none' } as object,
  multi: { height: 84, paddingTop: space.md, textAlignVertical: 'top' },
  focused: { borderColor: colors.brand, borderWidth: 1.5 },
  errored: { borderColor: colors.chili },
});
