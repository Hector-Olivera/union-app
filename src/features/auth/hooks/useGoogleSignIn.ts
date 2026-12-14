import { useState } from 'react';
import {
  GoogleAuthProvider, getAuth, signInWithPopup, browserPopupRedirectResolver,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@services/firebase/config';
import { reportError } from '@services/reportError';
import { getAuthErrorMessage } from '@utils/authErrors';

export const useGoogleSignIn = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signInWithGoogle = async () => {
    setError(null);
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      // Esta llamada va primero a propósito: los navegadores solo dejan abrir
      // la ventana emergente si se dispara directo desde el click
      const result = await signInWithPopup(getAuth(), provider, browserPopupRedirectResolver);

      const userRef = doc(db, 'players', result.user.uid);
      const snap = await getDoc(userRef);
      if (!snap.exists()) {
        await setDoc(userRef, {
          id: result.user.uid,
          email: result.user.email,
          displayName: result.user.displayName || 'Usuario',
          avatarUrl: result.user.photoURL || null,
          createdAt: serverTimestamp(),
          level: 1,
          inventory: [],
          armor: null,
        });
      }
    } catch (e: any) {
      if (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request') {
        setError(null); // cerró la ventana: no es un error
      } else if (e.code === 'auth/popup-blocked') {
        setError('Tu navegador bloqueó la ventana de Google. Permitila e intentá de nuevo.');
      } else {
        reportError(e, 'google-signin-web');
        setError(getAuthErrorMessage(e));
      }
    } finally {
      setLoading(false);
    }
  };

  return { signInWithGoogle, loading, error };
};