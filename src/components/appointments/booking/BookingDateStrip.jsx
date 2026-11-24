import React, { useState } from "react";
import { addDays, format, startOfToday, startOfDay, isBefore } from "date-fns";
import { CalendarDays } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";

export default function BookingDateStrip({ selectedDate, onSelect, rulesForDate, locale, t }) {
  const [calendarOpen, setCalendarOpen] = useState(false);
  const days = [...Array(14)].map((_, i) => addDays(new Date(), i + 1));
  const hasAny = days.some((date) => rulesForDate(date).length > 0);
  const today = startOfToday();

  return (
    <div className="space-y-2">
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 no-scrollbar sm:mx-0 sm:grid sm:grid-cols-6 sm:gap-2 sm:overflow-visible sm:px-0 sm:pb-0 md:grid-cols-8">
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
              className={`flex-shrink-0 w-16 sm:w-full py-2 rounded-xl border flex flex-col items-center transition-all active:scale-95 ${
                active
                  ? "bg-gradient-to-br from-blue-500 to-purple-500 text-white border-transparent shadow-md"
                  : enabled
                    ? "bg-card border-border text-foreground hover:border-blue-300"
                    : "bg-muted/40 border-transparent text-muted-foreground/40"
              }`}
            >
              <span className="text-xs uppercase tracking-wide">{format(date, "EEE", { locale })}</span>
              <span className="text-lg font-bold leading-tight">{format(date, "d")}</span>
              <span className="text-xs">{format(date, "MMM", { locale })}</span>
            </button>
          );
        })}

        <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="flex-shrink-0 w-16 sm:w-full py-2 rounded-xl border border-dashed border-border flex flex-col items-center justify-center gap-1 text-muted-foreground hover:border-blue-300 hover:text-foreground active:scale-95 transition-all"
            >
              <CalendarDays className="w-5 h-5" />
              <span className="text-xs leading-tight text-center px-0.5">{t.calendarLabel}</span>
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <Calendar
              mode="single"
              selected={selectedDate}
              locale={locale}
              defaultMonth={selectedDate || new Date()}
              disabled={(date) => isBefore(startOfDay(date), today) || rulesForDate(date).length === 0}
              onSelect={(date) => {
                if (date) {
                  onSelect(date);
                  setCalendarOpen(false);
                }
              }}
            />
          </PopoverContent>
        </Popover>
      </div>

      {!hasAny && <p className="text-sm text-muted-foreground">{t.noDate}</p>}

      {selectedDate && (
        <p className="text-xs font-medium text-foreground">
          {t.date} : {format(selectedDate, "EEEE d MMMM yyyy", { locale })}
        </p>
      )}
    </div>
  );
}