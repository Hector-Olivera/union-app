import { View, Text, Image, StyleSheet } from 'react-native';
import { LOGO_SIZES } from '@constants/storeSizes';
import type { SizePreset, LogoAlign } from '@/types/store';

type Props = {
  storeName: string;
  primaryColor: string;
  logoUrl?: string;
  size?: SizePreset;
  align?: LogoAlign;
};

const ALIGN_TO_FLEX = { left: 'flex-start', center: 'center', right: 'flex-end' } as const;

export const LogoSection = ({ storeName, primaryColor, logoUrl, size = 'md', align = 'center' }: Props) => {
  const px = LOGO_SIZES[size];
  const radius = px * 0.2;
  const initial = storeName.charAt(0).toUpperCase();

  return (
    <View style={[styles.container, { alignItems: ALIGN_TO_FLEX[align] }]}>
      {logoUrl ? (
        <Image source={{ uri: logoUrl }} style={{ width: px, height: px, borderRadius: radius }} resizeMode="cover" />
      ) : (
        <View
          style={{
            width: px, height: px, borderRadius: radius, backgroundColor: primaryColor,
            justifyContent: 'center', alignItems: 'center',
          }}
        >
          <Text style={[styles.logoText, { fontSize: px * 0.45 }]}>{initial}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { paddingVertical: 24 },
  logoText: { color: '#fff', fontWeight: '900' },
});