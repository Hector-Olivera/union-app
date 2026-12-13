import { useEffect, useState } from 'react';
import {
  View, Text, TextInput, ScrollView, ActivityIndicator, TouchableOpacity, StyleSheet,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from '@stores/authStore';
import { BrandLogo } from '@components/ui/BrandLogo';
import { StoreInfoCard } from '@components/ui/StoreInfoCard';
import { subscribeToRecentPublicStores, subscribeToStoresWithNews } from '@services/firebase/store';
import { searchPublicStores } from '@services/firebase/community';
import { reportError } from '@services/reportError';
import type { Store } from '@/types/store';
import { Colors, Typography, Spacing, Radius } from '@constants/theme';

const openStore = (id: string) => router.push(`/tienda/${id}` as any);

const StoreGrid = ({ stores, label, text }: {
  stores: Store[];
  label: string;
  text: (s: Store) => string;
}) => (
  <View style={styles.grid}>
    {stores.map(s => (
      <View key={s.id} style={styles.gridItem}>
        <StoreInfoCard
          storeId={s.id}
          storeName={s.name}
          logoUrl={s.logoUrl}
          bannerUrl={s.bannerUrl}
          contentLabel={label}
          contentText={text(s)}
          onPress={() => openStore(s.id)}
        />
      </View>
    ))}
  </View>
);

// Pantalla pública: se puede explorar sin cuenta
export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const user = useAuthStore(s => s.user);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Store[]>([]);
  const [searching, setSearching] = useState(false);
  const [newStores, setNewStores] = useState<Store[]>([]);
  const [newsStores, setNewsStores] = useState<Store[]>([]);
  const [newLoaded, setNewLoaded] = useState(false);
  const [newsLoaded, setNewsLoaded] = useState(false);
  const loaded = newLoaded && newsLoaded;

  useEffect(() => {
    const unsubNew = subscribeToRecentPublicStores(30, 12, (s) => { setNewStores(s); setNewLoaded(true); });
    const unsubNews = subscribeToStoresWithNews(30, (s) => { setNewsStores(s); setNewsLoaded(true); });
    return () => { unsubNew(); unsubNews(); };
  }, []);

  // Búsqueda con espera de 400 ms para no consultar en cada letra
  useEffect(() => {
    const q = query.trim();
    if (!q) { setResults([]); return; }
    setSearching(true);
    const timeout = setTimeout(async () => {
      try {
        setResults((await searchPublicStores(q)) as Store[]);
      } catch (e) {
        reportError(e, 'public-search');
      } finally {
        setSearching(false);
      }
    }, 400);
    return () => clearTimeout(timeout);
  }, [query]);

  const searchActive = query.trim().length > 0;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.inner}>
          <View style={styles.header}>
            <BrandLogo size={36} textSize={18} />
            {user ? (
              <TouchableOpacity style={styles.outlineButton} onPress={() => router.replace('/(app)' as any)}>
                <Text style={styles.outlineText}>Ir a la app</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.headerButtons}>
                <TouchableOpacity style={styles.outlineButton} onPress={() => router.push('/(auth)/login' as any)}>
                  <Text style={styles.outlineText}>Ingresar</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.primaryButton} onPress={() => router.push('/(auth)/register' as any)}>
                  <Text style={styles.primaryText}>Crear cuenta</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          <View style={styles.searchBox}>
            <Ionicons name="search" size={18} color={Colors.dark.icon} />
            <TextInput
              style={styles.searchInput}
              value={query}
              onChangeText={setQuery}
              placeholder="Buscar tiendas..."
              placeholderTextColor={Colors.dark.icon}
            />
          </View>

          {searchActive ? (
            <>
              {searching && <ActivityIndicator color={Colors.brand.secondary} style={styles.loader} />}
              {!searching && results.length === 0 && (
                <Text style={styles.emptyText}>No encontramos tiendas con ese nombre.</Text>
              )}
              <StoreGrid stores={results} label="ACERCA DE" text={s => s.description || 'Sin descripción todavía.'} />
            </>
          ) : (
            <>
              <Text style={styles.sectionTitle}>Nuevas tiendas</Text>
              {!loaded && <ActivityIndicator color={Colors.brand.secondary} style={styles.loader} />}
              {loaded && newStores.length === 0 && (
                <Text style={styles.emptyText}>Todavía no hay tiendas nuevas.</Text>
              )}
              <StoreGrid stores={newStores} label="ACERCA DE" text={s => s.description || 'Sin descripción todavía.'} />

              <Text style={styles.sectionTitle}>Novedades</Text>
              {loaded && newsStores.length === 0 && (
                <Text style={styles.emptyText}>No hay novedades por ahora.</Text>
              )}
              <StoreGrid stores={newsStores} label="NOVEDAD" text={s => s.announcements?.[0]?.text || ''} />
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  content: { paddingHorizontal: Spacing.sm, paddingBottom: Spacing.xxl },
  inner: { width: '100%', maxWidth: 1600, alignSelf: 'center' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: Spacing.lg, gap: Spacing.md, flexWrap: 'wrap',
  },
  headerButtons: { flexDirection: 'row', gap: Spacing.sm },
  searchBox: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'center',  gap: Spacing.sm, 
    height: 48, width: '100%', maxWidth: 600, paddingHorizontal: Spacing.md,
    backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1,
    borderColor: 'rgba(56,189,248,0.3)', borderRadius: Radius.md,
    marginBottom: Spacing.lg,
  },
  searchInput: { flex: 1, color: Colors.dark.text, fontSize: Typography.sizes.md },
  sectionTitle: {
    color: Colors.dark.text, fontSize: Typography.sizes.lg, fontWeight: Typography.weights.bold,
    marginTop: Spacing.lg, marginBottom: Spacing.md,
  },
  loader: { marginVertical: Spacing.md },
  emptyText: { color: Colors.dark.icon, fontSize: Typography.sizes.sm, fontStyle: 'italic', marginBottom: Spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  gridItem: { flexBasis: 300, flexGrow: 1, minWidth: 240, maxWidth: 380 },
  primaryButton: {
    height: 40, paddingHorizontal: Spacing.lg, borderRadius: Radius.md,
    backgroundColor: Colors.brand.primary, justifyContent: 'center',
  },
  primaryText: { color: '#fff', fontWeight: Typography.weights.semibold, fontSize: Typography.sizes.sm },
  outlineButton: {
    height: 40, paddingHorizontal: Spacing.lg, borderRadius: Radius.md, justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.brand.secondary,
  },
  outlineText: { color: Colors.brand.secondary, fontWeight: Typography.weights.semibold, fontSize: Typography.sizes.sm },
});