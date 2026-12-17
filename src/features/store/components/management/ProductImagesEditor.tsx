import { View, Text, Image, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { useImageUpload } from '@features/store/hooks/useImageUpload';
import { MAX_PRODUCT_IMAGES } from '@utils/productImages';
import { useAppTheme } from '@hooks/useAppTheme';
import { Colors, Typography, Spacing, Radius } from '@constants/theme';

type Props = {
  images: string[];
  onChange: (images: string[]) => void;
};

export const ProductImagesEditor = ({ images, onChange }: Props) => {
  const { colors } = useAppTheme();
  // Si en tu hook el estado de carga se llama distinto, usá ese nombre (mirá CarouselEditor.tsx)
  const { pickAndUpload, uploading } = useImageUpload();

  const add = async () => {
    if (images.length >= MAX_PRODUCT_IMAGES || uploading) return;
    const url = await pickAndUpload('union-app/products', [1, 1]);
    if (url) onChange([...images, url]);
  };

  const remove = (i: number) => onChange(images.filter((_, idx) => idx !== i));

  // La primera imagen es la portada: la que se ve en la grilla
  const makeCover = (i: number) => onChange([images[i], ...images.filter((_, idx) => idx !== i)]);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>FOTOS (hasta {MAX_PRODUCT_IMAGES})</Text>
      <View style={styles.row}>
        {images.map((uri, i) => (
          <View key={uri} style={styles.slot}>
            <Image source={{ uri }} style={styles.image} />
            {i === 0 ? (
              <View style={styles.coverBadge}><Text style={styles.coverText}>Portada</Text></View>
            ) : (
              <TouchableOpacity style={styles.coverButton} onPress={() => makeCover(i)}>
                <Text style={styles.coverText}>Portada</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.remove} onPress={() => remove(i)}>
              <Text style={styles.removeText}>✕</Text>
            </TouchableOpacity>
          </View>
        ))}

        {images.length < MAX_PRODUCT_IMAGES && (
          <TouchableOpacity style={[styles.slot, styles.addSlot]} onPress={add} disabled={uploading}>
            {uploading
              ? <ActivityIndicator color={colors.brand.secondary} />
              : <Text style={[styles.addText, { color: colors.brand.secondary }]}>+</Text>}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: Spacing.md },
  label: {
    color: Colors.dark.text, fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.bold, letterSpacing: 1.5, marginBottom: Spacing.sm,
  },
  row: { flexDirection: 'row', gap: Spacing.sm },
  slot: { width: 88, height: 88, borderRadius: Radius.md, overflow: 'hidden' },
  image: { width: '100%', height: '100%' },
  addSlot: {
    borderWidth: 1, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center', alignItems: 'center',
  },
  addText: { fontSize: 32, fontWeight: '300' },
  coverBadge: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)', paddingVertical: 2, alignItems: 'center',
  },
  coverButton: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.35)', paddingVertical: 2, alignItems: 'center',
  },
  coverText: { color: '#fff', fontSize: 10, fontWeight: '600' },
  remove: {
    position: 'absolute', top: 4, right: 4, width: 20, height: 20, borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'center', alignItems: 'center',
  },
  removeText: { color: '#fff', fontSize: 11 },
});