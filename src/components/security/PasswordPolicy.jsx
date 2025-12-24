import React from "react";
import { Check, X } from "lucide-react";

const translations = {
  fr: {
    requirements: "Exigences du mot de passe",
    minLength: "Au moins 12 caractères",
    uppercase: "Une majuscule (A-Z)",
    lowercase: "Une minuscule (a-z)",
    number: "Un chiffre (0-9)",
    special: "Un caractère spécial (@$!%*?&)",
    strength: "Force"
  },
  en: {
    requirements: "Password Requirements",
    minLength: "At least 12 characters",
    uppercase: "One uppercase letter (A-Z)",
    lowercase: "One lowercase letter (a-z)",
    number: "One number (0-9)",
    special: "One special character (@$!%*?&)",
    strength: "Strength"
  }
};

export function validatePassword(password, policy = {}) {
  const rules = {
    minLength: password.length >= (policy.min_password_length || 12),
    uppercase: policy.require_uppercase ? /[A-Z]/.test(password) : true,
    lowercase: policy.require_lowercase ? /[a-z]/.test(password) : true,
    number: policy.require_number ? /[0-9]/.test(password) : true,
    special: policy.require_special ? /[@$!%*?&]/.test(password) : true
  };

  const passed = Object.values(rules).filter(v => v).length;
  const total = Object.values(rules).length;

  return {
    rules,
    valid: passed === total,
    strength: passed / total,
    score: Math.floor((passed / total) * 100)
  };
}

export default function PasswordPolicy({ password, language = "fr", policy = {} }) {
  const t = translations[language];
  const validation = validatePassword(password, policy);

  const requirements = [
    { key: 'minLength', label: t.minLength },
    { key: 'uppercase', label: t.uppercase },
    { key: 'lowercase', label: t.lowercase },
    { key: 'number', label: t.number },
    { key: 'special', label: t.special }
  ];

  const getStrengthColor = () => {
    if (validation.strength >= 1) return "bg-green-500";
    if (validation.strength >= 0.6) return "bg-yellow-500";
    return "bg-red-500";
  };

  return (
    <div className="mt-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
      <p className="text-sm font-semibold text-gray-700 mb-3">{t.requirements}</p>
      <div className="space-y-2 mb-3">
        {requirements.map(req => (
          <div key={req.key} className="flex items-center gap-2">
            {validation.rules[req.key] ? (
              <Check className="w-4 h-4 text-green-600" />
            ) : (
              <X className="w-4 h-4 text-red-500" />
            )}
            <span className={`text-xs ${validation.rules[req.key] ? 'text-green-700' : 'text-gray-600'}`}>
              {req.label}
            </span>
          </div>
        ))}
      </div>
      <div>
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-medium text-gray-600">{t.strength}</span>
          <span className="text-xs font-bold text-gray-900">{validation.score}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className={`h-2 rounded-full transition-all duration-300 ${getStrengthColor()}`}
            style={{ width: `${validation.score}%` }}
          />
        </div>
      </div>
    </div>
  );
}