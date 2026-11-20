import { createClientFromRequest } from 'npm:@base44/sdk@0.8.46';
import { consumeEmailQuota } from '../../shared/emailRateLimit.ts';

/**
 * Vérifie que le destinataire est légitimement lié à l'expéditeur
 * (soi-même, patient/praticien, correspondant, confrère référent, membre de son organisation).
 * Empêche l'utilisation de la plateforme comme relais d'hameçonnage vers n'importe quel utilisateur.
 */
async function isRelatedToSender(base44: any, user: any, recipientEmail: string): Promise<boolean> {
  if (user.role === 'admin') return true;
  if (recipientEmail.toLowerCase() === String(user.email || '').toLowerCase()) return true;

  const svc = base44.asServiceRole.entities;

  const [apptAsSpecialist, apptAsPatient, linkAsTherapist, linkAsPatient, msgOut, msgIn, referrals, senderOrgs, recipientMemberships] =
    await Promise.all([
      svc.Appointment.filter({ patient_email: recipientEmail, specialist_email: user.email }),
      svc.Appointment.filter({ patient_email: user.email, specialist_email: recipientEmail }),
      svc.PatientTherapistLink.filter({ patient_email: recipientEmail, therapist_email: user.email }),
      svc.PatientTherapistLink.filter({ patient_email: user.email, therapist_email: recipientEmail }),
      svc.Message.filter({ sender_email: user.email, recipient_email: recipientEmail }),
      svc.Message.filter({ sender_email: recipientEmail, recipient_email: user.email }),
      svc.PatientReferral.filter({ referring_specialist_email: user.email, referred_to_email: recipientEmail }),
      svc.Organization.filter({ $or: [{ admin_email: user.email }, { created_by_id: user.id }] }),
      svc.OrganizationMember.filter({ user_email: recipientEmail }),
    ]);

  const direct = [apptAsSpecialist, apptAsPatient, linkAsTherapist, linkAsPatient, msgOut, msgIn, referrals];
  if (direct.some((rows) => Array.isArray(rows) && rows.length > 0)) return true;

  // Organization admin -> employee
  const adminOrgIds = new Set((senderOrgs || []).map((org: any) => org.id));
  return (recipientMemberships || []).some((member: any) => adminOrgIds.has(member.organization_id));
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // from_name is intentionally ignored: the sender identity is fixed by the platform
    // and must never be controllable by the caller (anti-spoofing).
    const { to, subject, body } = await req.json();

    if (!to || !subject || !body) {
      return Response.json({ error: 'to, subject and body are required' }, { status: 400 });
    }

    // Prevent email header injection
    if (typeof to !== 'string' || to.includes('\n') || to.includes('\r')) {
      return Response.json({ error: 'Invalid recipient' }, { status: 400 });
    }
    if (typeof subject !== 'string' || subject.includes('\n') || subject.includes('\r')) {
      return Response.json({ error: 'Invalid subject' }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      return Response.json({ error: 'Invalid recipient' }, { status: 400 });
    }

    // Verify recipient is a registered app user to prevent open mail relay
    const recipients = await base44.asServiceRole.entities.User.filter({ email: to });
    if (recipients.length === 0) {
      return Response.json({ error: 'Recipient is not a registered user' }, { status: 403 });
    }

    // Only allow sending to users genuinely linked to the caller
    const related = await isRelatedToSender(base44, user, to);
    if (!related) {
      return Response.json({ error: 'Recipient is not linked to your account' }, { status: 403 });
    }

    // Per-user rate limit
    const quota = await consumeEmailQuota(base44, {
      key: user.email,
      action: 'app_email',
      max: 30,
      windowMinutes: 60,
    });
    if (!quota.allowed) {
      return Response.json({ error: 'Too many emails sent. Please try again later.' }, { status: 429 });
    }

    await base44.asServiceRole.integrations.Core.SendEmail({ to, subject, body });

    return Response.json({ success: true });
  } catch (error) {
    console.error('sendAppEmail error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});