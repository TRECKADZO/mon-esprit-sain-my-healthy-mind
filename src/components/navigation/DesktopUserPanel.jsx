import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Globe, LogOut, Moon, Settings, Sun, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { SidebarFooter } from "@/components/ui/sidebar";
import { logoutToLanding } from "@/lib/logout";
import PWAInstallButton from "@/components/pwa/PWAInstallButton";
import { PushNotificationToggle } from "@/components/pwa/PushNotificationManager";
import { LiteModeToggle } from "@/components/lite/LiteMode";
import { CozyToggle } from "@/components/cute/CozyTheme";
import { SoundToggle } from "@/components/cute/SoundEffects";

const ROLE_LABELS = {
  fr: { patient: "Patient", specialist: "Professionnel", organization: "Organisation", employee: "Employé", admin: "Administrateur", member: "Membre" },
  en: { patient: "Patient", specialist: "Professional", organization: "Organization", employee: "Employee", admin: "Administrator", member: "Member" }
};

function roleLabel(user, language) {
  const labels = ROLE_LABELS[language] || ROLE_LABELS.fr;
  if (user?.profile_type && labels[user.profile_type]) return labels[user.profile_type];
  if (user?.role === "admin") return labels.admin;
  return labels.member;
}

/**
 * Pied de la navigation ordinateur : une ligne de compte qui ouvre les réglages,
 * au lieu d'une pile de boutons de préférences.
 */
export default function DesktopUserPanel({
  user,
  language,
  isDark,
  toggleDark,
  toggleLanguage,
  isStandaloneMode
}) {
  const [open, setOpen] = useState(false);
  const fr = language === "fr";

  const name = user?.full_name || user?.email || (fr ? "Mon compte" : "My account");
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <SidebarFooter className="border-t border-border p-2.5">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-2 rounded-xl px-2 py-2 text-left transition-colors hover:bg-accent"
        aria-label={fr ? "Ouvrir mes réglages" : "Open my settings"}
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-teal-500 text-xs font-bold text-white">
          {initials}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-foreground">{name}</span>
          <span className="block truncate text-[11px] text-muted-foreground">
            {roleLabel(user, language)}
          </span>
        </span>
        <Settings className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      </button>

      <div className="mt-1 grid grid-cols-2 gap-1">
        <button
          type="button"
          onClick={toggleDark}
          className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-border text-xs font-medium text-muted-foreground transition-colors hover:bg-accent"
          aria-label={isDark ? (fr ? "Activer le mode clair" : "Switch to light mode") : (fr ? "Activer le mode sombre" : "Switch to dark mode")}
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          {isDark ? (fr ? "Clair" : "Light") : (fr ? "Sombre" : "Dark")}
        </button>
        <button
          type="button"
          onClick={toggleLanguage}
          className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-border text-xs font-medium text-muted-foreground transition-colors hover:bg-accent"
          aria-label={fr ? "Passer en anglais" : "Switch to French"}
        >
          <Globe className="h-4 w-4" />
          {fr ? "English" : "Français"}
        </button>
      </div>

      <Button
        variant="ghost"
        size="sm"
        onClick={logoutToLanding}
        className="mt-1 w-full justify-start gap-2 text-sm text-muted-foreground hover:text-red-600"
      >
        <LogOut className="h-4 w-4" />
        {fr ? "Déconnexion" : "Log out"}
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-[320px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{fr ? "Mes réglages" : "My settings"}</SheetTitle>
            <SheetDescription>{name}</SheetDescription>
          </SheetHeader>

          <div className="mt-4 space-y-2">
            {!isStandaloneMode && <PWAInstallButton language={language} />}
            <PushNotificationToggle language={language} />
            <LiteModeToggle language={language} />
            <CozyToggle language={language} />
            <SoundToggle language={language} />
          </div>

          <div className="mt-4 space-y-2 border-t border-border pt-4">
            <Link
              to="/DeleteAccount"
              onClick={() => setOpen(false)}
              className="flex min-h-[44px] w-full items-center gap-2 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-red-600"
            >
              <Trash2 className="h-4 w-4" />
              {fr ? "Supprimer mon compte" : "Delete account"}
            </Link>
            <Button
              variant="ghost"
              onClick={logoutToLanding}
              className="w-full justify-start gap-2 text-red-600 hover:text-red-700"
            >
              <LogOut className="h-4 w-4" />
              {fr ? "Déconnexion" : "Log out"}
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </SidebarFooter>
  );
}