import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { AlertTriangle, Loader2, Trash2 } from "lucide-react";
import { clearLocalAppData } from "@/lib/clearLocalData";

const CONFIRM_WORDS = ["DELETE", "SUPPRIMER"];

const copy = {
  fr: {
    title: "Supprimer mon compte",
    description:
      "Cette action supprime définitivement votre compte et toutes vos données associées. Elle est irréversible.",
    consequences: [
      "Toutes vos données de santé, entrées d'humeur et évaluations sont effacées",
      "Vos messages et rendez-vous sont supprimés",
      "Votre profil et vos préférences sont supprimés",
      "Cette action est irréversible",
    ],
    button: "Supprimer mon compte",
    confirmTitle: "Êtes-vous sûr ?",
    confirmDesc:
      "Tapez DELETE pour confirmer la suppression définitive de votre compte et de toutes vos données.",
    confirmLabel: "Tapez « DELETE » pour confirmer :",
    cancel: "Annuler",
    confirm: "Supprimer définitivement",
    deleting: "Suppression...",
    error: "La suppression a échoué. Veuillez réessayer.",
  },
  en: {
    title: "Delete account",
    description:
      "This permanently deletes your account and all associated data. It cannot be undone.",
    consequences: [
      "All your health data, mood entries and assessments are erased",
      "Your messages and appointments are deleted",
      "Your profile and preferences are deleted",
      "This action is irreversible",
    ],
    button: "Delete account",
    confirmTitle: "Are you sure?",
    confirmDesc:
      'Type DELETE to confirm the permanent deletion of your account and all your data.',
    confirmLabel: 'Type "DELETE" to confirm:',
    cancel: "Cancel",
    confirm: "Delete permanently",
    deleting: "Deleting...",
    error: "Deletion failed. Please try again.",
  },
};

export default function DeleteAccountSection({ language = "fr" }) {
  const t = copy[language] || copy.fr;
  const [confirmText, setConfirmText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState(null);

  const handleDelete = async () => {
    setIsDeleting(true);
    setError(null);
    try {
      const me = await base44.auth.me();
      const response = await base44.functions.invoke("deleteUserAccount", {
        email: me?.email,
      });

      if (response.data?.success) {
        await clearLocalAppData();
        await base44.auth.logout();
      } else {
        setError(response.data?.error || t.error);
      }
    } catch (err) {
      setError(err.message || t.error);
    } finally {
      setIsDeleting(false);
    }
  };

  const isConfirmed = CONFIRM_WORDS.includes(confirmText.trim().toUpperCase());

  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-4 space-y-3">
      <div className="flex items-center gap-2">
        <AlertTriangle className="w-5 h-5 text-red-600" />
        <h2 className="text-sm font-bold text-red-800">{t.title}</h2>
      </div>
      <p className="text-sm text-red-700">{t.description}</p>
      <ul className="space-y-1">
        {t.consequences.map((line) => (
          <li key={line} className="text-sm text-red-700 flex gap-2">
            <span aria-hidden="true">•</span>
            <span>{line}</span>
          </li>
        ))}
      </ul>

      <AlertDialog onOpenChange={(open) => !open && setConfirmText("")}>
        <AlertDialogTrigger asChild>
          <Button variant="destructive" className="w-full h-11">
            <Trash2 className="w-4 h-4 mr-2" />
            {t.button}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="w-5 h-5" />
              {t.confirmTitle}
            </AlertDialogTitle>
            <AlertDialogDescription>{t.confirmDesc}</AlertDialogDescription>
          </AlertDialogHeader>

          {error && (
            <div className="p-3 bg-red-50 rounded-lg border border-red-200">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium text-red-800">{t.confirmLabel}</label>
            <Input
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="DELETE"
              className="border-red-300"
            />
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>{t.cancel}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting || !isConfirmed}
              className="bg-red-600 hover:bg-red-700 disabled:opacity-40"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {t.deleting}
                </>
              ) : (
                t.confirm
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}