import type { Product } from '@/types/product';

export const MAX_PRODUCT_IMAGES = 3;

// Los productos anteriores solo tienen imageUrl: se tratan como una galería de 1 foto
export const getProductImages = (
  p?: Pick<Product, 'imageUrl' | 'imageUrls'> | null
): string[] => {
  if (!p) return [];
  if (p.imageUrls && p.imageUrls.length > 0) return p.imageUrls.slice(0, MAX_PRODUCT_IMAGES);
  return p.imageUrl ? [p.imageUrl] : [];
};