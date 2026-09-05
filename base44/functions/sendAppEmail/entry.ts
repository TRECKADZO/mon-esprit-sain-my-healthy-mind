import { createClientFromRequest } from 'npm:@base44/sdk@0.8.46';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { to, subject, body, from_name = null } = await req.json();

    if (!to || !subject || !body) {
      return Response.json({ error: 'to, subject and body are required' }, { status: 400 });
    }

    // Prevent email header injection
    if (typeof to !== 'string' || to.includes('\n') || to.includes('\r')) {
      return Response.json({ error: 'Invalid recipient' }, { status: 400 });
    }

    const emailParams = { to, subject, body };
    if (from_name) emailParams.from_name = from_name;

    await base44.asServiceRole.integrations.Core.SendEmail(emailParams);

    return Response.json({ success: true });
  } catch (error) {
    console.error('sendAppEmail error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});