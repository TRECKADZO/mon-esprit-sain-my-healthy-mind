const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateInviteCode(length = 6) {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return out;
}

// Returns the invitation with a short shareable code, creating one when missing.
export async function ensureInviteCode(base44, invitation) {
  if (invitation.code) return invitation;

  let code = generateInviteCode();
  for (let i = 0; i < 5; i += 1) {
    const existing = await base44.asServiceRole.entities.PatientInvitation.filter({ code });
    if (!existing || existing.length === 0) break;
    code = generateInviteCode();
  }

  return base44.asServiceRole.entities.PatientInvitation.update(invitation.id, { code });
}