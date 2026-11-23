import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const PRIVATE_FIELDS = ['license_number', 'diploma_url', 'license_url'];

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const [therapists, users] = await Promise.all([
      base44.asServiceRole.entities.Therapist.list('-created_date', 500),
      base44.asServiceRole.entities.User.list('-created_date', 1000),
    ]);

    const activeEmails = new Set(
      (users || []).map((u) => String(u.email || '').toLowerCase()).filter(Boolean)
    );

    const items = (therapists || [])
      .filter((t) => activeEmails.has(String(t.user_email || '').toLowerCase()))
      .map((t) => {
        const clean = { ...t };
        PRIVATE_FIELDS.forEach((field) => { delete clean[field]; });
        return clean;
      });

    return Response.json({ items, hidden: (therapists || []).length - items.length });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}