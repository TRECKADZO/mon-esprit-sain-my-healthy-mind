import React from "react";
import { getPrice, sessionTypeIcons } from "./bookingConfig";

export default function BookingTypePicker({ types, selectedType, specialist, onSelect, t }) {
  return (
    <div className={`grid gap-2 ${types.length > 1 ? "grid-cols-2 md:grid-cols-3" : "grid-cols-1"}`}>
      {types.map((type) => {
        const Icon = sessionTypeIcons[type] || sessionTypeIcons.video;
        const price = getPrice(specialist, type);
        const active = selectedType === type;

        return (
          <button
            key={type}
            type="button"
            onClick={() => onSelect(type)}
            className={`p-3 rounded-xl border flex items-center gap-2 text-left transition-all active:scale-95 ${
              active
                ? "bg-gradient-to-br from-blue-500 to-purple-500 text-white border-transparent shadow-md"
                : "bg-card border-border text-foreground hover:border-blue-300"
            }`}
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            <span className="flex-1 min-w-0">
              <span className="block text-xs font-semibold leading-tight">{t.sessionTypes[type]}</span>
              {price > 0 && (
                <span className={`block text-xs ${active ? "text-white/80" : "text-muted-foreground"}`}>
                  {price.toLocaleString()} {specialist?.currency || "FCFA"}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}