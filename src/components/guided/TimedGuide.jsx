import React, { useEffect, useRef, useState } from "react";
import { Pause, Play, SkipForward, Volume2, VolumeX, CheckCircle } from "lucide-react";

/**
 * Guide rythmé : enchaîne des étapes avec un minuteur.
 * La voix est optionnelle (synthèse vocale du navigateur, aucune connexion requise).
 */
export default function TimedGuide({ steps = [], language = "fr", onFinish }) {
  const [index, setIndex] = useState(0);
  const [remaining, setRemaining] = useState(steps[0]?.seconds || 30);
  const [running, setRunning] = useState(false);
  const [voice, setVoice] = useState(false);
  const [done, setDone] = useState(false);
  const spokenRef = useRef(-1);
  const finishRef = useRef(onFinish);

  useEffect(() => {
    finishRef.current = onFinish;
  }, [onFinish]);

  const step = steps[index];
  const text = step ? step[language] || step.fr : "";
  const total = steps.length;

  // Décompte
  useEffect(() => {
    if (!running || done) return;
    const id = setInterval(() => setRemaining((r) => Math.max(0, r - 1)), 1000);
    return () => clearInterval(id);
  }, [running, done]);

  // Passage à l'étape suivante
  useEffect(() => {
    if (!running || done || remaining > 0) return;
    if (index < total - 1) {
      const next = index + 1;
      setIndex(next);
      setRemaining(steps[next].seconds || 30);
    } else {
      setRunning(false);
      setDone(true);
      finishRef.current?.();
    }
  }, [remaining, running, done, index, total, steps]);

  // Lecture vocale de l'étape
  useEffect(() => {
    if (!voice || !text || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (spokenRef.current === index) return;
    spokenRef.current = index;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === "fr" ? "fr-FR" : "en-US";
    utterance.rate = 0.92;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }, [index, voice, text, language]);

  useEffect(() => () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  const skip = () => {
    if (done) return;
    if (index < total - 1) {
      const next = index + 1;
      setIndex(next);
      setRemaining(steps[next].seconds || 30);
    } else {
      setRunning(false);
      setDone(true);
      finishRef.current?.();
    }
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
          {language === "fr" ? "Étape" : "Step"} {Math.min(index + 1, total)}/{total}
        </p>
        <button
          type="button"
          onClick={() => {
            setVoice((v) => {
              const next = !v;
              if (!next && "speechSynthesis" in window) window.speechSynthesis.cancel();
              return next;
            });
          }}
          aria-label={
            voice
              ? language === "fr" ? "Couper la voix" : "Turn voice off"
              : language === "fr" ? "Activer la voix" : "Turn voice on"
          }
          className="flex items-center gap-1.5 rounded-full border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50"
        >
          {voice ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          {language === "fr" ? "Voix" : "Voice"}
        </button>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all"
          style={{ width: `${((index + (done ? 1 : 0)) / Math.max(total, 1)) * 100}%` }}
        />
      </div>

      <p className="min-h-[84px] text-[15px] leading-relaxed text-gray-800">{text}</p>

      <div className="flex items-center justify-between gap-3">
        <p className="text-3xl font-mono tabular-nums text-gray-900">
          {String(Math.floor(remaining / 60)).padStart(1, "0")}:{String(remaining % 60).padStart(2, "0")}
        </p>
        <div className="flex items-center gap-2">
          {!done && (
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm active:scale-[.98]"
            >
              {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {running
                ? language === "fr" ? "Pause" : "Pause"
                : remaining < (step?.seconds || 0)
                  ? language === "fr" ? "Reprendre" : "Resume"
                  : language === "fr" ? "Démarrer" : "Start"}
            </button>
          )}
          {!done && (
            <button
              type="button"
              onClick={skip}
              aria-label={language === "fr" ? "Étape suivante" : "Next step"}
              className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {done && (
        <p className="flex items-center justify-center gap-2 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-800">
          <CheckCircle className="w-4 h-4" />
          {language === "fr" ? "Guide terminé" : "Guide complete"}
        </p>
      )}
    </div>
  );
}