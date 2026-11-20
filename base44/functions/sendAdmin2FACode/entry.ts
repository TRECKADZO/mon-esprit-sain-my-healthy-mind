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

    // Invalidate any previous unused codes for this user
    await base44.asServiceRole.entities.TwoFactorCode.updateMany(
      { user_email: user.email, is_used: false },
      { $set: { is_used: true } }
    );

    // Generate a 6-digit code with a cryptographically secure RNG
    const randomValue = crypto.getRandomValues(new Uint32Array(1))[0] % 1000000;
    const code = randomValue.toString().padStart(6, '0');
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();

    await base44.asServiceRole.entities.TwoFactorCode.create({
      user_email: user.email,
      code,
      expires_at: expiresAt,
      is_used: false
    });

    // Email the code to the admin
    await base44.asServiceRole.integrations.Core.SendEmail({
      to: user.email,
      subject: '🔒 Code de vérification administrateur — Mon Esprit Sain',
      body: `Bonjour,\n\nVotre code de vérification pour l'accès administrateur est :\n\n    ${code}\n\nCe code expire dans 5 minutes.\n\nSi vous n'êtes pas à l'origine de cette demande, contactez immédiatement le support.\n\n— Mon Esprit Sain`
    });

    // Audit log
    await base44.asServiceRole.entities.SecurityAuditLog.create({
      event_type: 'ADMIN_2FA_CODE_SENT',
      severity: 'info',
      user_email: user.email,
      user_id: user.id,
      user_role: user.role,
      action: '2FA code sent',
      details: 'Admin 2FA verification code generated and emailed'
    });

    return Response.json({ success: true, message: 'Code sent to ' + user.email });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});