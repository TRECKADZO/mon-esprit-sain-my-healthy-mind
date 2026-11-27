import React, { useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import SessionPlayer from "@/components/who/SessionPlayer";
import JourneyIntro from "@/components/anxiety/JourneyIntro";
import DayList from "@/components/anxiety/DayList";
import JourneyRecap from "@/components/anxiety/JourneyRecap";

/**
 * Moteur commun des parcours guidés de 7 jours (anxiété, pensées négatives…).
 * Le contenu et les couleurs viennent de la définition du parcours.
 */
export default function JourneyRunner({ program }) {
  const [user, setUser] = useState(null);
  const [language, setLanguage] = useState("fr");
  const [view, setView] = useState("intro");
  const [activeDay, setActiveDay] = useState(1);
  const [starting, setStarting] = useState(false);
  const initialised = useRef(false);

  const programKey = program.key;
  const totalSessions = program.total_sessions;

  useEffect(() => {
    base44.auth.me().then(setUser).catch(console.error);
    base44.entities.UserSettings.list()
      .then((s) => { if (s?.[0]?.language) setLanguage(s[0].language); })
      .catch(console.error);
  }, []);

  const {
    data: enrollment = null,
    refetch: refetchEnrollment,
    isLoading: loadingEnrollment,
    isFetched: enrollmentFetched
  } = useQuery({
    queryKey: ["journeyEnrollment", programKey, user?.email],
    queryFn: async () => {
      const rows = await base44.entities.UserProgramEnrollment.filter({
        user_email: user.email,
        program_key: programKey
      });
      return rows[0] || null;
    },
    enabled: !!user?.email
  });

  const { data: logs = [], refetch: refetchLogs } = useQuery({
    queryKey: ["journeyLogs", programKey, user?.email],
    queryFn: () => base44.entities.ProgramSessionLog.filter({
      user_email: user.email,
      program_key: programKey
    }),
    enabled: !!user?.email
  });

  // Première ouverture : parcours déjà commencé ou non
  useEffect(() => {
    if (initialised.current || !enrollmentFetched || !user) return;
    initialised.current = true;
    setView(enrollment ? "days" : "intro");
  }, [enrollmentFetched, enrollment, user]);

  const completedDays = logs
    .filter((l) => l.status === "completed")
    .map((l) => l.session_number);
  const maxDone = completedDays.length ? Math.max(...completedDays) : 0;
  const unlockedDay = Math.min(Math.max(enrollment?.current_session || 1, maxDone + 1), totalSessions);
  const completed = enrollment?.status === "completed" || completedDays.length >= totalSessions;

  const startJourney = async () => {
    if (!user?.email || starting) return;
    setStarting(true);
    try {
      await base44.entities.UserProgramEnrollment.create({
        user_email: user.email,
        program_key: programKey,
        current_session: 1,
        total_sessions: totalSessions,
        status: "active",
        enrolled_date: new Date().toISOString().split("T")[0],
        completion_percentage: 0,
        streak_days: 0
      });
      await refetchEnrollment();
      setActiveDay(1);
      setView("session");
    } finally {
      setStarting(false);
    }
  };

  const openDay = (day) => {
    setActiveDay(day);
    setView("session");
  };

  const handleSessionComplete = async (sessionNumber, result, goNext) => {
    const finished = result?.enrollment?.status === "completed";
    await Promise.all([refetchLogs(), refetchEnrollment()]);
    if (finished) {
      setView("recap");
    } else if (goNext && sessionNumber < totalSessions) {
      setActiveDay(sessionNumber + 1);
      setView("session");
    } else {
      setView("days");
    }
  };

  const restartJourney = async () => {
    if (!user?.email) return;
    await base44.entities.ProgramSessionLog.deleteMany({
      program_key: programKey,
      user_email: user.email
    });
    if (enrollment?.id) {
      await base44.entities.UserProgramEnrollment.update(enrollment.id, {
        current_session: 1,
        completion_percentage: 0,
        status: "active",
        streak_days: 0,
        completed_date: null
      });
    }
    await Promise.all([refetchLogs(), refetchEnrollment()]);
    setActiveDay(1);
    setView("days");
  };

  if (!user || loadingEnrollment) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" />
      </div>
    );
  }

  const session = program.sessions.find((s) => s.number === activeDay);
  const title = program[`title_${language}`] || program.title_fr;

  return (
    <div className={`min-h-screen w-full overflow-x-hidden bg-gradient-to-br ${program.theme.page}`}>
      <div className="mx-auto w-full max-w-lg px-4 py-5 pb-28">
        {view !== "intro" && (
          <div className="mb-4 flex items-center gap-3">
            {view === "days" ? (
              <Link
                to={createPageUrl("Dashboard")}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm"
                aria-label={language === "fr" ? "Tableau de bord" : "Dashboard"}
              >
                <ArrowLeft className="h-4 w-4 text-gray-700" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (view === "session") {
                    refetchLogs();
                    refetchEnrollment();
                  }
                  setView("days");
                }}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm"
                aria-label={language === "fr" ? "Retour" : "Back"}
              >
                <ArrowLeft className="h-4 w-4 text-gray-700" />
              </button>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-gray-900">{title}</p>
              <p className="text-xs text-gray-500">
                {language === "fr" ? "Parcours de 7 jours" : "7-day journey"}
              </p>
            </div>
          </div>
        )}

        {view === "intro" && (
          <>
            <Link
              to={createPageUrl("Dashboard")}
              className="mb-4 inline-flex items-center gap-1.5 text-sm text-gray-500"
            >
              <ArrowLeft className="h-4 w-4" />
              {language === "fr" ? "Tableau de bord" : "Dashboard"}
            </Link>
            <JourneyIntro
              program={program}
              language={language}
              onStart={startJourney}
              starting={starting}
            />
          </>
        )}

        {view === "days" && (
          <DayList
            program={program}
            language={language}
            completedDays={completedDays}
            unlockedDay={unlockedDay}
            completed={completed}
            onOpenDay={openDay}
            onRestart={restartJourney}
            onShowRecap={() => setView("recap")}
          />
        )}

        {view === "session" && session && (
          <SessionPlayer
            key={`${programKey}-${activeDay}`}
            session={session}
            programKey={programKey}
            enrollmentId={enrollment?.id}
            totalSessions={totalSessions}
            unit="jour"
            language={language}
            onSessionComplete={handleSessionComplete}
          />
        )}

        {view === "recap" && (
          <JourneyRecap
            program={program}
            language={language}
            logs={logs}
            onReview={() => setView("days")}
            onRestart={restartJourney}
          />
        )}
      </div>
    </div>
  );
}