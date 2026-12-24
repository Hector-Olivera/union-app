import { useState } from 'react';
import { View, Text, TextInput, Switch, TouchableOpacity, StyleSheet } from 'react-native';
import { useStoreStore } from '@stores/storeStore';
import { useAppTheme } from '@hooks/useAppTheme';
import { reportError } from '@services/reportError';
import { normalizeWhatsapp, isValidEmail } from '@utils/orderMessage';
import { ChoicePicker } from './ChoicePicker';
import { Colors, Typography, Spacing, Radius } from '@constants/theme';
import type { OrderChannel } from '@/types/store';

const CHANNELS = [
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'email', label: 'Email' },
] as const;

export const OrderSettingsEditor = () => {
  const { colors } = useAppTheme();
  const store = useStoreStore(s => s.store);
  const updateOrderSettings = useStoreStore(s => s.updateOrderSettings);
  const saved = store?.orderSettings;

  const [enabled, setEnabled] = useState(saved?.enabled ?? false);
  const [channel, setChannel] = useState<OrderChannel>(saved?.channel ?? 'whatsapp');
  // Si todavía no cargó uno, se propone el WhatsApp de contacto de la tienda
  const [whatsapp, setWhatsapp] = useState(saved?.whatsapp ?? store?.contact?.whatsapp ?? '');
  const [email, setEmail] = useState(saved?.email ?? '');
  const [error, setError] = useState<string | null>(null);
  const [savedOk, setSavedOk] = useState(false);
  const [saving, setSaving] = useState(false);

  if (!store) return null;

  const normalized = normalizeWhatsapp(whatsapp);

  const handleSave = async () => {
    setError(null);
    setSavedOk(false);
    if (enabled && channel === 'whatsapp' && !normalized) {
      setError('Ingresá un número válido, con código de país y de área.');
      return;
    }
    if (enabled && channel === 'email' && !isValidEmail(email)) {
      setError('Ingresá un email válido.');
      return;
    }
    setSaving(true);
    try {
      await updateOrderSettings({
        enabled,
        channel,
        whatsapp: normalized ?? '',
        email: isValidEmail(email) ? email.trim() : '',
      });
      setSavedOk(true);
    } catch (e) {
      reportError(e, 'order-settings');
      setError('No pudimos guardar los cambios. Intentá de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Pedidos</Text>
          <Text style={styles.subtitle}>
            Tus clientes arman un pedido con los productos y te lo envían por WhatsApp o email. No hay cobro en la app.
          </Text>
        </View>
        <Switch
          value={enabled}
          onValueChange={setEnabled}
          trackColor={{ true: colors.brand.secondary, false: 'rgba(255,255,255,0.2)' }}
        />
      </View>

      {enabled && (
        <>
          <ChoicePicker label="RECIBIR PEDIDOS POR" options={CHANNELS} value={channel} onChange={setChannel} />

          {channel === 'whatsapp' ? (
            <>
              <Text style={styles.label}>NÚMERO DE WHATSAPP</Text>
              <TextInput
                style={styles.input}
                value={whatsapp}
                onChangeText={setWhatsapp}
                placeholder="+54 9 11 1234 5678"
                placeholderTextColor={Colors.dark.icon}
                keyboardType="phone-pad"
              />
              <Text style={styles.hint}>
                {normalized
                  ? `Los pedidos llegarán al +${normalized}`
                  : 'Con código de país y de área, sin el 0 ni el 15.'}
              </Text>
            </>
          ) : (
            <>
              <Text style={styles.label}>EMAIL</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="pedidos@tunegocio.com"
                placeholderTextColor={Colors.dark.icon}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </>
          )}

          <Text style={styles.warning}>
            Este dato es público: cualquier persona que vea tu tienda puede verlo. Usá uno que quieras compartir.
          </Text>
        </>
      )}

      {!!error && <Text style={styles.errorText}>{error}</Text>}

      <TouchableOpacity
        style={[styles.saveButton, { backgroundColor: colors.brand.primary }]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={styles.saveText}>{saving ? 'Guardando...' : savedOk ? 'Guardado ✓' : 'Guardar'}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: Radius.lg, borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)', padding: Spacing.lg, marginBottom: Spacing.lg,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  headerText: { flex: 1 },
  title: { color: Colors.dark.text, fontSize: Typography.sizes.lg, fontWeight: Typography.weights.semibold },
  subtitle: { color: Colors.dark.icon, fontSize: Typography.sizes.sm, lineHeight: 20, marginTop: 2 },
  label: {
    color: Colors.dark.text, fontSize: Typography.sizes.xs, fontWeight: Typography.weights.bold,
    letterSpacing: 1.5, marginTop: Spacing.md, marginBottom: Spacing.xs,
  },
  input: {
    height: 44, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)', borderRadius: Radius.md, paddingHorizontal: Spacing.md,
    color: Colors.dark.text, fontSize: Typography.sizes.md,
  },
  hint: { color: Colors.dark.icon, fontSize: Typography.sizes.xs, marginTop: Spacing.xs },
  warning: { color: Colors.dark.icon, fontSize: Typography.sizes.xs, lineHeight: 16, marginTop: Spacing.md, fontStyle: 'italic' },
  errorText: { color: Colors.status.error, fontSize: Typography.sizes.xs, marginTop: Spacing.sm },
  saveButton: { height: 44, borderRadius: Radius.md, justifyContent: 'center', alignItems: 'center', marginTop: Spacing.md },
  saveText: { color: '#fff', fontWeight: Typography.weights.semibold, fontSize: Typography.sizes.sm },
});