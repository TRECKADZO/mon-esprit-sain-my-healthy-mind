import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Users, Search, Edit2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import MemberRoleAssignment from "./MemberRoleAssignment";

const translations = {
  fr: {
    title: "Gestion des employés",
    search: "Rechercher...",
    department: "Département",
    allDepartments: "Tous les départements",
    viewOnboarding: "Voir intégration",
    noDepartment: "Sans département",
    assign: "Assigner",
    assignDepartment: "Assigner un département",
    save: "Enregistrer",
    cancel: "Annuler",
    tests: "tests"
  },
  en: {
    title: "Employee Management",
    search: "Search...",
    department: "Department",
    allDepartments: "All departments",
    viewOnboarding: "View Onboarding",
    noDepartment: "No department",
    assign: "Assign",
    assignDepartment: "Assign Department",
    save: "Save",
    cancel: "Cancel",
    tests: "tests"
  }
};

export default function EmployeeDepartmentManager({ organization, language = "fr" }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDept, setFilterDept] = useState("all");
  const [editingMember, setEditingMember] = useState(null);
  const [selectedDept, setSelectedDept] = useState("");

  const queryClient = useQueryClient();
  const t = translations[language];

  const { data: departments } = useQuery({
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

  const { data: onboardings } = useQuery({
    queryKey: ['employeeOnboardings', organization?.id],
    queryFn: async () => {
      const all = await base44.entities.EmployeeOnboarding.list();
      return all.filter(o => o.organization_id === organization?.id);
    },
    enabled: !!organization?.id,
    initialData: [],
  });

  const updateMemberMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.OrganizationMember.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organizationMembers'] });
      setEditingMember(null);
      setSelectedDept("");
    }
  });

  const handleAssign = () => {
    if (editingMember && selectedDept) {
      updateMemberMutation.mutate({
        id: editingMember.id,
        data: { department: selectedDept }
      });
    }
  };

  const openAssignDialog = (member) => {
    setEditingMember(member);
    setSelectedDept(member.department || "");
  };

  // Filter members
  const filteredMembers = members.filter(member => {
    const matchesSearch = member.user_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         member.user_email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = filterDept === "all" || 
                       (filterDept === "none" && !member.department) ||
                       member.department === filterDept;
    return matchesSearch && matchesDept;
  });

  return (
    <>
      <Card className="border-none shadow-lg">
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <CardTitle className="flex items-center gap-2">
              <Users className="w-6 h-6 text-blue-600" />
              {t.title}
            </CardTitle>
            <div className="flex gap-2 flex-wrap">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder={t.search}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={filterDept} onValueChange={setFilterDept}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t.allDepartments}</SelectItem>
                  <SelectItem value="none">{t.noDepartment}</SelectItem>
                  {departments.map(dept => (
                    <SelectItem key={dept.id} value={dept.name}>
                      {dept.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredMembers.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-xl"
              >
                <div className="flex-1">
                  <p className="font-medium text-gray-900">
                    {member.user_name || member.user_email}
                  </p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    {member.department ? (
                      <Badge 
                        variant="secondary"
                        style={{ 
                          backgroundColor: departments.find(d => d.name === member.department)?.color + '20',
                          color: departments.find(d => d.name === member.department)?.color || '#3b82f6'
                        }}
                      >
                        {member.department}
                      </Badge>
                    ) : (
                      <Badge variant="outline">{t.noDepartment}</Badge>
                    )}
                    <MemberRoleAssignment member={member} organization={organization} language={language} />
                    <Badge variant={member.status === 'active' ? 'default' : 'secondary'}>
                      {member.status}
                    </Badge>
                    <span className="text-sm text-gray-600">
                      {member.assessments_completed || 0} {t.tests}
                    </span>
                    {onboardings.find(o => o.user_email === member.user_email) && (
                      <Badge variant="outline" className="text-xs">
                        Onboarding: {onboardings.find(o => o.user_email === member.user_email)?.completion_percentage || 0}%
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openAssignDialog(member)}
                  >
                    <Edit2 className="w-4 h-4 mr-2" />
                    {t.assign}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Assign Department Dialog */}
      <Dialog open={!!editingMember} onOpenChange={() => setEditingMember(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t.assignDepartment}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium mb-2">
                {editingMember?.user_name || editingMember?.user_email}
              </p>
              <Select value={selectedDept} onValueChange={setSelectedDept}>
                <SelectTrigger>
                  <SelectValue placeholder={t.department} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>{t.noDepartment}</SelectItem>
                  {departments.map(dept => (
                    <SelectItem key={dept.id} value={dept.name}>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: dept.color }}
                        />
                        {dept.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setEditingMember(null)}
                className="flex-1"
              >
                {t.cancel}
              </Button>
              <Button
                onClick={handleAssign}
                disabled={updateMemberMutation.isPending}
                className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500"
              >
                {t.save}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}