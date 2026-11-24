// Vérification serveur du second facteur administrateur.
// Le drapeau sessionStorage du navigateur n'est pas une preuve : chaque
// fonction privilégiée doit vérifier qu'une vérification 2FA réussie et
// récente existe côté serveur (journal d'audit, écrit par verifyAdmin2FACode).
const TWO_FACTOR_MAX_AGE_MS = 8 * 60 * 60 * 1000; // 8 h

export async function isAdminTwoFactorVerified(base44, user, maxAgeMs = TWO_FACTOR_MAX_AGE_MS) {
  if (!user || user.role !== 'admin') return false;

  const logs = await base44.asServiceRole.entities.SecurityAuditLog.filter(
    { user_email: user.email, event_type: 'ADMIN_2FA_VERIFIED' },
    '-created_date',
    5
  );

  return (logs || []).some(
    (log) => Date.now() - new Date(log.created_date).getTime() < maxAgeMs
  );
}

export function twoFactorRequiredResponse() {
  return Response.json(
    { error: 'Two-factor verification required', code: '2FA_REQUIRED' },
    { status: 403 }
  );
}