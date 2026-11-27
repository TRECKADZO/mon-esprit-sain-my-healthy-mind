import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Shield, BookOpen, ChevronRight, Award, Lock, PlayCircle, Bell } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import TriageWizard from "@/components/who/TriageWizard";
import ProgramCard from "@/components/who/ProgramCard";
import SessionPlayer from "@/components/who/SessionPlayer";
import ProgressDashboard from "@/components/who/ProgressDashboard";
import ProgramResults from "@/components/who/ProgramResults";
import { PatientSupportView } from "@/components/who/ProfessionalSupportPanel";
import { PROGRAMS_META } from "@/lib/whoPrograms";

export default function WHOPrograms() {
  const [user, setUser] = useState(null);
  const [language, setLanguage] = useState("fr");

  // URL params
  const params = new URLSearchParams(window.location.search);
  const programKeyParam = params.get("program");
  const sessionParam = parseInt(params.get("session") || "0");

  const [view, setView] = useState(
    programKeyParam && sessionParam ? "session" : programKeyParam ? "program" : "home"
  );
  const [activeProgram, setActiveProgram] = useState(programKeyParam || null);
  const [activeSession, setActiveSession] = useState(sessionParam || null);
  const [showTriage, setShowTriage] = useState(false);
  const [programTab, setProgramTab] = useState("sessions");
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(u => {
      setUser(u);
    }).catch(console.error);
    base44.entities.UserSettings.list().then(s => {
      if (s?.[0]?.language) setLanguage(s[0].language);
    }).catch(console.error);
  }, []);

  // ── All hooks must be at the top level, before any early returns ──

  const { data: enrollments = [], refetch: refetchEnrollments, isLoading: enrollmentsLoading } = useQuery({
    queryKey: ["programEnrollments", user?.email],
    queryFn: () => base44.entities.UserProgramEnrollment.list("-enrolled_date"),
    enabled: !!user
  });

  const { data: sessionLogs = [], refetch: refetchLogs, isLoading: logsLoading } = useQuery({
    queryKey: ["sessionLogs", user?.email],
    queryFn: () => base44.entities.ProgramSessionLog.list("-completed_at"),
    enabled: !!user
  });

  const { data: lastTriage } = useQuery({
    queryKey: ["lastTriage", user?.email],
    queryFn: async () => {
      const all = await base44.entities.TriageAssessment.list("-assessed_at", 1);
      return all[0] || null;
    },
    enabled: !!user
  });

  const { data: unreadNotes = [] } = useQuery({
    queryKey: ["unreadNotes", user?.email],
    queryFn: () => base44.entities.ProfessionalSupportNote.filter({ patient_email: user.email }),
    enabled: !!user?.email,
    select: (notes) => notes.filter(n => !n.read_at && n.is_visible_to_patient)
  });

  // Derived values — computed after all hooks
  const getEnrollment = (key) => enrollments.find(e => e.program_key === key);
  const getSessionLogs = (key) => sessionLogs.filter(l => l.program_key === key);
  // Séances réellement terminées : une seule ligne comptée par numéro de séance
  const countCompleted = (logs) =>
    new Set(logs.filter(l => l.status === "completed").map(l => l.session_number)).size;
  const activeEnrollment = enrollments.find(e => e.status === "active" && PROGRAMS_META[e.program_key]);
  const activeEnrollmentProgram = activeEnrollment ? PROGRAMS_META[activeEnrollment.program_key] : null;

  const handleTriageComplete = () => {
    setShowTriage(false);
    setView("home");
  };

  const handleStartProgram = async (programKey) => {
    const existing = getEnrollment(programKey);
    if (existing) {
      setActiveProgram(programKey);
      setActiveSession(existing.current_session);
      setView("session");
      return;
    }
    try {
      const program = PROGRAMS_META[programKey];
      const created = await base44.entities.UserProgramEnrollment.create({
        user_email: user.email,
        program_key: programKey,
        current_session: 1,
        total_sessions: program.total_sessions,
        status: "active",
        enrolled_date: new Date().toISOString().split("T")[0],
        triage_score: lastTriage?.total_score,
        triage_severity: lastTriage?.severity,
        completion_percentage: 0,
        streak_days: 0
      });
      queryClient.setQueryData(["programEnrollments", user?.email], (old = []) =>
        Array.isArray(old) ? [created, ...old] : [created]
      );
      await refetchEnrollments();
      setActiveProgram(programKey);
      setActiveSession(1);
      setView("session");
    } catch (e) {
      console.error(e);
    }
  };

  // Met à jour l'affichage immédiatement (séance cochée, % et déblocage)
  // puis resynchronise avec le serveur.
  const handleSessionComplete = (sessionNumber, result, goNext) => {
    if (result?.log) {
      queryClient.setQueryData(["sessionLogs", user?.email], (old = []) => {
        const list = Array.isArray(old) ? old : [];
        const others = list.filter(
          (l) => !(l.program_key === result.log.program_key && l.session_number === result.log.session_number)
        );
        return [result.log, ...others];
      });
    }
    if (result?.enrollment) {
      queryClient.setQueryData(["programEnrollments", user?.email], (old = []) => {
        const list = Array.isArray(old) ? old : [];
        const index = list.findIndex((e) => e.id === result.enrollment.id);
        if (index === -1) return [result.enrollment, ...list];
        const copy = [...list];
        copy[index] = result.enrollment;
        return copy;
      });
    }

    const program = PROGRAMS_META[activeProgram];
    const finished = result?.enrollment?.status === "completed";
    const next = sessionNumber + 1;
    if (finished) {
      setProgramTab("results");
      setView("program");
    } else if (goNext && program && next <= program.total_sessions) {
      setActiveSession(next);
      setView("session");
    } else {
      setView("program");
    }

    refetchEnrollments();
    refetchLogs();
  };

  // Retour au programme en rafraîchissant toujours la progression
  const backToProgram = () => {
    refetchEnrollments();
    refetchLogs();
    setView("program");
  };

  // Rafraîchit la progression à chaque ouverture de la vue programme
  useEffect(() => {
    if (user && (view === "program" || view === "home")) {
      refetchEnrollments();
      refetchLogs();
    }
  }, [view, activeProgram, user?.email]);

  // ----- VIEWS (early returns after all hooks) -----

  // Restrict to patients & employees only
  if (user && user.profile_type && user.profile_type !== "patient" && user.profile_type !== "employee") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-50 to-purple-50 flex items-center justify-center p-6">
        <div className="text-center space-y-4 max-w-sm">
          <div className="w-16 h-16 bg-violet-100 rounded-2xl flex items-center justify-center mx-auto">
            <Lock className="w-8 h-8 text-violet-500" />
          </div>
          <h2 className="text-xl font-bold text-gray-800">
            {language === "fr" ? "Réservé aux patients" : "Patients only"}
          </h2>
          <p className="text-sm text-gray-500">
            {language === "fr"
              ? "Les programmes OMS sont conçus pour les patients. En tant que professionnel, vous pouvez accompagner vos patients depuis votre tableau de bord."
              : "WHO programmes are designed for patients. As a professional, you can support your patients from your dashboard."}
          </p>
          <Link to={createPageUrl("Dashboard")}>
            <button className="mt-2 px-6 py-2 bg-violet-600 text-white rounded-xl text-sm font-medium hover:bg-violet-700 transition-colors">
              {language === "fr" ? "Retour au tableau de bord" : "Back to dashboard"}
            </button>
          </Link>
        </div>
      </div>
    );
  }

  if (showTriage) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-50 to-purple-50">
        <div className="max-w-lg mx-auto px-4 py-8">
          <button onClick={() => setShowTriage(false)} className="flex items-center gap-2 text-sm text-gray-500 mb-6 hover:text-gray-700">
            <ArrowLeft className="w-4 h-4" /> {language === "fr" ? "Retour" : "Back"}
          </button>
          <TriageWizard language={language} onComplete={handleTriageComplete} />
        </div>
      </div>
    );
  }

  if (view === "session" && activeProgram && activeSession) {
    const program = PROGRAMS_META[activeProgram];
    const session = program.sessions.find(s => s.number === activeSession);
    const enrollment = getEnrollment(activeProgram);

    if (!user || enrollmentsLoading || logsLoading) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-violet-50 to-purple-50 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin" />
        </div>
      );
    }

    const logs = getSessionLogs(activeProgram);
    const completedMax = logs.reduce((max, l) => (l.status === "completed" && l.session_number > max ? l.session_number : max), 0);
    const unlockedSession = Math.max(enrollment?.current_session || 1, completedMax + 1);

    if (!session || activeSession > unlockedSession) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-violet-50 to-purple-50 flex items-center justify-center p-6">
          <div className="text-center space-y-4 max-w-sm">
            <div className="w-16 h-16 bg-violet-100 rounded-2xl flex items-center justify-center mx-auto">
              <Lock className="w-8 h-8 text-violet-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-800">
              {language === "fr" ? "Séance verrouillée" : "Session locked"}
            </h2>
            <p className="text-sm text-gray-500">
              {language === "fr"
                ? `Terminez la séance ${unlockedSession} pour débloquer celle-ci.`
                : `Complete session ${unlockedSession} to unlock this one.`}
            </p>
            <button
              onClick={backToProgram}
              className="mt-2 px-6 py-2 bg-violet-600 text-white rounded-xl text-sm font-medium hover:bg-violet-700 transition-colors"
            >
              {language === "fr" ? "Voir les séances" : "View sessions"}
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-50 to-purple-50">
        <div className="max-w-lg mx-auto px-4 py-6">
          <div className={`h-2 rounded-full bg-gradient-to-r ${program.color} mb-6`} style={{ width: `${(activeSession / program.total_sessions) * 100}%` }} />
          <button onClick={backToProgram} className="flex items-center gap-2 text-sm text-gray-500 mb-6 hover:text-gray-700">
            <ArrowLeft className="w-4 h-4" /> {program[`title_${language}`]}
          </button>
          <SessionPlayer
            key={`${activeProgram}-${activeSession}`}
            session={session}
            programKey={activeProgram}
            enrollmentId={enrollment?.id}
            totalSessions={program.total_sessions}
            language={language}
            onSessionComplete={handleSessionComplete}
          />
          {enrollment?.id && (
            <div className="mt-8">
              <PatientSupportView enrollmentId={enrollment.id} language={language} />
            </div>
          )}
        </div>
      </div>
    );
  }

  if (view === "program" && activeProgram) {
    const program = PROGRAMS_META[activeProgram];
    const enrollment = getEnrollment(activeProgram);
    const logs = getSessionLogs(activeProgram);
    const completedMax = logs.reduce((max, l) => (l.status === "completed" && l.session_number > max ? l.session_number : max), 0);
    const unlockedSession = Math.max(enrollment?.current_session || 1, completedMax + 1);

    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-50 to-purple-50">
        <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
          <button onClick={() => setView("home")} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700">
            <ArrowLeft className="w-4 h-4" /> {language === "fr" ? "Tous les programmes" : "All programmes"}
          </button>

          <div className={`bg-gradient-to-r ${program.color} p-6 rounded-2xl text-white`}>
            <p className="text-4xl mb-2">{program.icon}</p>
            <h1 className="text-2xl font-bold">{program[`title_${language}`]}</h1>
            <p className="text-white/80 text-sm">{program[`subtitle_${language}`]}</p>
            <Badge className="mt-2 bg-white/20 text-white border-white/30">OMS validé ✓</Badge>
          </div>

          <div className="flex gap-1 p-1 bg-white rounded-xl shadow-sm">
            {[
              { id: "sessions", label: language === "fr" ? "Séances" : "Sessions" },
              { id: "results", label: language === "fr" ? "Résultats" : "Results" }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setProgramTab(tab.id)}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  programTab === tab.id
                    ? `bg-gradient-to-r ${program.color} text-white shadow-sm`
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {programTab === "results" ? (
            <ProgramResults
              enrollment={enrollment}
              sessionLogs={logs}
              program={program}
              language={language}
            />
          ) : (
            <>
          {enrollment && <ProgressDashboard enrollment={enrollment} sessionLogs={logs} language={language} />}

          {enrollment && enrollment.status !== "completed" && (
            <Button
              onClick={() => {
                setActiveSession(unlockedSession);
                setView("session");
              }}
              className={`w-full bg-gradient-to-r ${program.color} text-white`}
            >
              <PlayCircle className="w-4 h-4 mr-2" />
              {language === "fr" ? `Continuer la séance ${unlockedSession}` : `Continue session ${unlockedSession}`}
            </Button>
          )}

          <div className="space-y-3">
            <h2 className="font-bold text-gray-800">{language === "fr" ? "Sessions du programme" : "Programme sessions"}</h2>
            {program.sessions.map((session) => {
              const log = logs.find(l => l.session_number === session.number);
              const currentSess = unlockedSession;
              const isCompleted = !!log && log.status === "completed";
              const isCurrent = session.number === currentSess;
              const isLocked = session.number > currentSess;

              return (
                <motion.div key={session.number} whileTap={{ scale: 0.98 }}>
                  <Card
                    className={`border-2 cursor-pointer transition-all ${
                      isCompleted ? "border-green-300 bg-green-50"
                      : isCurrent ? "border-purple-400 bg-purple-50 shadow-md"
                      : isLocked ? "border-gray-200 bg-gray-50 opacity-60"
                      : "border-gray-200"
                    }`}
                    onClick={() => {
                      if (!isLocked) {
                        setActiveSession(session.number);
                        setView("session");
                      }
                    }}
                  >
                    <CardContent className="p-4 flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                        isCompleted ? "bg-green-500 text-white"
                        : isCurrent ? `bg-gradient-to-br ${program.color} text-white`
                        : "bg-gray-200 text-gray-500"
                      }`}>
                        {isCompleted ? "✓" : session.number}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-800 text-sm truncate">{session[`title_${language}`] || session.title_fr}</p>
                        <p className="text-xs text-gray-500">
                          {session.duration_min} {language === "fr" ? "min" : "min"}
                          {isCompleted && log?.mood_before && log?.mood_after && ` · ${language === "fr" ? "Humeur" : "Mood"}: ${log.mood_before}→${log.mood_after}`}
                        </p>
                      </div>
                      {!isLocked && <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0" />}
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
            </>
          )}

          {enrollment?.id && (
            <PatientSupportView enrollmentId={enrollment.id} language={language} />
          )}
        </div>
      </div>
    );
  }

  // HOME view
  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-blue-50">
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">

        {/* Header */}
        <div className="flex items-center gap-3 mb-2">
          <Link to={createPageUrl("Dashboard")}>
            <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-white shadow-sm hover:shadow-md transition-shadow">
              <ArrowLeft className="w-4 h-4 text-gray-600" />
            </button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {language === "fr" ? "Programmes OMS" : "WHO Programmes"}
            </h1>
            <p className="text-sm text-gray-500">
              {language === "fr" ? "Interventions psychologiques validées" : "Validated psychological interventions"}
            </p>
          </div>
        </div>

        {/* ── RESUME BANNER ── */}
        {activeEnrollment && activeEnrollmentProgram && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`bg-gradient-to-r ${activeEnrollmentProgram.color} rounded-2xl p-5 text-white shadow-lg`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-white/70 text-xs font-medium uppercase tracking-wide mb-1">
                  {language === "fr" ? "En cours" : "In progress"}
                </p>
                <p className="font-bold text-lg leading-tight truncate">
                  {activeEnrollmentProgram[`title_${language}`]}
                </p>
                <p className="text-white/80 text-sm mt-1">
                  {countCompleted(getSessionLogs(activeEnrollment.program_key))} / {activeEnrollment.total_sessions}{" "}
                  {language === "fr" ? "séances" : "sessions"}
                  {" · "}{Math.round(activeEnrollment.completion_percentage || 0)}% {language === "fr" ? "complété" : "completed"}
                </p>
                <div className="mt-2 h-1.5 bg-white/30 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-white rounded-full"
                    style={{ width: `${activeEnrollment.completion_percentage || 0}%` }}
                  />
                </div>
              </div>
              <button
                onClick={() => {
                  setActiveProgram(activeEnrollment.program_key);
                  if (activeEnrollment.status === "completed") {
                    setProgramTab("results");
                    setView("program");
                  } else {
                    setActiveSession(activeEnrollment.current_session);
                    setView("session");
                  }
                }}
                className="flex-shrink-0 flex items-center gap-2 bg-white/20 hover:bg-white/30 transition-colors px-4 py-2.5 rounded-xl font-semibold text-sm"
              >
                <PlayCircle className="w-5 h-5" />
                {activeEnrollment.status === "completed"
                  ? (language === "fr" ? "Résultats" : "Results")
                  : (language === "fr" ? "Reprendre" : "Resume")}
              </button>
            </div>
          </motion.div>
        )}

        {/* ── UNREAD NOTES BANNER ── */}
        {unreadNotes.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3"
          >
            <Bell className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-800 text-sm">
                {unreadNotes.length === 1
                  ? (language === "fr" ? "1 message de votre professionnel de soutien" : "1 message from your support professional")
                  : (language === "fr" ? `${unreadNotes.length} messages de votre professionnel de soutien` : `${unreadNotes.length} messages from your support professional`)}
              </p>
              <p className="text-amber-700 text-xs mt-0.5 line-clamp-1">{unreadNotes[0].content}</p>
              <button
                onClick={() => {
                  const rel = enrollments.find(e => e.id === unreadNotes[0].enrollment_id);
                  if (rel) {
                    setActiveProgram(rel.program_key);
                    setView("program");
                  }
                }}
                className="mt-2 text-xs font-medium text-amber-800 underline"
              >
                {language === "fr" ? "Voir les messages" : "View messages"}
              </button>
            </div>
          </motion.div>
        )}

        {/* WHO badge */}
        <Card className="border-none bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
          <CardContent className="p-4 flex items-start gap-3">
            <Shield className="w-8 h-8 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm">
                {language === "fr" ? "Interventions psychologiques OMS" : "WHO Psychological Interventions"}
              </p>
              <p className="text-white/80 text-xs mt-1">
                {language === "fr"
                  ? "Ces programmes sont basés sur des données probantes et validés par des essais cliniques randomisés. Ils sont recommandés par l'Organisation Mondiale de la Santé."
                  : "These programmes are evidence-based and validated by randomized controlled trials. They are recommended by the World Health Organization."}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Triage section */}
        <Card className="border-2 border-violet-200 bg-white">
          <CardContent className="p-5 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-violet-100 rounded-lg flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-violet-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-800 text-sm">
                  {language === "fr" ? "Triage intelligent" : "Smart Triage"}
                </p>
                <p className="text-xs text-gray-500">PHQ-4 · 2 {language === "fr" ? "minutes" : "minutes"}</p>
              </div>
              {lastTriage && (
                <Badge className="ml-auto bg-violet-100 text-violet-700 text-xs">
                  {language === "fr" ? `Fait le ${new Date(lastTriage.assessed_at).toLocaleDateString("fr-FR")}` : `Done ${new Date(lastTriage.assessed_at).toLocaleDateString("en-CA")}`}
                </Badge>
              )}
            </div>

            {lastTriage && (
              <div className="p-3 bg-violet-50 rounded-lg">
                <p className="text-xs text-violet-700 font-medium">
                  {language === "fr" ? "Dernier résultat : " : "Last result: "}
                  <span className="font-bold">
                    {language === "fr"
                      ? { minimal: "Minimal", mild: "Léger", moderate: "Modéré", severe: "Sévère" }[lastTriage.severity]
                      : lastTriage.severity.charAt(0).toUpperCase() + lastTriage.severity.slice(1)}
                  </span>
                  {" · "}{language === "fr" ? "Score" : "Score"}: {lastTriage.total_score}/12
                </p>
                {lastTriage.recommended_program && lastTriage.recommended_program !== "none" && (
                  <p className="text-xs text-violet-600 mt-1">
                    {language === "fr" ? "Recommandé : " : "Recommended: "}
                    {lastTriage.recommended_program === "step_by_step" ? "Step-by-Step"
                    : lastTriage.recommended_program === "doing_what_matters" ? "Faire ce qui compte"
                    : lastTriage.recommended_program === "both" ? (language === "fr" ? "Les deux" : "Both")
                    : language === "fr" ? "Soutien professionnel" : "Professional support"}
                  </p>
                )}
              </div>
            )}

            <Button
              onClick={() => setShowTriage(true)}
              variant="outline"
              className="w-full border-violet-300 text-violet-700 hover:bg-violet-50"
            >
              {lastTriage ? (language === "fr" ? "Refaire l'évaluation" : "Redo assessment") : (language === "fr" ? "Faire l'évaluation rapide" : "Take quick assessment")}
            </Button>
          </CardContent>
        </Card>

        {/* Programs */}
        <div className="space-y-4">
          <h2 className="font-bold text-gray-800">
            {language === "fr" ? "Programmes disponibles" : "Available programmes"}
          </h2>
          {Object.values(PROGRAMS_META).map(program => {
            const enrollment = getEnrollment(program.key);
            return (
              <div key={program.key}>
                <ProgramCard
                  program={program}
                  enrollment={enrollment}
                  language={language}
                  completedCount={countCompleted(getSessionLogs(program.key))}
                />
                {enrollment && (
                  <div className="flex gap-2 mt-2">
                    <Button
                      className={`flex-1 bg-gradient-to-r ${program.color} text-white`}
                      onClick={() => {
                        setActiveProgram(program.key);
                        setProgramTab("sessions");
                        setView("program");
                      }}
                    >
                      {language === "fr" ? "Ma progression" : "My progress"}
                    </Button>
                    {getSessionLogs(program.key).length > 0 && (
                      <Button
                        variant="outline"
                        className="flex-1 border-violet-300 text-violet-700 hover:bg-violet-50"
                        onClick={() => {
                          setActiveProgram(program.key);
                          setProgramTab("results");
                          setView("program");
                        }}
                      >
                        {language === "fr" ? "Résultats" : "Results"}
                      </Button>
                    )}
                  </div>
                )}
                {!enrollment && (
                  <Button
                    variant="outline"
                    className="w-full mt-2"
                    onClick={() => handleStartProgram(program.key)}
                  >
                    {language === "fr" ? "Commencer ce programme" : "Start this programme"}
                  </Button>
                )}
              </div>
            );
          })}
        </div>

        {/* Info footer */}
        <Card className="border-none bg-gray-50">
          <CardContent className="p-4 text-center">
            <Award className="w-6 h-6 text-gray-400 mx-auto mb-2" />
            <p className="text-xs text-gray-500">
              {language === "fr"
                ? "Ces programmes ne remplacent pas un suivi professionnel. En cas de détresse sévère, consultez un spécialiste de santé mentale."
                : "These programmes do not replace professional care. In case of severe distress, consult a mental health specialist."}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}