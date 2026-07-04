import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Capture user context if available (events may fire pre-login)
    let userEmail = null;
    let userId = null;
    let userRole = null;
    try {
      const user = await base44.auth.me();
      if (user) {
        userEmail = user.email;
        userId = user.id;
        userRole = user.role;
      }
    } catch (_) {
      // Not authenticated — still log the event (e.g. session timeout)
    }

    const body = await req.json();
    const {
      event_type,
      severity,
      action,
      resource_type,
      resource_id,
      details
    } = body;

    if (!event_type) {
      return Response.json({ error: 'event_type is required' }, { status: 400 });
    }

    const ipAddress =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('x-real-ip') ||
      '';

    await base44.asServiceRole.entities.SecurityAuditLog.create({
      event_type,
      severity: severity || 'info',
      user_email: userEmail,
      user_id: userId,
      user_role: userRole,
      action: action || event_type,
      resource_type: resource_type || '',
      resource_id: resource_id || '',
      details: typeof details === 'string' ? details : JSON.stringify(details || {}),
      ip_address: ipAddress,
      user_agent: req.headers.get('user-agent') || ''
    });

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});