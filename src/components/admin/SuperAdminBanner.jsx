import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Shield, X, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function SuperAdminBanner({ language = "fr" }) {
  const [user, setUser] = useState(null);
  const [dismissed, setDismissed] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
      } catch {
        setUser(null);
      }
    };
    loadUser();
  }, []);

  const isFr = language === "fr";

  if (!user || user.role !== "admin" || dismissed) return null;

  return (
    <div className="bg-gradient-to-r from-red-600 via-rose-600 to-pink-600 text-white shadow-lg z-50 relative">
      <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <Shield className="w-4 h-4 flex-shrink-0 animate-pulse" />
          <span className="text-xs md:text-sm font-semibold truncate">
            {isFr
              ? `Mode Super Admin actif — Connecté en tant que ${user.full_name || user.email}`
              : `Super Admin mode active — Logged in as ${user.full_name || user.email}`}
          </span>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={() => navigate("/SuperAdminMetrics")}
            className="hidden md:flex items-center gap-1 text-xs font-bold bg-white/20 hover:bg-white/30 px-3 py-1 rounded-full transition-colors"
          >
            {isFr ? "Métriques Super Admin" : "Super Admin Metrics"}
            <ArrowRight className="w-3 h-3" />
          </button>
          <button
            onClick={() => setDismissed(true)}
            className="hover:bg-white/20 p-1 rounded-full transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}