import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { base44 } from "@/api/base44Client";
import { CheckCircle, ArrowRight, ChevronLeft, BookOpen, Wind, Brain, Calendar, Lightbulb, Heart, Mic, Headphones, Activity } from "lucide-react";
import TimedGuide from "@/components/guided/TimedGuide";

const EXERCISE_ICONS = {
  breathing: Wind,
  reflection: BookOpen,
  cognitive: Brain,
  planning: Calendar,
  activity_planning: Calendar,
  scheduling: Calendar,
  behavioral: Heart,
  grounding: Lightbulb,
  visualization: Lightbulb,
  mindfulness: Heart,
  timed_guide: Headphones,
  scale: Activity,
};

function StepHeader({ step, sessionNumber, totalSessions, language, onBack, unit = "session" }) {
  const labels = language === "fr" ? ["Humeur", "Exercices", "Bilan"] : ["Mood", "Exercises", "Review"];
  const unitLabel = unit === "jour"
    ? (language === "fr" ? "Jour" : "Day")
    : (language === "fr" ? "Séance" : "Session");
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wide text-purple-600">
          {unitLabel} {sessionNumber}/{totalSessions}
        </p>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            {language === "fr" ? "Précédent" : "Back"}
          </button>
        )}
      </div>
      <div className="flex gap-2">
        {labels.map((label, i) => (
          <div key={label} className="flex-1">
            <div className={`h-1.5 rounded-full ${i < step ? "bg-gradient-to-r from-violet-500 to-purple-600" : "bg-gray-200"}`} />
            <p className={`mt-1 text-xs font-medium ${i === step - 1 ? "text-purple-700" : "text-gray-400"}`}>{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function BreathingTimer({ duration = 180, language }) {
  const [timeLeft, setTimeLeft] = useState(duration);
  const [phase, setPhase] = useState("inhale"); // inhale | hold | exhale
  const [active, setActive] = useState(false);
  const intervalRef = useRef(null);
  const phaseRef = useRef({ phase: "inhale", count: 0 });

  useEffect(() => {
    if (!active) return;
    intervalRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(intervalRef.current); setActive(false); return 0; }
        return t - 1;
      });
      phaseRef.current.count++;
      const c = phaseRef.current.count % 12;
      if (c < 4) setPhase("inhale");
      else if (c < 6) setPhase("hold");
      else setPhase("exhale");
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [active]);

  const phaseText = {
    fr: { inhale: "Inspirez...", hold: "Retenez...", exhale: "Expirez..." },
    en: { inhale: "Breathe in...", hold: "Hold...", exhale: "Breathe out..." }
  }[language] || { inhale: "Inspirez...", hold: "Retenez...", exhale: "Expirez..." };

  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;

  return (
    <div className="text-center space-y-4 py-4">
      <div className="relative w-24 h-24 mx-auto">
        <motion.div
          className="absolute inset-0 rounded-full bg-gradient-to-br from-blue-400 to-teal-500 opacity-20"
          animate={{ scale: active ? (phase === "inhale" ? [1, 1.5] : phase === "exhale" ? [1.5, 1] : 1.5) : 1 }}
          transition={{ duration: phase === "hold" ? 0 : 2, ease: "easeInOut", repeat: active ? Infinity : 0 }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <Wind className="w-10 h-10 text-blue-500" />
        </div>
      </div>
      {active && <p className="text-lg font-semibold text-blue-700">{phaseText[phase]}</p>}
      <p className="text-2xl font-mono text-gray-800">{mins}:{secs.toString().padStart(2, "0")}</p>
      <Button
        onClick={() => { setActive(!active); if (!active && timeLeft === 0) setTimeLeft(duration); }}
        variant={active ? "outline" : "default"}
        className={!active ? "bg-blue-500 hover:bg-blue-600 text-white" : ""}
      >
        {active ? (language === "fr" ? "Pause" : "Pause") : timeLeft < duration ? (language === "fr" ? "Reprendre" : "Resume") : (language === "fr" ? "Commencer" : "Start")}
      </Button>
    </div>
  );
}

function ExerciseCard({ exercise, language, onComplete, completed }) {
  const [text, setText] = useState("");
  const [rating, setRating] = useState(null);
  const [done, setDone] = useState(completed);
  const Icon = EXERCISE_ICONS[exercise.type] || BookOpen;

  const handleComplete = (answer) => {
    if (done) return;
    let payload = answer !== undefined ? answer : text;
    if (exercise.type === "scale" && rating) {
      payload = `${rating}/10${text ? ` — ${text}` : ""}`;
    }
    setDone(true);
    onComplete(exercise.id, payload);
  };

  return (
    <Card className={`border-2 transition-all ${done ? "border-green-300 bg-green-50" : "border-gray-200"}`}>
      <CardContent className="p-5 space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${done ? "bg-green-500" : "bg-gray-100"}`}>
              {done ? <CheckCircle className="w-5 h-5 text-white" /> : <Icon className="w-5 h-5 text-gray-600" />}
            </div>
            <h4 className="font-semibold text-gray-800">{exercise[`title_${language}`] || exercise.title_fr}</h4>
          </div>
        </div>

        {exercise.type === "timed_guide" ? (
          <TimedGuide
            steps={exercise.steps || []}
            language={language}
            onFinish={() => handleComplete("")}
          />
        ) : exercise.type === "breathing" ? (
          <BreathingTimer duration={exercise.duration_seconds || 180} language={language} />
        ) : (
          <div className="space-y-3">
            {(exercise[`description_${language}`] || exercise.description_fr) && (
              <p className="text-sm text-gray-600 leading-relaxed">
                {exercise[`description_${language}`] || exercise.description_fr}
              </p>
            )}
            {exercise.type === "scale" && (
              <div className="space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                    <button
                      key={n}
                      type="button"
                      disabled={done}
                      onClick={() => setRating(n)}
                      aria-pressed={rating === n}
                      className={`h-9 w-9 rounded-full text-sm font-bold transition-all ${
                        rating === n
                          ? "bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-md scale-105"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                {(exercise[`hint_${language}`] || exercise.hint_fr) && (
                  <p className="text-xs text-gray-400">{exercise[`hint_${language}`] || exercise.hint_fr}</p>
                )}
              </div>
            )}
            {(exercise[`prompt_${language}`] || exercise.prompt_fr) && (
              <>
                <p className="text-sm font-medium text-gray-700">
                  {exercise[`prompt_${language}`] || exercise.prompt_fr}
                </p>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={language === "fr" ? "Écrivez ici..." : "Write here..."}
                  rows={3}
                  disabled={done}
                  className="w-full p-3 border border-gray-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-purple-400 bg-white"
                />
              </>
            )}
            {exercise.categories && (
              <div className="flex flex-wrap gap-2">
                {exercise.categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setText(prev => prev ? `${prev}, ${cat}` : cat)}
                    className="px-3 py-1 text-xs bg-purple-50 text-purple-700 rounded-full border border-purple-200 hover:bg-purple-100"
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {!done && exercise.type !== "timed_guide" && (
          <Button
            onClick={() => handleComplete()}
            disabled={exercise.type === "scale" && !rating}
            size="sm"
            className="w-full bg-gradient-to-r from-violet-500 to-purple-600 text-white"
          >
            <CheckCircle className="w-4 h-4 mr-2" />
            {language === "fr" ? "Marquer comme fait" : "Mark as done"}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

export default function SessionPlayer({ session, programKey, enrollmentId, language = "fr", totalSessions = 5, onSessionComplete, unit = "session" }) {
  const lastSave = useRef(null);
  const savingRef = useRef(null);
  const [finished, setFinished] = useState(false);
  const [completedExercises, setCompletedExercises] = useState([]);
  const [exerciseData, setExerciseData] = useState({});
  const [moodBefore, setMoodBefore] = useState(null);
  const [moodAfter, setMoodAfter] = useState(null);
  const [reflection, setReflection] = useState("");
  const [phase, setPhase] = useState("mood_before"); // mood_before | exercises | mood_after | complete
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [saved, setSaved] = useState(false);
  const startTime = useRef(Date.now());
  const autoSaveDone = useRef(false);

  const allDone = completedExercises.length === session.exercises.length;

  const handleExerciseDone = (id, text) => {
    setCompletedExercises(prev => [...prev, id]);
    if (text) setExerciseData(prev => ({ ...prev, [id]: text }));
  };

  // Enregistrement serveur : séance + progression + déblocage de la suivante
  // Les enregistrements sont enchaînés (jamais deux en parallèle) pour ne
  // jamais créer deux lignes pour la même séance.
  const persistSession = async (markComplete) => {
    if (savingRef.current) await savingRef.current.catch(() => {});
    const run = (async () => {
      setIsSaving(true);
      setSaveError(null);
      const duration = Math.round((Date.now() - startTime.current) / 60000);
      try {
        const res = await base44.functions.invoke("completeProgramSession", {
          program_key: programKey,
          session_number: session.number,
          session_title: session[`title_${language}`] || session.title_fr,
          duration_minutes: duration,
          exercises_completed: completedExercises,
          reflection_text: reflection,
          mood_before: moodBefore,
          mood_after: moodAfter,
          exercise_answers: exerciseData
        });
        if (res?.data?.error) throw new Error(res.data.error);

        lastSave.current = res?.data || null;
        setSaved(true);
        if (markComplete) setFinished(true);
        return true;
      } catch (e) {
        setSaveError(
          e?.response?.data?.error ||
          e?.message ||
          (language === "fr" ? "L'enregistrement a échoué. Réessayez." : "Saving failed. Please try again.")
        );
        return false;
      } finally {
        setIsSaving(false);
      }
    })();
    savingRef.current = run;
    return run;
  };

  // La progression est enregistrée dès la fin des exercices : quitter
  // la séance ensuite ne fait plus perdre la séance.
  useEffect(() => {
    if (allDone && phase === "exercises") {
      setPhase("mood_after");
    }
  }, [allDone, phase]);

  useEffect(() => {
    if (phase === "mood_after" && !autoSaveDone.current) {
      autoSaveDone.current = true;
      persistSession(false);
    }
  }, [phase]);

  const MoodSelector = ({ value, onChange, label }) => (
    <div className="space-y-3">
      <p className="font-medium text-gray-700 text-center">{label}</p>
      <div className="flex justify-center gap-2 flex-wrap">
        {[1,2,3,4,5,6,7,8,9,10].map(n => (
          <button
            key={n}
            onClick={() => onChange(n)}
            className={`w-9 h-9 rounded-full text-sm font-bold transition-all ${
              value === n
                ? "bg-gradient-to-br from-purple-500 to-blue-500 text-white shadow-lg scale-110"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="flex justify-between text-xs text-gray-400 px-2">
        <span>{language === "fr" ? "Très mal" : "Very bad"}</span>
        <span>{language === "fr" ? "Très bien" : "Very good"}</span>
      </div>
    </div>
  );

  if (phase === "mood_before") {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <StepHeader step={1} sessionNumber={session.number} totalSessions={totalSessions} language={language} unit={unit} />
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">{session[`title_${language}`] || session.title_fr}</h2>
          <p className="text-gray-600 mt-2">{session[`objective_${language}`] || session.objective_fr}</p>
        </div>
        <Card className="border-none bg-purple-50">
          <CardContent className="p-5">
            {(session[`lesson_${language}`] || session.lesson_fr)?.length ? (
              <div className="space-y-2.5">
                {(session[`lesson_${language}`] || session.lesson_fr).map((paragraph, i) => (
                  <p key={i} className="text-sm text-gray-700 leading-relaxed">
                    {paragraph}
                  </p>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-700 italic leading-relaxed">
                {session[`story_${language}`] || session.story_fr || session[`description_${language}`] || session.description_fr}
              </p>
            )}
          </CardContent>
        </Card>
        <MoodSelector
          value={moodBefore}
          onChange={setMoodBefore}
          label={language === "fr" ? "Comment vous sentez-vous maintenant ? (1-10)" : "How do you feel right now? (1-10)"}
        />
        <Button
          onClick={() => setPhase("exercises")}
          disabled={!moodBefore}
          className="w-full bg-gradient-to-r from-violet-500 to-purple-600 text-white"
        >
          {language === "fr" ? "Commencer les exercices" : "Start exercises"}
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </motion.div>
    );
  }

  if (phase === "exercises") {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
        <StepHeader
          step={2}
          sessionNumber={session.number}
          totalSessions={totalSessions}
          language={language}
          unit={unit}
          onBack={() => setPhase("mood_before")}
        />
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-gray-800">
            {language === "fr" ? "Exercices" : "Exercises"} ({completedExercises.length}/{session.exercises.length})
          </h3>
          <span className="text-sm text-purple-600 font-semibold">{Math.round((completedExercises.length / session.exercises.length) * 100)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-1.5">
          <div className="bg-gradient-to-r from-violet-500 to-purple-600 h-1.5 rounded-full transition-all"
            style={{ width: `${(completedExercises.length / session.exercises.length) * 100}%` }} />
        </div>
        {session.exercises.map(ex => (
          <ExerciseCard
            key={ex.id}
            exercise={ex}
            language={language}
            completed={completedExercises.includes(ex.id)}
            onComplete={handleExerciseDone}
          />
        ))}

        <Button
          onClick={() => setPhase("mood_after")}
          variant="outline"
          className="w-full border-purple-300 text-purple-700"
        >
          {language === "fr" ? "Passer au bilan" : "Go to review"}
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </motion.div>
    );
  }

  if (phase === "mood_after" && finished) {
    const improved = moodBefore && moodAfter && moodAfter > moodBefore;
    const unitWord = unit === "jour"
      ? (language === "fr" ? "Jour" : "Day")
      : (language === "fr" ? "Séance" : "Session");
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-5">
        <StepHeader step={3} sessionNumber={session.number} totalSessions={totalSessions} language={language} unit={unit} />
        <div className="text-center space-y-2 py-2">
          <div className="text-6xl">🎉</div>
          <h3 className="text-2xl font-bold text-gray-900">
            {unit === "jour"
              ? (language === "fr" ? "Jour terminé !" : "Day complete!")
              : (language === "fr" ? "Séance complétée !" : "Session completed!")}
          </h3>
          <p className="text-sm text-gray-500">
            {language === "fr"
              ? `${unitWord} ${session.number} sur ${totalSessions} enregistré`
              : `${unitWord} ${session.number} of ${totalSessions} saved`}
          </p>
          {improved && (
            <p className="text-green-600 font-medium text-sm">
              {language === "fr" ? `Votre humeur est passée de ${moodBefore} à ${moodAfter} 📈` : `Your mood went from ${moodBefore} to ${moodAfter} 📈`}
            </p>
          )}
        </div>
        <Card className="border-none bg-green-50">
          <CardContent className="p-4">
            <p className="text-sm text-green-800 text-center">
              {session[`key_message_${language}`] || session.key_message_fr}
            </p>
          </CardContent>
        </Card>
        <Button
          onClick={() => onSessionComplete && onSessionComplete(session.number, lastSave.current, true)}
          className="w-full bg-gradient-to-r from-violet-500 to-purple-600 text-white"
        >
          {session.number < totalSessions
            ? (language === "fr"
                ? `${unitWord} suivant (${session.number + 1}/${totalSessions})`
                : `Next ${unitWord.toLowerCase()} (${session.number + 1}/${totalSessions})`)
            : (language === "fr" ? "Voir mon bilan" : "See my review")}
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
        <Button
          variant="outline"
          onClick={() => onSessionComplete && onSessionComplete(session.number, lastSave.current, false)}
          className="w-full"
        >
          {language === "fr" ? "Retour au programme" : "Back to programme"}
        </Button>
      </motion.div>
    );
  }

  if (phase === "mood_after") {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <StepHeader
          step={3}
          sessionNumber={session.number}
          totalSessions={totalSessions}
          language={language}
          unit={unit}
          onBack={() => setPhase("exercises")}
        />
        <Card className="border-none bg-amber-50">
          <CardContent className="p-4">
            <p className="text-sm font-medium text-amber-800 text-center">💬 {session[`key_message_${language}`] || session.key_message_fr}</p>
          </CardContent>
        </Card>
        <MoodSelector
          value={moodAfter}
          onChange={setMoodAfter}
          label={language === "fr" ? "Comment vous sentez-vous maintenant ? (1-10, optionnel)" : "How do you feel now? (1-10, optional)"}
        />
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            {language === "fr" ? "Réflexion libre (optionnel)" : "Free reflection (optional)"}
          </label>
          <textarea
            value={reflection}
            onChange={e => setReflection(e.target.value)}
            rows={3}
            placeholder={language === "fr" ? "Ce que je retiens de cette session..." : "What I take away from this session..."}
            className="w-full p-3 border border-gray-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-purple-400"
          />
        </div>
        {saved && !saveError && (
          <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg p-3 text-center">
            {language === "fr" ? "Séance enregistrée ✓" : "Session saved ✓"}
          </p>
        )}
        {saveError && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3 text-center">
            {saveError}
          </p>
        )}
        <Button
          onClick={() => persistSession(true)}
          disabled={isSaving}
          className="w-full bg-gradient-to-r from-violet-500 to-purple-600 text-white"
        >
          {isSaving ? "..." : (language === "fr" ? "Terminer la session" : "Complete session")}
        </Button>
      </motion.div>
    );
  }

  return null;
}