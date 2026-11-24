import React from "react";

export default function BookingSlots({ slots, selectedTime, onSelect, t }) {
  if (!slots.length) {
    return <p className="text-sm text-muted-foreground py-3">{t.noAvailability}</p>;
  }

  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2">
      {slots.map((slot, i) => {
        const active = selectedTime?.time === slot.time;

        return (
          <button
            key={i}
            type="button"
            onClick={() => onSelect(slot)}
            className={`py-2 rounded-xl border flex flex-col items-center transition-all active:scale-95 ${
              active
                ? "bg-gradient-to-br from-blue-500 to-purple-500 text-white border-transparent shadow-md"
                : "bg-card border-border text-foreground hover:border-blue-300"
            }`}
          >
            <span className="font-bold text-sm">{slot.time}</span>
            <span className={`text-xs ${active ? "text-white/80" : "text-muted-foreground"}`}>
              {slot.duration} {t.duration}
            </span>
          </button>
        );
      })}
    </div>
  );
}