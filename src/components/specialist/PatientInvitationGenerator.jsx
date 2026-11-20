import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { UserPlus, Copy, Share2, Check, Send, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";

const translations = {
  fr: {
    title: "Inviter un patient",
    subtitle: "Générez votre lien ou envoyez directement par email",
    generateLink: "Mon code",
    sendEmail: "Envoyer par email",
    sending: "Envoi...",
    generating: "Génération...",
    linkGenerated: "Lien généré !",
    emailSent: "Email envoyé !",
    linkInfo: "Générez votre code patient. Il saisit ce code dans son profil (rubrique « Mon spécialiste ») pour être lié à vous.",
    patientCode: "Votre code patient",
    codeHint: "Le patient saisit ce code dans son profil, rubrique « Mon spécialiste ».",
    copyCode: "Copier le code",
    codeCopied: "Code copié !",
    emailInfo: "Envoyez une invitation personnalisée directement par email",
    shareTitle: "Partager l'invitation",
    copyLink: "Copier le lien",
    copied: "Copié !",
    shareWhatsApp: "Partager sur WhatsApp",
    shareTelegram: "Partager sur Telegram",
    close: "Fermer",
    error: "Erreur",
    patientEmail: "Email du patient",
    patientName: "Nom du patient (optionnel)",
    personalMessage: "Message personnalisé (optionnel)",
    emailRequired: "Email requis",
    profileRequired: "Complétez d'abord votre profil spécialiste pour générer un code patient."
  },
  en: {
    title: "Invite a patient",
    subtitle: "Generate your link or send directly by email",
    generateLink: "My code",
    sendEmail: "Send by email",
    sending: "Sending...",
    generating: "Generating...",
    linkGenerated: "Link generated!",
    emailSent: "Email sent!",
    linkInfo: "Generate your patient code. The patient enters it in their profile (section \"My specialist\") to be linked to you.",
    patientCode: "Your patient code",
    codeHint: "The patient enters this code in their profile, section \"My specialist\".",
    copyCode: "Copy code",
    codeCopied: "Code copied!",
    emailInfo: "Send a personalized invitation directly by email",
    shareTitle: "Share invitation",
    copyLink: "Copy link",
    copied: "Copied!",
    shareWhatsApp: "Share on WhatsApp",
    shareTelegram: "Share on Telegram",
    close: "Close",
    error: "Error",
    patientEmail: "Patient email",
    patientName: "Patient name (optional)",
    personalMessage: "Personal message (optional)",
    emailRequired: "Email required",
    profileRequired: "Complete your specialist profile first to generate a patient code."
  }
};

export default function PatientInvitationGenerator({ language, user }) {
  const [showDialog, setShowDialog] = useState(false);
  const [generatedLink, setGeneratedLink] = useState(null);
  const [generatedCode, setGeneratedCode] = useState(null);
  const [copied, setCopied] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [patientEmail, setPatientEmail] = useState("");
  const [patientName, setPatientName] = useState("");
  const [personalMessage, setPersonalMessage] = useState("");
  const t = translations[language];

  const generateLinkMutation = useMutation({
    mutationFn: async () => {
      const response = await base44.functions.invoke('getOrCreateInvitationLink', {
        therapistName: user?.full_name || user?.email || 'Thérapeute'
      });

      if (response.status !== 200 || !response.data?.success) {
        throw new Error(response.data?.error || 'Failed to generate link');
      }

      return response.data;
    },
    onSuccess: (data) => {
      setGeneratedLink(data.invitationLink);
      setGeneratedCode(data.code || null);
      toast.success(t.linkGenerated);
    },
    onError: (error) => {
      if (error?.message === "therapist_profile_required") {
        toast.error(t.profileRequired);
        return;
      }
      console.error("Error generating link:", error);
      toast.error(t.error);
    }
  });

  const sendEmailMutation = useMutation({
    mutationFn: async () => {
      if (!patientEmail) {
        throw new Error(t.emailRequired);
      }

      const response = await base44.functions.invoke('sendPatientInvitation', {
        patientEmail: patientEmail,
        patientName: patientName || null,
        therapistName: user?.full_name || user?.email || 'Thérapeute',
        message: personalMessage || null
      });

      if (response.status !== 200 || !response.data?.success) {
        throw new Error(response.data?.error || 'Failed to send invitation');
      }

      return response.data;
    },
    onSuccess: () => {
      setEmailSent(true);
      toast.success(t.emailSent);
    },
    onError: (error) => {
      console.error("Error sending email:", error);
      toast.error(error.message || t.error);
    }
  });

  const handleGenerate = () => {
    generateLinkMutation.mutate();
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(generatedLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success(t.copied);
  };

  const handleCopyCode = () => {
    if (!generatedCode) return;
    navigator.clipboard.writeText(generatedCode);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 2000);
    toast.success(t.codeCopied);
  };

  const handleShareWhatsApp = () => {
    const message = `${user.full_name} vous invite à rejoindre Mon Esprit Sain : ${generatedLink}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
  };

  const handleShareTelegram = () => {
    const message = `${user.full_name} vous invite à rejoindre Mon Esprit Sain`;
    window.open(`https://t.me/share/url?url=${encodeURIComponent(generatedLink)}&text=${encodeURIComponent(message)}`, '_blank');
  };

  const handleReset = () => {
    setGeneratedLink(null);
    setGeneratedCode(null);
    setCopied(false);
    setCodeCopied(false);
    setEmailSent(false);
    setPatientEmail("");
    setPatientName("");
    setPersonalMessage("");
  };

  const handleSendEmail = () => {
    sendEmailMutation.mutate();
  };

  return (
    <>
      <Button
        onClick={() => setShowDialog(true)}
        className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white active:scale-95 py-5 md:py-2 text-sm md:text-base"
      >
        <UserPlus className="w-4 h-4 md:w-5 md:h-5 mr-2" />
        {t.title}
      </Button>

      <Dialog open={showDialog} onOpenChange={(open) => {
        setShowDialog(open);
        if (!open) handleReset();
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl flex items-center gap-2">
              <UserPlus className="w-6 h-6 text-blue-500" />
              {t.title}
            </DialogTitle>
            <p className="text-sm text-gray-600">{t.subtitle}</p>
          </DialogHeader>

          {!generatedLink && !emailSent ? (
            <Tabs defaultValue="link" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="link">{t.generateLink}</TabsTrigger>
                <TabsTrigger value="email">{t.sendEmail}</TabsTrigger>
              </TabsList>

              <TabsContent value="link" className="space-y-4">
                <Card className="bg-blue-50 border-blue-200">
                  <CardContent className="p-4">
                    <p className="text-sm text-blue-900">{t.linkInfo}</p>
                  </CardContent>
                </Card>

                <Button
                  onClick={handleGenerate}
                  disabled={generateLinkMutation.isPending}
                  className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white"
                >
                  {generateLinkMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {t.generating}
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      {t.generateLink}
                    </>
                  )}
                </Button>
              </TabsContent>

              <TabsContent value="email" className="space-y-4">
                <Card className="bg-purple-50 border-purple-200">
                  <CardContent className="p-4">
                    <p className="text-sm text-purple-900">{t.emailInfo}</p>
                  </CardContent>
                </Card>

                <div className="space-y-3">
                  <div>
                    <Label>{t.patientEmail} *</Label>
                    <Input
                      type="email"
                      required
                      value={patientEmail}
                      onChange={(e) => setPatientEmail(e.target.value)}
                      placeholder="patient@example.com"
                    />
                  </div>

                  <div>
                    <Label>{t.patientName}</Label>
                    <Input
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                      placeholder="Jean Dupont"
                    />
                  </div>

                  <div>
                    <Label>{t.personalMessage}</Label>
                    <Textarea
                      value={personalMessage}
                      onChange={(e) => setPersonalMessage(e.target.value)}
                      placeholder={language === 'fr' ? "J'aimerais vous inviter à suivre votre bien-être..." : "I would like to invite you to track your wellness..."}
                      rows={3}
                    />
                  </div>
                </div>

                <Button
                  onClick={handleSendEmail}
                  disabled={sendEmailMutation.isPending || !patientEmail}
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white"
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
            </Tabs>
          ) : emailSent ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-4"
            >
              <div className="p-4 bg-green-50 border border-green-200 rounded-xl text-center">
                <Check className="w-12 h-12 text-green-600 mx-auto mb-2" />
                <p className="font-bold text-green-900">{t.emailSent}</p>
                <p className="text-sm text-green-700 mt-2">
                  {language === 'fr' 
                    ? `Invitation envoyée à ${patientEmail}` 
                    : `Invitation sent to ${patientEmail}`}
                </p>
              </div>

              <Button
                onClick={() => setShowDialog(false)}
                variant="outline"
                className="w-full"
              >
                {t.close}
              </Button>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-4"
            >
              <div className="p-4 bg-green-50 border border-green-200 rounded-xl text-center">
                <Check className="w-12 h-12 text-green-600 mx-auto mb-2" />
                <p className="font-bold text-green-900">{t.linkGenerated}</p>
              </div>

              {generatedCode && (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl text-center">
                  <p className="text-sm font-medium text-blue-900">{t.patientCode}</p>
                  <p className="text-3xl font-bold tracking-[0.3em] text-blue-900 my-2">{generatedCode}</p>
                  <p className="text-xs text-blue-700 mb-3">{t.codeHint}</p>
                  <Button onClick={handleCopyCode} variant="outline" size="sm" className="bg-white">
                    {codeCopied ? <Check className="w-4 h-4 mr-2 text-green-600" /> : <Copy className="w-4 h-4 mr-2" />}
                    {codeCopied ? t.codeCopied : t.copyCode}
                  </Button>
                </div>
              )}

              <div className="p-3 bg-gray-50 rounded-xl break-all text-xs text-gray-500">
                {generatedLink}
              </div>

              <div className="space-y-2">
                <p className="font-bold text-gray-900 text-center mb-3">{t.shareTitle}</p>

                <Button
                  onClick={handleCopyLink}
                  variant="outline"
                  className="w-full"
                >
                  {copied ? <Check className="w-4 h-4 mr-2 text-green-600" /> : <Copy className="w-4 h-4 mr-2" />}
                  {copied ? t.copied : t.copyLink}
                </Button>

                <Button
                  onClick={handleShareWhatsApp}
                  variant="outline"
                  className="w-full bg-green-50 hover:bg-green-100"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  {t.shareWhatsApp}
                </Button>

                <Button
                  onClick={handleShareTelegram}
                  variant="outline"
                  className="w-full bg-blue-50 hover:bg-blue-100"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  {t.shareTelegram}
                </Button>
              </div>

              <Button
                onClick={() => setShowDialog(false)}
                variant="outline"
                className="w-full"
              >
                {t.close}
              </Button>
            </motion.div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}