import { useEffect, useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, StyleSheet, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStorePreview } from '@features/qr/hooks/useStorePreview';
import { StoreSectionRenderer } from '@features/store/components/StoreSectionRenderer';
import { THEME_OPTIONS } from '@stores/themeStore';
import { useAuthStore } from '@stores/authStore';
import { useStoreStore } from '@stores/storeStore';
import { useBlockStore } from '@stores/blockStore';
import { SafetyMenu } from '@features/safety/components/SafetyMenu';
import { Colors, Typography, Spacing, Radius } from '@constants/theme';
import { useResponsiveLayout } from '@hooks/useResponsiveLayout';
import { useProducts } from '@features/store/hooks/useProducts';
import { useCommunity } from '@features/community/hooks/useCommunity';
import { getOrCreateConversation } from '@services/firebase/messaging';
import { Ionicons } from '@expo/vector-icons';
import { useShareStore } from '@utils/storeLink';
import { useStoreCart } from '@features/cart/hooks/useStoreCart';
import { CartBar } from '@features/cart/components/CartBar';
import { CartSheet } from '@features/cart/components/CartSheet';


// Vista pública de una tienda — lo que ve cualquier visitante.
// Renderiza las secciones visibles del layout configurado por el dueño,
// usando el tema de color propio de la tienda (no el del visitante).
export default function StoreViewScreen() {

  const insets = useSafeAreaInsets();
  const { storeId } = useLocalSearchParams<{ storeId: string }>();
  const { store, loading } = useStorePreview(storeId || null);
  const { user } = useAuthStore();
  const { store: myStore } = useStoreStore();
  const { isFavorite, toggleFav, visitStore } = useCommunity();
  const { products } = useProducts(store?.id);
  const { useSplitLayout } = useResponsiveLayout();
  const ownerBlocked = useBlockStore(s => !!store && s.blockedIds.includes(store.ownerId));
  const { share, copied } = useShareStore();
  const cart = useStoreCart(store ?? null, products, user?.id === store?.ownerId);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    if (store?.id) visitStore(store.id);
  }, [store?.id]);

  const handleBack = () => {
      // Si la tienda que estoy viendo es la mía, vuelvo al dashboard de Tienda
      // Si es de otro usuario, vuelvo a Explorar (donde se descubren tiendas)
      if (myStore && store && myStore.id === store.id) {
        router.push('/(app)/store');
      } else {
        router.push('/(app)/explore');
      }
    };

  const handleMessage = async () => {
    if (!user || !store) return;
    if (user.id === store.ownerId) return; // no te podés mensajear a vos mismo

    const conversationId = await getOrCreateConversation(
      user.id,
      { name: user.displayName, avatarUrl: user.avatarUrl },
      store.ownerId,
      { name: store.name, avatarUrl: store.logoUrl }
    );
    if (useSplitLayout) {
      // Web ancha: Comunidad > Mensajes con la conversación ya seleccionada.
      // El parámetro t fuerza que el efecto se dispare aunque sea la misma conversación.
      router.push(`/(app)/explore?tab=messages&conversation=${conversationId}&t=${Date.now()}` as any);
    } else {
      router.push(`/(app)/chat/${conversationId}` as any);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.brand.primary} />
      </View>
    );
  }

  if (!store) {
    return (
      <View style={styles.centered}>
        <Text style={styles.notFoundTitle}>Tienda no encontrada</Text>
        <Text style={styles.notFoundText}>
          El enlace puede estar roto o la tienda ya no existe.
        </Text>
      </View>
    );
  }
 
  const theme = THEME_OPTIONS.find(t => t.id === store.themeId) || THEME_OPTIONS[0];

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: theme.background }]}>

      {/* Header simple con botón volver */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Text style={[styles.backText, { color: theme.primary }]}>← Volver</Text>
        </TouchableOpacity>

        <View style={styles.topBarRight}>
          {user?.id !== store.ownerId && !ownerBlocked &&(
            <TouchableOpacity onPress={handleMessage} style={[styles.iconButton, { paddingTop: Spacing.sm }]}>
              <Ionicons name="chatbubble-outline" size={20} color={theme.primary} />
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={() => toggleFav(store.id)} style={styles.iconButton}>
            <Text style={[styles.favIcon, { color: isFavorite(store.id) ? theme.secondary : Colors.dark.icon }]}>
              {isFavorite(store.id) ? '★' : '☆'}
            </Text>
          </TouchableOpacity>
          
          {store.isPublic && (
            <TouchableOpacity onPress={() => share({ id: store.id, name: store.name })} style={styles.iconButton}>
              <Ionicons name={copied ? 'checkmark' : 'arrow-redo'} size={20} color={theme.secondary} />
            </TouchableOpacity>
          )}

          <SafetyMenu
            target={{ userId: store.ownerId, name: store.name, avatarUrl: store.logoUrl, storeId: store.id }}
          />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <StoreSectionRenderer
          store={store}
          products={products}
          renderProductActions={(product, close) =>
            user && user.id !== store.ownerId ? (
              <TouchableOpacity
                style={[styles.productAction, { backgroundColor: theme.primary }]}
                onPress={() => { close(); handleMessage(); }}
              >
                <Text style={styles.productActionText}>Escribir a la tienda</Text>
              </TouchableOpacity>
            ) : null
          }
          onAddToCart={cart.enabled ? cart.add : undefined}
        />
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
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  centered: {
    flex: 1,
    backgroundColor: Colors.dark.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  notFoundTitle: {
    color: Colors.dark.text,
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
    marginBottom: Spacing.sm,
  },
  notFoundText: {
    color: Colors.dark.icon,
    fontSize: Typography.sizes.sm,
    textAlign: 'center',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  backButton: {
    alignSelf: 'flex-start',
  },
  backText: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.semibold,
  },
  content: {
    paddingHorizontal: Spacing.sm,
    paddingBottom: Spacing.xxl,
  },
  favIcon: {
    fontSize: Typography.sizes.xxl,
    fontWeight: Typography.weights.bold,
  },
  topBarRight: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  iconButton: {
    padding: Spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  productAction: { height: 44, borderRadius: Radius.md, justifyContent: 'center', alignItems: 'center' },
  productActionText: { color: '#fff', fontWeight: Typography.weights.semibold, fontSize: Typography.sizes.sm },
});