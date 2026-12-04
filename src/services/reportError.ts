import { captureError } from '@services/monitoring';

// Códigos de Firestore que forman parte del funcionamiento normal y no son bugs:
// permiso denegado (reglas, bloqueos), sin conexión y listeners cancelados
const EXPECTED_CODES = ['permission-denied', 'unavailable', 'cancelled'];

export const reportError = (error: any, context: string) => {
  if (EXPECTED_CODES.includes(error?.code)) return;
  captureError(error, context);
};
// Para escrituras que se lanzan sin esperar el resultado (marcar como leído,
// registrar visita). Nunca rompen la pantalla y quedan en Sentry con una etiqueta
// que indica cuál fue. Acá SÍ se reporta permission-denied, para ubicar la causa.
export const runSafely = async (action: () => Promise<unknown>, context: string) => {
  try {
    await action();
  } catch (error: any) {
    if (['unavailable', 'cancelled'].includes(error?.code)) return;
    captureError(error, context);
  }
};