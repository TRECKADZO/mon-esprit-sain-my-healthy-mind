import { createClientFromRequest } from 'npm:@base44/sdk@0.8.46';
import { userCanAccessFile } from '../../shared/fileAccess.ts';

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