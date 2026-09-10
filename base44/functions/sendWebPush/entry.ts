import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import webpush from 'npm:web-push@3.6.7';

webpush.setVapidDetails(
  Deno.env.get('VAPID_EMAIL'),
  Deno.env.get('VAPID_PUBLIC_KEY'),
  Deno.env.get('VAPID_PRIVATE_KEY')
);

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { target_email, title, message, url, badge_count } = body;

    // Only admins may send push notifications to other users.
    // Regular users can only send to themselves.
    const emailToNotify = target_email && target_email !== user.email
      ? (user.role === 'admin' ? target_email : user.email)
      : (target_email || user.email);
    
    const allSubs = await base44.asServiceRole.entities.PushSubscription.list();
    const subs = allSubs.filter(s => s.user_email === emailToNotify);

    if (subs.length === 0) {
      return Response.json({ sent: 0, message: 'No subscriptions found' });
    }

    const payload = JSON.stringify({
      title: title || 'Mon Esprit Sain',
      body: message || 'Vous avez une nouvelle notification',
      url: url || '/',
      badge_count: badge_count || 0
    });

    const results = await Promise.allSettled(
      subs.map(sub => 
        webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          payload
        ).catch(async (err) => {
          // Remove invalid subscriptions (410 Gone)
          if (err.statusCode === 410 || err.statusCode === 404) {
            await base44.asServiceRole.entities.PushSubscription.delete(sub.id);
          }
          throw err;
        })
      )
    );

    const sent = results.filter(r => r.status === 'fulfilled').length;
    return Response.json({ sent, total: subs.length });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});