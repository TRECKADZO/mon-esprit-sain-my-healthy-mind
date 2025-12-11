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
      
      const subject = language === 'fr' 
        ? `Invitation à rejoindre ${organization.company_name} sur MonEspritSain`
        : `Invitation to join ${organization.company_name} on MonEspritSain`;
      
      const greeting = language === 'fr'
        ? `Bonjour${name ? ' ' + name : ''},`
        : `Hello${name ? ' ' + name : ''},`;
      
      const intro = language === 'fr'
        ? `Vous avez été invité(e) à rejoindre <strong>${organization.company_name}</strong> sur la plateforme MonEspritSain, votre programme de bien-être mental en entreprise.`
        : `You have been invited to join <strong>${organization.company_name}</strong> on the MonEspritSain platform, your corporate mental wellness program.`;
      
      const dept = departmentName 
        ? (language === 'fr' 
          ? `Vous rejoindrez le département : <strong>${departmentName}</strong>` 
          : `You will join the department: <strong>${departmentName}</strong>`)
        : '';
      
      const benefits = language === 'fr'
        ? `<h3>Ce que vous offre MonEspritSain :</h3>
<ul>
  <li>✅ Évaluations de bien-être confidentielles</li>
  <li>✅ Suivi de votre humeur et de vos émotions</li>
  <li>✅ Accès à des ressources et exercices</li>
  <li>✅ Consultations avec des professionnels</li>
  <li>✅ Données 100% anonymisées et sécurisées</li>
</ul>`
        : `<h3>What MonEspritSain offers you:</h3>
<ul>
  <li>✅ Confidential wellness assessments</li>
  <li>✅ Track your mood and emotions</li>
  <li>✅ Access to resources and exercises</li>
  <li>✅ Consultations with professionals</li>
  <li>✅ 100% anonymized and secure data</li>
</ul>`;
      
      const cta = language === 'fr' ? 'Rejoindre mon organisation' : 'Join my organization';
      
      const footer = language === 'fr'
        ? `Si vous avez des questions, n'hésitez pas à contacter votre équipe RH.<br><br>Cordialement,<br>L'équipe MonEspritSain`
        : `If you have any questions, please contact your HR team.<br><br>Best regards,<br>The MonEspritSain team`;
      
      const confidentiality = language === 'fr'
        ? '🔒 Vos données sont strictement confidentielles et protégées par le RGPD.'
        : '🔒 Your data is strictly confidential and protected by GDPR.';
      
      const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #6B9BD1 0%, #7DD3C0 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
    <h1 style="color: white; margin: 0; font-size: 28px;">💙 MonEspritSain</h1>
    <p style="color: white; margin: 10px 0 0 0; opacity: 0.95;">Votre bien-être mental au travail</p>
  </div>
  
  <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
    <p style="font-size: 16px;">${greeting}</p>
    
    <p style="font-size: 16px; margin: 20px 0;">${intro}</p>
    
    ${dept ? `<p style="font-size: 16px; margin: 20px 0;">${dept}</p>` : ''}
    
    ${benefits}
    
    <div style="text-align: center; margin: 30px 0;">
      <a href="${link}" style="display: inline-block; background: linear-gradient(135deg, #6B9BD1 0%, #7DD3C0 100%); color: white; padding: 15px 40px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px;">
        ${cta}
      </a>
    </div>
    
    <div style="background: #f8f9fa; border-left: 4px solid #6B9BD1; padding: 15px; margin: 20px 0; border-radius: 4px;">
      <p style="margin: 0; font-size: 14px;">${confidentiality}</p>
    </div>
    
    <p style="font-size: 14px; color: #666; margin-top: 30px;">${footer}</p>
  </div>
  
  <div style="text-align: center; margin-top: 20px; color: #999; font-size: 12px;">
    <p>© ${new Date().getFullYear()} MonEspritSain. Tous droits réservés.</p>
  </div>
</body>
</html>
      `;
      
      const result = await base44.integrations.Core.SendEmail({
        from_name: 'MonEspritSain',
        to: email,
        subject: subject,
        body: html
      });
      
      return result;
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