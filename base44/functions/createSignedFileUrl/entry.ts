import { createClientFromRequest } from 'npm:@base44/sdk@0.8.46';

// Entities that store private file URIs, with the field proving the caller owns the file.
const FILE_SOURCES = [
  { entity: 'Certificate', ownerField: 'patient_email', fields: ['file_url'] },
  { entity: 'Therapist', ownerField: 'user_email', fields: ['diploma_url', 'license_url'] },
  { entity: 'Message', ownerField: 'sender_email', fields: ['attachment_url'] },
  { entity: 'Message', ownerField: 'recipient_email', fields: ['attachment_url'] },
  { entity: 'MoodEntry', ownerField: 'created_by_id', fields: ['images', 'voice_notes'] }
];

async function userCanAccessFile(base44, user, fileUri) {
  // App admins already have access to every record
  if (user.role === 'admin') return true;

  for (const source of FILE_SOURCES) {
    const ownerValue = source.ownerField === 'created_by_id' ? user.id : user.email;
    let records = [];
    try {
      records = await base44.asServiceRole.entities[source.entity].filter(
        { [source.ownerField]: ownerValue },
        '-created_date',
        200
      );
    } catch (_) {
      continue;
    }

    for (const record of records || []) {
      for (const field of source.fields) {
        const value = record?.[field];
        if (value && JSON.stringify(value).includes(fileUri)) return true;
      }
    }
  }

  return false;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { file_uri, expires_in = 300 } = await req.json();

    if (!file_uri || typeof file_uri !== 'string') {
      return Response.json({ error: 'file_uri is required' }, { status: 400 });
    }

    // Ownership check: never sign a file the caller is not entitled to
    const allowed = await userCanAccessFile(base44, user, file_uri);
    if (!allowed) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const safeExpiry = Math.min(Math.max(Number(expires_in) || 300, 60), 3600);

    const result = await base44.asServiceRole.integrations.Core.CreateFileSignedUrl({
      file_uri,
      expires_in: safeExpiry
    });

    return Response.json(result);
  } catch (error) {
    console.error('createSignedFileUrl error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});