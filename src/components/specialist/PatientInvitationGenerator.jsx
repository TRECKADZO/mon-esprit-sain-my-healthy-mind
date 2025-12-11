import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { UserPlus, Copy, Share2, Check, Send, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";

const translations = {
  fr: {
    title: "Inviter un patient",
    subtitle: "Générez votre lien unique d'invitation",
    generateLink: "Générer mon lien",
    generating: "Génération...",
    linkGenerated: "Lien généré !",
    linkInfo: "Partagez ce lien avec tous vos patients. Ils créeront leur compte et seront automatiquement liés à vous.",
    shareTitle: "Partager l'invitation",
    copyLink: "Copier le lien",
    copied: "Copié !",
    shareWhatsApp: "Partager sur WhatsApp",
    shareTelegram: "Partager sur Telegram",
    close: "Fermer",
    error: "Erreur"
  },
  en: {
    title: "Invite a patient",
    subtitle: "Generate your unique invitation link",
    generateLink: "Generate my link",
    generating: "Generating...",
    linkGenerated: "Link generated!",
    linkInfo: "Share this link with all your patients. They will create their account and be automatically linked to you.",
    shareTitle: "Share invitation",
    copyLink: "Copy link",
    copied: "Copied!",
    shareWhatsApp: "Share on WhatsApp",
    shareTelegram: "Share on Telegram",
    close: "Close",
    error: "Error"
  }
};

export default function PatientInvitationGenerator({ language, user }) {
  const [showDialog, setShowDialog] = useState(false);
  const [generatedLink, setGeneratedLink] = useState(null);
  const [copied, setCopied] = useState(false);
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
      toast.success(t.linkGenerated);
    },
    onError: (error) => {
      console.error("Error generating link:", error);
      toast.error(t.error);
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

          {!generatedLink ? (
            <div className="space-y-4">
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
            </div>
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

              <div className="p-3 bg-gray-50 rounded-xl break-all text-sm text-gray-700">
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