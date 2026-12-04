import { Text, StyleProp, TextStyle } from 'react-native';
import { router } from 'expo-router';
import { parseStoreUrl } from '@utils/storeLink';

type Props = {
  text: string;
  style?: StyleProp<TextStyle>;
  linkColor: string;
};

const URL_REGEX = /(https?:\/\/[^\s]+)/g;

export const MessageText = ({ text, style, linkColor }: Props) => (
  <Text style={style}>
    {text.split(URL_REGEX).map((part, i) => {
      const storeId = parseStoreUrl(part);
      if (!storeId) return part;
      return (
        <Text
          key={i}
          style={{ color: linkColor, textDecorationLine: 'underline', fontWeight: '600' }}
          onPress={() => router.push(`/(app)/store-view/${storeId}` as any)}
        >
          Ver tienda
        </Text>
      );
    })}
  </Text>
);