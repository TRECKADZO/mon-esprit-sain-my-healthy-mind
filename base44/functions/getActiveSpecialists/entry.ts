import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const PRIVATE_FIELDS = ['license_number', 'diploma_url', 'license_url'];

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);

    // Annuaire public : il doit s'afficher aussi pour un visiteur non connecté
    // (ou dont la session a expiré), sinon la page des thérapeutes reste vide.
    // Aucune donnée privée n'est exposée : les champs sensibles sont retirés plus bas.
    await base44.auth.me().catch((e) => (e?.status === 401 ? null : Promise.reject(e)));

    const [therapists, users] = await Promise.all([
      base44.asServiceRole.entities.Therapist.list('-created_date', 500),
      base44.asServiceRole.entities.User.list('-created_date', 1000),
    ]);

    const accounts = new Map();
    (users || []).forEach((u) => {
      const email = String(u.email || '').toLowerCase();
      if (email) accounts.set(email, u);
    });

    const items = (therapists || [])
      .filter((t) => {
        const account = accounts.get(String(t.user_email || '').toLowerCase());
        if (!account) return false; // compte supprimé
        if (account.role === 'admin') return false; // admin / super admin
        if (account.profile_type && account.profile_type !== 'specialist') return false; // profil patient
        return true;
      })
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