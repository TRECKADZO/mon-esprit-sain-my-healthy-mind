import React from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { filterVisibleSessionTypes } from "@/lib/sessionTypes";
import { getPrice } from "./bookingConfig";

function Avatar({ specialist, size = "w-12 h-12 md:w-14 md:h-14" }) {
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

// Le spécialiste a été choisi dans l'annuaire (section Spécialistes) :
// on l'affiche ici en lecture seule, le patient ne le choisit plus dans ce formulaire.
export default function ChosenSpecialist({ specialist, t }) {
  const visibleTypes = filterVisibleSessionTypes(
    specialist.session_types?.length ? specialist.session_types : ["video"]
  );
  const prices = visibleTypes.map((type) => getPrice(specialist, type)).filter((p) => p > 0);
  const minPrice = prices.length ? Math.min(...prices) : 0;

  return (
    <Card className="border-none bg-gradient-to-br from-blue-50 to-purple-50 shadow-sm">
      <CardContent className="p-3 md:p-4 flex items-center gap-3">
        <Avatar specialist={specialist} />
        <div className="flex-1 min-w-0">
          <h4 className="font-bold text-foreground truncate">{specialist.full_name}</h4>
          <p className="text-xs text-muted-foreground">{specialist.profession_type}</p>
          {minPrice > 0 && (
            <p className="text-xs font-semibold text-foreground mt-0.5">
              {t.from} {minPrice.toLocaleString()} {specialist.currency || "FCFA"}
            </p>
          )}
        </div>
        <Link to="/Therapy" className="flex-shrink-0">
          <Button variant="ghost" size="sm">
            {t.changeSpecialist}
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}