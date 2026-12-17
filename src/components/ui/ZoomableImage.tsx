import { forwardRef, useImperativeHandle } from 'react';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';

const MAX_SCALE = 5;

export type ZoomableImageHandle = {
  zoomIn: () => void;
  zoomOut: () => void;
  reset: () => void;
};

type Props = { uri: string; width: number; height: number };

export const ZoomableImage = forwardRef<ZoomableImageHandle, Props>(({ uri, width, height }, ref) => {
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const savedTx = useSharedValue(0);
  const savedTy = useSharedValue(0);

  // Usado por los botones (hilo de JavaScript)
  const setZoom = (next: number) => {
    const s = Math.min(Math.max(next, 1), MAX_SCALE);
    const maxX = (width * s - width) / 2;
    const maxY = (height * s - height) / 2;
    const nx = Math.min(Math.max(savedTx.value, -maxX), maxX);
    const ny = Math.min(Math.max(savedTy.value, -maxY), maxY);
    scale.value = withTiming(s);
    savedScale.value = s;
    tx.value = withTiming(nx);
    ty.value = withTiming(ny);
    savedTx.value = nx;
    savedTy.value = ny;
  };

  useImperativeHandle(ref, () => ({
    zoomIn: () => setZoom(savedScale.value * 1.6),
    zoomOut: () => setZoom(savedScale.value / 1.6),
    reset: () => setZoom(1),
  }));

  const pinch = Gesture.Pinch()
    .onUpdate((e) => {
      scale.value = Math.min(Math.max(savedScale.value * e.scale, 1), MAX_SCALE);
    })
    .onEnd(() => {
      savedScale.value = scale.value;
      if (scale.value <= 1) {
        tx.value = withTiming(0); ty.value = withTiming(0);
        savedTx.value = 0; savedTy.value = 0;
      }
    });

  const pan = Gesture.Pan()
    .onUpdate((e) => {
      if (scale.value <= 1) return;
      const maxX = (width * scale.value - width) / 2;
      const maxY = (height * scale.value - height) / 2;
      tx.value = Math.min(Math.max(savedTx.value + e.translationX, -maxX), maxX);
      ty.value = Math.min(Math.max(savedTy.value + e.translationY, -maxY), maxY);
    })
    .onEnd(() => {
      savedTx.value = tx.value;
      savedTy.value = ty.value;
    });

  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      if (scale.value > 1) {
        scale.value = withTiming(1); savedScale.value = 1;
        tx.value = withTiming(0); ty.value = withTiming(0);
        savedTx.value = 0; savedTy.value = 0;
      } else {
        scale.value = withTiming(2.5); savedScale.value = 2.5;
      }
    });

  // El doble toque tiene prioridad; pellizcar y arrastrar funcionan a la vez
  const gesture = Gesture.Exclusive(doubleTap, Gesture.Simultaneous(pinch, pan));

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.value }, { translateY: ty.value }, { scale: scale.value }],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={{ width, height, overflow: 'hidden' }}>
        <Animated.Image source={{ uri }} style={[{ width, height }, animatedStyle]} resizeMode="contain" />
      </Animated.View>
    </GestureDetector>
  );
});