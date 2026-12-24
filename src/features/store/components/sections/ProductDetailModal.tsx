import { useState, useEffect, type ReactNode } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView, StyleSheet, Pressable } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ProductGallery } from './ProductGallery';
import { ImageZoomViewer } from './ImageZoomViewer';
import { useResponsiveLayout } from '@hooks/useResponsiveLayout';
import { getProductImages } from '@utils/productImages';
import { formatPrice, MAX_QUANTITY } from '@utils/orderMessage';
import { Colors, Typography, Spacing, Radius } from '@constants/theme';
import type { Product } from '@/types/product';

type Props = {
  product: Product | null;
  primaryColor: string;
  onClose: () => void;
  actions?: ReactNode;
  // Si viene, la ficha muestra la cantidad y "Agregar al pedido". Devuelve false si el pedido está lleno.
  onAddToCart?: (product: Product, quantity: number) => boolean;
};

export const ProductDetailModal = ({ product, primaryColor, onClose, actions, onAddToCart }: Props) => {
  const { isWeb } = useResponsiveLayout();
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [qty, setQty] = useState(1);
  const [cartError, setCartError] = useState<string | null>(null);

  // Cada producto arranca con cantidad 1
  useEffect(() => {
    setQty(1);
    setCartError(null);
  }, [product?.id]);

  // Los hooks van siempre arriba: este return viene después
  if (!product) return null;

  const images = getProductImages(product);
  const close = () => { setViewerIndex(null); onClose(); };

  const handleAdd = () => {
    if (!onAddToCart) return;
    const ok = onAddToCart(product, qty);
    if (ok) close();
    else setCartError('El pedido llegó al máximo de productos distintos.');
  };

  return (
    <Modal
      visible
      transparent
      animationType={isWeb ? 'fade' : 'slide'}
      onRequestClose={() => (viewerIndex !== null ? setViewerIndex(null) : close())}
    >
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View style={[styles.backdrop, isWeb && styles.backdropWeb]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={close} />
          <View style={[styles.sheet, isWeb && styles.sheetWeb]}>
            <TouchableOpacity onPress={close} style={styles.close} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>

            <ScrollView showsVerticalScrollIndicator={false}>
              {images.length > 0 ? (
                <ProductGallery images={images} primaryColor={primaryColor} onOpen={setViewerIndex} />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Text style={styles.placeholderIcon}>📦</Text>
                </View>
              )}

              <Text style={styles.name}>{product.name}</Text>
              <Text style={[styles.price, { color: primaryColor }]}>{formatPrice(product.price)}</Text>

              {!!product.category?.trim() && (
                <View style={[styles.categoryBadge, { borderColor: `${primaryColor}66` }]}>
                  <Text style={[styles.categoryText, { color: primaryColor }]}>{product.category.trim()}</Text>
                </View>
              )}

              {!!product.description?.trim() && <Text style={styles.description}>{product.description}</Text>}

              {onAddToCart && (
                <View style={styles.cartBlock}>
                  <View style={styles.cartRow}>
                    <View style={styles.stepper}>
                      <TouchableOpacity style={styles.stepButton} onPress={() => setQty(q => Math.max(1, q - 1))}>
                        <Text style={styles.stepText}>−</Text>
                      </TouchableOpacity>
                      <Text style={styles.qty}>{qty}</Text>
                      <TouchableOpacity style={styles.stepButton} onPress={() => setQty(q => Math.min(MAX_QUANTITY, q + 1))}>
                        <Text style={styles.stepText}>+</Text>
                      </TouchableOpacity>
                    </View>
                    <TouchableOpacity style={[styles.addButton, { backgroundColor: primaryColor }]} onPress={handleAdd}>
                      <Text style={styles.addText} numberOfLines={1}>
                        Agregar al pedido · {formatPrice(product.price * qty)}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  {!!cartError && <Text style={styles.cartError}>{cartError}</Text>}
                </View>
              )}

              {actions && <View style={styles.actions}>{actions}</View>}
            </ScrollView>
          </View>
         </View>

        {viewerIndex !== null && (
          <ImageZoomViewer images={images} startIndex={viewerIndex} onClose={() => setViewerIndex(null)} />
        )}
      </GestureHandlerRootView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'flex-end' },
  backdropWeb: { justifyContent: 'center', alignItems: 'center' },
  sheet: {
    backgroundColor: Colors.dark.surface, padding: Spacing.xl, maxHeight: '92%',
    borderTopLeftRadius: Radius.lg, borderTopRightRadius: Radius.lg,
  },
  sheetWeb: { borderRadius: Radius.lg, width: '100%', maxWidth: 440 },
  close: { alignSelf: 'flex-end', marginBottom: Spacing.sm },
  closeText: { color: Colors.dark.icon, fontSize: Typography.sizes.md },
  imagePlaceholder: {
    width: '100%', aspectRatio: 1, borderRadius: Radius.md, marginBottom: Spacing.md,
    backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center', alignItems: 'center',
  },
  placeholderIcon: { fontSize: 48 },
  name: { color: Colors.dark.text, fontSize: Typography.sizes.xl, fontWeight: Typography.weights.bold },
  price: { fontSize: Typography.sizes.lg, fontWeight: Typography.weights.semibold, marginTop: 2, marginBottom: Spacing.sm },
  categoryBadge: {
    alignSelf: 'flex-start', borderWidth: 1, borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm, paddingVertical: 2, marginBottom: Spacing.md,
  },
  categoryText: { fontSize: Typography.sizes.xs, fontWeight: Typography.weights.semibold },
  description: { color: Colors.dark.icon, fontSize: Typography.sizes.md, lineHeight: 22, marginBottom: Spacing.md },
  cartBlock: { marginTop: Spacing.sm },
  cartRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  stepButton: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center', alignItems: 'center',
  },
  stepText: { color: Colors.dark.text, fontSize: 20, fontWeight: '600' },
  qty: { color: Colors.dark.text, fontSize: Typography.sizes.lg, minWidth: 24, textAlign: 'center' },
  addButton: { flex: 1, height: 44, borderRadius: Radius.md, justifyContent: 'center', alignItems: 'center', paddingHorizontal: Spacing.sm },
  addText: { color: '#fff', fontSize: Typography.sizes.sm, fontWeight: Typography.weights.semibold },
  cartError: { color: Colors.status.error, fontSize: Typography.sizes.xs, marginTop: Spacing.xs },
  actions: { marginTop: Spacing.sm },
});