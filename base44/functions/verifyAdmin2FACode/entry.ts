import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (user.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }

    const body = await req.json();
    const { code } = body;

    if (!code) {
      return Response.json({ error: 'Code is required' }, { status: 400 });
    }

    // Brute-force protection: max 5 failed attempts per 10 minutes
    const failedAttempts = await base44.asServiceRole.entities.SecurityAuditLog.filter(
      { user_email: user.email, event_type: 'ADMIN_2FA_FAILED' },
      '-created_date',
      10
    );
    const windowStart = Date.now() - 10 * 60 * 1000;
    const recentFailures = (failedAttempts || []).filter(
      (log) => new Date(log.created_date).getTime() > windowStart
    ).length;

    if (recentFailures >= 5) {
      // Invalidate outstanding codes so the window cannot be bypassed
      await base44.asServiceRole.entities.TwoFactorCode.updateMany(
        { user_email: user.email, is_used: false },
        { $set: { is_used: true } }
      );
      return Response.json(
        { error: 'Too many failed attempts. Request a new code later.' },
        { status: 429 }
      );
    }

    // Find a matching, unused, non-expired code
    const codes = await base44.asServiceRole.entities.TwoFactorCode.filter({
      user_email: user.email,
      code: String(code),
      is_used: false
    });

    const now = new Date();
    const validCode = codes.find((c) => new Date(c.expires_at) > now);

    if (!validCode) {
      // Audit the failed attempt
      await base44.asServiceRole.entities.SecurityAuditLog.create({
        event_type: 'ADMIN_2FA_FAILED',
        severity: 'warning',
        user_email: user.email,
        user_id: user.id,
        user_role: user.role,
        action: '2FA verification failed',
        details: 'Invalid or expired 2FA code entered'
      });

      return Response.json({ error: 'Invalid or expired code' }, { status: 400 });
    }

    // Mark code as used
    await base44.asServiceRole.entities.TwoFactorCode.update(validCode.id, {
      is_used: true,
      verified_at: now.toISOString()
    });

    // Audit the successful verification
    await base44.asServiceRole.entities.SecurityAuditLog.create({
      event_type: 'ADMIN_2FA_VERIFIED',
      severity: 'info',
      user_email: user.email,
      user_id: user.id,
      user_role: user.role,
      action: '2FA verification successful',
      details: 'Admin completed 2FA verification'
    });

    return Response.json({
      success: true,
      verified: true,
      // Le journal ADMIN_2FA_VERIFIED ci-dessus sert de preuve serveur pour
      // les fonctions privilégiées (base44/shared/adminTwoFactor.ts)
      expires_at: new Date(now.getTime() + 8 * 60 * 60 * 1000).toISOString()
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});