import { useRef, useState } from 'react';
import {
  View, Text, Image, TouchableOpacity, Pressable, Modal, ScrollView, Platform,
  KeyboardAvoidingView, StyleSheet,
} from 'react-native';
import { useCartStore } from '@stores/cartStore';
import { useResponsiveLayout } from '@hooks/useResponsiveLayout';
import { reportError } from '@services/reportError';
import { buildStoreUrl } from '@utils/storeLink';
import { openExternalUrl, isMobileBrowser } from '@utils/openUrl';
import { getProductImages } from '@utils/productImages';
import {
  formatPrice, buildOrderMessage, buildWhatsappUrl, buildMailtoUrl, buildGmailUrl,
  normalizeWhatsapp, isValidEmail,
} from '@utils/orderMessage';
import { Colors, Typography, Spacing, Radius } from '@constants/theme';
import type { StoreCartApi } from '../hooks/useStoreCart';
import { FocusInput } from '@/components/ui/FocusInput';

type Props = {
  visible: boolean;
  onClose: () => void;
  storeId: string;
  storeName: string;
  color: string;
  cart: StoreCartApi;
};

const Thumb = ({ uri, dim }: { uri?: string; dim?: boolean }) =>
  uri ? (
    <Image source={{ uri }} style={[styles.thumb, dim && { opacity: 0.4 }]} resizeMode="cover" />
  ) : (
    <View style={[styles.thumb, styles.thumbPlaceholder]}>
      <Text style={styles.thumbIcon}>📦</Text>
    </View>
  );

