import { View, Text, ScrollView, ActivityIndicator, TouchableOpacity, StyleSheet } from 'react-native';
import { useLocalSearchParams, usePathname, router, Redirect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@stores/authStore';
import { THEME_OPTIONS } from '@stores/themeStore';
import { useStorePreview } from '@features/qr/hooks/useStorePreview';
import { useProducts } from '@features/store/hooks/useProducts';
import { StoreSectionRenderer } from '@features/store/components/StoreSectionRenderer';
import { BrandLogo } from '@components/ui/BrandLogo';
import { useShareStore } from '@utils/storeLink';
import { setPendingPath } from '@utils/pendingRedirect';
import { Colors, Typography, Spacing, Radius } from '@constants/theme';
import { useResponsiveLayout } from '@hooks/useResponsiveLayout';
import { useStoreCart } from '@features/cart/hooks/useStoreCart';
import { CartBar } from '@features/cart/components/CartBar';
import { CartSheet } from '@features/cart/components/CartSheet';
import { useState } from 'react';

// Vista pública de una tienda: se abre con el enlace compartido, sin necesidad de cuenta.
export default function PublicStoreScreen() {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const { storeId } = useLocalSearchParams<{ storeId: string }>();
  const user = useAuthStore(s => s.user);
  const authLoading = useAuthStore(s => s.loading);
  const { store, loading } = useStorePreview(storeId || null);
  const { products } = useProducts(store?.id);
  const { share, copied } = useShareStore();
  const cart = useStoreCart(store ?? null, products);
  const [cartOpen, setCartOpen] = useState(false);
  const { useSplitLayout } = useResponsiveLayout();

  // Quien ya tiene sesión usa la vista completa de la app (mensajes, favoritos)
  if (user && storeId) return <Redirect href={`/(app)/store-view/${storeId}` as any} />;

  if (authLoading || loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.brand.secondary} />
      </View>
    );
  }

  if (!store) {
    return (
      <View style={styles.centered}>
        <Text style={styles.notFoundTitle}>Tienda no encontrada</Text>
        <Text style={styles.notFoundText}>El enlace puede estar roto, o la tienda no es pública.</Text>
        <TouchableOpacity style={styles.outlineButton} onPress={() => router.replace('/descubrir' as any)}>
          <Text style={styles.outlineText}>Explorar tiendas</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const theme = THEME_OPTIONS.find(t => t.id === store.themeId) || THEME_OPTIONS[0];

  // Se recuerda la tienda: después de ingresar o crear la cuenta, vuelve acá
  const goToAuth = (path: string) => {
    setPendingPath(pathname);
    router.push(path as any);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.push('/descubrir' as any)}>
            <BrandLogo size={32} textSize={16} />
          </TouchableOpacity>

          <View style={styles.headerButtons}>
            <TouchableOpacity
              onPress={() => share({ id: store.id, name: store.name })}
              style={styles.iconButton}
            >
              <Ionicons name={copied ? 'checkmark' : 'arrow-redo'} size={22} color={Colors.brand.secondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.outlineButton} onPress={() => goToAuth('/(auth)/login')}>
              <Text style={styles.outlineText}>Ingresar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.primaryButton} onPress={() => goToAuth('/(auth)/register')}>
              <Text style={styles.primaryText}>Crear cuenta</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={[styles.headerHint, useSplitLayout && styles.headerHintWide]}>
          Creá tu cuenta o ingresá para escribirle a esta tienda y guardarla en tus favoritos.
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.inner}>
          <StoreSectionRenderer
            store={store}
            products={products}
            onAddToCart={cart.enabled ? cart.add : undefined}
            renderProductActions={(product, close) => (
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => { close(); goToAuth('/(auth)/login'); }}
              >
                <Text style={styles.primaryText}>Ingresá para escribir a la tienda</Text>
              </TouchableOpacity>
            )}
          />
        </View>
      </ScrollView>


      {cart.enabled && store && (
        <>
          <CartBar count={cart.count} total={cart.total} color={theme.primary} onPress={() => setCartOpen(true)} />
          <CartSheet
            visible={cartOpen}
            onClose={() => setCartOpen(false)}
            storeId={store.id}
            storeName={store.name}
            color={theme.primary}
            cart={cart}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: {
    flex: 1, backgroundColor: Colors.dark.background,
    justifyContent: 'center', alignItems: 'center', padding: Spacing.xl, gap: Spacing.md,
  },
  notFoundTitle: { color: Colors.dark.text, fontSize: Typography.sizes.lg, fontWeight: Typography.weights.bold },
  notFoundText: { color: Colors.dark.icon, fontSize: Typography.sizes.sm, textAlign: 'center' },

  // Encabezado: mismo estilo que /descubrir, con el aviso debajo
  header: {
    position: 'absolute',
     top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: 'rgba(30, 41, 59, 0.8)',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, gap: Spacing.xs,
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  headerRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    flexWrap: 'wrap', gap: Spacing.sm,
  },
  headerButtons: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  headerHint: { color: Colors.dark.icon, fontSize: Typography.sizes.xs, lineHeight: 16 },
  iconButton: { padding: Spacing.xs },

  content: { paddingHorizontal: Spacing.sm, paddingTop: Spacing.xxl, paddingBottom: Spacing.xl },
  inner: { width: '100%',  maxWidth: 1600, alignSelf: 'center', paddingTop: Spacing.lg },

  primaryButton: {
    height: 36, paddingHorizontal: Spacing.md, borderRadius: Radius.md,
    backgroundColor: Colors.brand.primary, justifyContent: 'center',
  },
  primaryText: { color: '#fff', fontWeight: Typography.weights.semibold, fontSize: Typography.sizes.sm },
  outlineButton: {
    height: 36, paddingHorizontal: Spacing.md, borderRadius: Radius.md, justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.brand.secondary,
  },
  outlineText: { color: Colors.brand.secondary, fontWeight: Typography.weights.semibold, fontSize: Typography.sizes.sm },
  headerHintWide: { alignSelf: 'flex-end', textAlign: 'right', maxWidth: 450 },
});