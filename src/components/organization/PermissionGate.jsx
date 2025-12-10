import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { AlertCircle } from "lucide-react";

/**
 * Component to control access based on user permissions
 * @param {string[]} requiredPermissions - Array of required permissions
 * @param {string} organizationId - Organization ID
 * @param {string} userEmail - User email
 * @param {React.ReactNode} children - Content to render if user has permission
 * @param {React.ReactNode} fallback - Content to render if user doesn't have permission
 */
export default function PermissionGate({
  requiredPermissions = [],
  organizationId,
  userEmail,
  children,
  fallback = null
}) {
  const { data: member } = useQuery({
    queryKey: ['organizationMember', organizationId, userEmail],
    queryFn: async () => {
      const members = await base44.entities.OrganizationMember.list();
      return members.find(m => m.organization_id === organizationId && m.user_email === userEmail);
    },
    enabled: !!organizationId && !!userEmail,
  });

  const { data: role } = useQuery({
    queryKey: ['organizationRole', member?.role_id],
    queryFn: async () => {
      if (!member?.role_id) return null;
      const roles = await base44.entities.OrganizationRole.list();
      return roles.find(r => r.id === member.role_id);
    },
    enabled: !!member?.role_id,
  });

  // Check if user has required permissions
  const hasPermission = () => {
    // Admin always has all permissions
    if (member?.role_id === 'admin') return true;
    
    if (!role || !role.permissions) return false;
    
    // Check if user has at least one of the required permissions
    return requiredPermissions.some(permission => 
      role.permissions.includes(permission)
    );
  };

  if (!hasPermission()) {
    return fallback;
  }

  return <>{children}</>;
}

/**
 * Hook to check if user has specific permissions
 */
export function usePermissions(organizationId, userEmail) {
  const { data: member } = useQuery({
    queryKey: ['organizationMember', organizationId, userEmail],
    queryFn: async () => {
      const members = await base44.entities.OrganizationMember.list();
      return members.find(m => m.organization_id === organizationId && m.user_email === userEmail);
    },
    enabled: !!organizationId && !!userEmail,
  });

  const { data: role } = useQuery({
    queryKey: ['organizationRole', member?.role_id],
    queryFn: async () => {
      if (!member?.role_id) return null;
      const roles = await base44.entities.OrganizationRole.list();
      return roles.find(r => r.id === member.role_id);
    },
    enabled: !!member?.role_id,
  });

  const hasPermission = (permission) => {
    // Admin always has all permissions
    if (member?.role_id === 'admin') return true;
    
    if (!role || !role.permissions) return false;
    
    return role.permissions.includes(permission);
  };

  const hasAnyPermission = (permissions) => {
    if (member?.role_id === 'admin') return true;
    
    if (!role || !role.permissions) return false;
    
    return permissions.some(permission => role.permissions.includes(permission));
  };

  return {
    hasPermission,
    hasAnyPermission,
    permissions: role?.permissions || [],
    role
  };
}