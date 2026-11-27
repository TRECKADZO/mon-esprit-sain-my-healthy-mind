import React, { useState } from "react";
import { RotateCcw, AlertTriangle } from "lucide-react";

export default function RestartButton({ language, onRestart, className = "" }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className={`inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 ${className}`}
      >
        <RotateCcw className="w-4 h-4" />
        {language === "fr" ? "Recommencer le parcours" : "Start the journey again"}
      </button>
    );
  }

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-3">
      <p className="flex items-start gap-2 text-sm text-amber-900">
        <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
        {language === "fr"
          ? "Recommencer remet les 7 jours à zéro et efface les notes de ce parcours. Vos autres données ne changent pas."
          : "Restarting sets the 7 days back to zero and deletes the notes from this journey. Your other data stays untouched."}
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await onRestart();
              setConfirming(false);
            } finally {
              setBusy(false);
            }
          }}
          className="flex-1 rounded-lg bg-amber-600 px-3 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
        >
          {busy
            ? language === "fr" ? "Patientez…" : "Please wait…"
            : language === "fr" ? "Oui, recommencer" : "Yes, restart"}
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm font-medium text-gray-700"
        >
          {language === "fr" ? "Annuler" : "Cancel"}
        </button>
      </div>
    </div>
  );
}