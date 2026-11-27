import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { HeartPulse, Sparkles } from "lucide-react";
import RestartButton from "@/components/anxiety/RestartButton";

const T = {
  fr: {
    title: "Mon bilan des 7 jours",
    subtitle: "Voici ce que vous avez traversé, jour après jour.",
    mood: "Votre humeur",
    moodFrom: "au départ",
    moodTo: "à la fin",
    noMood: "Ajoutez votre humeur au début et à la fin d'un jour pour voir votre évolution.",
    notes: "Ce que vous avez écrit",
    tools: "Vos 2 outils à garder",
    review: "Revoir les jours",
    empty: "Aucune note enregistrée pour ce jour.",
    days: "jour"
  },
  en: {
    title: "My 7-day review",
    subtitle: "Here is what you went through, day by day.",
    mood: "Your mood",
    moodFrom: "at the start",
    moodTo: "at the end",
    noMood: "Add your mood at the beginning and end of a day to see your progress.",
    notes: "What you wrote",
    tools: "Your 2 tools to keep",
    review: "Review the days",
    empty: "No note saved for this day.",
    days: "day"
  }
};

function DayAnswers({ session, log, language, t }) {
  const answers = log?.exercise_answers || {};
  const rows = (session?.exercises || [])
    .map((ex) => ({ title: ex[`title_${language}`] || ex.title_fr, value: answers[ex.id] }))
    .filter((row) => row.value);

  if (!rows.length && !log?.reflection_text) {
    return <p className="text-xs italic text-gray-400">{t.empty}</p>;
  }

  return (
    <div className="space-y-3">
      {rows.map((row) => (
        <div key={row.title}>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-700">{row.title}</p>
          <p className="mt-0.5 whitespace-pre-line text-sm leading-relaxed text-gray-700">{row.value}</p>
        </div>
      ))}
      {log?.reflection_text && (
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">
            {language === "fr" ? "Réflexion" : "Reflection"}
          </p>
          <p className="mt-0.5 whitespace-pre-line text-sm leading-relaxed text-gray-700">{log.reflection_text}</p>
        </div>
      )}
    </div>
  );
}

export default function JourneyRecap({ program, language, logs = [], onReview, onRestart }) {
  const t = T[language] || T.fr;
  const sorted = [...logs].sort((a, b) => a.session_number - b.session_number);
  const startMood = sorted.find((l) => l.mood_before)?.mood_before;
  const endMood = [...sorted].reverse().find((l) => l.mood_after)?.mood_after;
  const tools = sorted.find((l) => l.session_number === 7)?.exercise_answers?.a7_d7_tools;

  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 p-6 text-white shadow-lg">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20">
          <Sparkles className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-bold leading-tight">{t.title}</h1>
        <p className="mt-1 text-sm text-white/85">{t.subtitle}</p>
      </div>

      <Card className="border-none bg-white shadow-sm">
        <CardContent className="p-5">
          <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-800">
            <HeartPulse className="h-4 w-4 text-rose-500" />
            {t.mood}
          </p>
          {startMood || endMood ? (
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="text-3xl font-bold text-gray-900">{startMood ?? "–"}</p>
                <p className="text-[11px] uppercase tracking-wide text-gray-500">{t.moodFrom}</p>
              </div>
              <div className="h-px flex-1 bg-gradient-to-r from-gray-200 via-amber-300 to-gray-200" />
              <div className="text-center">
                <p className="text-3xl font-bold text-amber-700">{endMood ?? "–"}</p>
                <p className="text-[11px] uppercase tracking-wide text-gray-500">{t.moodTo}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-500">{t.noMood}</p>
          )}
        </CardContent>
      </Card>

      {tools && (
        <Card className="border border-amber-200 bg-amber-50 shadow-sm">
          <CardContent className="p-5">
            <p className="mb-2 text-sm font-semibold text-amber-900">{t.tools}</p>
            <p className="whitespace-pre-line text-sm leading-relaxed text-amber-900/90">{tools}</p>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {program.sessions.map((session) => {
          const log = sorted.find((l) => l.session_number === session.number);
          if (!log) return null;
          return (
            <Card key={session.number} className="border border-gray-200 shadow-sm">
              <CardContent className="space-y-3 p-4">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-green-100 text-xs font-bold text-green-700">
                    ✓
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-900">
                      {language === "fr" ? `Jour ${session.number}` : `Day ${session.number}`} ·{" "}
                      {session[`title_${language}`] || session.title_fr}
                    </p>
                    {log.completed_at && (
                      <p className="text-[11px] text-gray-500">
                        {new Date(log.completed_at).toLocaleDateString(language === "fr" ? "fr-FR" : "en-CA")}
                      </p>
                    )}
                  </div>
                </div>
                <DayAnswers session={session} log={log} language={language} t={t} />
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="space-y-3 pt-1">
        <Button variant="outline" onClick={onReview} className="w-full min-h-[52px] border-gray-300">
          {t.review}
        </Button>
        <RestartButton language={language} onRestart={onRestart} className="w-full" />
      </div>
    </div>
  );
}