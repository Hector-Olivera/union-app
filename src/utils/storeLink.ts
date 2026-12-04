import { useState } from 'react';
import { Platform, Share } from 'react-native';
import { LEGAL } from '@constants/legal';

// Dirección pública de la versión web. Si cambia el dominio, se cambia solo acá.
export const WEB_BASE_URL = 'https://emprendaya.web.app';
export const STORE_URL_PREFIX = `${WEB_BASE_URL}/tienda/`;

export const buildStoreUrl = (storeId: string): string => `${STORE_URL_PREFIX}${storeId}`;

// Si el texto es un enlace de tienda nuestro, devuelve el ID de la tienda
export const parseStoreUrl = (url: string): string | null => {
  if (!url.startsWith(STORE_URL_PREFIX)) return null;
  const id = url.slice(STORE_URL_PREFIX.length).split(/[/?#]/)[0];
  return id || null;
};

type ShareResult = 'shared' | 'copied' | 'failed';

export const shareStore = async (store: { id: string; name: string }): Promise<ShareResult> => {
  const url = buildStoreUrl(store.id);
  const text = `Mirá "${store.name}" en ${LEGAL.appName}`;
  try {
    if (Platform.OS === 'web') {
      const nav: any = typeof navigator !== 'undefined' ? navigator : undefined;
      if (nav?.share) {
        await nav.share({ title: store.name, text, url });
        return 'shared';
      }
      // Navegadores de escritorio sin menú de compartir: se copia el enlace
      if (nav?.clipboard?.writeText) {
        await nav.clipboard.writeText(url);
        return 'copied';
      }
      return 'failed';
    }
    await Share.share({ message: `${text}: ${url}`, title: store.name });
    return 'shared';
  } catch {
    // Cerrar el menú de compartir no es un error
    return 'failed';
  }
};

// Para los botones: muestra un instante que el enlace se copió
export const useShareStore = () => {
  const [copied, setCopied] = useState(false);
  const share = async (store: { id: string; name: string }) => {
    const result = await shareStore(store);
    if (result === 'copied') {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };
  return { share, copied };
};

