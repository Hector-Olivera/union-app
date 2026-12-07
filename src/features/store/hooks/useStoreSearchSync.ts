import { useEffect } from 'react';
import { useStoreStore } from '@stores/storeStore';
import { updateStore } from '@services/firebase/store';
import { buildSearchTokens } from '@utils/searchTokens';
import { runSafely } from '@services/reportError';

// Mantiene al día dos campos que existen solo para poder consultar rápido en Firestore:
// las palabras del nombre (búsqueda) y la fecha de la última novedad (lista de novedades).
// También arregla las tiendas anteriores a estos campos, la primera vez que su dueño abre la app.
export const useStoreSearchSync = () => {
  const store = useStoreStore(s => s.store);
  const name = store?.name;
  const storedTokens = (store?.searchTokens || []).join(',');
  const latestNews = store?.announcements?.[0]?.createdAt;
  const storedLatest = store?.latestAnnouncementAt;

  useEffect(() => {
    if (!store || !name) return;
    const updates: Record<string, any> = {};

    const tokens = buildSearchTokens(name);
    if (tokens.join(',') !== storedTokens) updates.searchTokens = tokens;
    if (latestNews && latestNews !== storedLatest) updates.latestAnnouncementAt = latestNews;

    if (Object.keys(updates).length === 0) return;
    runSafely(() => updateStore(store.id, updates), 'store-sync');
  }, [store?.id, name, storedTokens, latestNews, storedLatest]);
};