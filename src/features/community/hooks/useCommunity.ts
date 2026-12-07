import { useState, useEffect, useCallback } from 'react';
import { useAuthStore } from '@stores/authStore';
import { useBlockStore } from '@stores/blockStore';
import { getUserStore } from '@services/firebase/store';
import { toggleFavorite, recordVisit, searchPublicStores } from '@services/firebase/community';
import type { StoreSummary } from '@/types/community';
import type { Store } from '@/types/store';
import { doc, updateDoc } from 'firebase/firestore';
import { 
  subscribeToStore, subscribeToRecentPublicStores, subscribeToStoresWithNews,
 } from '@services/firebase/store';
import { db } from '@/services/firebase/config';
import { runSafely } from '@services/reportError';

export const useCommunity = () => {
  const { user, setUser } = useAuthStore();
  const [favoriteStores, setFavoriteStores] = useState<StoreSummary[]>([]);
  const [recentStores, setRecentStores] = useState<StoreSummary[]>([]);
  const blockedIds = useBlockStore(s => s.blockedIds);
  const [loading, setLoading] = useState(true);

  const toSummaryWithNews = (store: Store): StoreSummary => {
    const latestAnnouncement = (store.announcements || [])[0];
    const lastVisit = (user?.recentVisits || []).find(v => v.storeId === store.id);
    const isUnseen = !!latestAnnouncement &&
    (!lastVisit || latestAnnouncement.createdAt > lastVisit.visitedAt);

    return {
      id: store.id,
      name: store.name,
      logoUrl: store.logoUrl,
      bannerUrl: store.bannerUrl,
      themeId: store.themeId,
      hasAnnouncement: !!latestAnnouncement,
      isAnnouncementUnseen: isUnseen,
      latestAnnouncementText: latestAnnouncement?.text,
    };
  };

  const favIds = user?.favorites || [];
  const recentIds = (user?.recentVisits || []).map(v => v.storeId);

  const favIdsKey = favIds.join(',');
  const recentIdsKey = recentIds.join(',');

  useEffect(() => {
    if (!user) {
      setFavoriteStores([]);
      setRecentStores([]);
      setLoading(false);
      return;
    }

  const allIds = [...new Set([...favIds, ...recentIds])];

  if (allIds.length === 0) {
    setFavoriteStores([]);
    setRecentStores([]);
    setLoading(false);
    return;
  }

  setLoading(true);
  const storesMap = new Map<string, Store>();
  let receivedCount = 0;

  const unsubscribes = allIds.map(id =>
    subscribeToStore(id, (store) => {
      if (store) storesMap.set(id, store);
      receivedCount++;

      const allStores = Array.from(storesMap.values());
      setFavoriteStores(
        allStores.filter(s => favIds.includes(s.id)).map(toSummaryWithNews)
      );
      setRecentStores(
        allStores.filter(s => recentIds.includes(s.id)).map(toSummaryWithNews)
      );

      if (receivedCount >= allIds.length) setLoading(false);
    })
  );

  return () => unsubscribes.forEach(unsub => unsub());
}, [user?.id, favIdsKey, recentIdsKey]);
 


  const isFavorite = (storeId: string) => (user?.favorites || []).includes(storeId);

  const toggleFav = (storeId: string) => runSafely(async () => {
  if (!user) return;
  const currentlyFav = isFavorite(storeId);
  await toggleFavorite(user.id, storeId, currentlyFav);
  const updated = currentlyFav
    ? (user.favorites || []).filter(id => id !== storeId)
    : [...(user.favorites || []), storeId];
  setUser({ ...user, favorites: updated });
}, 'toggle-favorite');

const visitStore = (storeId: string) => runSafely(async () => {
  if (!user) return;
  const updated = await recordVisit(user.id, storeId, user.recentVisits || []);
  setUser({ ...user, recentVisits: updated });
}, 'visit-store');

const removeVisit = (storeId: string) => runSafely(async () => {
  if (!user) return;
  const updated = (user.recentVisits || []).filter(v => v.storeId !== storeId);
  await updateDoc(doc(db, 'players', user.id), { recentVisits: updated });
  setUser({ ...user, recentVisits: updated });
  setRecentStores(prev => prev.filter(s => s.id !== storeId));
}, 'remove-visit');

  const [newStores, setNewStores] = useState<Store[]>([]);
  const [newsStores, setNewsStores] = useState<Store[]>([]);

  useEffect(() => subscribeToRecentPublicStores(30, 12, setNewStores), []);
  useEffect(() => subscribeToStoresWithNews(30, setNewsStores), []);

  // El ID de la tienda es el UID del dueño, así que comparar el ID alcanza
  const notBlocked = <T extends { id: string }>(items: T[]) =>
    items.filter(item => !blockedIds.includes(item.id));

  const visibleFavorites = notBlocked(favoriteStores);
  const visibleRecents = notBlocked(recentStores);

  const storesWithNews = [...visibleFavorites, ...visibleRecents]
    .filter((s, i, arr) => arr.findIndex(x => x.id === s.id) === i)
    .filter(s => s.hasAnnouncement);

  const search = async (queryText: string) => notBlocked(await searchPublicStores(queryText));

  // "¿Te enteraste?": novedades de tiendas que todavía no visitaste ni guardaste
  const seenIds = new Set([
    ...(user?.recentVisits || []).map(v => v.storeId),
    ...(user?.favorites || []),
  ]);
  const unvisitedNewsStores = newsStores.filter(s => !seenIds.has(s.id));
  
  return {
    favoriteStores: visibleFavorites,
    recentStores: visibleRecents,
    loading,
    isFavorite, toggleFav, visitStore, search, removeVisit, storesWithNews,
    newStores: notBlocked(newStores),
    unvisitedNewsStores: notBlocked(unvisitedNewsStores),
  };
};