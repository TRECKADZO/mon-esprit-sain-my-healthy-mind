import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { email, newPassword } = await req.json();

    if (!email || !newPassword) {
      return Response.json({ error: 'Email et mot de passe requis' }, { status: 400 });
    }

    // Update password using service role
    const { data, error } = await base44.asServiceRole.auth.admin.updateUserByEmail(email, {
      password: newPassword
    });

    if (error) {
      console.error('Supabase update error:', error);
      return Response.json({ error: 'Erreur lors de la mise à jour du mot de passe' }, { status: 500 });
    }

    return Response.json({ 
      success: true, 
      message: 'Mot de passe mis à jour avec succès'
    });

  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});