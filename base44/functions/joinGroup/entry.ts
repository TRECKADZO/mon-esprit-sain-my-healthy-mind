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

    // Create the membership
    const membership = await base44.entities.GroupMembership.create({
      group_id: group_id,
      user_email: user.email,
      display_name: user.full_name || `Membre${Math.floor(Math.random() * 10000)}`,
      role: 'member',
      joined_date: new Date().toISOString(),
      last_activity: new Date().toISOString(),
      status: 'active'
    });

    // Update member_count using service role
    const currentCount = group.member_count || 0;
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