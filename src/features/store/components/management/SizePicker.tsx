import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useAppTheme } from '@hooks/useAppTheme';
import { Colors, Typography, Spacing, Radius } from '@constants/theme';
import type { SizePreset } from '@/types/store';

const OPTIONS: { id: SizePreset; label: string }[] = [
  { id: 'sm', label: 'Chico' },
  { id: 'md', label: 'Mediano' },
  { id: 'lg', label: 'Grande' },
];

type Props = {
  label: string;
  value: SizePreset;
  onChange: (size: SizePreset) => void;
};

export const SizePicker = ({ label, value, onChange }: Props) => {
  const { colors } = useAppTheme();
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        {OPTIONS.map(o => {
          const active = o.id === value;
          return (
            <TouchableOpacity
              key={o.id}
              onPress={() => onChange(o.id)}
              style={[
                styles.option,
                active && { borderColor: colors.brand.secondary, backgroundColor: `${colors.brand.secondary}22` },
              ]}
            >
              <Text style={[styles.optionText, { color: active ? colors.brand.secondary : Colors.dark.icon }]}>
                {o.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginTop: Spacing.md },
  label: {
    color: Colors.dark.text, fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.bold, letterSpacing: 1.5, marginBottom: Spacing.sm,
  },
  row: { flexDirection: 'row', gap: Spacing.sm },
  option: {
    flex: 1, height: 40, borderRadius: Radius.md, borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center',
  },
  optionText: { fontSize: Typography.sizes.sm, fontWeight: Typography.weights.semibold },
});