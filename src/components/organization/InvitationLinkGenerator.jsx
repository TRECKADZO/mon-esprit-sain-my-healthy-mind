import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserPlus, Copy, Check, Link2, QrCode, Clock, Users } from "lucide-react";
import { toast } from "react-hot-toast";

const translations = {
  fr: {
    title: "Générer un lien d'invitation",
    generate: "Générer le lien",
    inviteEmployee: "Inviter un employé",
    role: "Rôle",
    department: "Département (optionnel)",
    invitedName: "Nom de la personne (optionnel)",
    validFor: "Valide pendant 30 jours",
    linkGenerated: "Lien d'invitation généré !",
    copyLink: "Copier le lien",
    linkCopied: "Lien copié !",
    shareLink: "Partagez ce lien avec votre futur employé",
    qrCode: "QR Code",
    expiresIn: "Expire dans",
    days: "jours",
    activeLinks: "Liens actifs",
    viewLinks: "Voir les liens",
    noActiveLinks: "Aucun lien actif",
    used: "Utilisé",
    expires: "Expire le",
    notUsed: "Non utilisé",
    selectDepartment: "Sélectionner un département"
  },
  en: {
    title: "Generate invitation link",
    generate: "Generate link",
    inviteEmployee: "Invite employee",
    role: "Role",
    department: "Department (optional)",
    invitedName: "Person's name (optional)",
    validFor: "Valid for 30 days",
    linkGenerated: "Invitation link generated!",
    copyLink: "Copy link",
    linkCopied: "Link copied!",
    shareLink: "Share this link with your future employee",
    qrCode: "QR Code",
    expiresIn: "Expires in",
    days: "days",
    activeLinks: "Active links",
    viewLinks: "View links",
    noActiveLinks: "No active links",
    used: "Used",
    expires: "Expires on",
    notUsed: "Not used",
    selectDepartment: "Select a department"
  }
};

