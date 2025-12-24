import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Audit Logging Utility
 * Logs all critical actions for compliance and security
 */

export async function logAudit(base44, action, options = {}) {
  try {
    const user = await base44.auth.me();
    
    await base44.asServiceRole.entities.AuditLog.create({
      user_email: user?.email || 'anonymous',
      action: action,
      entity_type: options.entityType || null,
      entity_id: options.entityId || null,
      ip_address: options.ipAddress || null,
      user_agent: options.userAgent || null,
      metadata: options.metadata || {},
      timestamp: new Date().toISOString(),
      severity: options.severity || 'info'
    });
  } catch (error) {
    console.error('Audit logging failed:', error);
  }
}

export function extractRequestInfo(req) {
  return {
    ipAddress: req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown',
    userAgent: req.headers.get('user-agent') || 'unknown'
  };
}

// Middleware-style audit logger
Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  
  try {
    const { action, entityType, entityId, severity, metadata } = await req.json();
    const requestInfo = extractRequestInfo(req);
    
    await logAudit(base44, action, {
      entityType,
      entityId,
      severity,
      metadata,
      ...requestInfo
    });

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});