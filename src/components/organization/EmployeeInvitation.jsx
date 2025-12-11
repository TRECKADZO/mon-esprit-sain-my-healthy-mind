import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserPlus, Copy, Check, Mail, Loader2 } from "lucide-react";
import OnboardingInitializer from "./OnboardingInitializer";
import { toast } from "sonner";

const translations = {
  fr: {
    title: "Inviter des employés",
    byDepartment: "Par département",
    general: "Lien général",
    copyLink: "Copier",
    copied: "Copié !",
    shareInstructions: "Copiez le lien ou envoyez une invitation par email",
    sendEmail: "Envoyer par email",
    emailPlaceholder: "email@exemple.com",
    namePlaceholder: "Nom de l'employé (optionnel)",
    send: "Envoyer",
    sending: "Envoi...",
    emailSent: "Email envoyé avec succès !",
    emailError: "Erreur lors de l'envoi"
  },
  en: {
    title: "Invite employees",
    byDepartment: "By department",
    general: "General link",
    copyLink: "Copy",
    copied: "Copied!",
    shareInstructions: "Copy the link or send an invitation by email",
    sendEmail: "Send by email",
    emailPlaceholder: "email@example.com",
    namePlaceholder: "Employee name (optional)",
    send: "Send",
    sending: "Sending...",
    emailSent: "Email sent successfully!",
    emailError: "Error sending email"
  }
};

export default function EmployeeInvitation({ organization, language = "fr" }) {
  const [copiedId, setCopiedId] = useState(null);
  const [showDialog, setShowDialog] = useState(false);
  const [emailForm, setEmailForm] = useState({ email: '', name: '', department: '' });
  const [error, setError] = useState(null);
  const t = translations[language];

  const sendEmailMutation = useMutation({
    mutationFn: async ({ email, name, departmentName }) => {
      setError(null);
      const link = getInvitationLink(departmentName);
      
      const response = await base44.functions.invoke('sendEmployeeInvitation', {
        employeeEmail: email,
        employeeName: name,
        organizationName: organization.company_name,
        invitationLink: link,
        departmentName: departmentName,
        language
      });
      
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(t.emailSent);
      setEmailForm({ email: '', name: '', department: '' });
      setError(null);
    },
    onError: (error) => {
      const errorData = error.response?.data || error;
      const errorMsg = errorData.error || errorData.message || error.message || 'Erreur inconnue';
      setError({
        message: errorMsg,
        details: errorData.details || JSON.stringify(errorData, null, 2)
      });
      toast.error(t.emailError);
    }
  });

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

  const handleSendEmail = () => {
    if (!emailForm.email) return;
    sendEmailMutation.mutate({
      email: emailForm.email,
      name: emailForm.name,
      departmentName: emailForm.department || null
    });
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

        <div className="space-y-6">
          {/* Error display */}
          {error && (
            <div className="p-4 bg-red-50 border-2 border-red-200 rounded-xl">
              <div className="flex items-start gap-2">
                <div className="flex-1">
                  <p className="font-bold text-red-900 mb-2">❌ Erreur d'envoi</p>
                  <p className="text-sm text-red-700 mb-2">{error.message}</p>
                  <details className="text-xs">
                    <summary className="cursor-pointer text-red-600 font-medium mb-1">Détails techniques</summary>
                    <pre className="bg-red-100 p-2 rounded overflow-x-auto text-red-900">
                      {error.details}
                    </pre>
                  </details>
                </div>
                <button onClick={() => setError(null)} className="text-red-600 hover:text-red-800">
                  ✕
                </button>
              </div>
            </div>
          )}

          {/* Email invitation form */}
          <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border-2 border-blue-200">
            <div className="flex items-center gap-2 mb-4">
              <Mail className="w-5 h-5 text-blue-600" />
              <p className="font-semibold text-gray-900">{t.sendEmail}</p>
            </div>
            <div className="space-y-3">
              <Input
                type="email"
                placeholder={t.emailPlaceholder}
                value={emailForm.email}
                onChange={(e) => setEmailForm({ ...emailForm, email: e.target.value })}
                className="bg-white"
              />
              <Input
                type="text"
                placeholder={t.namePlaceholder}
                value={emailForm.name}
                onChange={(e) => setEmailForm({ ...emailForm, name: e.target.value })}
                className="bg-white"
              />
              {departments.length > 0 && (
                <Select
                  value={emailForm.department}
                  onValueChange={(value) => setEmailForm({ ...emailForm, department: value })}
                >
                  <SelectTrigger className="bg-white">
                    <SelectValue placeholder={language === 'fr' ? 'Département (optionnel)' : 'Department (optional)'} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={null}>{language === 'fr' ? 'Aucun département' : 'No department'}</SelectItem>
                    {departments.map(dept => (
                      <SelectItem key={dept.id} value={dept.name}>{dept.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              <Button
                onClick={handleSendEmail}
                disabled={!emailForm.email || sendEmailMutation.isPending}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500"
              >
                {sendEmailMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {t.sending}
                  </>
                ) : (
                  <>
                    <Mail className="w-4 h-4 mr-2" />
                    {t.send}
                  </>
                )}
              </Button>
            </div>
          </div>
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