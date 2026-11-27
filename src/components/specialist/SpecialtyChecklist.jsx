import React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { SPECIALTY_GROUPS } from "@/lib/specialties";

/**
 * Liste de spécialités à cocher.
 * `extras` permet d'afficher (et de conserver) des spécialités saisies
 * auparavant qui ne font pas partie de la liste de référence.
 */
export default function SpecialtyChecklist({
  value = [],
  onChange,
  language = "fr",
  extras = []
}) {
  const selected = Array.isArray(value) ? value : [];

  const toggle = (specialty) => {
    onChange(
      selected.includes(specialty)
        ? selected.filter((item) => item !== specialty)
        : [...selected, specialty]
    );
  };

  const customExtras = (extras || []).filter(
    (extra) =>
      extra &&
      !SPECIALTY_GROUPS.some((group) =>
        group.items.some((item) => item.value === extra)
      )
  );

  const groups = customExtras.length
    ? [
        ...SPECIALTY_GROUPS,
        {
          fr: "Autres",
          en: "Other",
          items: customExtras.map((extra) => ({ value: extra, fr: extra, en: extra }))
        }
      ]
    : SPECIALTY_GROUPS;

  return (
    <div className="space-y-4">
      {groups.map((group) => (
        <div key={group.fr}>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
            {language === "fr" ? group.fr : group.en}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {group.items.map((item) => {
              const id = `specialty-${item.value
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .replace(/[^a-zA-Z0-9]+/g, "-")
                .toLowerCase()}`;
              const isChecked = selected.includes(item.value);

              return (
                <div
                  key={item.value}
                  className={`flex items-center gap-2 p-2.5 rounded-lg border-2 transition-all ${
                    isChecked
                      ? "border-primary bg-accent"
                      : "border-border hover:bg-muted/50"
                  }`}
                >
                  <Checkbox
                    id={id}
                    checked={isChecked}
                    onCheckedChange={() => toggle(item.value)}
                  />
                  <Label htmlFor={id} className="text-sm font-medium cursor-pointer leading-tight">
                    {language === "fr" ? item.fr : item.en}
                  </Label>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}