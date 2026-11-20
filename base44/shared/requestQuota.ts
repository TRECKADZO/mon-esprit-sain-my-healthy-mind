/**
 * Compteur de requêtes générique (limitation de débit).
 * Les évènements sont enregistrés dans l'entité EmailThrottle (service role uniquement),
 * ce qui rend la limite fiable même si la fonction est relancée plusieurs fois.
 */

export type QuotaOptions = {
  key: string;
  action: string;
  max: number;
  windowMinutes: number;
};

export type QuotaResult = {
  allowed: boolean;
  count: number;
  max: number;
};

export async function consumeQuota(
  base44: any,
  { key, action, max, windowMinutes }: QuotaOptions,
): Promise<QuotaResult> {
  const since = new Date(Date.now() - windowMinutes * 60 * 1000).toISOString();

  const recent = await base44.asServiceRole.entities.EmailThrottle.filter({
    key,
    action,
    created_date: { $gte: since },
  });

  const count = Array.isArray(recent) ? recent.length : 0;
  if (count >= max) {
    return { allowed: false, count, max };
  }

  await base44.asServiceRole.entities.EmailThrottle.create({ key, action });
  return { allowed: true, count: count + 1, max };
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for') || '';
  const first = forwarded.split(',')[0].trim();
  return first || req.headers.get('x-real-ip') || 'unknown';
}