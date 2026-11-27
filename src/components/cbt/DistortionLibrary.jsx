import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { DISTORTIONS } from "@/lib/cbtContent";

export default function DistortionLibrary() {
  const [open, setOpen] = useState(null);

  return (
    <div className="space-y-2">
      <p className="text-sm leading-relaxed text-gray-600">
        Un piège de la pensée n'est pas un défaut de caractère : c'est un raccourci du cerveau.
        Repérer le sien, c'est déjà commencer à le désamorcer.
      </p>
      {DISTORTIONS.map((d, i) => {
        const isOpen = open === i;
        return (
          <div key={d.value} className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-3 p-3 text-left"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-900">{d.label}</p>
                <p className="text-xs text-gray-500">{d.short}</p>
              </div>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-gray-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
              />
            </button>
            {isOpen && (
              <div className="border-t border-gray-100 bg-gray-50 p-3">
                <p className="text-sm text-gray-700">{d.text}</p>
                <p className="mt-2 text-sm italic text-gray-600">« {d.example} »</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}