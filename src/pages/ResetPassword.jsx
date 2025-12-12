import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Key, CheckCircle, Loader2, AlertCircle, Eye, EyeOff } from "lucide-react";
import { motion } from "framer-motion";
import { createPageUrl } from "@/utils";

const translations = {
  fr: {
    title: "Nouveau mot de passe",
    subtitle: "Choisissez un nouveau mot de passe sécurisé",
    passwordLabel: "Nouveau mot de passe",
    confirmPasswordLabel: "Confirmer le mot de passe",
    resetButton: "Réinitialiser",
    resetting: "Réinitialisation...",
    successTitle: "Mot de passe modifié !",
    successMessage: "Votre mot de passe a été réinitialisé avec succès.",
    goToLogin: "Se connecter",
    error: "Erreur lors de la réinitialisation",
    invalidToken: "Lien invalide ou expiré",
    passwordMismatch: "Les mots de passe ne correspondent pas",
    passwordTooShort: "Le mot de passe doit contenir au moins 6 caractères",
    show: "Afficher",
    hide: "Masquer"
  },
  en: {
    title: "New password",
    subtitle: "Choose a new secure password",
    passwordLabel: "New password",
    confirmPasswordLabel: "Confirm password",
    resetButton: "Reset",
    resetting: "Resetting...",
    successTitle: "Password changed!",
    successMessage: "Your password has been reset successfully.",
    goToLogin: "Log in",
    error: "Error resetting password",
    invalidToken: "Invalid or expired link",
    passwordMismatch: "Passwords do not match",
    passwordTooShort: "Password must be at least 6 characters",
    show: "Show",
    hide: "Hide"
  }
};

export default function ResetPassword() {
  const [language, setLanguage] = useState("fr");
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);
  const [tokenValid, setTokenValid] = useState(null);

  const t = translations[language];

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tokenParam = params.get('token');
    
    if (tokenParam) {
      setToken(tokenParam);
      validateToken(tokenParam);
    } else {
      setError(t.invalidToken);
    }
  }, []);

  const validateToken = async (tokenValue) => {
    try {
      const tokens = await base44.entities.PasswordResetToken.filter({ token: tokenValue });
      
      if (tokens.length === 0) {
        setTokenValid(false);
        setError(t.invalidToken);
        return;
      }

      const tokenData = tokens[0];
      const now = new Date();
      const expiresAt = new Date(tokenData.expires_at);

      if (tokenData.used || now > expiresAt) {
        setTokenValid(false);
        setError(t.invalidToken);
        return;
      }

      setTokenValid(true);
    } catch (err) {
      console.error("Error validating token:", err);
      setTokenValid(false);
      setError(t.invalidToken);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError(t.passwordTooShort);
      return;
    }

    if (password !== confirmPassword) {
      setError(t.passwordMismatch);
      return;
    }

    setIsLoading(true);

    try {
      // Get token data
      const tokens = await base44.entities.PasswordResetToken.filter({ token });
      const tokenData = tokens[0];

      // Update password via Supabase Admin API
      const response = await base44.functions.invoke('updateUserPassword', {
        email: tokenData.user_email,
        newPassword: password
      });

      if (!response.data?.success) {
        throw new Error(response.data?.error || 'Failed to update password');
      }

      // Mark token as used
      await base44.entities.PasswordResetToken.update(tokenData.id, { used: true });

      setSuccess(true);
    } catch (err) {
      console.error("Error resetting password:", err);
      setError(t.error);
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
              <p className="text-gray-600 mb-6">{t.successMessage}</p>
              <Button
                onClick={() => window.location.href = createPageUrl("Home")}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500"
              >
                {t.goToLogin}
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (tokenValid === false) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 flex items-center justify-center p-4">
        <Card className="border-none shadow-2xl max-w-md w-full">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{t.invalidToken}</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <Button
              onClick={() => window.location.href = createPageUrl("ForgotPassword")}
              className="w-full"
            >
              {language === 'fr' ? 'Demander un nouveau lien' : 'Request new link'}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (tokenValid === null) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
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
              <Key className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold">{t.title}</CardTitle>
            <p className="text-gray-600 text-sm mt-2">{t.subtitle}</p>
          </CardHeader>
          <CardContent className="p-6 pt-0">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="password">{t.passwordLabel}</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="mt-1 pr-10"
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <Label htmlFor="confirmPassword">{t.confirmPasswordLabel}</Label>
                <Input
                  id="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="mt-1"
                  disabled={isLoading}
                />
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                disabled={isLoading || !password || !confirmPassword}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:opacity-90"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {t.resetting}
                  </>
                ) : (
                  <>
                    <Key className="w-4 h-4 mr-2" />
                    {t.resetButton}
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}