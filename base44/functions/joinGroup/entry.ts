import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Authenticate user
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse request body
    const { group_id } = await req.json();
    if (!group_id) {
      return Response.json({ error: 'group_id is required' }, { status: 400 });
    }

    // Check if user is already a member
    const existingMemberships = await base44.entities.GroupMembership.filter({
      group_id: group_id,
      user_email: user.email
    });

    if (existingMemberships && existingMemberships.length > 0) {
      return Response.json({ error: 'already_member' }, { status: 400 });
    }

    // Get the group to verify it exists
    const groups = await base44.asServiceRole.entities.SupportGroup.filter({ id: group_id });
    if (!groups || groups.length === 0) {
      return Response.json({ error: 'Group not found' }, { status: 404 });
    }
    const group = groups[0];

    if (group.is_active === false) {
      return Response.json({ error: 'group_inactive' }, { status: 403 });
    }

    // Seuls les groupes ouverts accueillent librement de nouveaux membres.
    // Un groupe fermé ou privé exige l'accord d'un modérateur : sans cela,
    // n'importe quel compte pourrait entrer dans un groupe confidentiel.
    const moderatorEmails = Array.isArray(group.moderator_emails) ? group.moderator_emails : [];
    const isModerator =
      user.role === 'admin' ||
      moderatorEmails.some((e) => String(e).toLowerCase() === String(user.email).toLowerCase());

    if (group.type !== 'open' && !isModerator) {
      return Response.json({ error: 'approval_required' }, { status: 403 });
    }

    const currentCount = group.member_count || 0;
    if (group.max_members && currentCount >= group.max_members) {
      return Response.json({ error: 'group_full' }, { status: 409 });
    }

    // Création côté serveur : l'adhésion ne peut plus être forcée depuis le navigateur
    const membership = await base44.asServiceRole.entities.GroupMembership.create({
      group_id: group_id,
      user_email: user.email,
      display_name: user.full_name || `Membre${Math.floor(Math.random() * 10000)}`,
      role: 'member',
      joined_date: new Date().toISOString(),
      last_activity: new Date().toISOString(),
      status: 'active'
    });

    await base44.asServiceRole.entities.SupportGroup.update(group_id, {
      member_count: currentCount + 1
    });

    return Response.json({ 
      success: true, 
      membership: membership 
    });

  } catch (error) {
    console.error('Error joining group:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});