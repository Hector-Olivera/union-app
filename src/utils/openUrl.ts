import { Linking, Platform } from 'react-native';

// En web, Linking.openURL abre una pestaña nueva. Con mailto: esa pestaña queda en
// blanco si el navegador no tiene un programa de correo. Para mailto se navega en
// la misma pestaña: el navegador entrega el enlace al correo sin salir de la página.
export const openExternalUrl = async (url: string): Promise<void> => {
  if (Platform.OS === 'web' && url.startsWith('mailto:')) {
    (globalThis as any).location.href = url;
    return;
  }
  await Linking.openURL(url);
};

// Navegador de un celular o tablet. Ahí Gmail no abre la redacción desde un enlace,
// pero mailto: sí abre la app de correo.
export const isMobileBrowser = (): boolean =>
  Platform.OS === 'web' &&
  typeof navigator !== 'undefined' &&
  /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);