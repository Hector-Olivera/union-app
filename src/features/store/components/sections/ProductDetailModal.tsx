import { useState, type ReactNode } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ProductGallery } from './ProductGallery';
import { ImageZoomViewer } from './ImageZoomViewer';
import { useResponsiveLayout } from '@hooks/useResponsiveLayout';
import { getProductImages } from '@utils/productImages';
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
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  // Los hooks van siempre arriba: este return viene después
  if (!product) return null;

  const images = getProductImages(product);
  const close = () => { setViewerIndex(null); onClose(); };

  return (
    <Modal
      visible
      transparent
      animationType={isWeb ? 'fade' : 'slide'}
      // El botón "atrás" de Android cierra primero el visor y después la ficha
      onRequestClose={() => (viewerIndex !== null ? setViewerIndex(null) : close())}
    >
      {/* En Android, los gestos dentro de un Modal necesitan su propia raíz */}
      <GestureHandlerRootView style={{ flex: 1 }}>
        <TouchableOpacity activeOpacity={1} onPress={close} style={[styles.backdrop, isWeb && styles.backdropWeb]}>
          {/* Tocar adentro de la ficha no la cierra */}
          <View style={[styles.sheet, isWeb && styles.sheetWeb]} onStartShouldSetResponder={() => true}>
            <TouchableOpacity onPress={close} style={styles.close} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>

            <ScrollView showsVerticalScrollIndicator={false}>
              {images.length > 0 ? (
                <ProductGallery images={images} primaryColor={primaryColor} onOpen={setViewerIndex} />
              ) : (
                <View style={[styles.imagePlaceholder]}>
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
  actions: { marginTop: Spacing.sm },
});