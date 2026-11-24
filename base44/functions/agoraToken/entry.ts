import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { RtcTokenBuilder, RtcRole } from 'npm:agora-token@2.0.7';
import { secrets } from 'base44:runtime';
import { canAccessRoom } from '../../shared/roomAccess.ts';

// Phase pilote : un appel vidéo est limité à 20 minutes.
const TOKEN_TTL_SECONDS = 1200;

// Délivre l'identifiant Agora et un jeton d'appel, uniquement aux deux parties
// du rendez-vous ou de la conversation concernés.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { roomId } = await req.json().catch(() => ({}));
    if (!roomId) return Response.json({ error: 'roomId requis' }, { status: 400 });

    const allowed = await canAccessRoom(base44, user, roomId);
    if (!allowed) {
      return Response.json({ error: 'Accès refusé à cette consultation' }, { status: 403 });
    }

    const appId = secrets.get('AGORA_APP_ID');
    const appCertificate = secrets.get('AGORA_APP_CERTIFICATE');
    if (!appId) {
      return Response.json({ error: 'Service vidéo non configuré' }, { status: 500 });
    }

    // Sans certificat (projet Agora en mode test), aucun jeton n'est nécessaire.
    const token = appCertificate
      ? RtcTokenBuilder.buildTokenWithUid(
          appId,
          appCertificate,
          roomId,
          0,
          RtcRole.PUBLISHER,
          TOKEN_TTL_SECONDS,
          TOKEN_TTL_SECONDS
        )
      : null;

    return Response.json({ appId, token, maxDurationSeconds: TOKEN_TTL_SECONDS });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}