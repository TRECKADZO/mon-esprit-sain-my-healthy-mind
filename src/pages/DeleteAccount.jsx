import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import DeleteAccountSection from "@/components/account/DeleteAccountSection";
import { ArrowLeft, ShieldAlert } from "lucide-react";

export default function DeleteAccount() {
  const [language, setLanguage] = useState("fr");

  useEffect(() => {
    let active = true;
    base44.entities.UserSettings.list()
      .then((settings) => {
        const lang = Array.isArray(settings) ? settings[0]?.language : settings?.items?.[0]?.language;
        if (active && lang) setLanguage(lang);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const fr = language === "fr";

  return (
    <div className="min-h-screen bg-background p-4 md:p-8 pb-24">
      <div className="max-w-2xl mx-auto space-y-4">
        <Link
          to="/Profile"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground py-2"
        >
          <ArrowLeft className="w-4 h-4" />
          {fr ? "Retour au profil" : "Back to profile"}
        </Link>

        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-2 mb-1">
            <ShieldAlert className="w-5 h-5 text-red-600" />
            <h1 className="text-lg font-bold text-card-foreground">
              {fr ? "Gestion du compte" : "Account management"}
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">
            {fr
              ? "Vous pouvez supprimer définitivement votre compte et toutes les données associées directement depuis l'application, sans nous contacter."
              : "You can permanently delete your account and all associated data directly from the app, without contacting us."}
          </p>
        </div>

        <DeleteAccountSection language={language} />
      </div>
    </div>
  );
}