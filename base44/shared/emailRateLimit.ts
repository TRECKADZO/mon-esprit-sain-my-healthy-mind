/**
 * Limitation de débit des envois d'emails.
 * Les évènements sont enregistrés dans l'entité EmailThrottle (service role uniquement),
 * ce qui rend la limite fiable même si la fonction est relancée plusieurs fois.
 */

export type EmailQuotaOptions = {
  key: string;
  action: string;
  max: number;
  windowMinutes: number;
};

export type EmailQuotaResult = {
  allowed: boolean;
  count: number;
};

export async function consumeEmailQuota(
  base44: any,
  { key, action, max, windowMinutes }: EmailQuotaOptions,
): Promise<EmailQuotaResult> {
  const since = new Date(Date.now() - windowMinutes * 60 * 1000).toISOString();

  const recent = await base44.asServiceRole.entities.EmailThrottle.filter({
    key,
    action,
    created_date: { $gte: since },
  });

  const count = Array.isArray(recent) ? recent.length : 0;
  if (count >= max) {
    return { allowed: false, count };
  }

  await base44.asServiceRole.entities.EmailThrottle.create({ key, action });
  return { allowed: true, count: count + 1 };
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for') || '';
  const first = forwarded.split(',')[0].trim();
  return first || req.headers.get('x-real-ip') || 'unknown';
}