import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

// Simple token generation for Agora
// In production, use the official agora-token package for secure token generation
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { channelName, role = 'publisher' } = await req.json();

    if (!channelName) {
      return Response.json({ error: 'Channel name is required' }, { status: 400 });
    }

    const appId = Deno.env.get("AGORA_APP_ID");

    if (!appId) {
      return Response.json({ error: 'Agora App ID not configured' }, { status: 500 });
    }

    // Generate a unique UID for this user based on their email
    const uid = Math.abs(hashCode(user.email)) % 1000000;

    // For testing mode (no certificate), token can be null
    // The app will work without a token if the project is in testing mode
    // For production, you should generate a proper RTC token using agora-token package
    
    return Response.json({
      appId,
      channelName,
      uid,
      token: null, // Set to null for testing mode, generate proper token for production
      userName: user.full_name || user.email.split('@')[0]
    });

  } catch (error) {
    console.error('Agora token error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

// Simple hash function to generate consistent UIDs
function hashCode(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash;
}