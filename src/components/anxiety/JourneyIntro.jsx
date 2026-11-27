import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { CalendarDays, Clock, Compass, LifeBuoy, PlayCircle } from "lucide-react";

const T = {
  fr: {
    start: "Commencer mon parcours",
    starting: "Préparation…",
    perDay: "10 à 15 min par jour",
    days: "7 jours",
    bullets: [
      "Un thème par jour, expliqué simplement",
      "Un exercice court à faire tout de suite",
      "Des outils à réutiliser quand l'anxiété monte",
      "Un bilan personnalisé au 7e jour"
    ],
    note: "Ce parcours vous accompagne, mais ne remplace pas un suivi professionnel. En cas de crise, utilisez SOS Panique.",
    panic: "Ouvrir SOS Panique",
    keepNotes: "Vos réponses et vos bilans sont conservés dans votre espace personnel."
  },
  en: {
    start: "Start my journey",
    starting: "Preparing…",
    perDay: "10 to 15 min a day",
    days: "7 days",
    bullets: [
      "One theme a day, explained simply",
      "One short exercise to do right away",
      "Tools to reuse when anxiety rises",
      "A personal review on day 7"
    ],
    note: "This journey supports you but does not replace professional care. In a crisis, use Panic SOS.",
    panic: "Open Panic SOS",
    keepNotes: "Your answers and reviews are kept in your personal space."
  }
};

export default function JourneyIntro({ language, onStart, starting }) {
  const t = T[language] || T.fr;
  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 p-6 text-white shadow-lg">
        <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center mb-4">
          <Compass className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold leading-tight">
          {language === "fr" ? "Mieux gérer mon anxiété" : "Managing my anxiety better"}
        </h1>
        <p className="mt-1 text-white/85 text-sm">
          {language === "fr" ? "Parcours guidé de 7 jours" : "7-day guided journey"}
        </p>
        <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5">
            <CalendarDays className="w-3.5 h-3.5" /> {t.days}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5">
            <Clock className="w-3.5 h-3.5" /> {t.perDay}
          </span>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-white/90">
          {language === "fr"
            ? "Un thème par jour, un exercice court. Pour comprendre votre anxiété et découvrir des outils simples à utiliser partout, même avec une connexion faible."
            : "One theme per day, one short exercise. To understand your anxiety and learn simple tools you can use anywhere, even on a weak connection."}
        </p>
      </div>

      <Card className="border border-amber-100 shadow-sm">
        <CardContent className="p-5 space-y-3">
          {t.bullets.map((b) => (
            <div key={b} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-100 text-[11px] font-bold text-amber-700">
                ✓
              </span>
              <p className="text-sm text-gray-700 leading-relaxed">{b}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Button
        onClick={onStart}
        disabled={starting}
        className="w-full min-h-[56px] bg-gradient-to-r from-amber-500 to-orange-600 text-white text-base font-semibold shadow-md"
      >
        <PlayCircle className="w-5 h-5 mr-2" />
        {starting ? t.starting : t.start}
      </Button>

      <p className="text-xs text-gray-500 leading-relaxed">{t.note}</p>
      <p className="text-xs text-gray-400">{t.keepNotes}</p>

      <Link
        to={createPageUrl("PanicSOS")}
        className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 text-sm font-semibold text-red-700"
      >
        <LifeBuoy className="w-4 h-4" />
        {t.panic}
      </Link>
    </div>
  );
}