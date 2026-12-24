import { useState } from 'react';
import { Platform, TextInput, StyleSheet, type TextInputProps } from 'react-native';
import { useAppTheme } from '@hooks/useAppTheme';
import { Colors, Typography, Spacing, Radius } from '@constants/theme';

// En web, el navegador dibuja su propio recuadro al enfocar un campo: se anula y se
// reemplaza por un resaltado con el celeste de la app (en el celular no hay recuadro)
const NO_OUTLINE: any = Platform.OS === 'web' ? { outlineStyle: 'none', outlineWidth: 0 } : {};

export const FocusInput = ({ style, onFocus, onBlur, ...rest }: TextInputProps) => {
  const { colors } = useAppTheme();
  const [focused, setFocused] = useState(false);
  const accent = colors.brand.secondary;

  return (
    <TextInput
      placeholderTextColor={Colors.dark.icon}
      {...rest}
      onFocus={(e) => { setFocused(true); onFocus?.(e); }}
      onBlur={(e) => { setFocused(false); onBlur?.(e); }}
      style={[
        styles.base,
        style,
        NO_OUTLINE,
        focused && { borderColor: `${accent}99`, backgroundColor: `${accent}14` },
      ]}
    />
  );
};

const styles = StyleSheet.create({
  base: {
    backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: Radius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    color: Colors.dark.text, fontSize: Typography.sizes.sm,
  },
});