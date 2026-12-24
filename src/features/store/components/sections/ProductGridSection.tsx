import { useState, useMemo, type ReactNode } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { ScrollWithArrows } from '@components/ui/ScrollWithArrows';
import { ProductDetailModal } from './ProductDetailModal';
import { normalizeText } from '@utils/searchTokens';
import { formatPrice } from '@utils/orderMessage';
import { Colors, Typography, Spacing, Radius } from '@constants/theme';
import type { Product } from '@/types/product';

type Props = {
  primaryColor: string;
  products: Product[];
  // Acciones del detalle (por ejemplo "Escribir a la tienda"); las define cada pantalla
  renderProductActions?: (product: Product, close: () => void) => ReactNode;
  onAddToCart?: (product: Product, quantity: number) => boolean;
};

const ALL = '__all__';
const NONE = '__none__';

const groupOf = (p: Product): string => {
  const label = (p.category || '').trim();
  return label ? normalizeText(label) : NONE;
};

export const ProductGridSection = ({ primaryColor, products, renderProductActions, onAddToCart }: Props) => {
  const [active, setActive] = useState(ALL);
  const [selected, setSelected] = useState<Product | null>(null);

  // Los grupos se derivan de los productos: sin estado duplicado ni backend
  const groups = useMemo(() => {
    const map = new Map<string, string>();
    let hasUncategorized = false;
    products.forEach(p => {
      const label = (p.category || '').trim();
      if (!label) { hasUncategorized = true; return; }
      const key = normalizeText(label);
      if (!map.has(key)) map.set(key, label);
    });
    const list = Array.from(map, ([id, label]) => ({ id, label }));
    if (list.length > 0 && hasUncategorized) list.push({ id: NONE, label: 'Otros' });
    return list;
  }, [products]);

  // Si la categoría activa desapareció (se borró su último producto), vuelve a "Todas"
  const activeId = active === ALL || groups.some(g => g.id === active) ? active : ALL;
  const visible = activeId === ALL ? products : products.filter(p => groupOf(p) === activeId);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Productos</Text>

      {products.length === 0 ? (
        <Text style={styles.placeholder}>Esta tienda todavía no agregó productos.</Text>
      ) : (
        <>
          {groups.length > 0 && (
            <View style={styles.chipsWrap}>
              <ScrollWithArrows contentContainerStyle={styles.chips} step={160}>
                {[{ id: ALL, label: 'Todas' }, ...groups].map(g => {
                  const isActive = g.id === activeId;
                  return (
                    <TouchableOpacity
                      key={g.id}
                      onPress={() => setActive(g.id)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: isActive }}
                      style={[
                        styles.chip,
                        isActive
                          ? { borderColor: primaryColor, backgroundColor: `${primaryColor}22` }
                          : styles.chipIdle,
                      ]}
                    >
                      <Text style={[styles.chipText, { color: isActive ? primaryColor : Colors.dark.icon }]}>
                        {g.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollWithArrows>
            </View>
          )}

          {visible.length === 0 ? (
            <Text style={styles.placeholder}>No hay productos en esta categoría.</Text>
          ) : (
            <View style={styles.grid}>
              {visible.map(product => (
                <TouchableOpacity
                  key={product.id}
                  style={styles.card}
                  activeOpacity={0.8}
                  onPress={() => setSelected(product)}
                >
                  {product.imageUrl ? (
                    <Image source={{ uri: product.imageUrl }} style={styles.cardImage} resizeMode="cover" />
                  ) : (
                    <View style={[styles.cardImage, { backgroundColor: `${primaryColor}15` }]} />
                  )}
                  <Text style={styles.cardLabel} numberOfLines={1}>{product.name}</Text>
                  <Text style={[styles.cardPrice, { color: primaryColor }]}>{formatPrice(product.price)}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </>
      )}

      <ProductDetailModal
        product={selected}
        primaryColor={primaryColor}
        onClose={() => setSelected(null)}
        actions={selected && renderProductActions ? renderProductActions(selected, () => setSelected(null)) : undefined}
        onAddToCart={onAddToCart}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: Spacing.lg, width: '100%', alignSelf: 'center' },
  title: {
    color: Colors.dark.text, fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold, marginBottom: Spacing.md,
  },
  placeholder: { color: Colors.dark.icon, fontSize: Typography.sizes.sm, fontStyle: 'italic' },
  chipsWrap: { marginBottom: Spacing.md },
  chips: { gap: Spacing.xs, paddingRight: Spacing.md },
  chip: { paddingHorizontal: Spacing.md, paddingVertical: 6, borderRadius: Radius.full, borderWidth: 1 },
  chipIdle: { borderColor: 'rgba(255,255,255,0.15)' },
  chipText: { fontSize: Typography.sizes.sm, fontWeight: Typography.weights.medium },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-evenly', gap: Spacing.sm },
  card: { flexBasis: '48%', maxWidth: 300, marginVertical: Spacing.md, gap: 4 },
  cardImage: { width: '100%', aspectRatio: 1, borderRadius: Radius.md },
  cardLabel: { color: Colors.dark.text, fontSize: Typography.sizes.sm, fontWeight: Typography.weights.medium },
  cardPrice: { fontSize: Typography.sizes.sm, fontWeight: Typography.weights.semibold },
});