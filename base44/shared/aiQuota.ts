/**
 * Plafond d'appels IA par compte.
 * S'appuie sur le compteur générique partagé (entité EmailThrottle, service role uniquement).
 */

import { consumeQuota } from './requestQuota.ts';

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

  return consumeQuota(base44, {
    key: `ai:${String(user?.email || 'unknown').toLowerCase()}`,
    action: 'ai_call',
    max: limits.max,
    windowMinutes: limits.windowMinutes,
  });
}