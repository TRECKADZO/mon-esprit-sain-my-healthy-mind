import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Check, RotateCcw, BookOpen } from "lucide-react";
import { DISTORTION_LABEL } from "@/lib/cbtContent";

export default function MagnifierResult({ result, onRestart }) {
  const drop = result.intensity - result.after;

  return (
    <div className="rounded-2xl border border-emerald-200 bg-white p-5 text-center shadow-sm">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50">
        <Check className="h-6 w-6 text-emerald-600" />
      </div>
      <h2 className="text-lg font-bold text-gray-900">Pensée mise sous la loupe</h2>
      <p className="mt-1 text-sm text-gray-600">
        {drop > 0
          ? `Votre émotion est passée de ${result.intensity} à ${result.after} sur 10.`
          : "Le simple fait de l'avoir posée par écrit compte déjà. Vous pourrez y revenir."}
      </p>

      <div className="mt-4 rounded-xl bg-gray-50 p-3 text-left">
        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
          Votre nouvelle lecture
        </p>
        <p className="mt-1 text-sm text-gray-800">{result.alternative}</p>
        {result.distortion && result.distortion !== "none" && (
          <p className="mt-2 text-xs font-medium text-purple-600">
            Piège repéré : {DISTORTION_LABEL[result.distortion]}
          </p>
        )}
      </div>

      <div className="mt-4 space-y-2">
        <Button asChild className="h-12 w-full bg-gradient-to-r from-purple-500 to-blue-500">
          <Link to={createPageUrl("ThoughtJournal")}>
            <BookOpen className="mr-2 h-4 w-4" />
            Voir mon journal
          </Link>
        </Button>
        <Button type="button" variant="outline" onClick={onRestart} className="h-12 w-full">
          <RotateCcw className="mr-2 h-4 w-4" />
          Une autre pensée
        </Button>
      </div>
    </div>
  );
}