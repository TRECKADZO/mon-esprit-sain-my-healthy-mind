import React from "react";
import { Shield, Zap, Globe, Lock } from "lucide-react";
import { motion } from "framer-motion";

export default function TrustBar({ language }) {
  const items = language === 'fr' ? [
    { icon: Shield, label: "Certifié & sécurisé" },
    { icon: Globe, label: "Disponible partout" },
    { icon: Zap, label: "IA disponible 24/7" },
    { icon: Lock, label: "Données chiffrées" },
    { label: "🌐 Multilingue" },
    { label: "🔒 Conforme RGPD" },
    { label: "📱 iOS & Android" },
    { label: "⚡ Support 24/7" },
    { label: "🌍 Sans frontières" },
    { label: "💬 IA empathique" },
  ] : [
    { icon: Shield, label: "Certified & secure" },
    { icon: Globe, label: "Available worldwide" },
    { icon: Zap, label: "AI available 24/7" },
    { icon: Lock, label: "Encrypted data" },
    { label: "🌐 Multilingual" },
    { label: "🔒 GDPR compliant" },
    { label: "📱 iOS & Android" },
    { label: "⚡ 24/7 support" },
    { label: "🌍 Borderless" },
    { label: "💬 Empathetic AI" },
  ];

  return (
    <div className="bg-[#0B0F1A] border-y border-white/5 py-4 overflow-hidden">
      <div className="flex gap-12 animate-[scroll_25s_linear_infinite] whitespace-nowrap w-max">
        {[...items, ...items].map((item, i) => (
          <div key={i} className="flex items-center gap-2 text-white/50 text-sm font-medium flex-shrink-0">
            {item.icon && <item.icon className="w-4 h-4 text-violet-400" />}
            <span>{item.label}</span>
          </div>
        ))}
      </div>
      <style>{`
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}