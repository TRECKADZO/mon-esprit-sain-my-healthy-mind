import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { subscription } = await req.json();
    const { endpoint, keys } = subscription;

    // Check if subscription already exists
    const existing = await base44.entities.PushSubscription.filter({ user_email: user.email });
    const alreadyExists = existing.find(s => s.endpoint === endpoint);

    if (alreadyExists) {
      return Response.json({ status: 'already_exists', id: alreadyExists.id });
    }

    // Remove old subscriptions for this user (keep only latest)
    for (const old of existing) {
      await base44.entities.PushSubscription.delete(old.id);
    }

    const saved = await base44.entities.PushSubscription.create({
      user_email: user.email,
      endpoint,
      p256dh: keys.p256dh,
      auth: keys.auth,
      user_agent: req.headers.get('user-agent') || ''
    });

    return Response.json({ status: 'saved', id: saved.id });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});