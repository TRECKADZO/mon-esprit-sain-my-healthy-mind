import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAdmin2FA } from '@/hooks/useAdmin2FA';
import Admin2FAVerification from '@/components/security/Admin2FAVerification';
import { Loader2 } from 'lucide-react';

export default function AdminGate({ children, language = 'fr' }) {
  const { data: user, isLoading } = useQuery({
    queryKey: ['adminGateUser'],
    queryFn: () => base44.auth.me(),
  });

  const { isVerified, needsVerification, checking, verify, sendCode } = useAdmin2FA(user);

  // Still loading the user
  if (isLoading || checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  // Admin without verified 2FA → show verification screen
  if (user && user.role === 'admin' && needsVerification && !isVerified) {
    return (
      <Admin2FAVerification
        onVerify={verify}
        onSendCode={sendCode}
        language={language}
      />
    );
  }

  // Non-admin or verified admin → render content
  return children;
}