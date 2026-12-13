import type { ReactNode } from 'react';
import { View, Text, Image, TouchableOpacity, Modal, ScrollView, StyleSheet } from 'react-native';
import { useResponsiveLayout } from '@hooks/useResponsiveLayout';
import { Colors, Typography, Spacing, Radius } from '@constants/theme';
import type { Product } from '@/types/product';

type Props = {
  product: Product | null;
  primaryColor: string;
  onClose: () => void;
  actions?: ReactNode;
};

export const ProductDetailModal = ({ product, primaryColor, onClose, actions }: Props) => {
  const { isWeb } = useResponsiveLayout();
  if (!product) return null;

  return (
    <Modal visible transparent animationType={isWeb ? 'fade' : 'slide'} onRequestClose={onClose}>
      <TouchableOpacity activeOpacity={1} onPress={onClose} style={[styles.backdrop, isWeb && styles.backdropWeb]}>
        {/* Tocar adentro de la ficha no la cierra */}
        <View style={[styles.sheet, isWeb && styles.sheetWeb]} onStartShouldSetResponder={() => true}>
          <TouchableOpacity onPress={onClose} style={styles.close} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>

          <ScrollView showsVerticalScrollIndicator={false}>
            {product.imageUrl ? (
              <Image source={{ uri: product.imageUrl }} style={styles.image} resizeMode="cover" />
            ) : (
              <View style={[styles.image, styles.imagePlaceholder]}>
                <Text style={styles.placeholderIcon}>📦</Text>
              </View>
            )}

            <Text style={styles.name}>{product.name}</Text>
            <Text style={[styles.price, { color: primaryColor }]}>${product.price.toFixed(2)}</Text>

            {!!product.category?.trim() && (
              <View style={[styles.categoryBadge, { borderColor: `${primaryColor}66` }]}>
                <Text style={[styles.categoryText, { color: primaryColor }]}>{product.category.trim()}</Text>
              </View>
            )}

            {!!product.description?.trim() && <Text style={styles.description}>{product.description}</Text>}
            {actions && <View style={styles.actions}>{actions}</View>}
          </ScrollView>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'flex-end' },
  backdropWeb: { justifyContent: 'center', alignItems: 'center' },
  sheet: {
    backgroundColor: Colors.dark.surface, padding: Spacing.xl, maxHeight: '90%',
    borderTopLeftRadius: Radius.lg, borderTopRightRadius: Radius.lg,
  },
  sheetWeb: { borderRadius: Radius.lg, width: '100%', maxWidth: 440 },
  close: { alignSelf: 'flex-end', marginBottom: Spacing.sm },
  closeText: { color: Colors.dark.icon, fontSize: Typography.sizes.md },
  image: { width: '100%', aspectRatio: 1, borderRadius: Radius.md, marginBottom: Spacing.md },
  imagePlaceholder: { backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center', alignItems: 'center' },
  placeholderIcon: { fontSize: 48 },
  name: { color: Colors.dark.text, fontSize: Typography.sizes.xl, fontWeight: Typography.weights.bold },
  price: { fontSize: Typography.sizes.lg, fontWeight: Typography.weights.semibold, marginTop: 2, marginBottom: Spacing.sm },
  categoryBadge: {
    alignSelf: 'flex-start', borderWidth: 1, borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm, paddingVertical: 2, marginBottom: Spacing.md,
  },
  categoryText: { fontSize: Typography.sizes.xs, fontWeight: Typography.weights.semibold },
  description: { color: Colors.dark.icon, fontSize: Typography.sizes.md, lineHeight: 22, marginBottom: Spacing.md },
  actions: { marginTop: Spacing.sm },
});