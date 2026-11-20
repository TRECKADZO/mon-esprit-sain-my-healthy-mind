import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { ensureInviteCode } from '../../shared/patientInviteCode.ts';

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    // Autorisation : seul un professionnel disposant d'un profil serveur peut générer un code patient
    const therapistProfiles = await base44.asServiceRole.entities.Therapist.filter({ user_email: user.email });
    const therapistRecord = therapistProfiles && therapistProfiles[0];

    if (!therapistRecord) {
      return Response.json({ success: false, error: 'therapist_profile_required' }, { status: 403 });
    }

    const { therapistName } = await req.json().catch(() => ({}));
    // Le nom affiché vient du profil vérifié, jamais du client
    const displayName = therapistRecord.full_name || therapistName || user.email;

    const existingInvitations = await base44.asServiceRole.entities.PatientInvitation.filter({
      therapist_email: user.email,
    });

    let invitation;
    if (existingInvitations && existingInvitations.length > 0) {
      invitation = existingInvitations[0];
    } else {
      invitation = await base44.asServiceRole.entities.PatientInvitation.create({
        therapist_email: user.email,
        therapist_name: displayName,
        invitation_token: crypto.randomUUID(),
      });
    }

    invitation = await ensureInviteCode(base44, invitation);

    const invitationLink = `https://monespritsain.com/#/AcceptInvitation?token=${invitation.invitation_token}`;

    return Response.json({
      success: true,
      invitationId: invitation.id,
      token: invitation.invitation_token,
      code: invitation.code,
      invitationLink,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}