import {
  doc, updateDoc, arrayUnion, arrayRemove,
  collection, query, where, getDocs, limit,
} from 'firebase/firestore';
import { db } from './config';
import type { RecentVisit } from '@/types/community';
import { parseQuery, matchesAllWords } from '@utils/searchTokens';
import type { Store } from '@/types/store';

const MAX_RECENT_VISITS = 10;

// Agrega o quita una tienda de favoritos
export const toggleFavorite = async (
  userId: string, storeId: string, isFavorite: boolean
): Promise<void> => {
  await updateDoc(doc(db, 'players', userId), {
    favorites: isFavorite ? arrayRemove(storeId) : arrayUnion(storeId),
  });
};

// Registra una visita reciente. Mantiene solo las últimas N,
// y si la tienda ya estaba en el historial, la movemos al principio
// en lugar de duplicarla.
export const recordVisit = async (
  userId: string, storeId: string, currentVisits: RecentVisit[]
): Promise<RecentVisit[]> => {
  const filtered = currentVisits.filter(v => v.storeId !== storeId);
  const updated = [{ storeId, visitedAt: new Date().toISOString() }, ...filtered]
    .slice(0, MAX_RECENT_VISITS);

  await updateDoc(doc(db, 'players', userId), { recentVisits: updated });
  return updated;
};

// Búsqueda por nombre: Firestore devuelve como máximo 30 tiendas y siempre son
// las actuales (no hay caché). Una búsqueda vacía no devuelve nada.
export const searchPublicStores = async (queryText: string): Promise<Store[]> => {
  const { words, serverWord } = parseQuery(queryText);
  if (serverWord.length < 2) return [];

  const snap = await getDocs(query(
    collection(db, 'stores'),
    where('isPublic', '==', true),
    where('searchTokens', 'array-contains', serverWord),
    limit(30)
  ));

  return snap.docs
    .map(d => ({ id: d.id, ...d.data() } as Store))
    .filter(s => matchesAllWords(s.name || '', words));
};