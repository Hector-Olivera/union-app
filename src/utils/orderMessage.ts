import { LEGAL } from '@constants/legal';

export const MAX_CART_ITEMS = 30;
export const MAX_QUANTITY = 99;

export type OrderLine = { name: string; price: number; quantity: number };

// 12500 -> $12.500,00 (formato argentino escrito a mano, sin depender de Intl del dispositivo)
export const formatPrice = (value: number): string => {
  const [int, dec] = Math.abs(value).toFixed(2).split('.');
  const withDots = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${value < 0 ? '-' : ''}$${withDots},${dec}`;
};

// Se calcula en centavos para evitar errores de decimales (0.1 x 3)
export const orderTotal = (lines: OrderLine[]): number =>
  lines.reduce((sum, l) => sum + Math.round(l.price * 100) * l.quantity, 0) / 100;

// "+54 9 11 1234-5678" -> "5491112345678". Devuelve null si no parece un número válido
export const normalizeWhatsapp = (input: string): string | null => {
  let digits = input.replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  return digits.length >= 10 && digits.length <= 15 ? digits : null;
};

export const isValidEmail = (input: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.trim());

export const buildOrderMessage = (p: {
  storeName: string;
  storeUrl: string;
  lines: OrderLine[];
  buyerName?: string;
  note?: string;
}): string => {
  const rows = p.lines.map(
    l => `• ${l.quantity} x ${l.name} — ${formatPrice(l.price)} c/u = ${formatPrice(l.price * l.quantity)}`
  );
  const parts = [
    `Hola! Quiero hacer un pedido en "${p.storeName}":`,
    '',
    ...rows,
    '',
    `Total estimado: ${formatPrice(orderTotal(p.lines))}`,
    '(Precios sujetos a confirmación de la tienda)',
  ];
  if (p.buyerName?.trim()) parts.push('', `Nombre: ${p.buyerName.trim()}`);
  if (p.note?.trim()) parts.push(`Notas: ${p.note.trim()}`);
  parts.push('', `Pedido armado en ${LEGAL.appName}: ${p.storeUrl}`);
  return parts.join('\n');
};

export const buildWhatsappUrl = (number: string, message: string): string =>
  `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

export const buildMailtoUrl = (email: string, storeName: string, message: string): string =>
  `mailto:${email.trim()}?subject=${encodeURIComponent(`Pedido para ${storeName}`)}&body=${encodeURIComponent(message)}`;

// Redactar un correo en Gmail (web de escritorio): abre la redacción sobre la bandeja de
// entrada. Es un enlace no documentado por Google; /u/0/ usa la primera cuenta abierta.
export const buildGmailUrl = (email: string, storeName: string, message: string): string =>
  `https://mail.google.com/mail/u/0/?tf=cm&to=${encodeURIComponent(email.trim())}&su=${encodeURIComponent(`Pedido para ${storeName}`)}&body=${encodeURIComponent(message)}`;