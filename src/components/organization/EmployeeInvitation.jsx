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
    title: "Inviter des employés",
    email: "Email de l'employé",
    department: "Département",
    jobTitle: "Poste",
    invite: "Envoyer l'invitation",
    inviteCode: "Code d'invitation",
    shareCode: "Partagez ce code avec vos employés",
    copyCode: "Copier le code",
    copied: "Copié !",
    linkToShare: "Lien d'inscription"
  },
  en: {
    title: "Invite employees",
    email: "Employee email",
    department: "Department",
    jobTitle: "Job title",
    invite: "Send invitation",
    inviteCode: "Invitation code",
    shareCode: "Share this code with your employees",
    copyCode: "Copy code",
    copied: "Copied!",
    linkToShare: "Registration link"
  }
};

export default function EmployeeInvitation({ organization, language = "fr" }) {
  const [formData, setFormData] = useState({
    email: "",
    department: "",
    jobTitle: ""
  });
  const [copied, setCopied] = useState(false);
  const [showDialog, setShowDialog] = useState(false);
  const queryClient = useQueryClient();
  const t = translations[language];
  const { createOnboarding } = OnboardingInitializer();

  const { data: departments } = useQuery({
    queryKey: ['departments', organization?.id],
    queryFn: () => base44.entities.Department.filter({ organization_id: organization?.id }),
    enabled: !!organization?.id,
    initialData: [],
  });

  const inviteMutation = useMutation({
    mutationFn: async (data) => {
      // Generate unique invitation code
      const invitationCode = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      
      // Set expiration date (30 days)
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 30);

      // Create invitation
      const invitation = await base44.entities.EmployeeInvitation.create({
        organization_id: organization.id,
        organization_name: organization.company_name,
        employee_email: data.email,
        department: data.department,
        job_title: data.jobTitle,
        invitation_code: invitationCode,
        status: 'pending',
        expires_at: expiresAt.toISOString()
      });

      // Send invitation email with link
      const invitationLink = `${window.location.origin}/#/AcceptEmployeeInvitation?code=${invitationCode}`;
      
      await base44.integrations.Core.SendEmail({
        to: data.email,
        subject: language === 'fr' 
          ? `Invitation à rejoindre ${organization.company_name} - Mon Esprit Sain`
          : `Invitation to join ${organization.company_name} - Mon Esprit Sain`,
        body: language === 'fr'
          ? `Bonjour,\n\nVous êtes invité(e) à rejoindre ${organization.company_name} sur Mon Esprit Sain${data.jobTitle ? ` en tant que ${data.jobTitle}` : ''}.\n\n${data.department ? `Département: ${data.department}\n\n` : ''}Pour accepter cette invitation, cliquez sur le lien ci-dessous:\n${invitationLink}\n\nCette invitation expire le ${expiresAt.toLocaleDateString('fr-FR')}.\n\nCordialement,\nL'équipe Mon Esprit Sain`
          : `Hello,\n\nYou are invited to join ${organization.company_name} on Mon Esprit Sain${data.jobTitle ? ` as ${data.jobTitle}` : ''}.\n\n${data.department ? `Department: ${data.department}\n\n` : ''}To accept this invitation, click the link below:\n${invitationLink}\n\nThis invitation expires on ${expiresAt.toLocaleDateString('en-US')}.\n\nBest regards,\nThe Mon Esprit Sain Team`
      });

      return invitation;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employeeInvitations'] });
      setShowDialog(false);
      setFormData({ email: "", department: "", jobTitle: "" });
    }
  });

  const handleCopy = () => {
    navigator.clipboard.writeText(organization.invitation_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={showDialog} onOpenChange={setShowDialog}>
      <DialogTrigger asChild>
        <Button className="bg-gradient-to-r from-blue-500 to-purple-500">
          <UserPlus className="w-4 h-4 mr-2" />
          {t.title}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="p-4 bg-blue-50 rounded-xl">
            <p className="text-sm font-medium text-gray-900 mb-2">{t.inviteCode}</p>
            <div className="flex items-center gap-2">
              <code className="flex-1 px-3 py-2 bg-white rounded-lg font-mono text-lg">
                {organization.invitation_code}
              </code>
              <Button
                size="sm"
                variant="outline"
                onClick={handleCopy}
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
            <p className="text-xs text-gray-600 mt-2">{t.shareCode}</p>
          </div>

          <form onSubmit={(e) => { e.preventDefault(); inviteMutation.mutate(formData); }} className="space-y-3">
            <div>
              <Label>{t.email}</Label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>

            <div>
              <Label>{t.department}</Label>
              <Select
                value={formData.department}
                onValueChange={(value) => setFormData({ ...formData, department: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder={language === 'fr' ? 'Sélectionner un département' : 'Select a department'} />
                </SelectTrigger>
                <SelectContent>
                  {departments.map(dept => (
                    <SelectItem key={dept.id} value={dept.name}>
                      {dept.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>{t.jobTitle}</Label>
              <Input
                value={formData.jobTitle}
                onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
              />
            </div>

            <Button
              type="submit"
              disabled={inviteMutation.isPending}
              className="w-full"
            >
              {t.invite}
            </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}