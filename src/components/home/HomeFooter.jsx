import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Brain } from "lucide-react";

export default function HomeFooter({ language }) {
  const t = {
    fr: {
      tagline: "La plateforme de santé mentale qui vous accompagne partout.",
      plans: "Nos offres",
      free: "✨ Gratuit pour les patients",
      pricing: "Tarifs professionnels →",
      legal: "Mentions légales",
      privacy: "Confidentialité",
      terms: "Conditions",
      copyright: "© 2024 Mon Esprit Sain. Tous droits réservés.",
      contact: "Contact"
    },
    en: {
      tagline: "Your mental health platform, worldwide.",
      plans: "Our plans",
      free: "✨ Free for patients",
      pricing: "Professional pricing →",
      legal: "Legal",
      privacy: "Privacy",
      terms: "Terms",
      copyright: "© 2024 Mon Esprit Sain. All rights reserved.",
      contact: "Contact"
    }
  }[language];

  return (
    <footer className="bg-[#080C16] border-t border-white/5 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-12">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 bg-gradient-to-br from-violet-500 to-cyan-500 rounded-xl flex items-center justify-center">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <span className="text-white font-bold">Mon Esprit Sain</span>
            </div>
            <p className="text-white/40 text-sm leading-relaxed">{t.tagline}</p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm">{t.plans}</h4>
            <p className="text-white/40 text-sm mb-2">{t.free}</p>
            <Link to={createPageUrl("Pricing")} className="text-violet-400 hover:text-violet-300 text-sm transition-colors">{t.pricing}</Link>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm">{t.contact}</h4>
            <p className="text-white/40 text-sm">infos@e-medicare.co</p>
          </div>
        </div>
        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-white/30 text-sm">{t.copyright}</p>
          <div className="flex gap-6 text-sm">
            <Link to={createPageUrl("Legal")} className="text-white/30 hover:text-white/70 transition-colors">{t.legal}</Link>
            <Link to={createPageUrl("Privacy")} className="text-white/30 hover:text-white/70 transition-colors">{t.privacy}</Link>
            <Link to={createPageUrl("Terms")} className="text-white/30 hover:text-white/70 transition-colors">{t.terms}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}