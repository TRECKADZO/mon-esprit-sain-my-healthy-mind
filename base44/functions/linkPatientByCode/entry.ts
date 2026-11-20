import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { consumeQuota, getClientIp } from '../../shared/requestQuota.ts';

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    // Anti-force brute : les codes sont courts, on limite les tentatives par compte et par IP
    const byUser = await consumeQuota(base44, {
      key: `code:${String(user.email).toLowerCase()}`,
      action: 'patient_code_attempt',
      max: 10,
      windowMinutes: 15,
    });
    const byIp = await consumeQuota(base44, {
      key: `code-ip:${getClientIp(req)}`,
      action: 'patient_code_attempt',
      max: 40,
      windowMinutes: 15,
    });
    if (!byUser.allowed || !byIp.allowed) {
      return Response.json({ success: false, error: 'too_many_attempts' }, { status: 429 });
    }

    const body = await req.json().catch(() => ({}));
    let raw = typeof body?.code === 'string' ? body.code.trim() : '';
    if (!raw) return Response.json({ success: false, error: 'code_required' }, { status: 400 });

    // Accept a pasted invitation link as well as the bare code
    const match = raw.match(/token=([^&\s]+)/i);
    if (match) {
      try {
        raw = decodeURIComponent(match[1]);
      } catch {
        raw = match[1];
      }
    }

    const typed = raw.trim();
    const compact = typed.replace(/[\s-]/g, '').toUpperCase();
    if (!compact || compact.length > 120) {
      return Response.json({ success: false, error: 'invalid_code' }, { status: 400 });
    }

    let invitation = null;

    if (compact.length <= 12) {
      const byCode = await base44.asServiceRole.entities.PatientInvitation.filter({ code: compact });
      if (byCode && byCode.length > 0) invitation = byCode[0];
    }

    if (!invitation) {
      const byToken = await base44.asServiceRole.entities.PatientInvitation.filter({
        invitation_token: typed,
      });
      if (byToken && byToken.length > 0) invitation = byToken[0];
    }

    if (!invitation || !invitation.therapist_email) {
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