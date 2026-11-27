import React from "react";
import { cn } from "@/lib/utils";
import { getSpecialtyLabel, normalizeSpecialties } from "@/lib/specialties";

export default function SpecialtyTags({
  specialties = [],
  language = "fr",
  max = 3,
  className
}) {
  const list = normalizeSpecialties(specialties);
  if (list.length === 0) return null;

  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {list.slice(0, max).map((specialty) => (
        <span
          key={specialty}
          className="inline-block px-3 py-1 bg-purple-50 border border-purple-200 text-purple-700 rounded-lg text-sm"
        >
          {getSpecialtyLabel(specialty, language)}
        </span>
      ))}
      {list.length > max && (
        <span className="inline-block px-3 py-1 bg-gray-50 border border-gray-200 text-gray-700 rounded-lg text-sm">
          +{list.length - max}
        </span>
      )}
    </div>
  );
}