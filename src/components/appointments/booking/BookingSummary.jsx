import React from "react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { getPrice } from "./bookingConfig";

function Row({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="text-muted-foreground text-sm shrink-0">{label}</span>
      <span className="font-semibold text-foreground text-right text-sm min-w-0 break-words">{children}</span>
    </div>
  );
}

export default function BookingSummary({
  specialist,
  selectedDate,
  selectedTime,
  selectedType,
  reason,
  setReason,
  t,
  locale
}) {
  const price = getPrice(specialist, selectedType);

  return (
    <div className="space-y-4 md:grid md:grid-cols-2 md:items-start md:gap-5 md:space-y-0">
      <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4 space-y-2.5">
        <Row label={t.specialist}>{specialist?.full_name}</Row>
        <Row label={t.date}>{selectedDate && format(selectedDate, "d MMMM yyyy", { locale })}</Row>
        <Row label={t.time}>
          {selectedTime?.time} · {selectedTime?.duration} {t.duration}
        </Row>
        <Row label={t.type}>
          <Badge className="bg-blue-500 text-white text-xs">{selectedType && t.sessionTypes[selectedType]}</Badge>
        </Row>
        <Row label={t.price}>
          <span className="text-green-600 font-bold">
            {price.toLocaleString()} {specialist?.currency || "FCFA"}
          </span>
        </Row>
      </div>

      <div>
        <Label className="text-sm">{t.reason}</Label>
        <Textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder={t.reasonPlaceholder}
          rows={3}
          className="mt-2"
        />
      </div>
    </div>
  );
}