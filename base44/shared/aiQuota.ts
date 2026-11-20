/**
 * Plafond d'appels IA par compte.
 * Le compteur est enregistré dans l'entité EmailThrottle (service role uniquement),
 * ce qui rend la limite fiable même si la fonction est relancée plusieurs fois.
 */

export const AI_LIMITS = {
  user: { max: 40, windowMinutes: 60 },
  admin: { max: 300, windowMinutes: 60 },
};

export type AiQuotaResult = {
  allowed: boolean;
  count: number;
  max: number;
};

export async function consumeAiQuota(base44: any, user: any): Promise<AiQuotaResult> {
  const limits = user?.role === 'admin' ? AI_LIMITS.admin : AI_LIMITS.user;
  const since = new Date(Date.now() - limits.windowMinutes * 60 * 1000).toISOString();
  const key = `ai:${String(user?.email || 'unknown').toLowerCase()}`;

  const recent = await base44.asServiceRole.entities.EmailThrottle.filter({
    key,
    action: 'ai_call',
    created_date: { $gte: since },
  });

  const count = Array.isArray(recent) ? recent.length : 0;
  if (count >= limits.max) {
    return { allowed: false, count, max: limits.max };
  }

  await base44.asServiceRole.entities.EmailThrottle.create({ key, action: 'ai_call' });
  return { allowed: true, count: count + 1, max: limits.max };
}