// Contrôle de propriété des fichiers privés, partagé par les fonctions qui
// signent ou lisent un fichier (createSignedFileUrl, extractFileData).
//
// Le contrôle est autoritaire : on recherche TOUS les enregistrements qui
// référencent l'URI (requête ciblée sur le champ, sans limite de récence), et
// non plus seulement les enregistrements les plus récents. Un enregistrement
// créé par un autre utilisateur et qui référence le fichier en est le
// propriétaire : une copie auto-créée pointant vers ce fichier ne donne aucun
// droit.
//
// ownerFields listent les champs qui nomment les utilisateurs autorisés à
// accéder au fichier via cet enregistrement (accès du destinataire/patient/
// correspondant).

const FILE_SOURCES = [
  { entity: 'Certificate', ownerFields: ['patient_email', 'specialist_email'], fields: ['file_url'] },
  { entity: 'Therapist', ownerFields: ['user_email'], fields: ['diploma_url', 'license_url'] },
  { entity: 'Message', ownerFields: ['sender_email', 'recipient_email'], fields: ['attachment_url'] },
  { entity: 'SpecialistMessage', ownerFields: ['sender_email', 'recipient_email'], fields: ['attachment_url'] },
  { entity: 'GroupMessage', ownerFields: ['sender_email'], fields: ['attachment_url', 'audio_url'] },
  { entity: 'MoodEntry', ownerFields: [], fields: ['images', 'voice_notes'] },
  { entity: 'Feedback', ownerFields: ['user_email'], fields: ['attachments'] },
  { entity: 'DiscussionReply', ownerFields: [], fields: ['attachments'] },
  { entity: 'PeerReview', ownerFields: [], fields: ['attachments'] },
  { entity: 'PatientReferral', ownerFields: ['referring_specialist_email', 'referred_to_email'], fields: ['attachments'] },
  { entity: 'GroupResource', ownerFields: [], fields: ['file_url'] },
];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function referencesFile(record: any, field: string, fileUri: string): boolean {
  const value = record?.[field];
  return value ? JSON.stringify(value).includes(fileUri) : false;
}

// Tous les enregistrements (tous auteurs confondus) qui référencent ce fichier
// dans ce champ. Lecture en service role : on ne veut pas dépendre des règles
// RLS pour savoir à qui appartient un fichier.
async function findReferences(base44: any, entity: string, field: string, fileUri: string): Promise<any[]> {
  try {
    const rows = await base44.asServiceRole.entities[entity].filter(
      { [field]: { $regex: escapeRegex(fileUri) } },
      '-created_date',
      50
    );
    return (rows || []).filter((record: any) => referencesFile(record, field, fileUri));
  } catch (_) {
    return [];
  }
}

function isNamedOnRecord(record: any, ownerFields: string[], email: string): boolean {
  const target = String(email || '').toLowerCase();
  if (!target) return false;
  return ownerFields.some((field) => String(record?.[field] || '').toLowerCase() === target);
}

export async function userCanAccessFile(base44: any, user: any, fileUri: string): Promise<boolean> {
  // App admins already have access to every record
  if (user?.role === 'admin') return true;
  if (!fileUri || typeof fileUri !== 'string') return false;

  let callerOwnsFile = false;

  for (const source of FILE_SOURCES) {
    for (const field of source.fields) {
      const records = await findReferences(base44, source.entity, field, fileUri);

      for (const record of records) {
        // Platform-attested ownership: the caller created this record.
        if (record.created_by_id && record.created_by_id === user.id) {
          callerOwnsFile = true;
          continue;
        }
        // Platform-written record (no author): it claims no ownership.
        if (!record.created_by_id) continue;
        // Someone else's record references the file: it belongs to them.
        // The caller may only reach it when that record names them.
        if (isNamedOnRecord(record, source.ownerFields, user.email)) return true;
        return false;
      }
    }
  }

  return callerOwnsFile;
}