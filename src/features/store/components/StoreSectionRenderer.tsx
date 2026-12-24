import { StyleSheet, View } from 'react-native';
import { LogoSection } from './sections/LogoSection';
import { BannerSection } from './sections/BannerSection';
import { ProductGridSection } from './sections/ProductGridSection';
import { AboutSection } from './sections/AboutSection';
import { ContactSection } from './sections/ContactSection';
import { CarouselSection } from './sections/CarouselSection';
import type { Store } from '@/types/store';
import { THEME_OPTIONS } from '@stores/themeStore';
import { Product } from '@/types/product';
import { HoursSection } from './sections/HoursSection';
import { AnnouncementsSection } from './sections/AnnouncementsSection';
import { ReactNode } from 'react';

type Props = {
  store: Store;
  products?: Product[];
  renderProductActions?: (product: Product, close: () => void) => ReactNode;
  onAddToCart?: (product: Product, quantity: number) => boolean;
};

export const StoreSectionRenderer = ({ store, products = [], renderProductActions, onAddToCart }: Props) => {
  const theme = THEME_OPTIONS.find(t => t.id === store.themeId) || THEME_OPTIONS[0];
  const visibleSections = store.layout
    .filter(s => s.visible)
    .sort((a, b) => a.order - b.order);

  return (
    <View style={styles.wrapContainer}>
      {visibleSections.map((section) => {
        switch (section.type) {
          case 'logo':
            return <View key={section.id} style={styles.fullWidth}><LogoSection storeName={store.name} primaryColor={theme.primary} logoUrl={store.logoUrl} size={store.logoSize} align={store.logoAlign} /></View>;
          case 'banner':
            return <View key={section.id} style={styles.fullWidth}><BannerSection storeName={store.name} description={store.description} primaryColor={theme.primary} secondaryColor={theme.secondary} bannerUrl={store.bannerUrl} size={store.bannerSize} /></View>;
          case 'product_grid':
            return <View key={section.id} style={styles.fullWidth}><ProductGridSection key={section.id} primaryColor={theme.accent} products={products} renderProductActions={renderProductActions} onAddToCart={onAddToCart} /></View>;
          case 'carousel':
            return <View key={section.id} style={styles.fullWidth}><CarouselSection primaryColor={theme.primary} images={store.carouselImages} /></View>;
          case 'about':
            if (!store.description?.trim()) return null;
            return <View key={section.id} style={styles.inlineItem}><AboutSection description={store.description} /></View>;
          case 'contact':
            if (!store.contact || (!store.contact.phone && !store.contact.whatsapp && !store.contact.address && !store.contact.instagram)) return null;
            return <View key={section.id} style={styles.inlineItem}><ContactSection primaryColor={theme.accent} contact={store.contact} /></View>;
          case 'hours':
            return <View key={section.id} style={styles.inlineItem}><HoursSection hours={store.businessHours} primaryColor={theme.accent} /></View>;
          case 'announcements':
            if (!(store.announcements || []).length) return null;
            return <View key={section.id} style={styles.inlineItem}><AnnouncementsSection announcements={store.announcements} primaryColor={theme.primary} /></View>;
          default:
            return null;
        }
      })}
    </View>
  );
};
const styles = StyleSheet.create({
  wrapContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-evenly',
    gap: 16,
  },
  fullWidth: {
    width: '100%',
  },
  inlineItem: {
    width: '47%',
    maxWidth: 300,
    minWidth: 140, 
    flexGrow: 0,
  },
});