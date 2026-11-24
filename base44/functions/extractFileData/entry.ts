import { createClientFromRequest } from 'npm:@base44/sdk@0.8.46';
import { userCanAccessFile } from '../../shared/fileAccess.ts';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { file_url, json_schema } = await req.json();

    if (!file_url || !json_schema) {
      return Response.json({ error: 'file_url and json_schema are required' }, { status: 400 });
    }

    // Un lien signé (http) est déjà délivré par le contrôle de propriété de
    // createSignedFileUrl. Un identifiant de fichier privé, lui, doit être
    // vérifié ici : sinon n'importe quel compte pourrait lire le fichier d'un autre.
    const isSignedUrl = /^https?:\/\//i.test(file_url);
    if (!isSignedUrl) {
      const allowed = await userCanAccessFile(base44, user, file_url);
      if (!allowed) {
        return Response.json({ error: 'Forbidden' }, { status: 403 });
      }
    }

    const result = await base44.asServiceRole.integrations.Core.ExtractDataFromUploadedFile({
      file_url,
      json_schema
    });

    return Response.json(result);
  } catch (error) {
    console.error('extractFileData error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});