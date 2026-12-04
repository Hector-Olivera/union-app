import { Platform } from 'react-native';

// Pantalla a la que llega quien no tiene sesión.
// Web: la vitrina pública. App instalada: el login.
// Para que la app también arranque en la vitrina, poné '/descubrir' en los dos casos.
export const LOGGED_OUT_ENTRY = Platform.OS === 'web' ? '/descubrir' : '/(auth)/login';