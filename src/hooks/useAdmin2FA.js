import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';

const STORAGE_KEY = 'admin_2fa_verified';
const SESSION_DURATION = 8 * 60 * 60 * 1000; // 8 hours

export function useAdmin2FA(user) {
  const [isVerified, setIsVerified] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (!user) {
      setChecking(true);
      return;
    }

    // Non-admins don't need 2FA
    if (user.role !== 'admin') {
      setIsVerified(true);
      setNeedsVerification(false);
      setChecking(false);
      return;
    }

    // Check existing session verification
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const { expires_at } = JSON.parse(stored);
        if (new Date(expires_at) > new Date()) {
          setIsVerified(true);
          setNeedsVerification(false);
          setChecking(false);
          return;
        }
      } catch (_) {
        // Corrupted storage — fall through to needs verification
      }
    }

    setIsVerified(false);
    setNeedsVerification(true);
    setChecking(false);
  }, [user]);

  const verify = async (code) => {
    const response = await base44.functions.invoke('verifyAdmin2FACode', { code });
    const data = response?.data || {};

    // Le drapeau local ne doit être posé que si le serveur a validé le code
    if (!data.success || !data.verified) {
      throw new Error(data.error || 'Code invalide ou expiré');
    }

    const expires_at = data.expires_at || new Date(Date.now() + SESSION_DURATION).toISOString();
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ expires_at }));
    setIsVerified(true);
    setNeedsVerification(false);
    return data;
  };

  const sendCode = async () => {
    return await base44.functions.invoke('sendAdmin2FACode', {});
  };

  const reset = () => {
    sessionStorage.removeItem(STORAGE_KEY);
    setIsVerified(false);
    setNeedsVerification(true);
  };

  return { isVerified, needsVerification, checking, verify, sendCode, reset };
}