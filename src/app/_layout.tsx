import { useEffect, useRef } from 'react';
import { Stack, router, useSegments, usePathname } from 'expo-router';
import { takePendingPath } from '@utils/pendingRedirect';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useAuthStore } from '@stores/authStore';
import { injectWebGlobalStyles } from '@utils/webStyles';
import { useStoreStore } from '@stores/storeStore';
import { useBlockStore } from '@stores/blockStore';
import { initMonitoring, setMonitoringUser, withMonitoring } from '@services/monitoring';
import { LEGAL } from '@constants/legal';
import { LOGGED_OUT_ENTRY } from '@constants/routes';
import { useStoreSearchSync } from '@features/store/hooks/useStoreSearchSync';

// Se inicializa una sola vez, antes de definir el componente
initMonitoring();

function RootLayout() {
  const { loadStore, clearStore } = useStoreStore();
  const { initialize, isAuthenticated, loading, user } = useAuthStore();
  const segments = useSegments();
  const { startBlocksListener, clearBlocks } = useBlockStore();
  const pathname = usePathname();
  
  useStoreSearchSync();

  useEffect(() => {
    setMonitoringUser(isAuthenticated && user ? user.id : null);
  }, [isAuthenticated, user?.id]);

  useEffect(() => {
    injectWebGlobalStyles();
    const unsubscribe = initialize();
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      clearBlocks();
      return;
    }
    const unsubscribe = startBlocksListener(user.id);
    return unsubscribe;
  }, [isAuthenticated, user?.id]);

  // Cuando cambia el estado de auth: carga o resetea el tema y la tienda
  useEffect(() => {
    if (loading) return;
    if (isAuthenticated && user) {
      loadStore(user.id);
    } else {
      clearStore();
    }
  }, [isAuthenticated, user?.id, loading]);

  useEffect(() => {
  if (loading) return;

  const seg = segments[0];
  const inAuthGroup = seg === '(auth)';
  const inAppGroup = seg === '(app)';
  const inAcceptTerms = seg === 'accept-terms';
  // Estas páginas se pueden leer con o sin sesión
  const inLegal = seg === 'terms' || seg === 'privacy' || seg === 'data-deletion';

  if (!isAuthenticated) {
    if (inAppGroup || inAcceptTerms) {
      // Un enlace de tienda abierto sin sesión (por ejemplo uno viejo de /store-view/...)
      // muestra la versión pública de esa tienda
      const storeMatch = pathname?.match(/^\/store-view\/([^/?#]+)/);
      router.replace((storeMatch ? `/tienda/${storeMatch[1]}` : LOGGED_OUT_ENTRY) as any);
    }
    return;
  }

  // Con sesión pero sin haber aceptado la versión vigente de los términos
  if (user?.termsAcceptedVersion !== LEGAL.termsVersion) {
    if (!inAcceptTerms && !inLegal) router.replace('/accept-terms' as any);
    return;
  }

  if (inAuthGroup || inAcceptTerms) {
    router.replace((takePendingPath() || '/(app)') as any);
  }
}, [isAuthenticated, loading, segments, pathname, user?.termsAcceptedVersion]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="light" backgroundColor="#0B0F19" />
      <Stack screenOptions={{ headerShown: false }} />
    </GestureHandlerRootView>
  );
}

export default withMonitoring(RootLayout);