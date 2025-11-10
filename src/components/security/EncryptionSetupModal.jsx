import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, Lock, Key, Check } from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Sécurité de bout en bout",
    subtitle: "Configuration de votre cryptage personnel",
    step1Title: "Génération de clés",
    step1Desc: "Nous créons une paire de clés uniques pour vous",
    step2Title: "Stockage sécurisé",
    step2Desc: "Votre clé privée reste uniquement sur votre appareil",
    step3Title: "Protection des données",
    step3Desc: "Vos messages et données sensibles sont cryptés",
    setupNow: "Configurer maintenant",
    skip: "Plus tard",
    inProgress: "Configuration en cours...",
    benefits: "Avantages:",
    benefit1: "Vos messages restent privés",
    benefit2: "Même nous ne pouvons pas les lire",
    benefit3: "Protection conforme RGPD",
    benefit4: "Sécurité maximale de vos données de santé"
  },
  en: {
    title: "End-to-end security",
    subtitle: "Setting up your personal encryption",
    step1Title: "Key generation",
    step1Desc: "We create a unique key pair for you",
    step2Title: "Secure storage",
    step2Desc: "Your private key stays only on your device",
    step3Title: "Data protection",
    step3Desc: "Your messages and sensitive data are encrypted",
    setupNow: "Setup now",
    skip: "Later",
    inProgress: "Setup in progress...",
    benefits: "Benefits:",
    benefit1: "Your messages stay private",
    benefit2: "Even we cannot read them",
    benefit3: "GDPR compliant protection",
    benefit4: "Maximum security for your health data"
  }
};

export default function EncryptionSetupModal({ open, onSetup, onSkip, isLoading, language = "fr" }) {
  const t = translations[language];

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="max-w-2xl w-full"
      >
        <Card className="border-none shadow-2xl">
          <CardHeader className="text-center pb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl">{t.title}</CardTitle>
            <p className="text-gray-600">{t.subtitle}</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl">
                <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Key className="w-6 h-6 text-white" />
                </div>
                <h4 className="font-bold text-gray-900 mb-1">{t.step1Title}</h4>
                <p className="text-xs text-gray-600">{t.step1Desc}</p>
              </div>

              <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl">
                <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Lock className="w-6 h-6 text-white" />
                </div>
                <h4 className="font-bold text-gray-900 mb-1">{t.step2Title}</h4>
                <p className="text-xs text-gray-600">{t.step2Desc}</p>
              </div>

              <div className="text-center p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl">
                <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Check className="w-6 h-6 text-white" />
                </div>
                <h4 className="font-bold text-gray-900 mb-1">{t.step3Title}</h4>
                <p className="text-xs text-gray-600">{t.step3Desc}</p>
              </div>
            </div>

            <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200">
              <h4 className="font-bold text-green-900 mb-2">{t.benefits}</h4>
              <ul className="space-y-2">
                <li className="flex items-center gap-2 text-sm text-green-700">
                  <Check className="w-4 h-4 flex-shrink-0" />
                  <span>{t.benefit1}</span>
                </li>
                <li className="flex items-center gap-2 text-sm text-green-700">
                  <Check className="w-4 h-4 flex-shrink-0" />
                  <span>{t.benefit2}</span>
                </li>
                <li className="flex items-center gap-2 text-sm text-green-700">
                  <Check className="w-4 h-4 flex-shrink-0" />
                  <span>{t.benefit3}</span>
                </li>
                <li className="flex items-center gap-2 text-sm text-green-700">
                  <Check className="w-4 h-4 flex-shrink-0" />
                  <span>{t.benefit4}</span>
                </li>
              </ul>
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={onSkip}
                disabled={isLoading}
                className="flex-1"
              >
                {t.skip}
              </Button>
              <Button
                onClick={onSetup}
                disabled={isLoading}
                className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white"
              >
                {isLoading ? (
                  <>
                    <Lock className="w-4 h-4 mr-2 animate-pulse" />
                    {t.inProgress}
                  </>
                ) : (
                  <>
                    <Shield className="w-4 h-4 mr-2" />
                    {t.setupNow}
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}