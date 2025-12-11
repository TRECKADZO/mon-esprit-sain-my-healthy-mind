import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { UserPlus, Copy, Mail, Share2, Check, Send } from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Inviter un patient",
    subtitle: "Créez un lien d'invitation personnalisé",
    patientEmail: "Email du patient",
    patientName: "Nom du patient (optionnel)",
    personalMessage: "Message personnel (optionnel)",
    messagePlaceholder: "Écrivez un message d'accueil pour votre patient...",
    generateLink: "Générer le lien",
    generating: "Génération...",
    invitationCreated: "Invitation créée !",
    shareTitle: "Partager l'invitation",
    copyLink: "Copier le lien",
    copied: "Copié !",
    sendByEmail: "Envoyer par email",
    shareWhatsApp: "Partager sur WhatsApp",
    shareTelegram: "Partager sur Telegram",
    close: "Fermer",
    inviteAnother: "Inviter un autre patient",
    linkValidFor: "Ce lien est valide pendant 7 jours",
    emailSent: "Email envoyé !",
    sending: "Envoi..."
  },
  en: {
    title: "Invite a patient",
    subtitle: "Create a personalized invitation link",
    patientEmail: "Patient email",
    patientName: "Patient name (optional)",
    personalMessage: "Personal message (optional)",
    messagePlaceholder: "Write a welcome message for your patient...",
    generateLink: "Generate link",
    generating: "Generating...",
    invitationCreated: "Invitation created!",
    shareTitle: "Share invitation",
    copyLink: "Copy link",
    copied: "Copied!",
    sendByEmail: "Send by email",
    shareWhatsApp: "Share on WhatsApp",
    shareTelegram: "Share on Telegram",
    close: "Close",
    inviteAnother: "Invite another patient",
    linkValidFor: "This link is valid for 7 days",
    emailSent: "Email sent!",
    sending: "Sending..."
  }
};

