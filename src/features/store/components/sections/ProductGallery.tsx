import { useRef, useState } from 'react';
import {
  View, Image, TouchableOpacity, ScrollView, StyleSheet,
  type NativeSyntheticEvent, type NativeScrollEvent,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useResponsiveLayout } from '@hooks/useResponsiveLayout';
import { Spacing, Radius } from '@constants/theme';

type Props = {
  images: string[];
  primaryColor: string;
  onOpen: (index: number) => void;
};

export const ProductGallery = ({ images, primaryColor, onOpen }: Props) => {
  const { isWeb } = useResponsiveLayout();
  const scrollRef = useRef<ScrollView>(null);
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);

  const goTo = (i: number) => {
    const next = Math.max(0, Math.min(i, images.length - 1));
    scrollRef.current?.scrollTo({ x: next * width, animated: true });
    setIndex(next);
  };

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (width > 0) setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  return (
    <View style={styles.wrapper} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {width > 0 && (
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          scrollEnabled={images.length > 1}
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
        >
          {images.map((uri, i) => (
            <TouchableOpacity key={uri} activeOpacity={0.95} onPress={() => onOpen(i)}>
              <Image source={{ uri }} style={{ width, height: width }} resizeMode="cover" />
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      <View style={styles.expandHint}>
        <Ionicons name="expand-outline" size={16} color="#fff" />
      </View>

      {isWeb && images.length > 1 && index > 0 && (
        <TouchableOpacity style={[styles.arrow, styles.arrowLeft]} onPress={() => goTo(index - 1)}>
          <Ionicons name="chevron-back" size={22} color="#fff" />
        </TouchableOpacity>
      )}
      {isWeb && images.length > 1 && index < images.length - 1 && (
        <TouchableOpacity style={[styles.arrow, styles.arrowRight]} onPress={() => goTo(index + 1)}>
          <Ionicons name="chevron-forward" size={22} color="#fff" />
        </TouchableOpacity>
      )}

      {images.length > 1 && (
        <View style={styles.dots}>
          {images.map((uri, i) => (
            <View
              key={uri}
              style={[styles.dot, { backgroundColor: i === index ? primaryColor : 'rgba(255,255,255,0.5)' }]}
            />
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: '100%', aspectRatio: 1, borderRadius: Radius.md, overflow: 'hidden',
    marginBottom: Spacing.md, backgroundColor: 'rgba(255,255,255,0.05)',
  },
  expandHint: {
    position: 'absolute', top: Spacing.sm, right: Spacing.sm, width: 28, height: 28, borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center',
    pointerEvents: 'none',
  },
  arrow: {
    position: 'absolute', top: '50%', marginTop: -18, width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center',
  },
  arrowLeft: { left: Spacing.sm },
  arrowRight: { right: Spacing.sm },
  dots: {
    position: 'absolute', bottom: Spacing.sm, left: 0, right: 0,
    flexDirection: 'row', justifyContent: 'center', gap: 6,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
});