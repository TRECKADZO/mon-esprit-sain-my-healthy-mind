import { createClientFromRequest } from 'npm:@base44/sdk@0.8.46';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      prompt,
      response_json_schema = null,
      file_urls = null,
      add_context_from_internet = false,
      model = null
    } = await req.json();

    if (!prompt || typeof prompt !== 'string') {
      return Response.json({ error: 'prompt is required' }, { status: 400 });
    }

    // Basic abuse prevention: cap prompt length
    if (prompt.length > 20000) {
      return Response.json({ error: 'Prompt too long' }, { status: 400 });
    }

    const llmParams = { prompt };
    if (response_json_schema) llmParams.response_json_schema = response_json_schema;
    if (file_urls) llmParams.file_urls = file_urls;
    if (add_context_from_internet) llmParams.add_context_from_internet = add_context_from_internet;
    if (model) llmParams.model = model;

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM(llmParams);

    // Return raw result so client callers need no response-handling changes
    return Response.json(result);
  } catch (error) {
    console.error('generateAiInsight error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});