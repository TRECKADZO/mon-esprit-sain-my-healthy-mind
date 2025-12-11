import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserPlus, Copy, Check } from "lucide-react";
import OnboardingInitializer from "./OnboardingInitializer";

const translations = {
  fr: {
    title: "Liens d'invitation",
    byDepartment: "Par département",
    general: "Lien général",
    copyLink: "Copier le lien",
    copied: "Copié !",
    shareInstructions: "Copiez et partagez ces liens avec vos employés"
  },
  en: {
    title: "Invitation links",
    byDepartment: "By department",
    general: "General link",
    copyLink: "Copy link",
    copied: "Copied!",
    shareInstructions: "Copy and share these links with your employees"
  }
};

export default function EmployeeInvitation({ organization, language = "fr" }) {
  const [copiedId, setCopiedId] = useState(null);
  const [showDialog, setShowDialog] = useState(false);
  const t = translations[language];

  const { data: departments } = useQuery({
    queryKey: ['departments', organization?.id],
    queryFn: () => base44.entities.Department.filter({ organization_id: organization?.id }),
    enabled: !!organization?.id,
    initialData: [],
  });

  const handleCopy = (link, id) => {
    navigator.clipboard.writeText(link);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getInvitationLink = (departmentName = null) => {
    const baseUrl = `${window.location.origin}/#/JoinOrganization`;
    const params = new URLSearchParams({
      org: organization.id,
      code: organization.invitation_code
    });
    if (departmentName) {
      params.append('dept', departmentName);
    }
    return `${baseUrl}?${params.toString()}`;
  };

  return (
    <Dialog open={showDialog} onOpenChange={setShowDialog}>
      <DialogTrigger asChild>
        <Button className="bg-gradient-to-r from-blue-500 to-purple-500">
          <UserPlus className="w-4 h-4 mr-2" />
          {t.title}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t.title}</DialogTitle>
          <p className="text-sm text-gray-600 mt-2">{t.shareInstructions}</p>
        </DialogHeader>

        <div className="space-y-4">
          {/* General link */}
          <div className="p-4 bg-blue-50 rounded-xl">
            <p className="text-sm font-semibold text-gray-900 mb-3">{t.general}</p>
            <div className="flex items-center gap-2">
              <input 
                readOnly
                value={getInvitationLink()}
                className="flex-1 px-3 py-2 bg-white rounded-lg text-sm border"
              />
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleCopy(getInvitationLink(), 'general')}
              >
                {copiedId === 'general' ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
          </div>

          {/* Links by department */}
          {departments.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-gray-900 mb-3">{t.byDepartment}</p>
              <div className="space-y-3">
                {departments.map(dept => (
                  <div key={dept.id} className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm font-medium text-gray-700 mb-2">{dept.name}</p>
                    <div className="flex items-center gap-2">
                      <input 
                        readOnly
                        value={getInvitationLink(dept.name)}
                        className="flex-1 px-2 py-1.5 bg-white rounded text-xs border"
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleCopy(getInvitationLink(dept.name), dept.id)}
                      >
                        {copiedId === dept.id ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}