import { TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useStoreStore } from '@stores/storeStore';
import { buildStoreUrl } from '@utils/storeLink';
import { useAppTheme } from '@hooks/useAppTheme';
import { Radius } from '@constants/theme';

type Props = {
  onSend: (text: string) => void;
};

// Envía el enlace de tu tienda en la conversación. Solo aparece si tenés una tienda pública.
export const ShareMyStoreButton = ({ onSend }: Props) => {
  const { colors } = useAppTheme();
  const store = useStoreStore(s => s.store);

  if (!store || !store.isPublic) return null;

  return (
    <TouchableOpacity
      style={styles.button}
      onPress={() => onSend(`Mirá mi tienda "${store.name}": ${buildStoreUrl(store.id)}`)}
    >
      <Ionicons name="storefront-outline" size={22} color={colors.brand.secondary} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    width: 40, height: 40, borderRadius: Radius.md,
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center', alignItems: 'center',
  },
});