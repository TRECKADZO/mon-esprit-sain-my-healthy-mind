import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { LiteCard, LiteButton, LiteSection } from "../components/lite/LiteComponents";
import { LiteCache } from "../components/lite/LiteCache";
import { useLiteMode } from "../components/lite/LiteMode";
import DeleteAccountSection from "../components/account/DeleteAccountSection";

const translations = {
  fr: {
    title: "Mode Léger",
    back: "Retour",
    description: "Optimisé pour les connexions lentes (2G/3G)",
    liteMode: "Mode léger",
    enabled: "Activé",
    disabled: "Désactivé",
    benefits: "Avantages",
    benefitsList: [
      "Chargement ultra-rapide",
      "Consommation de données réduite",
      "Fonctionne hors-ligne (données en cache)",
      "Interface simplifiée"
    ],
    cache: "Cache",
    clearCache: "Vider le cache",
    cacheCleared: "Cache vidé",
    autoDetect: "Détection automatique",
    autoDetectDesc: "Active automatiquement sur réseau lent",
    goToLiteDashboard: "Ouvrir le tableau de bord léger",
    goToFullApp: "Retourner à l'app complète"
  },
  en: {
    title: "Lite Mode",
    back: "Back",
    description: "Optimized for slow connections (2G/3G)",
    liteMode: "Lite mode",
    enabled: "Enabled",
    disabled: "Disabled",
    benefits: "Benefits",
    benefitsList: [
      "Ultra-fast loading",
      "Reduced data usage",
      "Works offline (cached data)",
      "Simplified interface"
    ],
    cache: "Cache",
    clearCache: "Clear cache",
    cacheCleared: "Cache cleared",
    autoDetect: "Auto-detection",
    autoDetectDesc: "Auto-enables on slow networks",
    goToLiteDashboard: "Open lite dashboard",
    goToFullApp: "Return to full app"
  }
};

export default function LiteSettings() {
  const [language, setLanguage] = useState("fr");
  const [cacheCleared, setCacheCleared] = useState(false);
  const { isLiteMode, setLiteMode } = useLiteMode();
  
  const t = translations[language];

  useEffect(() => {
    base44.entities.UserSettings.list().then(s => {
      if (s?.[0]?.language) setLanguage(s[0].language);
    }).catch(() => {});
  }, []);

  const handleClearCache = () => {
    LiteCache.clear();
    setCacheCleared(true);
    setTimeout(() => setCacheCleared(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 pb-24 safe-bottom">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <Link to={createPageUrl("Profile")} className="text-gray-500">←</Link>
        <h1 className="text-lg font-bold text-gray-900">{t.title}</h1>
      </div>

      <p className="text-sm text-gray-600 mb-6">{t.description}</p>

      {/* Toggle */}
      <LiteSection title={t.liteMode}>
        <LiteCard>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium">{t.liteMode}</div>
              <div className="text-xs text-gray-500">{t.autoDetectDesc}</div>
            </div>
            <button
              onClick={() => setLiteMode(!isLiteMode)}
              className={`w-12 h-7 rounded-full transition-colors ${
                isLiteMode ? 'bg-green-500' : 'bg-gray-300'
              }`}
            >
              <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform mx-1 ${
                isLiteMode ? 'translate-x-5' : 'translate-x-0'
              }`} />
            </button>
          </div>
        </LiteCard>
      </LiteSection>

      {/* Benefits */}
      <LiteSection title={t.benefits}>
        <LiteCard>
          <ul className="space-y-2">
            {t.benefitsList.map((benefit, i) => (
              <li key={i} className="flex items-center gap-2 text-sm text-gray-700">
                <span className="text-green-500">✓</span>
                {benefit}
              </li>
            ))}
          </ul>
        </LiteCard>
      </LiteSection>

      {/* Cache Management */}
      <LiteSection title={t.cache}>
        <LiteCard>
          <div className="flex items-center justify-between">
            <div className="text-sm">{t.clearCache}</div>
            <LiteButton 
              variant="secondary" 
              onClick={handleClearCache}
              className="text-xs"
            >
              {cacheCleared ? t.cacheCleared : t.clearCache}
            </LiteButton>
          </div>
        </LiteCard>
      </LiteSection>

      {/* Account deletion */}
      <div className="mt-6">
        <DeleteAccountSection language={language} />
      </div>

      {/* Navigation */}
      <div className="mt-6 space-y-2">
        {isLiteMode ? (
          <Link to={createPageUrl("DashboardLite")}>
            <LiteButton variant="primary" className="w-full">
              {t.goToLiteDashboard}
            </LiteButton>
          </Link>
        ) : (
          <Link to={createPageUrl("Dashboard")}>
            <LiteButton variant="secondary" className="w-full">
              {t.goToFullApp}
            </LiteButton>
          </Link>
        )}
      </div>
    </div>
  );
}