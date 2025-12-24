import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Copy, Check, Key, Share2 } from "lucide-react";
import { toast } from "react-hot-toast";

const translations = {
  fr: {
    title: "Code d'invitation",
    subtitle: "Partagez ce code avec vos employés",
    code: "Code",
    copied: "Code copié !",
    copyCode: "Copier le code",
    shareInstructions: "Vos employés peuvent utiliser ce code pour rejoindre votre organisation",
    signupUrl: "Ou partagez ce lien d'inscription direct"
  },
  en: {
    title: "Invitation Code",
    subtitle: "Share this code with your employees",
    code: "Code",
    copied: "Code copied!",
    copyCode: "Copy code",
    shareInstructions: "Your employees can use this code to join your organization",
    signupUrl: "Or share this direct signup link"
  }
};

export default function InvitationCodeDisplay({ organization, language = "fr" }) {
  const [codeCopied, setCodeCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const t = translations[language];

  const handleCopyCode = () => {
    navigator.clipboard.writeText(organization.invitation_code);
    setCodeCopied(true);
    toast.success(t.copied);
    setTimeout(() => setCodeCopied(false), 2000);
  };

  const signupUrl = `${window.location.origin}/#/JoinOrganization?code=${organization.invitation_code}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(signupUrl);
    setLinkCopied(true);
    toast.success(t.copied);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  return (
    <Card className="border-none shadow-lg bg-gradient-to-br from-blue-50 to-purple-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Key className="w-5 h-5 text-blue-600" />
          {t.title}
        </CardTitle>
        <p className="text-sm text-gray-600">{t.subtitle}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Code Display */}
        <div className="bg-white rounded-lg p-4 border-2 border-blue-200">
          <div className="flex items-center justify-between mb-2">
            <Label className="text-xs text-gray-600">{t.code}</Label>
            <Badge className="bg-blue-500">{t.code.toUpperCase()}</Badge>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 bg-gray-50 rounded-lg p-4 text-center">
              <p className="text-3xl font-black text-gray-900 tracking-widest font-mono">
                {organization.invitation_code}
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
        <div className="bg-blue-100 rounded-lg p-3">
          <p className="text-xs text-blue-900 flex items-start gap-2">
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