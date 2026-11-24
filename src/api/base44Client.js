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

/**
 * Intégrations consommatrices de crédits (IA, email, extraction de fichiers,
 * liens signés) : jamais appelées depuis le navigateur. Chaque appel passe par
 * une fonction backend qui vérifie le compte, applique un plafond horaire et
 * garde les secrets côté serveur. Les composants utilisent `ai.*` ci-dessous.
 */
const callBackend = async (functionName, params) => {
  const res = await base44.functions.invoke(functionName, params);
  const data = res?.data ?? res;
  if (data && typeof data === 'object' && data.error) {
    throw new Error(data.error);
  }
  return data;
};

export const ai = {
  InvokeLLM: (params) => callBackend('generateAiInsight', params),
  SendEmail: (params) => callBackend('sendAppEmail', params),
  ExtractDataFromUploadedFile: (params) => callBackend('extractFileData', params),
  CreateFileSignedUrl: (params) => callBackend('createSignedFileUrl', params)
};