export default function PatientInvitationGenerator({ language, user, therapistProfile }) {
  const [showDialog, setShowDialog] = useState(false);
  const [formData, setFormData] = useState({
    patientEmail: "",
    patientName: "",
    message: ""
  });
  const [generatedInvitation, setGeneratedInvitation] = useState(null);
  const [copied, setCopied] = useState(false);
  const queryClient = useQueryClient();
  const t = translations[language];

  const createInvitationMutation = useMutation({
    mutationFn: async (data) => {
      try {
        const invitationCode = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);

        // Get settings for display name
        const settings = await base44.entities.UserSettings.list();
        const displayName = settings[0]?.display_name || user?.full_name || user?.email || 'Thérapeute';

        const invitation = await base44.entities.PatientInvitation.create({
          therapist_email: user.email,
          therapist_name: displayName,
          patient_email: data.patientEmail,
          patient_name: data.patientName || '',
          status: 'pending',
          invitation_code: invitationCode,
          expires_at: expiresAt.toISOString(),
          message: data.message || ''
        });

        return invitation;
      } catch (error) {
        console.error("Detailed error:", error);
        throw error;
      }
    },
    onSuccess: (invitation) => {
      queryClient.invalidateQueries({ queryKey: ['patientInvitations'] });
      setGeneratedInvitation(invitation);
    },
    onError: (error) => {
      console.error("Error creating invitation:", error);
      const errorMessage = language === 'fr' 
        ? `Erreur: ${error.message || 'Impossible de créer l\'invitation'}` 
        : `Error: ${error.message || 'Failed to create invitation'}`;
      alert(errorMessage);
    }
  });

  const sendEmailMutation = useMutation({
    mutationFn: async (invitation) => {
      const invitationLink = `${window.location.origin}/accept-invitation?code=${invitation.invitation_code}`;
      
      const emailBody = `
Bonjour ${invitation.patient_name || ''},

${user.full_name} vous invite à rejoindre Mon Esprit Sain pour suivre vos consultations de santé mentale.

${invitation.message ? `\n${invitation.message}\n` : ''}

Pour accepter l'invitation, cliquez sur le lien ci-dessous :
${invitationLink}

Ce lien est valide pendant 7 jours.

Cordialement,
L'équipe Mon Esprit Sain
      `;

      await base44.integrations.Core.SendEmail({
        to: invitation.patient_email,
        subject: `Invitation de ${user.full_name} - Mon Esprit Sain`,
        body: emailBody
      });
    },
  });

  const handleGenerate = () => {
    if (!formData.patientEmail) return;
    createInvitationMutation.mutate(formData);
  };

  const handleCopyLink = () => {
    if (!generatedInvitation) return;
    const invitationLink = `${window.location.origin}/accept-invitation?code=${generatedInvitation.invitation_code}`;
    navigator.clipboard.writeText(invitationLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendEmail = () => {
    if (!generatedInvitation) return;
    sendEmailMutation.mutate(generatedInvitation);
  };

  const handleShareWhatsApp = () => {
    if (!generatedInvitation) return;
    const invitationLink = `${window.location.origin}/accept-invitation?code=${generatedInvitation.invitation_code}`;
    const message = `${user.full_name} vous invite à rejoindre Mon Esprit Sain. ${generatedInvitation.message ? generatedInvitation.message + '\n\n' : ''}Acceptez l'invitation : ${invitationLink}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
  };

  const handleShareTelegram = () => {
    if (!generatedInvitation) return;
    const invitationLink = `${window.location.origin}/accept-invitation?code=${generatedInvitation.invitation_code}`;
    const message = `${user.full_name} vous invite à rejoindre Mon Esprit Sain. ${generatedInvitation.message ? generatedInvitation.message + '\n\n' : ''}Acceptez l'invitation : ${invitationLink}`;
    window.open(`https://t.me/share/url?url=${encodeURIComponent(invitationLink)}&text=${encodeURIComponent(message)}`, '_blank');
  };

  const handleReset = () => {
    setGeneratedInvitation(null);
    setFormData({ patientEmail: "", patientName: "", message: "" });
    setCopied(false);
  };

  return (
    <>
      <Button
        onClick={() => setShowDialog(true)}
        className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white"
      >
        <UserPlus className="w-5 h-5 mr-2" />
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

          {!generatedInvitation ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t.patientEmail} *
                </label>
                <Input
                  type="email"
                  value={formData.patientEmail}
                  onChange={(e) => setFormData({ ...formData, patientEmail: e.target.value })}
                  placeholder="patient@email.com"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t.patientName}
                </label>
                <Input
                  type="text"
                  value={formData.patientName}
                  onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                  placeholder="Jean Dupont"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t.personalMessage}
                </label>
                <Textarea
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder={t.messagePlaceholder}
                  className="h-24"
                />
              </div>

              <Button
                onClick={handleGenerate}
                disabled={!formData.patientEmail || createInvitationMutation.isPending}
                className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white"
              >
                <Send className="w-4 h-4 mr-2" />
                {createInvitationMutation.isPending ? t.generating : t.generateLink}
              </Button>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-4"
            >
              <div className="p-4 bg-green-50 border border-green-200 rounded-xl text-center">
                <Check className="w-12 h-12 text-green-600 mx-auto mb-2" />
                <p className="font-bold text-green-900">{t.invitationCreated}</p>
                <p className="text-sm text-gray-600 mt-1">{t.linkValidFor}</p>
              </div>

              <div className="p-3 bg-gray-50 rounded-xl break-all text-sm text-gray-700">
                {`${window.location.origin}/accept-invitation?code=${generatedInvitation.invitation_code}`}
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
                  onClick={handleSendEmail}
                  disabled={sendEmailMutation.isPending}
                  variant="outline"
                  className="w-full"
                >
                  <Mail className="w-4 h-4 mr-2" />
                  {sendEmailMutation.isPending ? t.sending : sendEmailMutation.isSuccess ? t.emailSent : t.sendByEmail}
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

              <div className="flex gap-2 pt-2">
                <Button
                  onClick={() => setShowDialog(false)}
                  variant="outline"
                  className="flex-1"
                >
                  {t.close}
                </Button>
                <Button
                  onClick={handleReset}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white"
                >
                  {t.inviteAnother}
                </Button>
              </div>
            </motion.div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}