import { createClientFromRequest } from 'npm:@base44/sdk@0.8.46';

// Entities that store private file URIs.
// ownerFields are only trusted for records created by ANOTHER user
// (recipient / patient / counterparty access). For the caller's own records,
// the platform-attested created_by_id is the proof of ownership.
const FILE_SOURCES = [
  { entity: 'Certificate', ownerFields: ['patient_email'], fields: ['file_url'] },
  { entity: 'Therapist', ownerFields: ['user_email'], fields: ['diploma_url', 'license_url'] },
  { entity: 'Message', ownerFields: ['sender_email', 'recipient_email'], fields: ['attachment_url'] },
  { entity: 'MoodEntry', ownerFields: [], fields: ['images', 'voice_notes'] }
];

function referencesFile(record, fields, fileUri) {
  return fields.some((field) => {
    const value = record?.[field];
    return value ? JSON.stringify(value).includes(fileUri) : false;
  });
}

// Reads run with the caller's own credentials, so entity RLS applies.
async function findOwnRecords(base44, user, source, fileUri) {
  const queries = [{ created_by_id: user.id }];
  for (const field of source.ownerFields) {
    queries.push({ [field]: user.email });
  }

  const found = [];
  for (const query of queries) {
    try {
      const records = await base44.entities[source.entity].filter(query, '-created_date', 200);
      for (const record of records || []) {
        if (referencesFile(record, source.fields, fileUri)) found.push(record);
      }
    } catch (_) {
      // RLS or query error: ignore this source
    }
  }
  return found;
}

// A file already referenced by a record created by someone else belongs to that
// user: a self-created record pointing at it is not proof of ownership.
async function isClaimedByAnotherUser(base44, user, source, fileUri) {
  try {
    const records = await base44.asServiceRole.entities[source.entity].filter(
      { created_by_id: { $ne: user.id } },
      '-created_date',
      200
    );
    return (records || []).some((record) => referencesFile(record, source.fields, fileUri));
  } catch (_) {
    return false;
  }
}

async function userCanAccessFile(base44, user, fileUri) {
  // App admins already have access to every record
  if (user.role === 'admin') return true;

  let callerUploaded = false;

  for (const source of FILE_SOURCES) {
    const records = await findOwnRecords(base44, user, source, fileUri);
    let createdByCaller = false;

    for (const record of records) {
      if (record.created_by_id && record.created_by_id !== user.id) {
        if (source.ownerFields.some((field) => record?.[field] === user.email)) {
          return true;
        }
        continue;
      }
      createdByCaller = true;
    }

    if (createdByCaller) {
      if (await isClaimedByAnotherUser(base44, user, source, fileUri)) return false;
      callerUploaded = true;
    }
  }

  return callerUploaded;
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