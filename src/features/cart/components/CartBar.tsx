import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Spacing } from '@constants/theme';

type Props = {
  count: number;
  total?: number; // ya no se muestra; se acepta para no tocar las pantallas
  color: string;
  onPress: () => void;
};

// Botón flotante abajo a la derecha: ícono de carrito con la cantidad de productos
export const CartBar = ({ count, color, onPress }: Props) => {
  const insets = useSafeAreaInsets();
  if (count <= 0) return null;

  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor: color, right: Spacing.md, bottom: insets.bottom + Spacing.md }]}
      onPress={onPress}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={`Ver pedido, ${count} ${count === 1 ? 'producto' : 'productos'}`}
    >
      <Ionicons name="cart-outline" size={26} color="#fff" />
      <View style={styles.badge}>
        <Text style={[styles.badgeText, { color }]}>{count > 99 ? '99+' : count}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    position: 'absolute', width: 56, height: 56, borderRadius: 28,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.2)',
    elevation: 6,
  },
  badge: {
    position: 'absolute', top: -6, right: -6, minWidth: 22, height: 22, borderRadius: 11,
    paddingHorizontal: 5, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center',
  },
  badgeText: { fontSize: 12, fontWeight: '800' },
});