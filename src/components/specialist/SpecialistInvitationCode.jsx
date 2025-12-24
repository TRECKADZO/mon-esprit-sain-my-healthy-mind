import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Copy, Check, Key, Share2, User } from "lucide-react";
import { toast } from "react-hot-toast";

const translations = {
  fr: {
    title: "Votre code d'invitation patient",
    subtitle: "Partagez ce code avec vos patients",
    code: "Code",
    copied: "Code copié !",
    copyCode: "Copier le code",
    shareInstructions: "Vos patients peuvent utiliser ce code lors de leur inscription pour être automatiquement liés à vous",
    signupUrl: "Ou partagez ce lien d'inscription direct"
  },
  en: {
    title: "Your patient invitation code",
    subtitle: "Share this code with your patients",
    code: "Code",
    copied: "Code copied!",
    copyCode: "Copy code",
    shareInstructions: "Your patients can use this code during signup to be automatically linked to you",
    signupUrl: "Or share this direct signup link"
  }
};

export default function SpecialistInvitationCode({ invitationToken, language = "fr" }) {
  const [codeCopied, setCodeCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const t = translations[language];

  const handleCopyCode = () => {
    navigator.clipboard.writeText(invitationToken);
    setCodeCopied(true);
    toast.success(t.copied);
    setTimeout(() => setCodeCopied(false), 2000);
  };

  const signupUrl = `${window.location.origin}/#/PatientSignup?code=${invitationToken}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(signupUrl);
    setLinkCopied(true);
    toast.success(t.copied);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  return (
    <Card className="border-none shadow-lg bg-gradient-to-br from-teal-50 to-cyan-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <User className="w-5 h-5 text-teal-600" />
          {t.title}
        </CardTitle>
        <p className="text-sm text-gray-600">{t.subtitle}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Code Display */}
        <div className="bg-white rounded-lg p-4 border-2 border-teal-200">
          <div className="flex items-center justify-between mb-2">
            <Label className="text-xs text-gray-600">{t.code}</Label>
            <Badge className="bg-teal-500">{t.code.toUpperCase()}</Badge>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 bg-gray-50 rounded-lg p-4 text-center">
              <p className="text-3xl font-black text-gray-900 tracking-widest font-mono">
                {invitationToken}
              </p>
            </div>
            <Button
              onClick={handleCopyCode}
              variant="outline"
              size="icon"
              className="flex-shrink-0"
            >
              {codeCopied ? (
                <Check className="w-5 h-5 text-green-600" />
              ) : (
                <Copy className="w-5 h-5" />
              )}
            </Button>
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-teal-100 rounded-lg p-3">
          <p className="text-xs text-teal-900 flex items-start gap-2">
            <Share2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
            {t.shareInstructions}
          </p>
        </div>

        {/* Direct Link */}
        <div>
          <Label className="text-xs text-gray-600 mb-2 block">{t.signupUrl}</Label>
          <div className="flex items-center gap-2">
            <input
              readOnly
              value={signupUrl}
              className="flex-1 px-3 py-2 bg-white rounded-lg text-xs border font-mono"
            />
            <Button
              onClick={handleCopyLink}
              variant="outline"
              size="sm"
            >
              {linkCopied ? (
                <Check className="w-4 h-4 text-green-600" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}