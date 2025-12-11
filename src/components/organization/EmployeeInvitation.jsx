import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserPlus, Copy, Check, Mail, Loader2 } from "lucide-react";
import { toast } from "react-hot-toast";
import OnboardingInitializer from "./OnboardingInitializer";

const translations = {
  fr: {
    title: "Inviter des employés",
    byDepartment: "Par département",
    general: "Lien général",
    copyLink: "Copier le lien",
    copied: "Copié !",
    shareInstructions: "Copiez et partagez ces liens avec vos employés",
    linkMode: "Lien d'invitation",
    emailMode: "Envoyer par email",
    employeeEmail: "Email de l'employé",
    department: "Département (optionnel)",
    noDepartment: "Aucun département",
    sendInvitation: "Envoyer l'invitation",
    sending: "Envoi en cours...",
    emailSent: "Email envoyé avec succès!",
    emailError: "Erreur lors de l'envoi de l'email",
    enterEmail: "Veuillez entrer un email",
    emailDescription: "📧 Envoyez une invitation personnalisée par email à un employé"
  },
  en: {
    title: "Invite employees",
    byDepartment: "By department",
    general: "General link",
    copyLink: "Copy link",
    copied: "Copied!",
    shareInstructions: "Copy and share these links with your employees",
    linkMode: "Invitation Link",
    emailMode: "Send by Email",
    employeeEmail: "Employee Email",
    department: "Department (optional)",
    noDepartment: "No department",
    sendInvitation: "Send Invitation",
    sending: "Sending...",
    emailSent: "Email sent successfully!",
    emailError: "Error sending email",
    enterEmail: "Please enter an email",
    emailDescription: "📧 Send a personalized email invitation to an employee"
  }
};

export default function EmployeeInvitation({ organization, language = "fr" }) {
  const [copiedId, setCopiedId] = useState(null);
  const [showDialog, setShowDialog] = useState(false);
  const [emailMode, setEmailMode] = useState(false);
  const [employeeEmail, setEmployeeEmail] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const t = translations[language];

  const { data: departments } = useQuery({
    queryKey: ['departments', organization?.id],
    queryFn: () => base44.entities.Department.filter({ organization_id: organization?.id }),
    enabled: !!organization?.id,
    initialData: [],
  });

  const sendEmailMutation = useMutation({
    mutationFn: async ({ email, departmentName }) => {
      const invitationLink = getInvitationLink(departmentName);

      const response = await base44.functions.invoke('sendEmployeeInvitation', {
        employeeEmail: email,
        organizationName: organization.company_name,
        invitationLink,
        departmentName
      });

      return response.data;
    },
    onSuccess: () => {
      toast.success(t.emailSent);
      setEmployeeEmail('');
      setSelectedDepartment('');
      setEmailMode(false);
    },
    onError: (error) => {
      toast.error(t.emailError);
      console.error('Error sending email:', error);
    }
  });

  const handleCopy = (link, id) => {
    navigator.clipboard.writeText(link);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSendEmail = () => {
    if (!employeeEmail) {
      toast.error(t.enterEmail);
      return;
    }
    
    const deptName = selectedDepartment ? 
      departments.find(d => d.id === selectedDepartment)?.name : null;
    
    sendEmailMutation.mutate({
      email: employeeEmail,
      departmentName: deptName
    });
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
    <Dialog open={showDialog} onOpenChange={(isOpen) => {
      setShowDialog(isOpen);
      if (!isOpen) {
        setEmailMode(false);
        setEmployeeEmail('');
        setSelectedDepartment('');
      }
    }}>
      <DialogTrigger asChild>
        <Button className="bg-gradient-to-r from-blue-500 to-purple-500">
          <UserPlus className="w-4 h-4 mr-2" />
          {t.title}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t.title}</DialogTitle>
        </DialogHeader>

        <div className="flex gap-2 mb-4">
          <Button
            variant={!emailMode ? "default" : "outline"}
            onClick={() => setEmailMode(false)}
            className="flex-1"
          >
            <Copy className="w-4 h-4 mr-2" />
            {t.linkMode}
          </Button>
          <Button
            variant={emailMode ? "default" : "outline"}
            onClick={() => setEmailMode(true)}
            className="flex-1"
          >
            <Mail className="w-4 h-4 mr-2" />
            {t.emailMode}
          </Button>
        </div>

        {emailMode ? (
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg">
              <p className="text-sm text-gray-700">{t.emailDescription}</p>
            </div>

            <div>
              <Label>{t.employeeEmail}</Label>
              <Input
                type="email"
                placeholder="employe@exemple.com"
                value={employeeEmail}
                onChange={(e) => setEmployeeEmail(e.target.value)}
              />
            </div>

            <div>
              <Label>{t.department}</Label>
              <select
                value={selectedDepartment}
                onChange={(e) => setSelectedDepartment(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg"
              >
                <option value="">{t.noDepartment}</option>
                {departments.map(dept => (
                  <option key={dept.id} value={dept.id}>{dept.name}</option>
                ))}
              </select>
            </div>

            <Button
              onClick={handleSendEmail}
              disabled={sendEmailMutation.isPending || !employeeEmail}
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
                  {t.sendInvitation}
                </>
              )}
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-gray-600 mb-4">{t.shareInstructions}</p>
            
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
        )}
      </DialogContent>
    </Dialog>
  );
}