export const CartSheet = ({ visible, onClose, storeId, storeName, color, cart }: Props) => {
  const { isWeb } = useResponsiveLayout();
  const buyerName = useCartStore(s => s.buyerName);
  const setBuyerName = useCartStore(s => s.setBuyerName);
  const scrollRef = useRef<ScrollView>(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const channel = cart.settings?.channel;
  // En la computadora, el correo se envía por Gmail en el navegador; en el celular y en
  // la app instalada, con la aplicación de correo
  const emailOnDesktop = isWeb && channel === 'email' && !isMobileBrowser();

  const buildMessage = () => buildOrderMessage({
    storeName,
    storeUrl: buildStoreUrl(storeId),
    lines: cart.orderLines,
    buyerName,
    note,
  });

  const open = (url: string) => {
    openExternalUrl(url)
      .then(() => setSent(true))
      .catch((e) => {
        reportError(e, 'order-send');
        setError('No pudimos abrir la aplicación. Probá copiar el pedido.');
      });
  };

  // WhatsApp, o correo con la aplicación de correo (mailto)
  const handleSend = () => {
    setError(null);
    const message = buildMessage();
    let url: string | null = null;

    if (cart.settings?.channel === 'whatsapp') {
      const number = normalizeWhatsapp(cart.settings.whatsapp || '');
      if (number) url = buildWhatsappUrl(number, message);
    } else if (cart.settings && isValidEmail(cart.settings.email || '')) {
      url = buildMailtoUrl(cart.settings.email, storeName, message);
    }

    if (!url) {
      setError('Esta tienda no configuró bien su contacto para pedidos.');
      return;
    }
    // Se abre directo desde el toque, sin esperas antes: así el navegador no lo bloquea
    open(url);
  };

  const handleGmail = () => {
    setError(null);
    if (!cart.settings || !isValidEmail(cart.settings.email || '')) {
      setError('Esta tienda no configuró bien su contacto para pedidos.');
      return;
    }
    open(buildGmailUrl(cart.settings.email, storeName, buildMessage()));
  };

  const handleCopy = async () => {
    try {
      await (navigator as any).clipboard.writeText(buildMessage());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('No pudimos copiar el pedido.');
    }
  };

  // Siempre se pregunta antes de vaciar
  const askClear = () => {
    setConfirmClear(true);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 60);
  };

  const handleClear = () => {
    cart.clear();
    setSent(false);
    setNote('');
    setConfirmClear(false);
    onClose();
  };

  const handleClose = () => {
    setSent(false);
    setError(null);
    setConfirmClear(false);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType={isWeb ? 'fade' : 'slide'} onRequestClose={handleClose}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={[styles.backdrop, isWeb && styles.backdropWeb]}>
          {/* El fondo y la hoja son hermanos: un toque en la hoja nunca llega al fondo */}
          <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />

          <View style={[styles.sheet, isWeb && styles.sheetWeb]}>
            <View style={styles.header}>
              <Text style={styles.title} numberOfLines={1}>Mi pedido · {storeName}</Text>
              <TouchableOpacity onPress={handleClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Text style={styles.close}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              {cart.lines.length === 0 && <Text style={styles.empty}>Tu pedido está vacío.</Text>}

              {cart.lines.map(line => (
                <View key={line.productId} style={styles.line}>
                  {line.product ? (
                    <>
                      <Thumb uri={getProductImages(line.product)[0]} />
                      <View style={styles.lineInfo}>
                        <Text style={styles.lineName} numberOfLines={2}>{line.product.name}</Text>
                        <Text style={styles.linePrice}>
                          {formatPrice(line.product.price)} c/u · {formatPrice(line.product.price * line.quantity)}
                        </Text>
                      </View>
                      <View style={styles.stepper}>
                        <TouchableOpacity style={styles.stepButton} onPress={() => cart.setQuantity(line.productId, line.quantity - 1)}>
                          <Text style={styles.stepText}>−</Text>
                        </TouchableOpacity>
                        <Text style={styles.qty}>{line.quantity}</Text>
                        <TouchableOpacity style={styles.stepButton} onPress={() => cart.setQuantity(line.productId, line.quantity + 1)}>
                          <Text style={styles.stepText}>+</Text>
                        </TouchableOpacity>
                      </View>
                    </>
                  ) : (
                    <>
                      <Thumb dim />
                      <View style={styles.lineInfo}>
                        <Text style={[styles.lineName, styles.unavailable]} numberOfLines={2}>{line.name}</Text>
                        <Text style={styles.linePrice}>Ya no está disponible: no se incluye en el pedido</Text>
                      </View>
                      <TouchableOpacity onPress={() => cart.remove(line.productId)}>
                        <Text style={styles.removeText}>Quitar</Text>
                      </TouchableOpacity>
                    </>
                  )}
                </View>
              ))}

              {cart.lines.length > 0 && (
                <>
                  <Text style={styles.label}>TU NOMBRE (opcional)</Text>
                  <FocusInput
                    value={buyerName}
                    onChangeText={setBuyerName}
                    placeholder="Para que la tienda sepa quién sos"
                    maxLength={60}
                  />
                  <Text style={styles.label}>NOTAS (opcional)</Text>
                  <FocusInput
                    style={styles.noteInput}
                    value={note}
                    onChangeText={setNote}
                    placeholder="Aclaraciones, horario de retiro, etc."
                    multiline
                    maxLength={300}
                  />

                  <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Total estimado</Text>
                    <Text style={styles.totalValue}>{formatPrice(cart.total)}</Text>
                  </View>

                  <Text style={styles.disclaimer}>
                    El pedido se envía directamente a la tienda. No se realiza ningún pago en la app: el precio
                    final, la disponibilidad, la entrega y el pago los acordás con la tienda.
                  </Text>

                  {!!error && <Text style={styles.errorText}>{error}</Text>}

                  <TouchableOpacity
                    style={[styles.sendButton, { backgroundColor: color }, cart.orderLines.length === 0 && styles.disabled]}
                    onPress={emailOnDesktop ? handleGmail : handleSend}
                    disabled={cart.orderLines.length === 0}
                  >
                    <Text style={styles.sendText}>
                      {channel === 'whatsapp'
                        ? 'Enviar por WhatsApp'
                        : emailOnDesktop ? 'Enviar con Gmail' : 'Enviar por email'}
                    </Text>
                  </TouchableOpacity>

                  {emailOnDesktop && (
                    <TouchableOpacity style={styles.secondaryButton} onPress={handleSend}>
                      <Text style={styles.secondaryText}>Usar otro programa de correo</Text>
                    </TouchableOpacity>
                  )}

                  {isWeb && (
                    <TouchableOpacity style={styles.secondaryButton} onPress={handleCopy}>
                      <Text style={styles.secondaryText}>{copied ? 'Pedido copiado ✓' : 'Copiar pedido'}</Text>
                    </TouchableOpacity>
                  )}

                  {confirmClear ? (
                    <View style={styles.confirmBox}>
                      <Text style={styles.confirmTitle}>¿Vaciar el pedido?</Text>
                      <Text style={styles.confirmText}>
                        Se van a quitar todos los productos. Esta acción no se puede deshacer.
                      </Text>
                      <View style={styles.confirmActions}>
                        <TouchableOpacity style={styles.confirmCancel} onPress={() => setConfirmClear(false)}>
                          <Text style={styles.confirmCancelText}>Cancelar</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.confirmOk} onPress={handleClear}>
                          <Text style={styles.confirmOkText}>Sí, vaciar</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ) : sent ? (
                    <View style={styles.sentBox}>
                      <Text style={styles.sentText}>
                        Se abrió {channel === 'whatsapp' ? 'WhatsApp' : 'el correo'} con el pedido.
                        {isWeb && channel === 'email' ? ' Si no se abrió nada, probá otra opción o "Copiar pedido".' : ''}
                        {' '}Si ya lo enviaste, podés vaciarlo.
                      </Text>
                      <TouchableOpacity onPress={askClear}>
                        <Text style={[styles.clearLink, { color }]}>Ya lo envié, vaciar pedido</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <TouchableOpacity onPress={askClear} style={styles.clearWrap}>
                      <Text style={styles.clearPlain}>Vaciar pedido</Text>
                    </TouchableOpacity>
                  )}
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'flex-end' },
  backdropWeb: { justifyContent: 'center', alignItems: 'center' },
  sheet: {
    backgroundColor: Colors.dark.surface, padding: Spacing.xl, maxHeight: '90%',
    borderTopLeftRadius: Radius.lg, borderTopRightRadius: Radius.lg,
  },
  sheetWeb: { borderRadius: Radius.lg, width: '100%', maxWidth: 480 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  title: { flex: 1, color: Colors.dark.text, fontSize: Typography.sizes.lg, fontWeight: Typography.weights.bold, marginRight: Spacing.md },
  close: { color: Colors.dark.icon, fontSize: Typography.sizes.md },
  empty: { color: Colors.dark.icon, fontSize: Typography.sizes.sm, fontStyle: 'italic', textAlign: 'center', marginVertical: Spacing.lg },
  line: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  thumb: { width: 48, height: 48, borderRadius: Radius.md },
  thumbPlaceholder: { backgroundColor: 'rgba(255,255,255,0.06)', justifyContent: 'center', alignItems: 'center' },
  thumbIcon: { fontSize: 20 },
  lineInfo: { flex: 1 },
  lineName: { color: Colors.dark.text, fontSize: Typography.sizes.md, fontWeight: Typography.weights.medium },
  unavailable: { textDecorationLine: 'line-through', color: Colors.dark.icon },
  linePrice: { color: Colors.dark.icon, fontSize: Typography.sizes.xs, marginTop: 2 },
  removeText: { color: Colors.status.error, fontSize: Typography.sizes.sm, fontWeight: Typography.weights.semibold },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  stepButton: {
    width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center', alignItems: 'center',
  },
  stepText: { color: Colors.dark.text, fontSize: 18, fontWeight: '600' },
  qty: { color: Colors.dark.text, fontSize: Typography.sizes.md, minWidth: 22, textAlign: 'center' },
  label: {
    color: Colors.dark.text, fontSize: Typography.sizes.xs, fontWeight: Typography.weights.bold,
    letterSpacing: 1.5, marginTop: Spacing.md, marginBottom: Spacing.xs,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: Radius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    color: Colors.dark.text, fontSize: Typography.sizes.sm,
  },
  noteInput: { minHeight: 64, textAlignVertical: 'top' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: Spacing.lg },
  totalLabel: { color: Colors.dark.icon, fontSize: Typography.sizes.md },
  totalValue: { color: Colors.dark.text, fontSize: Typography.sizes.xl, fontWeight: Typography.weights.bold },
  disclaimer: { color: Colors.dark.icon, fontSize: Typography.sizes.xs, lineHeight: 16, marginTop: Spacing.sm },
  errorText: { color: Colors.status.error, fontSize: Typography.sizes.xs, marginTop: Spacing.sm },
  sendButton: { height: 48, borderRadius: Radius.md, justifyContent: 'center', alignItems: 'center', marginTop: Spacing.md },
  disabled: { opacity: 0.4 },
  sendText: { color: '#fff', fontSize: Typography.sizes.md, fontWeight: Typography.weights.semibold },
  secondaryButton: {
    height: 44, borderRadius: Radius.md, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center', marginTop: Spacing.sm,
  },
  secondaryText: { color: Colors.dark.text, fontSize: Typography.sizes.sm },
  sentBox: { marginTop: Spacing.md, gap: Spacing.xs },
  sentText: { color: Colors.dark.icon, fontSize: Typography.sizes.sm, lineHeight: 20 },
  clearLink: { fontSize: Typography.sizes.sm, fontWeight: Typography.weights.semibold },
  clearWrap: { alignItems: 'center', marginTop: Spacing.md },
  clearPlain: { color: Colors.dark.icon, fontSize: Typography.sizes.sm, textDecorationLine: 'underline' },
  confirmBox: {
    marginTop: Spacing.md, padding: Spacing.md, borderRadius: Radius.md, gap: Spacing.xs,
    backgroundColor: 'rgba(255,82,82,0.08)', borderWidth: 1, borderColor: 'rgba(255,82,82,0.35)',
  },
  confirmTitle: { color: Colors.dark.text, fontSize: Typography.sizes.md, fontWeight: Typography.weights.bold },
  confirmText: { color: Colors.dark.icon, fontSize: Typography.sizes.sm, lineHeight: 20 },
  confirmActions: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm },
  confirmCancel: {
    flex: 1, height: 42, borderRadius: Radius.md, borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
  },
  confirmCancelText: { color: Colors.dark.text, fontSize: Typography.sizes.sm },
  confirmOk: {
    flex: 1, height: 42, borderRadius: Radius.md, backgroundColor: Colors.status.error,
    justifyContent: 'center', alignItems: 'center',
  },
  confirmOkText: { color: '#fff', fontSize: Typography.sizes.sm, fontWeight: Typography.weights.semibold },
});