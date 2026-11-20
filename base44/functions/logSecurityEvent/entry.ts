import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Require authentication to prevent audit log pollution
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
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

    // Validate event_type against a whitelist. Privileged event types stay reserved to
    // admins so the audit trail cannot be forged or flooded by regular users.
    const USER_EVENT_TYPES = ['LOGIN', 'LOGOUT', 'DATA_ACCESS'];
    const ADMIN_EVENT_TYPES = [
      ...USER_EVENT_TYPES, 'CONFIG_CHANGE', 'ADMIN_2FA_VERIFIED',
      'PERMISSION_CHANGE', 'EXPORT_DATA', 'DELETE_USER', 'SECURITY_ALERT'
    ];
    const allowedEventTypes = user.role === 'admin' ? ADMIN_EVENT_TYPES : USER_EVENT_TYPES;
    if (!allowedEventTypes.includes(event_type)) {
      return Response.json({ error: 'Invalid event_type' }, { status: 400 });
    }

    const ipAddress =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('x-real-ip') ||
      '';

    await base44.asServiceRole.entities.SecurityAuditLog.create({
      event_type,
      severity: severity || 'info',
      user_email: user.email,
      user_id: user.id,
      user_role: user.role,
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