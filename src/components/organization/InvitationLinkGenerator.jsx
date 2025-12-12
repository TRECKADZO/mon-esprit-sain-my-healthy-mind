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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserPlus, Copy, Check, Link2, QrCode, Clock, Users, Send, Loader2 } from "lucide-react";
import { toast } from "react-hot-toast";

const translations = {
  fr: {
    title: "Inviter un employé",
    generate: "Générer le lien",
    sendEmail: "Envoyer par email",
    sending: "Envoi...",
    inviteEmployee: "Inviter un employé",
    emailSent: "Email envoyé !",
    linkInfo: "Générez un lien d'invitation réutilisable",
    emailInfo: "Envoyez une invitation personnalisée directement par email",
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
    title: "Invite employee",
    generate: "Generate link",
    sendEmail: "Send by email",
    sending: "Sending...",
    inviteEmployee: "Invite employee",
    emailSent: "Email sent!",
    linkInfo: "Generate a reusable invitation link",
    emailInfo: "Send a personalized invitation directly by email",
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
  const [emailSent, setEmailSent] = useState(false);
  const [formData, setFormData] = useState({
    role: "Employé",
    department_id: "",
    invited_name: "",
    invited_email: ""
  });
  const [linkFormData, setLinkFormData] = useState({
    role: "Employé",
    department_id: "",
    invited_name: ""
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
      if (!organization?.id) {
        throw new Error(language === 'fr' ? 'Organisation non trouvée' : 'Organization not found');
      }
      if (!organization?.company_name) {
        throw new Error(language === 'fr' ? 'Nom de l\'organisation manquant' : 'Organization name missing');
      }

      const payload = {
        organization_id: organization.id,
        organization_name: organization.company_name,
        role: data.role,
        department_id: data.department_id || null,
        invited_name: data.invited_name || null
      };

      const response = await base44.functions.invoke('createInvitationLink', payload);

      if (response.status !== 200 || !response.data?.success) {
        throw new Error(response.data?.error || 'Failed to generate link');
      }

      return response.data;
    },
    onSuccess: (data) => {
      setGeneratedLink(data.invite_url);
      queryClient.invalidateQueries({ queryKey: ['invitationLinks'] });
      toast.success(t.linkGenerated);
    },
    onError: (error) => {
      console.error('Mutation error:', error);
      toast.error(error?.message || t.error);
    }
  });

  const sendEmailMutation = useMutation({
    mutationFn: async (data) => {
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

      const response = await base44.functions.invoke('sendEmployeeInvitation', payload);

      if (response.status !== 200 || !response.data?.success) {
        throw new Error(response.data?.error || 'Failed to send invitation');
      }

      return response.data;
    },
    onSuccess: () => {
      setEmailSent(true);
      queryClient.invalidateQueries({ queryKey: ['invitationLinks'] });
      toast.success(t.emailSent);
    },
    onError: (error) => {
      console.error('Mutation error:', error);
      toast.error(error?.message || t.error);
    }
  });

  const handleGenerate = async () => {
    if (!organization?.id || !organization?.company_name) {
      toast.error(language === 'fr' ? 'Organisation invalide' : 'Invalid organization');
      return;
    }
    await generateLinkMutation.mutateAsync(linkFormData);
  };

  const handleSendEmail = async () => {
    if (!organization?.id || !organization?.company_name) {
      toast.error(language === 'fr' ? 'Organisation invalide' : 'Invalid organization');
      return;
    }
    if (!formData.invited_email) {
      toast.error(language === 'fr' ? 'Email requis' : 'Email required');
      return;
    }
    await sendEmailMutation.mutateAsync(formData);
  };

  const handleReset = () => {
    setGeneratedLink(null);
    setEmailSent(false);
    setFormData({ role: "Employé", department_id: "", invited_name: "", invited_email: "" });
    setLinkFormData({ role: "Employé", department_id: "", invited_name: "" });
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
              <UserPlus className="w-5 h-5 text-blue-600" />
              {t.title}
            </DialogTitle>
          </DialogHeader>

          {!generatedLink && !emailSent ? (
            <Tabs defaultValue="email" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="email">{t.sendEmail}</TabsTrigger>
                <TabsTrigger value="link">{t.generate}</TabsTrigger>
              </TabsList>

              <TabsContent value="email" className="space-y-4">
                <Card className="border-purple-200 bg-purple-50">
                  <CardContent className="p-4">
                    <p className="text-sm text-purple-900">{t.emailInfo}</p>
                  </CardContent>
                </Card>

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

                <div>
                  <Label>{t.invitedName}</Label>
                  <Input
                    value={formData.invited_name}
                    onChange={(e) => setFormData({...formData, invited_name: e.target.value})}
                    placeholder="Jean Dupont"
                  />
                </div>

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

                <Button 
                  onClick={handleSendEmail} 
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500" 
                  disabled={sendEmailMutation.isPending || !formData.invited_email}
                >
                  {sendEmailMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {t.sending}
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      {t.sendEmail}
                    </>
                  )}
                </Button>
              </TabsContent>

              <TabsContent value="link" className="space-y-4">
                <Card className="border-blue-200 bg-blue-50">
                  <CardContent className="p-4">
                    <p className="text-sm text-blue-900">{t.linkInfo}</p>
                  </CardContent>
                </Card>

                <div>
                  <Label>{t.role}</Label>
                  <Select value={linkFormData.role} onValueChange={(val) => setLinkFormData({...linkFormData, role: val})}>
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
                    <Select value={linkFormData.department_id} onValueChange={(val) => setLinkFormData({...linkFormData, department_id: val})}>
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
                    value={linkFormData.invited_name}
                    onChange={(e) => setLinkFormData({...linkFormData, invited_name: e.target.value})}
                    placeholder="Jean Dupont"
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
                  disabled={generateLinkMutation.isPending}
                >
                  {generateLinkMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {t.generating || t.generating}
                    </>
                  ) : (
                    <>
                      <Link2 className="w-4 h-4 mr-2" />
                      {t.generate}
                    </>
                  )}
                </Button>
              </TabsContent>
            </Tabs>
          ) : emailSent ? (
            <div className="space-y-4">
              <Card className="border-green-200 bg-green-50">
                <CardContent className="p-4 text-center">
                  <Check className="w-12 h-12 text-green-600 mx-auto mb-2" />
                  <p className="font-bold text-green-900 mb-2">{t.emailSent}</p>
                  <p className="text-sm text-green-700">
                    {language === 'fr' 
                      ? `Invitation envoyée à ${formData.invited_email}` 
                      : `Invitation sent to ${formData.invited_email}`}
                  </p>
                </CardContent>
              </Card>

              <Button onClick={() => { setOpen(false); handleReset(); }} variant="outline" className="w-full">
                {t.close}
              </Button>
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
                onClick={() => { setOpen(false); handleReset(); }}
                variant="outline"
                className="w-full"
              >
                {t.close}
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