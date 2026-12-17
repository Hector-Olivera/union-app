import { useRef, useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Platform, useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ZoomableImage, type ZoomableImageHandle } from '@components/ui/ZoomableImage';
import { Colors, Typography, Spacing } from '@constants/theme';

type Props = {
  images: string[];
  startIndex: number;
  onClose: () => void;
};

// Visor a pantalla completa. Se dibuja como una capa dentro del mismo modal
// (no es un modal anidado, que da problemas).
export const ImageZoomViewer = ({ images, startIndex, onClose }: Props) => {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(startIndex);
  const zoomRef = useRef<ZoomableImageHandle>(null);

  const headerH = 52 + insets.top;
  const footerH = 84 + insets.bottom;
  const imageH = Math.max(height - headerH - footerH, 200);

  return (
    <View style={styles.overlay}>
      <View style={[styles.header, { paddingTop: insets.top, height: headerH }]}>
        <Text style={styles.counter}>{index + 1} / {images.length}</Text>
        <TouchableOpacity onPress={onClose} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Ionicons name="close" size={28} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={{ width, height: imageH }}>
        {/* key: al cambiar de foto el zoom se reinicia */}
        <ZoomableImage key={images[index]} ref={zoomRef} uri={images[index]} width={width} height={imageH} />

        {index > 0 && (
          <TouchableOpacity style={[styles.nav, styles.navLeft]} onPress={() => setIndex(index - 1)}>
            <Ionicons name="chevron-back" size={26} color="#fff" />
          </TouchableOpacity>
        )}
        {index < images.length - 1 && (
          <TouchableOpacity style={[styles.nav, styles.navRight]} onPress={() => setIndex(index + 1)}>
            <Ionicons name="chevron-forward" size={26} color="#fff" />
          </TouchableOpacity>
        )}
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.sm }]}>
        <View style={styles.controls}>
          <TouchableOpacity style={styles.control} onPress={() => zoomRef.current?.zoomOut()}>
            <Ionicons name="remove" size={24} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.control} onPress={() => zoomRef.current?.reset()}>
            <Ionicons name="contract-outline" size={22} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.control} onPress={() => zoomRef.current?.zoomIn()}>
            <Ionicons name="add" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
        <Text style={styles.hint}>
          {Platform.OS === 'web' ? 'Doble clic para ampliar' : 'Doble toque o pellizcá para ampliar'}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: '#000', zIndex: 10 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.lg,
  },
  counter: { color: '#fff', fontSize: Typography.sizes.md, fontWeight: Typography.weights.semibold },
  nav: {
    position: 'absolute', top: '50%', marginTop: -22, width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center',
  },
  navLeft: { left: Spacing.sm },
  navRight: { right: Spacing.sm },
  footer: { alignItems: 'center', paddingTop: Spacing.sm, gap: Spacing.xs },
  controls: { flexDirection: 'row', gap: Spacing.md },
  control: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center',
  },
  hint: { color: Colors.dark.icon, fontSize: Typography.sizes.xs },
});