export default function InvitationLinkGenerator({ organization, language = "fr" }) {
  const [open, setOpen] = useState(false);
  const [viewLinksOpen, setViewLinksOpen] = useState(false);
  const [generatedLink, setGeneratedLink] = useState(null);
  const [formData, setFormData] = useState({
    role: "Employé",
    department_id: "",
    invited_name: "",
    invited_email: ""
  });

  const queryClient = useQueryClient();
  const t = translations[language];

  const { data: departments } = useQuery({
    queryKey: ['departments', organization.id],
    queryFn: async () => {
      const deps = await base44.entities.Department.list();
      return deps.filter(d => d.organization_id === organization.id);
    },
    enabled: !!organization.id,
    initialData: []
  });

  const { data: activeLinks } = useQuery({
    queryKey: ['invitationLinks', organization.id],
    queryFn: async () => {
      const links = await base44.entities.EmployeeInvitationLink.list('-created_date');
      return links.filter(l => 
        l.organization_id === organization.id && 
        !l.used && 
        new Date(l.expires_at) > new Date()
      );
    },
    enabled: !!organization.id,
    initialData: []
  });

  const generateLinkMutation = useMutation({
    mutationFn: async (data) => {
      // Validation stricte
      if (!organization?.id) {
        throw new Error(language === 'fr' ? 'Organisation non trouvée' : 'Organization not found');
      }
      if (!organization?.company_name) {
        throw new Error(language === 'fr' ? 'Nom de l\'organisation manquant' : 'Organization name missing');
      }
      if (!data.invited_email) {
        throw new Error(language === 'fr' ? 'Email requis' : 'Email required');
      }

      const payload = {
        organization_id: organization.id,
        organization_name: organization.company_name,
        role: data.role,
        department_id: data.department_id || null,
        invited_name: data.invited_name || null,
        invited_email: data.invited_email
      };

      console.log('Sending invitation with payload:', payload);

      // Appeler la fonction d'envoi d'email
      const response = await base44.functions.invoke('sendEmployeeInvitation', payload);

      console.log('Function response:', response);

      // Vérifier le statut de la réponse
      if (response.status !== 200) {
        const errorMsg = response.data?.error || response.data?.message || 'Failed to send invitation';
        console.error('Backend error:', response.data);
        throw new Error(errorMsg);
      }

      if (!response.data?.success) {
        throw new Error(response.data?.error || 'Failed to send invitation');
      }

      return {
        ...response.data.invitation,
        token: response.data.token,
        invite_url: response.data.invite_url,
        email_sent: true
      };
    },
    onSuccess: (data) => {
      try {
        const inviteUrl = data.invite_url || `${window.location.origin}/#/InviteSignup?token=${data.token}`;
        console.log('Generated link:', inviteUrl);
        setGeneratedLink(inviteUrl);
        queryClient.invalidateQueries({ queryKey: ['invitationLinks'] });
        toast.success(language === 'fr' ? '✅ Email d\'invitation envoyé !' : '✅ Invitation email sent!');
      } catch (error) {
        console.error('Error in onSuccess:', error);
        toast.error(language === 'fr' ? 'Erreur lors de l\'envoi' : 'Error sending invitation');
      }
    },
    onError: (error) => {
      console.error('Mutation error:', error);
      const errorMessage = error?.message || (language === 'fr' ? 'Erreur lors de l\'envoi de l\'invitation' : 'Error sending invitation');
      toast.error(errorMessage);
    }
  });

  const handleGenerate = async () => {
    console.log('Generating link for organization:', organization);
    console.log('Form data:', formData);
    
    // Validation stricte
    if (!organization) {
      toast.error(language === 'fr' ? 'Organisation non trouvée' : 'Organization not found');
      return;
    }
    
    if (!organization.id) {
      toast.error(language === 'fr' ? 'ID organisation manquant' : 'Organization ID missing');
      return;
    }
    
    if (!organization.company_name) {
      toast.error(language === 'fr' ? 'Nom organisation manquant' : 'Organization name missing');
      return;
    }

    try {
      await generateLinkMutation.mutateAsync(formData);
    } catch (error) {
      console.error("Error generating link:", error);
      // Error is already handled by onError in mutation
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(generatedLink);
    toast.success(t.linkCopied);
  };

  const getDaysUntilExpiry = (expiresAt) => {
    const now = new Date();
    const expiry = new Date(expiresAt);
    const diffTime = expiry - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button className="bg-gradient-to-r from-blue-500 to-purple-500">
            <UserPlus className="w-4 h-4 mr-2" />
            {t.inviteEmployee}
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Link2 className="w-5 h-5 text-blue-600" />
              {t.title}
            </DialogTitle>
          </DialogHeader>

          {!generatedLink ? (
            <div className="space-y-4">
              <div>
                <Label>{t.role}</Label>
                <Select value={formData.role} onValueChange={(val) => setFormData({...formData, role: val})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Employé">Employé</SelectItem>
                    <SelectItem value="Manager">Manager</SelectItem>
                    <SelectItem value="RH">RH</SelectItem>
                    <SelectItem value="Admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {departments.length > 0 && (
                <div>
                  <Label>{t.department}</Label>
                  <Select value={formData.department_id} onValueChange={(val) => setFormData({...formData, department_id: val})}>
                    <SelectTrigger>
                      <SelectValue placeholder={t.selectDepartment} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={null}>{t.selectDepartment}</SelectItem>
                      {departments.map(dept => (
                        <SelectItem key={dept.id} value={dept.id}>
                          {dept.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div>
                <Label>{t.invitedName}</Label>
                <Input
                  value={formData.invited_name}
                  onChange={(e) => setFormData({...formData, invited_name: e.target.value})}
                  placeholder="Jean Dupont"
                />
              </div>

              <div>
                <Label>Email <span className="text-red-500">*</span></Label>
                <Input
                  type="email"
                  required
                  value={formData.invited_email}
                  onChange={(e) => setFormData({...formData, invited_email: e.target.value})}
                  placeholder="jean.dupont@entreprise.com"
                />
              </div>

              <Card className="border-blue-200 bg-blue-50">
                <CardContent className="p-4 flex items-center gap-2 text-sm text-blue-900">
                  <Clock className="w-4 h-4" />
                  {t.validFor}
                </CardContent>
              </Card>

              <Button 
                onClick={handleGenerate} 
                className="w-full" 
                disabled={generateLinkMutation.isPending || !organization?.id || !formData.invited_email}
              >
                {generateLinkMutation.isPending 
                  ? (language === 'fr' ? '📧 Envoi en cours...' : '📧 Sending...') 
                  : (language === 'fr' ? '📧 Envoyer l\'invitation' : '📧 Send invitation')}
              </Button>

              {!organization?.id && (
                <p className="text-xs text-red-600 text-center">
                  {language === 'fr' ? 'Organisation non trouvée' : 'Organization not found'}
                </p>
              )}
              {!formData.invited_email && organization?.id && (
                <p className="text-xs text-gray-500 text-center">
                  {language === 'fr' ? 'L\'email sera envoyé automatiquement' : 'Email will be sent automatically'}
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <Card className="border-green-200 bg-green-50">
                <CardContent className="p-4">
                  <p className="text-green-900 font-semibold mb-3">
                    📧 {language === 'fr' ? 'Email d\'invitation envoyé !' : 'Invitation email sent!'}
                  </p>
                  <p className="text-sm text-green-800 mb-3">
                    {language === 'fr' 
                      ? `L'invitation a été envoyée à ${formData.invited_email}` 
                      : `Invitation sent to ${formData.invited_email}`}
                  </p>
                  
                  <div className="flex gap-2 mb-4">
                    <Input value={generatedLink} readOnly className="font-mono text-sm" />
                    <Button onClick={handleCopyLink} variant="outline">
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-green-700">
                    <Clock className="w-4 h-4" />
                    {t.expiresIn} 30 {t.days}
                  </div>
                </CardContent>
              </Card>

              <Button 
                onClick={() => {
                  setGeneratedLink(null);
                  setFormData({ role: "Employé", department_id: "", invited_name: "", invited_email: "" });
                  setOpen(false);
                }}
                variant="outline"
                className="w-full"
              >
                Fermer
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={viewLinksOpen} onOpenChange={setViewLinksOpen}>
        <DialogTrigger asChild>
          <Button variant="outline">
            <Users className="w-4 h-4 mr-2" />
            {t.viewLinks} ({activeLinks.length})
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t.activeLinks}</DialogTitle>
          </DialogHeader>

          <div className="space-y-3">
            {activeLinks.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center text-gray-500">
                  {t.noActiveLinks}
                </CardContent>
              </Card>
            ) : (
              activeLinks.map((link) => (
                <Card key={link.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-semibold text-gray-900">
                          {link.invited_name || `${t.role}: ${link.role}`}
                        </p>
                        <p className="text-sm text-gray-600">
                          {t.role}: <Badge variant="secondary">{link.role}</Badge>
                        </p>
                      </div>
                      <Badge className={link.used ? "bg-gray-500" : "bg-green-500"}>
                        {link.used ? t.used : t.notUsed}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                      <Clock className="w-3 h-3" />
                      {t.expiresIn} {getDaysUntilExpiry(link.expires_at)} {t.days}
                    </div>
                    <div className="flex gap-2">
                      <Input 
                        value={`${window.location.origin}/#/InviteSignup?token=${link.token}`} 
                        readOnly 
                        className="font-mono text-xs"
                      />
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => {
                          navigator.clipboard.writeText(`${window.location.origin}/#/InviteSignup?token=${link.token}`);
                          toast.success(t.linkCopied);
                        }}
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}