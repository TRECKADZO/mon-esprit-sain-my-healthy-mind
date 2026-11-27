import React from "react";
import { CYCLE_STEPS, CBT_QUOTE } from "@/lib/cbtContent";

export default function CbtIntro() {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-l-4 border-purple-400 bg-purple-50/70 p-4">
        <p className="text-sm italic leading-relaxed text-gray-800">« {CBT_QUOTE} »</p>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-gray-900">
          Le cercle qui entretient la difficulté
        </h2>
        <ol className="mt-3 space-y-2">
          {CYCLE_STEPS.map((s, i) => (
            <li key={s} className="flex items-start gap-2">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-purple-100 text-xs font-bold text-purple-700">
                {i + 1}
              </span>
              <span className="text-sm text-gray-700">{s}</span>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-sm text-gray-600">
          Chaque étape de ce cercle peut devenir un point d'appui pour en sortir. C'est là que
          commencent les exercices ci-dessous.
        </p>
      </div>
    </div>
  );
}