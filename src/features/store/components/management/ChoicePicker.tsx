import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useAppTheme } from '@hooks/useAppTheme';
import { Colors, Typography, Spacing, Radius } from '@constants/theme';

type Option<T extends string> = { id: T; label: string };

type Props<T extends string> = {
  label: string;
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
};

export const ChoicePicker = <T extends string>({ label, options, value, onChange }: Props<T>) => {
  const { colors } = useAppTheme();
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        {options.map(o => {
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