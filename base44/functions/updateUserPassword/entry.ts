import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { email, newPassword, resetToken } = await req.json();

    if (!email || !newPassword || !resetToken) {
      return Response.json({ error: 'Email, mot de passe et token de réinitialisation requis' }, { status: 400 });
    }

    // Verify reset token exists and is valid
    const tokens = await base44.asServiceRole.entities.PasswordResetToken.filter({
      email: email,
      token: resetToken,
      used: false
    });

    if (tokens.length === 0) {
      return Response.json({ error: 'Token invalide ou expiré' }, { status: 403 });
    }

    const token = tokens[0];
    
    // Check if token is expired (24 hours)
    const tokenDate = new Date(token.created_date);
    const now = new Date();
    const hoursDiff = (now - tokenDate) / (1000 * 60 * 60);
    
    if (hoursDiff > 24) {
      return Response.json({ error: 'Token expiré' }, { status: 403 });
    }

    // Update password using service role
    const { data, error } = await base44.asServiceRole.auth.admin.updateUserByEmail(email, {
      password: newPassword
    });

    if (error) {
      console.error('Supabase update error:', error);
      return Response.json({ error: 'Erreur lors de la mise à jour du mot de passe' }, { status: 500 });
    }

    // Mark token as used
    await base44.asServiceRole.entities.PasswordResetToken.update(token.id, {
      used: true
    });

    return Response.json({ 
      success: true, 
      message: 'Mot de passe mis à jour avec succès'
    });

  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});