import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Shield, Plus, Edit, Trash2, Users, Lock } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

const translations = {
  fr: {
    title: "Gestion des rôles",
    createRole: "Créer un rôle",
    editRole: "Modifier le rôle",
    deleteRole: "Supprimer le rôle",
    roleName: "Nom du rôle",
    roleDescription: "Description",
    permissions: "Permissions",
    members: "membres",
    save: "Enregistrer",
    cancel: "Annuler",
    delete: "Supprimer",
    confirmDelete: "Êtes-vous sûr de vouloir supprimer ce rôle ?",
    systemRole: "Rôle système",
    noRoles: "Aucun rôle personnalisé",
    permissionsList: {
      view_employees: "Voir les employés",
      manage_employees: "Gérer les employés",
      view_analytics: "Voir les analyses",
      export_analytics: "Exporter les analyses",
      view_departments: "Voir les départements",
      manage_departments: "Gérer les départements",
      manage_settings: "Gérer les paramètres",
      invite_employees: "Inviter des employés",
      view_reports: "Voir les rapports",
      export_reports: "Exporter les rapports"
    }
  },
  en: {
    title: "Role Management",
    createRole: "Create Role",
    editRole: "Edit Role",
    deleteRole: "Delete Role",
    roleName: "Role Name",
    roleDescription: "Description",
    permissions: "Permissions",
    members: "members",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    confirmDelete: "Are you sure you want to delete this role?",
    systemRole: "System Role",
    noRoles: "No custom roles",
    permissionsList: {
      view_employees: "View Employees",
      manage_employees: "Manage Employees",
      view_analytics: "View Analytics",
      export_analytics: "Export Analytics",
      view_departments: "View Departments",
      manage_departments: "Manage Departments",
      manage_settings: "Manage Settings",
      invite_employees: "Invite Employees",
      view_reports: "View Reports",
      export_reports: "Export Reports"
    }
  }
};

const AVAILABLE_PERMISSIONS = [
  "view_employees",
  "manage_employees",
  "view_analytics",
  "export_analytics",
  "view_departments",
  "manage_departments",
  "manage_settings",
  "invite_employees",
  "view_reports",
  "export_reports"
];

export default function RoleManager({ organization, language = "fr" }) {
  const [showDialog, setShowDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    permissions: [],
    color: "#6366f1"
  });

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

  const { data: members } = useQuery({
    queryKey: ['organizationMembers'],
    queryFn: () => base44.entities.OrganizationMember.list(),
    initialData: [],
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.OrganizationRole.create({
      organization_id: organization.id,
      ...data,
      is_system_role: false
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organizationRoles'] });
      handleCloseDialog();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.OrganizationRole.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organizationRoles'] });
      handleCloseDialog();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.OrganizationRole.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organizationRoles'] });
      setShowDeleteDialog(false);
      setEditingRole(null);
    }
  });

  const handleOpenDialog = (role = null) => {
    if (role) {
      setEditingRole(role);
      setFormData({
        name: role.name,
        description: role.description || "",
        permissions: role.permissions || [],
        color: role.color || "#6366f1"
      });
    } else {
      setEditingRole(null);
      setFormData({ name: "", description: "", permissions: [], color: "#6366f1" });
    }
    setShowDialog(true);
  };

  const handleCloseDialog = () => {
    setShowDialog(false);
    setEditingRole(null);
    setFormData({ name: "", description: "", permissions: [], color: "#6366f1" });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingRole) {
      updateMutation.mutate({ id: editingRole.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const togglePermission = (permission) => {
    setFormData(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permission)
        ? prev.permissions.filter(p => p !== permission)
        : [...prev.permissions, permission]
    }));
  };

  const getRoleMemberCount = (roleId) => {
    return members.filter(m => m.role_id === roleId && m.organization_id === organization.id).length;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Shield className="w-5 h-5" />
          {t.title}
        </h3>
        <Button onClick={() => handleOpenDialog()} className="bg-gradient-to-r from-blue-500 to-purple-500">
          <Plus className="w-4 h-4 mr-2" />
          {t.createRole}
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {roles.length === 0 ? (
          <Card className="col-span-2">
            <CardContent className="p-8 text-center">
              <Shield className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600">{t.noRoles}</p>
            </CardContent>
          </Card>
        ) : (
          roles.map((role) => (
            <Card key={role.id} className="border-none shadow-lg">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: role.color + '20' }}
                    >
                      <Shield className="w-5 h-5" style={{ color: role.color }} />
                    </div>
                    <div>
                      <CardTitle className="text-base flex items-center gap-2">
                        {role.name}
                        {role.is_system_role && (
                          <Badge variant="outline" className="text-xs">
                            <Lock className="w-3 h-3 mr-1" />
                            {t.systemRole}
                          </Badge>
                        )}
                      </CardTitle>
                      {role.description && (
                        <p className="text-xs text-gray-600 mt-1">{role.description}</p>
                      )}
                    </div>
                  </div>
                  {!role.is_system_role && (
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" onClick={() => handleOpenDialog(role)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setEditingRole(role);
                          setShowDeleteDialog(true);
                        }}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                  <Users className="w-4 h-4" />
                  <span>{getRoleMemberCount(role.id)} {t.members}</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {role.permissions?.slice(0, 3).map((perm) => (
                    <Badge key={perm} variant="secondary" className="text-xs">
                      {t.permissionsList[perm]}
                    </Badge>
                  ))}
                  {role.permissions?.length > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{role.permissions.length - 3}
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingRole ? t.editRole : t.createRole}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>{t.roleName}</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div>
              <Label>{t.roleDescription}</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={2}
              />
            </div>

            <div>
              <Label>{t.permissions}</Label>
              <div className="grid md:grid-cols-2 gap-3 mt-2 border rounded-lg p-4 max-h-60 overflow-y-auto">
                {AVAILABLE_PERMISSIONS.map((permission) => (
                  <div key={permission} className="flex items-center space-x-2">
                    <Checkbox
                      id={permission}
                      checked={formData.permissions.includes(permission)}
                      onCheckedChange={() => togglePermission(permission)}
                    />
                    <label
                      htmlFor={permission}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      {t.permissionsList[permission]}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={handleCloseDialog}>
                {t.cancel}
              </Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {t.save}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.deleteRole}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600">{t.confirmDelete}</p>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              {t.cancel}
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteMutation.mutate(editingRole.id)}
              disabled={deleteMutation.isPending}
            >
              {t.delete}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}