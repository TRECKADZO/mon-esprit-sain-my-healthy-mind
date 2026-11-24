import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Video, MapPin, CalendarPlus, ArrowRight, Loader2 } from "lucide-react";
import { startOfDay, isBefore, format } from "date-fns";
import useActiveSpecialists from "@/hooks/useActiveSpecialists";
import { getAvailableTypesForDay } from "@/lib/availability";

const translations = {
  fr: {
    title: "Thérapeutes disponibles",
    loading: "Recherche des disponibilités...",
    empty: "Aucun thérapeute disponible ce jour",
    book: "Réserver",
    seeAll: "Voir tout l'annuaire",
    pastDate: "Choisissez une date à venir pour voir les disponibilités",
    video: "Vidéo",
    in_person: "En cabinet",
    from: "dès",
  },
  en: {
    title: "Available therapists",
    loading: "Checking availability...",
    empty: "No therapist available this day",
    book: "Book",
    seeAll: "See full directory",
    pastDate: "Pick an upcoming date to see availability",
    video: "Video",
    in_person: "In person",
    from: "from",
  },
};

const MAX_RESULTS = 6;

const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

export default function AvailableSpecialistsForDate({ date, language = "fr" }) {
  const navigate = useNavigate();
  const t = translations[language] || translations.fr;

  const { data: therapists = [], isLoading: loadingTherapists } = useActiveSpecialists();
  const { data: availability = [], isLoading: loadingAvailability } = useQuery({
    queryKey: ["specialistAvailabilityAll"],
    queryFn: () => base44.entities.SpecialistAvailability.list(),
  });

  const isPast = isBefore(startOfDay(date), startOfDay(new Date()));

  const available = therapists
    .map((therapist) => ({
      therapist,
      types: isPast ? [] : getAvailableTypesForDay(therapist, date, availability),
    }))
    .filter((entry) => entry.types.length > 0)
    .slice(0, MAX_RESULTS);

  const minPriceFor = (therapist, types) => {
    const prices = types
      .map((type) => therapist.session_prices?.[type])
      .filter((price) => price > 0);
    return prices.length > 0 ? Math.min(...prices) : null;
  };

  const goToDirectory = () => {
    navigate(`/Therapy?date=${format(date, "yyyy-MM-dd")}`);
  };

  if (isPast) {
    return (
      <p className="text-xs text-gray-400 mt-4 border-t pt-3">{t.pastDate}</p>
    );
  }

  return (
    <div className="mt-4 border-t pt-3 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-sm font-semibold text-gray-900">{t.title}</h4>
        <button
          type="button"
          onClick={goToDirectory}
          className="text-xs text-blue-700 hover:underline flex items-center gap-1"
        >
          {t.seeAll}
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      {loadingTherapists || loadingAvailability ? (
        <div className="flex items-center gap-2 py-3 text-sm text-gray-500">
          <Loader2 className="w-4 h-4 animate-spin" />
          {t.loading}
        </div>
      ) : available.length === 0 ? (
        <p className="text-sm text-gray-400 py-2">{t.empty}</p>
      ) : (
        <ul className="space-y-2">
          {available.map(({ therapist, types }) => {
            const price = minPriceFor(therapist, types);
            return (
              <li
                key={therapist.id}
                className="flex items-center gap-3 p-2 rounded-lg bg-gray-50"
              >
                {therapist.photo_url ? (
                  <img
                    src={therapist.photo_url}
                    alt={therapist.full_name}
                    className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 text-white text-sm font-bold flex items-center justify-center flex-shrink-0">
                    {initials(therapist.full_name)}
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {therapist.full_name}
                  </p>
                  <p className="text-xs text-gray-600 truncate">
                    {language === "fr" ? therapist.title_fr : therapist.title_en || therapist.title_fr}
                  </p>
                  <div className="flex flex-wrap items-center gap-1 mt-1">
                    {types.map((type) => (
                      <Badge
                        key={type}
                        variant="secondary"
                        className="text-[10px] px-1.5 py-0 flex items-center gap-1"
                      >
                        {type === "video" ? (
                          <Video className="w-2.5 h-2.5" />
                        ) : (
                          <MapPin className="w-2.5 h-2.5" />
                        )}
                        {t[type] || type}
                      </Badge>
                    ))}
                    {price && (
                      <span className="text-[10px] text-gray-500">
                        {t.from} {price} {therapist.currency || "FCFA"}
                      </span>
                    )}
                  </div>
                </div>

                <Button
                  size="sm"
                  onClick={() => navigate(`/BookAppointment?therapist=${therapist.id}`)}
                  className="bg-gradient-to-r from-blue-500 to-purple-500 text-white flex-shrink-0 h-9 px-3 text-xs"
                >
                  <CalendarPlus className="w-3.5 h-3.5 mr-1 hidden sm:inline" />
                  {t.book}
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}