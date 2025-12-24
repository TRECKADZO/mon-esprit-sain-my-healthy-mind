import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Crown, User } from "lucide-react";

const translations = {
  fr: {
    role: "Rôle",
    employee: "Employé",
    noRole: "Aucun rôle",
    assignRole: "Attribuer un rôle",
    permissions: "Permissions",
    cancel: "Annuler",
    assign: "Attribuer",
    admin: "Administrateur",
    manager: "Manager",
    hr: "RH",
    changeRole: "Modifier le rôle"
  },
  en: {
    role: "Role",
    employee: "Employee",
    noRole: "No role",
    assignRole: "Assign role",
    permissions: "Permissions",
    cancel: "Cancel",
    assign: "Assign",
    admin: "Administrator",
    manager: "Manager",
    hr: "HR",
    changeRole: "Change role"
  }
};

export default function MemberRoleAssignment({ member, organization, language = "fr" }) {
  const queryClient = useQueryClient();
  const t = translations[language];
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data: roles } = useQuery({
    queryKey: ['organizationRoles', organization?.id],
    queryFn: () => base44.entities.OrganizationRole.filter({ organization_id: organization?.id }),
    enabled: !!organization?.id,
    initialData: [],
  });

  const updateMemberMutation = useMutation({
    mutationFn: ({ id, roleId }) => base44.entities.OrganizationMember.update(id, { role_id: roleId || null }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organizationMembers'] });
      setDialogOpen(false);
    }
  });

  const handleRoleChange = (roleId) => {
    updateMemberMutation.mutate({ id: member.id, roleId: roleId === "none" ? null : roleId });
  };

  const currentRole = roles.find(r => r.id === member.role_id);

  const getRoleIcon = (role) => {
    if (!role) return <User className="w-4 h-4" />;
    if (role.name.toLowerCase().includes('admin')) return <Crown className="w-4 h-4" />;
    return <ShieldCheck className="w-4 h-4" />;
  };

  const getPermissionLabel = (permission) => {
    const labels = {
      view_employees: language === 'fr' ? 'Voir employés' : 'View employees',
      manage_employees: language === 'fr' ? 'Gérer employés' : 'Manage employees',
      view_analytics: language === 'fr' ? 'Voir analyses' : 'View analytics',
      export_analytics: language === 'fr' ? 'Exporter analyses' : 'Export analytics',
      view_departments: language === 'fr' ? 'Voir départements' : 'View departments',
      manage_departments: language === 'fr' ? 'Gérer départements' : 'Manage departments',
      manage_settings: language === 'fr' ? 'Gérer paramètres' : 'Manage settings',
      invite_employees: language === 'fr' ? 'Inviter employés' : 'Invite employees',
      view_reports: language === 'fr' ? 'Voir rapports' : 'View reports',
      export_reports: language === 'fr' ? 'Exporter rapports' : 'Export reports',
      manage_challenges: language === 'fr' ? 'Gérer défis' : 'Manage challenges'
    };
    return labels[permission] || permission;
  };

  return (
    <>
      <Badge 
        variant="outline" 
        className="cursor-pointer hover:bg-gray-100 transition-colors flex items-center gap-1"
        onClick={() => setDialogOpen(true)}
      >
        {getRoleIcon(currentRole)}
        <span>{currentRole ? currentRole.name : t.employee}</span>
      </Badge>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-blue-600" />
              {t.assignRole}
            </DialogTitle>
            <DialogDescription>
              {member.user_name || member.user_email}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid gap-3 max-h-96 overflow-y-auto">
              {/* No role / Employee option */}
              <div 
                onClick={() => handleRoleChange("none")}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  !member.role_id 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                      <User className="w-5 h-5 text-gray-600" />
                    </div>
                    <div>
                      <p className="font-semibold">{t.employee}</p>
                      <p className="text-xs text-gray-600">{language === 'fr' ? 'Accès standard' : 'Standard access'}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Available roles */}
              {roles.map(role => (
                <div 
                  key={role.id}
                  onClick={() => handleRoleChange(role.id)}
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    member.role_id === role.id 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-10 h-10 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: role.color + '20' }}
                      >
                        {getRoleIcon(role)}
                      </div>
                      <div>
                        <p className="font-semibold">{role.name}</p>
                        <p className="text-xs text-gray-600">{role.description}</p>
                      </div>
                    </div>
                  </div>
                  {role.permissions && role.permissions.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {role.permissions.slice(0, 5).map(permission => (
                        <Badge 
                          key={permission} 
                          variant="secondary" 
                          className="text-xs"
                        >
                          {getPermissionLabel(permission)}
                        </Badge>
                      ))}
                      {role.permissions.length > 5 && (
                        <Badge variant="secondary" className="text-xs">
                          +{role.permissions.length - 5}
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => setDialogOpen(false)}
                className="flex-1"
              >
                {t.cancel}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}