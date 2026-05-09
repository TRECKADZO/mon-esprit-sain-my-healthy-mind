/**
 * RGSSI 2025 B7.5 / B7.7 : Authentification sécurisée
 * Indicateur de robustesse du mot de passe avec exigences RGSSI
 */
import React from "react";
import { validatePasswordStrength } from "@/lib/SecurityManager";
import { CheckCircle2, XCircle } from "lucide-react";

const colorMap = {
  red: { bar: "bg-red-500", text: "text-red-600" },
  orange: { bar: "bg-orange-500", text: "text-orange-600" },
  yellow: { bar: "bg-yellow-500", text: "text-yellow-600" },
  green: { bar: "bg-green-500", text: "text-green-600" },
};

const labels = {
  fr: {
    strength: "Robustesse",
    length: "12 caractères minimum",
    uppercase: "Une majuscule",
    lowercase: "Une minuscule",
    number: "Un chiffre",
    special: "Un caractère spécial (!@#...)",
    faible: "Faible", moyen: "Moyen", fort: "Fort", "très fort": "Très fort"
  },
  en: {
    strength: "Strength",
    length: "At least 12 characters",
    uppercase: "One uppercase letter",
    lowercase: "One lowercase letter",
    number: "One number",
    special: "One special character (!@#...)",
    faible: "Weak", moyen: "Medium", fort: "Strong", "très fort": "Very strong"
  }
};

export default function PasswordStrengthIndicator({ password, language = "fr" }) {
  if (!password) return null;
  const result = validatePasswordStrength(password);
  const colors = colorMap[result.color];
  const t = labels[language] || labels.fr;

  const checks = [
    { key: "length", label: t.length },
    { key: "uppercase", label: t.uppercase },
    { key: "lowercase", label: t.lowercase },
    { key: "number", label: t.number },
    { key: "special", label: t.special },
  ];

  return (
    <div className="space-y-2 mt-2">
      {/* Barre */}
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map(i => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
              i <= result.score ? colors.bar : "bg-gray-200"
            }`}
          />
        ))}
      </div>
      <p className={`text-xs font-medium ${colors.text}`}>
        {t.strength} : {t[result.level]}
      </p>
      {/* Critères */}
      <div className="grid grid-cols-1 gap-0.5">
        {checks.map(({ key, label }) => (
          <div key={key} className="flex items-center gap-1.5">
            {result.checks[key]
              ? <CheckCircle2 className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
              : <XCircle className="w-3.5 h-3.5 text-gray-300 flex-shrink-0" />}
            <span className={`text-xs ${result.checks[key] ? "text-gray-600" : "text-gray-400"}`}>
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}