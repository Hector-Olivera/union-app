import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MAX_CART_ITEMS, MAX_QUANTITY } from '@utils/orderMessage';

// Solo se guarda qué producto y cuántos. El precio y el nombre vigentes se leen de la tienda
// al mostrar y al enviar (el nombre guardado es para marcar un producto que ya no existe).
export type CartItem = { productId: string; name: string; quantity: number };

type CartState = {
  carts: Record<string, CartItem[]>; // un carrito por tienda
  buyerName: string;
  addItem: (storeId: string, product: { id: string; name: string }, quantity?: number) => boolean;
  setQuantity: (storeId: string, productId: string, quantity: number) => void;
  removeItem: (storeId: string, productId: string) => void;
  clearCart: (storeId: string) => void;
  setBuyerName: (name: string) => void;
};

const STORAGE_KEY = 'emprenda-cart';

export const useCartStore = create<CartState>((set, get) => ({
  carts: {},
  buyerName: '',

  // Devuelve false si el pedido ya tiene el máximo de productos distintos
  addItem: (storeId, product, quantity = 1) => {
    const items = get().carts[storeId] || [];
    const existing = items.find(i => i.productId === product.id);
    if (!existing && items.length >= MAX_CART_ITEMS) return false;

    const next = existing
      ? items.map(i =>
          i.productId === product.id
            ? { ...i, name: product.name, quantity: Math.min(i.quantity + quantity, MAX_QUANTITY) }
            : i
        )
      : [...items, { productId: product.id, name: product.name, quantity: Math.min(quantity, MAX_QUANTITY) }];

    set({ carts: { ...get().carts, [storeId]: next } });
    return true;
  },

  setQuantity: (storeId, productId, quantity) => {
    const items = get().carts[storeId] || [];
    const next = quantity <= 0
      ? items.filter(i => i.productId !== productId)
      : items.map(i =>
          i.productId === productId ? { ...i, quantity: Math.min(quantity, MAX_QUANTITY) } : i
        );
    set({ carts: { ...get().carts, [storeId]: next } });
  },

  removeItem: (storeId, productId) => get().setQuantity(storeId, productId, 0),

  clearCart: (storeId) => {
    const { [storeId]: _removed, ...rest } = get().carts;
    set({ carts: rest });
  },

  setBuyerName: (buyerName) => set({ buyerName: buyerName.slice(0, 60) }),
}));

// ── Persistencia propia ──
// No usamos el middleware persist de Zustand: su archivo trae import.meta, que
// no funciona en la versión web. AsyncStorage también usa localStorage en web.
let hydrated = false;

const hydrate = async () => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    hydrated = true; // desde acá, cada cambio se guarda
    if (!raw) return;

    const saved = JSON.parse(raw);
    const savedCarts = saved && typeof saved.carts === 'object' && saved.carts ? saved.carts : {};
    const current = useCartStore.getState();
    // Lo que se agregó mientras se leía no se pierde: tiene prioridad
    useCartStore.setState({
      carts: { ...savedCarts, ...current.carts },
      buyerName: current.buyerName || (typeof saved?.buyerName === 'string' ? saved.buyerName : ''),
    });
  } catch {
    hydrated = true; // si el dato guardado está dañado, se ignora
  }
};

useCartStore.subscribe((state) => {
  if (!hydrated) return;
  AsyncStorage
    .setItem(STORAGE_KEY, JSON.stringify({ carts: state.carts, buyerName: state.buyerName }))
    .catch(() => {});
});

hydrate();