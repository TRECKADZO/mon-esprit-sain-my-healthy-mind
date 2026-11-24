import React from "react";
import { addDays, format } from "date-fns";

export default function BookingDateStrip({ selectedDate, onSelect, rulesForDate, locale, t }) {
  const days = [...Array(14)].map((_, i) => addDays(new Date(), i + 1));
  const hasAny = days.some((date) => rulesForDate(date).length > 0);

  if (!hasAny) {
    return <p className="text-sm text-muted-foreground py-3">{t.noDate}</p>;
  }

  return (
    <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 no-scrollbar">
      {days.map((date, i) => {
        const enabled = rulesForDate(date).length > 0;
        const active =
          selectedDate && format(selectedDate, "yyyy-MM-dd") === format(date, "yyyy-MM-dd");

        return (
          <button
            key={i}
            type="button"
            disabled={!enabled}
            onClick={() => onSelect(date)}
            className={`flex-shrink-0 w-16 py-2 rounded-xl border flex flex-col items-center transition-all active:scale-95 ${
              active
                ? "bg-gradient-to-br from-blue-500 to-purple-500 text-white border-transparent shadow-md"
                : enabled
                  ? "bg-card border-border text-foreground hover:border-blue-300"
                  : "bg-muted/40 border-transparent text-muted-foreground/40"
            }`}
          >
            <span className="text-[10px] uppercase tracking-wide">{format(date, "EEE", { locale })}</span>
            <span className="text-lg font-bold leading-tight">{format(date, "d")}</span>
            <span className="text-[10px]">{format(date, "MMM", { locale })}</span>
          </button>
        );
      })}
    </div>
  );
}