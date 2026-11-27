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
      "Des outils à réutiliser quand ça pèse",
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
      "Tools to reuse when things feel heavy",
      "A personal review on day 7"
    ],
    note: "This journey supports you but does not replace professional care. In a crisis, use Panic SOS.",
    panic: "Open Panic SOS",
    keepNotes: "Your answers and reviews are kept in your personal space."
  }
};

export default function JourneyIntro({ program, language, onStart, starting }) {
  const t = T[language] || T.fr;
  const theme = program.theme;

  const title = program[`title_${language}`] || program.title_fr;
  const subtitle = program[`subtitle_${language}`] || program.subtitle_fr;
  const description = program[`description_${language}`] || program.description_fr;
  const bullets = program[`intro_bullets_${language}`] || program.intro_bullets_fr || t.bullets;

  return (
    <div className="space-y-5">
      <div className={`rounded-3xl bg-gradient-to-br ${theme.hero} p-6 text-white shadow-lg`}>
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20">
          <Compass className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-bold leading-tight">{title}</h1>
        <p className="mt-1 text-sm text-white/85">{subtitle}</p>
        <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5">
            <CalendarDays className="h-3.5 w-3.5" /> {t.days}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5">
            <Clock className="h-3.5 w-3.5" /> {t.perDay}
          </span>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-white/90">{description}</p>
      </div>

      <Card className={`border ${theme.soft} shadow-sm`}>
        <CardContent className="space-y-3 p-5">
          {bullets.map((b) => (
            <div key={b} className="flex items-start gap-3">
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${theme.chip}`}
              >
                ✓
              </span>
              <p className="text-sm leading-relaxed text-gray-700">{b}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Button
        onClick={onStart}
        disabled={starting}
        className={`min-h-[56px] w-full bg-gradient-to-r ${theme.button} text-base font-semibold text-white shadow-md`}
      >
        <PlayCircle className="mr-2 h-5 w-5" />
        {starting ? t.starting : t.start}
      </Button>

      <p className="text-xs leading-relaxed text-gray-500">{t.note}</p>
      <p className="text-xs text-gray-400">{t.keepNotes}</p>

      <Link
        to={createPageUrl("PanicSOS")}
        className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 text-sm font-semibold text-red-700"
      >
        <LifeBuoy className="h-4 w-4" />
        {t.panic}
      </Link>
    </div>
  );
}