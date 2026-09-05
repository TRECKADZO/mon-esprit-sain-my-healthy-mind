import { createClient } from '@base44/sdk';
import { appParams } from '@/lib/app-params';

const { appId, serverUrl, token, functionsVersion } = appParams;

//Create a client with authentication required
export const base44 = createClient({
  appId,
  serverUrl,
  token,
  functionsVersion,
  requiresAuth: false
});

// Protect integration credits: route restricted Core integration calls through
// authenticated backend functions instead of calling them directly from the client.
// UploadFile and UploadPrivateFile remain client-side (not restricted).
try {
  const _proxy = (fnName) => async (params) => base44.functions.invoke(fnName, params);
  base44.integrations.Core.InvokeLLM = _proxy('generateAiInsight');
  base44.integrations.Core.SendEmail = _proxy('sendAppEmail');
  base44.integrations.Core.ExtractDataFromUploadedFile = _proxy('extractFileData');
  base44.integrations.Core.CreateFileSignedUrl = _proxy('createSignedFileUrl');
} catch (_e) {
  // Core object may be read-only in some SDK versions; override silently skipped
  console.warn('Core integration proxy could not be applied:', _e?.message);
}