import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Building2, Plus, Edit2, Trash2, Users, Loader2 } from "lucide-react";

const translations = {
  fr: {
    title: "Gestion des départements",
    addDepartment: "Ajouter un département",
    editDepartment: "Modifier le département",
    deleteDepartment: "Supprimer le département",
    name: "Nom",
    description: "Description",
    manager: "Responsable (email)",
    managerName: "Nom du responsable",
    color: "Couleur",
    save: "Enregistrer",
    cancel: "Annuler",
    delete: "Supprimer",
    employees: "employés",
    confirmDelete: "Êtes-vous sûr de vouloir supprimer ce département ?",
    noDepartments: "Aucun département créé",
    createFirst: "Créez votre premier département pour organiser vos équipes"
  },
  en: {
    title: "Department Management",
    addDepartment: "Add Department",
    editDepartment: "Edit Department",
    deleteDepartment: "Delete Department",
    name: "Name",
    description: "Description",
    manager: "Manager (email)",
    managerName: "Manager name",
    color: "Color",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    employees: "employees",
    confirmDelete: "Are you sure you want to delete this department?",
    noDepartments: "No departments created",
    createFirst: "Create your first department to organize your teams"
  }
};

const COLORS = [
  "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", 
  "#ec4899", "#14b8a6", "#f97316", "#06b6d4", "#84cc16"
];

export default function DepartmentManager({ organization, language = "fr" }) {
  const [showDialog, setShowDialog] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    manager_email: "",
    manager_name: "",
    color: COLORS[0]
  });

  const queryClient = useQueryClient();
  const t = translations[language];

  const { data: departments, isLoading } = useQuery({
    queryKey: ['departments', organization?.id],
    queryFn: () => base44.entities.Department.filter({ organization_id: organization?.id }),
    enabled: !!organization?.id,
    initialData: [],
  });

  const { data: allMembers } = useQuery({
    queryKey: ['organizationMembers'],
    queryFn: () => base44.entities.OrganizationMember.list(),
    initialData: [],
  });

  // Filter members for this organization
  const members = organization ? allMembers.filter(m => m.organization_id === organization.id) : [];

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Department.create({
      ...data,
      organization_id: organization.id
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      resetForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Department.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      resetForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Department.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      setShowDeleteConfirm(null);
    }
  });

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      manager_email: "",
      manager_name: "",
      color: COLORS[0]
    });
    setEditingDept(null);
    setShowDialog(false);
  };

  const handleEdit = (dept) => {
    setEditingDept(dept);
    setFormData({
      name: dept.name,
      description: dept.description || "",
      manager_email: dept.manager_email || "",
      manager_name: dept.manager_name || "",
      color: dept.color || COLORS[0]
    });
    setShowDialog(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingDept) {
      updateMutation.mutate({ id: editingDept.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  // Count employees per department
  const getDepartmentEmployeeCount = (deptName) => {
    return members.filter(m => m.department === deptName && m.status === 'active').length;
  };

  if (isLoading) {
    return (
      <Card className="border-none shadow-lg">
        <CardContent className="p-8 flex justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="border-none shadow-lg">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Building2 className="w-6 h-6 text-blue-600" />
              {t.title}
            </CardTitle>
            <Button
              onClick={() => setShowDialog(true)}
              className="bg-gradient-to-r from-blue-500 to-purple-500"
            >
              <Plus className="w-4 h-4 mr-2" />
              {t.addDepartment}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {departments.length === 0 ? (
            <div className="text-center py-8">
              <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-2">{t.noDepartments}</p>
              <p className="text-sm text-gray-500">{t.createFirst}</p>
            </div>
          ) : (
            <div className="grid gap-3">
              {departments.map((dept) => {
                const empCount = getDepartmentEmployeeCount(dept.name);
                return (
                  <div
                    key={dept.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <div
                        className="w-3 h-12 rounded-full"
                        style={{ backgroundColor: dept.color }}
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{dept.name}</h3>
                        {dept.description && (
                          <p className="text-sm text-gray-600 mt-1">{dept.description}</p>
                        )}
                        {dept.manager_name && (
                          <p className="text-xs text-gray-500 mt-1">
                            Manager: {dept.manager_name}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="secondary" className="gap-1">
                        <Users className="w-3 h-3" />
                        {empCount} {t.employees}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Modifier le département"
                        onClick={() => handleEdit(dept)}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Supprimer le département"
                        onClick={() => setShowDeleteConfirm(dept)}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={(open) => !open && resetForm()}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingDept ? t.editDepartment : t.addDepartment}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>{t.name} *</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div>
              <Label>{t.description}</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>

            <div>
              <Label>{t.managerName}</Label>
              <Input
                value={formData.manager_name}
                onChange={(e) => setFormData({ ...formData, manager_name: e.target.value })}
              />
            </div>

            <div>
              <Label>{t.manager}</Label>
              <Input
                type="email"
                value={formData.manager_email}
                onChange={(e) => setFormData({ ...formData, manager_email: e.target.value })}
              />
            </div>

            <div>
              <Label>{t.color}</Label>
              <div className="flex gap-2 flex-wrap mt-2">
                {COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    className={`w-8 h-8 rounded-full transition-transform ${
                      formData.color === color ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : ''
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() => setFormData({ ...formData, color })}
                  />
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={resetForm}
                className="flex-1"
              >
                {t.cancel}
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
                className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500"
              >
                {(createMutation.isPending || updateMutation.isPending) ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  t.save
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!showDeleteConfirm} onOpenChange={() => setShowDeleteConfirm(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t.deleteDepartment}</DialogTitle>
          </DialogHeader>
          <p className="text-gray-600 mb-4">{t.confirmDelete}</p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setShowDeleteConfirm(null)}
              className="flex-1"
            >
              {t.cancel}
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteMutation.mutate(showDeleteConfirm.id)}
              disabled={deleteMutation.isPending}
              className="flex-1"
            >
              {deleteMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                t.delete
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}