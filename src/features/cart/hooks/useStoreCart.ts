import { useMemo } from 'react';
import { useCartStore, type CartItem } from '@stores/cartStore';
import { normalizeWhatsapp, isValidEmail, orderTotal, type OrderLine } from '@utils/orderMessage';
import type { Store } from '@/types/store';
import type { Product } from '@/types/product';

const EMPTY: CartItem[] = [];

export type CartLine = CartItem & { product?: Product };

// Une el carrito guardado con los productos vigentes de la tienda
export const useStoreCart = (store: Store | null, products: Product[], isOwner = false) => {
  const items = useCartStore(s => (store ? s.carts[store.id] : undefined)) ?? EMPTY;
  const addItem = useCartStore(s => s.addItem);
  const setQty = useCartStore(s => s.setQuantity);
  const removeItem = useCartStore(s => s.removeItem);
  const clearCart = useCartStore(s => s.clearCart);

  const settings = store?.orderSettings;
  const hasDestination = !!settings && (
    settings.channel === 'whatsapp'
      ? !!normalizeWhatsapp(settings.whatsapp || '')
      : isValidEmail(settings.email || '')
  );
  // El dueño no arma pedidos en su propia tienda
  const enabled = !!store && !isOwner && !!settings?.enabled && hasDestination;

  const lines: CartLine[] = useMemo(
    () => items.map(i => ({ ...i, product: products.find(p => p.id === i.productId) })),
    [items, products]
  );
  const orderLines: OrderLine[] = useMemo(
    () => lines
      .filter(l => l.product)
      .map(l => ({ name: l.product!.name, price: l.product!.price, quantity: l.quantity })),
    [lines]
  );

  const count = orderLines.reduce((n, l) => n + l.quantity, 0);
  const total = orderTotal(orderLines);

  return {
    enabled, settings, lines, orderLines, count, total,
    add: (product: Product, quantity = 1): boolean =>
      store ? addItem(store.id, { id: product.id, name: product.name }, quantity) : false,
    setQuantity: (productId: string, quantity: number) => { if (store) setQty(store.id, productId, quantity); },
    remove: (productId: string) => { if (store) removeItem(store.id, productId); },
    clear: () => { if (store) clearCart(store.id); },
  };
};

export type StoreCartApi = ReturnType<typeof useStoreCart>;