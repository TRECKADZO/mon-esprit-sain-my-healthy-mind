import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Shield } from "lucide-react";

const translations = {
  fr: {
    assignRole: "Assigner un rôle",
    role: "Rôle",
    noRole: "Aucun rôle"
  },
  en: {
    assignRole: "Assign Role",
    role: "Role",
    noRole: "No Role"
  }
};

export default function MemberRoleAssignment({ member, organization, language = "fr" }) {
  const [selectedRole, setSelectedRole] = useState(member.role_id || "");
  const queryClient = useQueryClient();
  const t = translations[language];

  const { data: roles } = useQuery({
    queryKey: ['organizationRoles', organization.id],
    queryFn: async () => {
      const allRoles = await base44.entities.OrganizationRole.list();
      return allRoles.filter(r => r.organization_id === organization.id);
    },
    initialData: [],
  });

  const updateMutation = useMutation({
    mutationFn: (roleId) => base44.entities.OrganizationMember.update(member.id, {
      role_id: roleId
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organizationMembers'] });
    }
  });

  const handleRoleChange = (roleId) => {
    setSelectedRole(roleId);
    updateMutation.mutate(roleId);
  };

  const currentRole = roles.find(r => r.id === selectedRole);

  return (
    <div className="flex items-center gap-2">
      {currentRole && (
        <Badge
          className="flex items-center gap-1"
          style={{ backgroundColor: currentRole.color + '20', color: currentRole.color }}
        >
          <Shield className="w-3 h-3" />
          {currentRole.name}
        </Badge>
      )}
      <Select value={selectedRole} onValueChange={handleRoleChange}>
        <SelectTrigger className="w-40">
          <SelectValue placeholder={t.noRole} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={null}>{t.noRole}</SelectItem>
          {roles.map((role) => (
            <SelectItem key={role.id} value={role.id}>
              {role.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}