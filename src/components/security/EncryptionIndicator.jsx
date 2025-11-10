import React from "react";
import { Shield, ShieldCheck, ShieldAlert, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

const translations = {
  fr: {
    encrypted: "Crypté E2E",
    encryptedTooltip: "Ce contenu est crypté de bout en bout",
    notEncrypted: "Non crypté",
    notEncryptedTooltip: "Ce contenu n'est pas crypté",
    securing: "Sécurisation...",
    securingTooltip: "Cryptage en cours"
  },
  en: {
    encrypted: "E2E Encrypted",
    encryptedTooltip: "This content is end-to-end encrypted",
    notEncrypted: "Not encrypted",
    notEncryptedTooltip: "This content is not encrypted",
    securing: "Securing...",
    securingTooltip: "Encryption in progress"
  }
};

export default function EncryptionIndicator({ isEncrypted, isLoading, language = "fr" }) {
  const t = translations[language];

  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        title={t.securingTooltip}
      >
        <Badge className="bg-yellow-100 text-yellow-800 flex items-center gap-1">
          <Shield className="w-3 h-3 animate-pulse" />
          <span className="text-xs">{t.securing}</span>
        </Badge>
      </motion.div>
    );
  }

  if (isEncrypted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        title={t.encryptedTooltip}
      >
        <Badge className="bg-green-100 text-green-800 flex items-center gap-1">
          <ShieldCheck className="w-3 h-3" />
          <span className="text-xs">{t.encrypted}</span>
        </Badge>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      title={t.notEncryptedTooltip}
    >
      <Badge variant="outline" className="flex items-center gap-1">
        <ShieldAlert className="w-3 h-3 text-gray-500" />
        <span className="text-xs text-gray-600">{t.notEncrypted}</span>
      </Badge>
    </motion.div>
  );
}

export function EncryptionBanner({ language = "fr" }) {
  const t = {
    fr: {
      title: "Sécurité de bout en bout",
      description: "Vos données sensibles sont cryptées sur votre appareil avant d'être envoyées. Même nous ne pouvons pas y accéder.",
      learn: "En savoir plus"
    },
    en: {
      title: "End-to-end security",
      description: "Your sensitive data is encrypted on your device before being sent. Even we cannot access it.",
      learn: "Learn more"
    }
  }[language];

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-4 mb-4"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center flex-shrink-0">
          <Lock className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1">
          <h4 className="font-bold text-green-900 mb-1">{t.title}</h4>
          <p className="text-sm text-green-700">{t.description}</p>
        </div>
      </div>
    </motion.div>
  );
}