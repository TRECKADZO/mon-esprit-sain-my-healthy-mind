import React from "react";
import { Link } from "react-router-dom";
import { Phone } from "lucide-react";

export default function EmergencyButton({ language = "fr" }) {
  const label = language === "fr" ? "Besoin d'aide maintenant ?" : "Need help right now?";

  return (
    <Link
      to="/Emergency"
      className="flex items-center justify-center gap-3 w-full rounded-2xl px-5 py-4 text-white font-bold text-base shadow-lg active:scale-[0.98] transition-transform"
      style={{ background: "linear-gradient(135deg, #F97316 0%, #EF4444 100%)" }}
    >
      <Phone className="w-5 h-5 flex-shrink-0" />
      <span>{label}</span>
    </Link>
  );
}