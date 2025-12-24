import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  
  try {
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { organizationId } = await req.json();

    if (!organizationId) {
      return Response.json({ success: false, error: 'Organization ID is required' }, { status: 400 });
    }

    // Verify user owns this organization
    const orgs = await base44.entities.Organization.filter({ id: organizationId });
    if (orgs.length === 0 || (orgs[0].created_by !== user.email && orgs[0].admin_email !== user.email)) {
      return Response.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }

    // Check if roles already exist
    const existingRoles = await base44.asServiceRole.entities.OrganizationRole.filter({
      organization_id: organizationId
    });

    if (existingRoles.length > 0) {
      return Response.json({ 
        success: true, 
        message: 'Roles already initialized',
        roles: existingRoles 
      });
    }

    // Create default roles
    const defaultRoles = [
      {
        organization_id: organizationId,
        name: 'Administrateur',
        description: 'Accès complet à toutes les fonctionnalités',
        permissions: [
          'view_employees',
          'manage_employees',
          'view_analytics',
          'export_analytics',
          'view_departments',
          'manage_departments',
          'manage_settings',
          'invite_employees',
          'view_reports',
          'export_reports',
          'manage_challenges'
        ],
        is_system_role: true,
        color: '#dc2626'
      },
      {
        organization_id: organizationId,
        name: 'Manager RH',
        description: 'Gestion des employés et accès aux analyses',
        permissions: [
          'view_employees',
          'manage_employees',
          'view_analytics',
          'export_analytics',
          'invite_employees',
          'view_reports',
          'export_reports'
        ],
        is_system_role: false,
        color: '#7c3aed'
      },
      {
        organization_id: organizationId,
        name: 'Manager Département',
        description: 'Gestion du département et vues limitées',
        permissions: [
          'view_employees',
          'view_analytics',
          'view_departments',
          'view_reports'
        ],
        is_system_role: false,
        color: '#2563eb'
      }
    ];

    const createdRoles = [];
    for (const role of defaultRoles) {
      const created = await base44.asServiceRole.entities.OrganizationRole.create(role);
      createdRoles.push(created);
    }

    return Response.json({
      success: true,
      roles: createdRoles
    });

  } catch (error) {
    console.error('Error initializing roles:', error);
    return Response.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 });
  }
});