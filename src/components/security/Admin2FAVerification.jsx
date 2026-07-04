import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, ShieldCheck, Mail } from 'lucide-react';

export default function Admin2FAVerification({ onVerify, onSendCode, language = 'fr' }) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [codeSent, setCodeSent] = useState(false);

  useEffect(() => {
    handleSendCode();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSendCode = async () => {
    setSending(true);
    setError('');
    try {
      await onSendCode();
      setCodeSent(true);
      setTimeout(() => setCodeSent(false), 3000);
    } catch (e) {
      setError(e.response?.data?.error || e.message || (language === 'fr' ? 'Erreur' : 'Error'));
    } finally {
      setSending(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await onVerify(code);
    } catch (e) {
      setError(e.response?.data?.error || e.message || (language === 'fr' ? 'Code invalide' : 'Invalid code'));
    } finally {
      setLoading(false);
    }
  };

  const t = {
    fr: {
      title: 'Vérification administrateur',
      subtitle: 'Un code à 6 chiffres a été envoyé à votre email.',
      placeholder: '000000',
      verify: 'Vérifier',
      resend: 'Renvoyer le code',
      codeSent: 'Code renvoyé !',
      loading: 'Vérification...',
    },
    en: {
      title: 'Admin Verification',
      subtitle: 'A 6-digit code has been sent to your email.',
      placeholder: '000000',
      verify: 'Verify',
      resend: 'Resend code',
      codeSent: 'Code resent!',
      loading: 'Verifying...',
    },
  }[language];

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-blue-500 to-teal-500 rounded-2xl mb-4 shadow-lg">
            <ShieldCheck className="w-7 h-7 text-white" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">{t.title}</h2>
          <p className="text-sm text-gray-500 mt-1">{t.subtitle}</p>
        </div>

        <form onSubmit={handleVerify} className="space-y-4">
          <Input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder={t.placeholder}
            maxLength={6}
            inputMode="numeric"
            className="h-14 text-center text-2xl tracking-[0.5em] font-mono font-bold"
            autoFocus
            required
          />

          {error && (
            <p className="text-sm text-red-600 text-center bg-red-50 rounded-lg py-2 px-3">{error}</p>
          )}

          {codeSent && !error && (
            <p className="text-sm text-green-600 text-center">{t.codeSent}</p>
          )}

          <Button
            type="submit"
            disabled={loading || code.length !== 6}
            className="w-full h-11 bg-gradient-to-r from-blue-500 to-teal-500 hover:from-blue-600 hover:to-teal-600 text-white font-semibold shadow-md"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                {t.loading}
              </>
            ) : (
              t.verify
            )}
          </Button>
        </form>

        <button
          onClick={handleSendCode}
          disabled={sending}
          className="w-full mt-4 text-sm text-blue-600 hover:underline flex items-center justify-center gap-1.5 disabled:opacity-50"
        >
          {sending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Mail className="w-3.5 h-3.5" />}
          {t.resend}
        </button>
      </div>
    </div>
  );
}