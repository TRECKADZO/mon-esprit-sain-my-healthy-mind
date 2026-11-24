import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { filterVisibleSessionTypes } from "@/lib/sessionTypes";
import { getPrice } from "./bookingConfig";

function Avatar({ specialist, size = "w-12 h-12" }) {
  if (specialist.photo_url) {
    return (
      <img
        src={specialist.photo_url}
        alt={specialist.full_name}
        className={`${size} rounded-full object-cover flex-shrink-0`}
      />
    );
  }
  return (
    <div className={`${size} rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center flex-shrink-0`}>
      <span className="text-white font-bold">{specialist.full_name?.[0]?.toUpperCase()}</span>
    </div>
  );
}

export default function BookingSpecialist({ specialists, selectedSpecialist, onSelect, t }) {
  const [picking, setPicking] = useState(false);

  if (selectedSpecialist && !picking) {
    const visibleTypes = filterVisibleSessionTypes(
      selectedSpecialist.session_types?.length ? selectedSpecialist.session_types : ["video"]
    );
    const prices = visibleTypes.map((type) => getPrice(selectedSpecialist, type)).filter((p) => p > 0);
    const minPrice = prices.length ? Math.min(...prices) : 0;

    return (
      <Card className="border-none bg-gradient-to-br from-blue-50 to-purple-50 shadow-sm">
        <CardContent className="p-3 md:p-4 flex items-center gap-3">
          <Avatar specialist={selectedSpecialist} size="w-12 h-12 md:w-14 md:h-14" />
          <div className="flex-1 min-w-0">
            <h4 className="font-bold text-foreground truncate">{selectedSpecialist.full_name}</h4>
            <p className="text-xs text-muted-foreground">{selectedSpecialist.profession_type}</p>
            {minPrice > 0 && (
              <p className="text-xs font-semibold text-foreground mt-0.5">
                {t.from} {minPrice.toLocaleString()} {selectedSpecialist.currency || "FCFA"}
              </p>
            )}
          </div>
          {specialists.length > 1 && (
            <Button variant="ghost" size="sm" onClick={() => setPicking(true)} className="flex-shrink-0">
              {t.changeSpecialist}
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  const handlePick = (specialist) => {
    onSelect(specialist);
    setPicking(false);
  };

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-foreground">{t.chooseSpecialist}</h3>
      <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
        {specialists.map((spec) => {
          const active = selectedSpecialist?.id === spec.id;
          return (
            <Card
              key={spec.id}
              onClick={() => handlePick(spec)}
              className={`cursor-pointer transition-all active:scale-[0.98] ${
                active ? "ring-2 ring-blue-500 shadow-md" : "hover:shadow-md"
              }`}
            >
              <CardContent className="p-3 flex items-center gap-3">
                <Avatar specialist={spec} />
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-foreground text-sm truncate">{spec.full_name}</h4>
                  <p className="text-xs text-muted-foreground">{spec.profession_type}</p>
                  {spec.specialties?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {spec.specialties.slice(0, 2).map((s, i) => (
                        <Badge key={i} variant="outline" className="text-[10px] px-1.5 py-0">{s}</Badge>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
        {specialists.length === 0 && (
          <p className="text-center text-sm text-muted-foreground py-6">{t.noSpecialists}</p>
        )}
      </div>
    </div>
  );
}