// 'md' equivale a los tamaños que la tienda tenía hasta ahora
export const LOGO_SIZES = { sm: 56, md: 80, lg: 120 } as const;

export const BANNER_HEIGHTS = {
  web:    { sm: 160, md: 280, lg: 380 },
  mobile: { sm: 100, md: 140, lg: 200 },
} as const;

export const LOGO_ALIGN_OPTIONS = [
  { id: 'left', label: 'Izquierda' },
  { id: 'center', label: 'Centro' },
  { id: 'right', label: 'Derecha' },
] as const;