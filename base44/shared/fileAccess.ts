// Contrôle de propriété des fichiers privés, partagé par les fonctions qui
// signent ou lisent un fichier (createSignedFileUrl, extractFileData).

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

export async function userCanAccessFile(base44, user, fileUri) {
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