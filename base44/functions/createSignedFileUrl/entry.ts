import { createClientFromRequest } from 'npm:@base44/sdk@0.8.46';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { file_uri, expires_in = 300 } = await req.json();

    if (!file_uri) {
      return Response.json({ error: 'file_uri is required' }, { status: 400 });
    }

    const result = await base44.asServiceRole.integrations.Core.CreateFileSignedUrl({
      file_uri,
      expires_in
    });

    return Response.json(result);
  } catch (error) {
    console.error('createSignedFileUrl error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});