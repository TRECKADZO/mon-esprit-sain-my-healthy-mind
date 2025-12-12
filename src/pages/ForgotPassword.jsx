import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, ArrowLeft, CheckCircle, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { createPageUrl } from "@/utils";

const translations = {
  fr: {
    title: "Mot de passe oublié",
    subtitle: "Entrez votre email pour réinitialiser votre mot de passe",
    emailLabel: "Adresse email",
    emailPlaceholder: "votre@email.com",
    sendButton: "Envoyer le lien",
    sending: "Envoi...",
    back: "Retour à l'accueil",
    successTitle: "Email envoyé !",
    successMessage: "Un lien de réinitialisation a été envoyé à votre adresse email.",
    checkInbox: "Vérifiez votre boîte de réception",
    error: "Erreur lors de l'envoi. Veuillez réessayer."
  },
  en: {
    title: "Forgot Password",
    subtitle: "Enter your email to reset your password",
    emailLabel: "Email address",
    emailPlaceholder: "your@email.com",
    sendButton: "Send reset link",
    sending: "Sending...",
    back: "Back to home",
    successTitle: "Email sent!",
    successMessage: "A reset link has been sent to your email address.",
    checkInbox: "Check your inbox",
    error: "Error sending email. Please try again."
  }
};

export default function ForgotPassword() {
  const [language, setLanguage] = useState("fr");
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(false);

  const t = translations[language];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(false);

    try {
      const response = await base44.functions.invoke('sendPasswordReset', { email });
      
      if (response.data?.success) {
        setSuccess(true);
      } else {
        setError(true);
      }
    } catch (err) {
      console.error("Error:", err);
      setError(true);
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full"
        >
          <Card className="border-none shadow-2xl">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{t.successTitle}</h2>
              <p className="text-gray-600 mb-4">{t.successMessage}</p>
              <p className="text-sm text-gray-500 mb-6">{t.checkInbox}</p>
              <Button
                onClick={() => window.location.href = createPageUrl("Home")}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t.back}
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full"
      >
        <Card className="border-none shadow-2xl">
          <CardHeader className="text-center pb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold">{t.title}</CardTitle>
            <p className="text-gray-600 text-sm mt-2">{t.subtitle}</p>
          </CardHeader>
          <CardContent className="p-6 pt-0">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="email">{t.emailLabel}</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.emailPlaceholder}
                  required
                  className="mt-1"
                  disabled={isLoading}
                />
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                  {t.error}
                </div>
              )}

              <Button
                type="submit"
                disabled={isLoading || !email}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:opacity-90"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {t.sending}
                  </>
                ) : (
                  <>
                    <Mail className="w-4 h-4 mr-2" />
                    {t.sendButton}
                  </>
                )}
              </Button>

              <Button
                type="button"
                variant="ghost"
                onClick={() => window.location.href = createPageUrl("Home")}
                className="w-full"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t.back}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}