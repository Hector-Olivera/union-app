import {
  formatPrice, orderTotal, normalizeWhatsapp, isValidEmail,
  buildOrderMessage, buildWhatsappUrl, buildMailtoUrl,
  buildGmailUrl,
} from '../orderMessage';

describe('formatPrice', () => {
  it('usa punto de miles y coma decimal', () => {
    expect(formatPrice(12500)).toBe('$12.500,00');
    expect(formatPrice(1234567.5)).toBe('$1.234.567,50');
    expect(formatPrice(0)).toBe('$0,00');
  });
});

describe('orderTotal', () => {
  it('suma sin errores de decimales', () => {
    expect(orderTotal([{ name: 'a', price: 0.1, quantity: 3 }])).toBe(0.3);
    expect(orderTotal([
      { name: 'a', price: 100, quantity: 2 },
      { name: 'b', price: 50.5, quantity: 1 },
    ])).toBe(250.5);
  });
  it('un pedido vacío vale cero', () => {
    expect(orderTotal([])).toBe(0);
  });
});

describe('normalizeWhatsapp', () => {
  it('deja solo los dígitos', () => {
    expect(normalizeWhatsapp('+54 9 11 1234-5678')).toBe('5491112345678');
  });
  it('quita el prefijo internacional 00', () => {
    expect(normalizeWhatsapp('0054 9 11 12345678')).toBe('5491112345678');
  });
  it('rechaza números demasiado cortos o largos', () => {
    expect(normalizeWhatsapp('123')).toBeNull();
    expect(normalizeWhatsapp('1'.repeat(16))).toBeNull();
    expect(normalizeWhatsapp('')).toBeNull();
  });
});

describe('isValidEmail', () => {
  it('valida el formato básico', () => {
    expect(isValidEmail('tienda@correo.com')).toBe(true);
    expect(isValidEmail(' tienda@correo.com ')).toBe(true);
    expect(isValidEmail('tienda@correo')).toBe(false);
    expect(isValidEmail('sin arroba.com')).toBe(false);
  });
});

describe('buildOrderMessage', () => {
  const base = {
    storeName: 'Medialunita',
    storeUrl: 'https://emprendaya.web.app/tienda/abc',
    lines: [{ name: 'Torta', price: 5000, quantity: 2 }],
  };
  it('incluye productos, total y enlace', () => {
    const msg = buildOrderMessage(base);
    expect(msg).toContain('Medialunita');
    expect(msg).toContain('2 x Torta');
    expect(msg).toContain('$10.000,00');
    expect(msg).toContain('https://emprendaya.web.app/tienda/abc');
  });
  it('agrega nombre y notas solo si existen', () => {
    expect(buildOrderMessage(base)).not.toContain('Nombre:');
    const msg = buildOrderMessage({ ...base, buyerName: 'Ana', note: 'Sin azúcar' });
    expect(msg).toContain('Nombre: Ana');
    expect(msg).toContain('Notas: Sin azúcar');
  });
});

describe('enlaces de envío', () => {
  it('arma el enlace de WhatsApp con el texto codificado', () => {
    expect(buildWhatsappUrl('5491112345678', 'Hola mundo'))
      .toBe('https://wa.me/5491112345678?text=Hola%20mundo');
  });
  it('arma el enlace de correo con asunto y cuerpo', () => {
    const url = buildMailtoUrl('tienda@correo.com', 'Medialunita', 'Hola');
    expect(url).toBe('mailto:tienda@correo.com?subject=Pedido%20para%20Medialunita&body=Hola');
  });
  it('arma el enlace de Gmail para redactar', () => {
  expect(buildGmailUrl('tienda@correo.com', 'Medialunita', 'Hola')).toBe(
    'https://mail.google.com/mail/u/0/?tf=cm&to=tienda%40correo.com&su=Pedido%20para%20Medialunita&body=Hola'
  );
});
});