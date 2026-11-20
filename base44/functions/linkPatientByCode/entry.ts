import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    let code = typeof body?.code === 'string' ? body.code.trim() : '';
    if (!code) return Response.json({ success: false, error: 'code_required' }, { status: 400 });

    // Accept a pasted invitation link as well as the bare code
    const match = code.match(/token=([^&\s]+)/i);
    if (match) {
      try {
        code = decodeURIComponent(match[1]);
      } catch {
        code = match[1];
      }
    }
    code = code.trim();
    if (!code || code.length > 120) {
      return Response.json({ success: false, error: 'invalid_code' }, { status: 400 });
    }

    const invitations = await base44.asServiceRole.entities.PatientInvitation.filter({
      invitation_token: code,
    });
    if (!invitations || invitations.length === 0) {
      return Response.json({ success: false, error: 'invalid_code' }, { status: 404 });
    }
    const invitation = invitations[0];

    if (!invitation.therapist_email) {
      return Response.json({ success: false, error: 'invalid_code' }, { status: 404 });
    }
    if (invitation.therapist_email.toLowerCase() === user.email.toLowerCase()) {
      return Response.json({ success: false, error: 'own_code' }, { status: 400 });
    }

    const existing = await base44.asServiceRole.entities.PatientTherapistLink.filter({
      patient_email: user.email,
      therapist_email: invitation.therapist_email,
    });
    if (existing && existing.length > 0) {
      return Response.json({
        success: true,
        alreadyLinked: true,
        therapist_name: invitation.therapist_name || existing[0].therapist_name,
      });
    }

    await base44.entities.PatientTherapistLink.create({
      patient_email: user.email,
      patient_name: user.full_name || user.email,
      therapist_email: invitation.therapist_email,
      therapist_name: invitation.therapist_name || invitation.therapist_email,
      linked_date: new Date().toISOString(),
      status: 'active',
      can_view_assessments: true,
      can_view_sessions: true,
      notes: `Lié via code le ${new Date().toLocaleDateString('fr-FR')}`,
    });

    return Response.json({
      success: true,
      alreadyLinked: false,
      therapist_name: invitation.therapist_name || invitation.therapist_email,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}