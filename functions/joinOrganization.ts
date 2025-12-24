import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { rateLimitResponse } from './rateLimiter.js';

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  
  try {
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    // Rate limiting
    const rateLimitError = rateLimitResponse(user.email, 'default');
    if (rateLimitError) return rateLimitError;

    const { invitationCode, department, jobTitle, consent } = await req.json();

    if (!invitationCode) {
      return Response.json({ success: false, error: 'Invitation code is required' }, { status: 400 });
    }

    // Find organization by invitation code (using service role for lookup)
    const organizations = await base44.asServiceRole.entities.Organization.filter({
      invitation_code: invitationCode.toUpperCase()
    });

    if (organizations.length === 0) {
      return Response.json({ 
        success: false, 
        error: 'Invalid invitation code' 
      }, { status: 404 });
    }

    const organization = organizations[0];

    // Check if organization is active
    if (organization.status === 'suspended' || organization.status === 'cancelled') {
      return Response.json({ 
        success: false, 
        error: 'Organization is not active' 
      }, { status: 403 });
    }

    // Check if user is already a member
    const existingMembers = await base44.asServiceRole.entities.OrganizationMember.filter({
      user_email: user.email
    });

    if (existingMembers.length > 0) {
      return Response.json({ 
        success: false, 
        error: 'User is already a member of an organization' 
      }, { status: 409 });
    }

    // Check max seats
    const currentMembers = await base44.asServiceRole.entities.OrganizationMember.filter({
      organization_id: organization.id,
      status: 'active'
    });

    if (currentMembers.length >= organization.max_seats) {
      return Response.json({ 
        success: false, 
        error: 'Organization has reached maximum seats' 
      }, { status: 403 });
    }

    // Create organization member
    const member = await base44.asServiceRole.entities.OrganizationMember.create({
      organization_id: organization.id,
      user_email: user.email,
      user_name: user.full_name,
      department: department || null,
      job_title: jobTitle || null,
      joined_date: new Date().toISOString(),
      status: 'active',
      consent_data_sharing: consent || false
    });

    // Update user's profile to link to organization
    await base44.auth.updateMe({
      organization_id: organization.id,
      organization_code: organization.invitation_code
    });

    return Response.json({
      success: true,
      organization: {
        id: organization.id,
        name: organization.company_name
      },
      member: {
        id: member.id
      }
    });

  } catch (error) {
    console.error('Error joining organization:', error);
    return Response.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 });
  }
});