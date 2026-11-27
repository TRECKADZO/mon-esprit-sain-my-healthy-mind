import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronRight, Lock, PlayCircle, Trophy } from "lucide-react";
import RestartButton from "@/components/anxiety/RestartButton";

const T = {
  fr: {
    progress: "jours terminés",
    resume: "Reprendre le jour",
    days: "Les 7 jours",
    done: "Terminé",
    today: "À faire",
    locked: "À débloquer",
    recap: "Voir mon bilan",
    restartHint: "Vous pouvez revenir sur un jour déjà fait pour relire vos notes."
  },
  en: {
    progress: "days completed",
    resume: "Resume day",
    days: "The 7 days",
    done: "Done",
    today: "To do",
    locked: "Locked",
    recap: "See my review",
    restartHint: "You can reopen a completed day to read your notes again."
  }
};

export default function DayList({
  program,
  language,
  completedDays = [],
  unlockedDay = 1,
  onOpenDay,
  onRestart,
  onShowRecap,
  completed = false
}) {
  const t = T[language] || T.fr;
  const doneCount = completedDays.length;
  const percent = Math.round((doneCount / program.total_sessions) * 100);

  return (
    <div className="space-y-5">
      <Card className="border-none bg-white shadow-sm">
        <CardContent className="p-5 space-y-3">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {doneCount}
                <span className="text-base font-medium text-gray-500"> / {program.total_sessions}</span>
              </p>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{t.progress}</p>
            </div>
            <p className="text-sm font-semibold text-amber-700">{percent}%</p>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all"
              style={{ width: `${percent}%` }}
            />
          </div>
          {!completed && (
            <Button
              onClick={() => onOpenDay(unlockedDay)}
              className="w-full min-h-[52px] bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold"
            >
              <PlayCircle className="w-5 h-5 mr-2" />
              {t.resume} {unlockedDay}
            </Button>
          )}
          {completed && (
            <Button
              onClick={onShowRecap}
              className="w-full min-h-[52px] bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold"
            >
              <Trophy className="w-5 h-5 mr-2" />
              {t.recap}
            </Button>
          )}
        </CardContent>
      </Card>

      <div className="space-y-2.5">
        <h2 className="px-1 text-sm font-bold uppercase tracking-wide text-gray-500">{t.days}</h2>
        {program.sessions.map((session) => {
          const isDone = completedDays.includes(session.number);
          const isOpen = session.number <= unlockedDay;
          const isCurrent = !completed && session.number === unlockedDay;

          return (
            <button
              key={session.number}
              type="button"
              disabled={!isOpen}
              onClick={() => isOpen && onOpenDay(session.number)}
              className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition-colors ${
                isDone
                  ? "border-green-200 bg-green-50"
                  : isCurrent
                    ? "border-amber-300 bg-amber-50 shadow-sm"
                    : isOpen
                      ? "border-gray-200 bg-white"
                      : "border-gray-200 bg-gray-50 opacity-60"
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                  isDone
                    ? "bg-green-500 text-white"
                    : isCurrent
                      ? "bg-gradient-to-br from-amber-500 to-orange-600 text-white"
                      : "bg-gray-200 text-gray-500"
                }`}
              >
                {isDone ? "✓" : session.number}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-gray-900">
                  {session[`title_${language}`] || session.title_fr}
                </p>
                <p className="mt-0.5 text-xs text-gray-500">
                  {session.duration_min} min ·{" "}
                  {isDone ? t.done : isOpen ? t.today : t.locked}
                </p>
              </div>
              {isOpen ? (
                <ChevronRight className="h-4 w-4 shrink-0 text-gray-400" />
              ) : (
                <Lock className="h-4 w-4 shrink-0 text-gray-400" />
              )}
            </button>
          );
        })}
      </div>

      <p className="px-1 text-xs text-gray-500">{t.restartHint}</p>

      <div className="space-y-3 pt-1">
        {completed && (
          <button
            type="button"
            onClick={onShowRecap}
            className="w-full rounded-xl border border-amber-300 bg-white px-4 py-3 text-sm font-semibold text-amber-700"
          >
            {t.recap}
          </button>
        )}
        <RestartButton language={language} onRestart={onRestart} className="w-full" />
      </div>
    </div>
  );
}