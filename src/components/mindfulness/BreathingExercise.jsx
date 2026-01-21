import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, RotateCcw, Wind } from "lucide-react";

const translations = {
  fr: {
    title: "Respiration guidée",
    subtitle: "Prenez une pause et respirez",
    breatheIn: "Inspirez",
    hold: "Retenez",
    breatheOut: "Expirez",
    start: "Commencer",
    pause: "Pause",
    resume: "Reprendre",
    reset: "Recommencer",
    cycles: "cycles complétés"
  },
  en: {
    title: "Guided Breathing",
    subtitle: "Take a break and breathe",
    breatheIn: "Breathe In",
    hold: "Hold",
    breatheOut: "Breathe Out",
    start: "Start",
    pause: "Pause",
    resume: "Resume",
    reset: "Reset",
    cycles: "cycles completed"
  }
};

export default function BreathingExercise({ language = "fr" }) {
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState("ready"); // ready, in, hold, out
  const [cycles, setCycles] = useState(0);
  const [timer, setTimer] = useState(0);
  const t = translations[language];

  useEffect(() => {
    if (!isActive) return;

    const phases = [
      { name: "in", duration: 4, label: t.breatheIn },
      { name: "hold", duration: 4, label: t.hold },
      { name: "out", duration: 6, label: t.breatheOut }
    ];

    let phaseIndex = 0;
    let timeLeft = phases[0].duration;

    const interval = setInterval(() => {
      timeLeft -= 0.1;
      setTimer(timeLeft);

      if (timeLeft <= 0) {
        phaseIndex++;
        if (phaseIndex >= phases.length) {
          phaseIndex = 0;
          setCycles(c => c + 1);
        }
        setPhase(phases[phaseIndex].name);
        timeLeft = phases[phaseIndex].duration;
      }
    }, 100);

    return () => clearInterval(interval);
  }, [isActive, t]);

  const handleStart = () => {
    setIsActive(true);
    setPhase("in");
    setTimer(4);
  };

  const handleReset = () => {
    setIsActive(false);
    setPhase("ready");
    setCycles(0);
    setTimer(0);
  };

  const getPhaseText = () => {
    if (phase === "ready") return t.subtitle;
    if (phase === "in") return t.breatheIn;
    if (phase === "hold") return t.hold;
    if (phase === "out") return t.breatheOut;
  };

  const getCircleScale = () => {
    if (phase === "in") return 1.8;
    if (phase === "hold") return 1.8;
    if (phase === "out") return 1;
    return 1;
  };

  const getCircleColor = () => {
    if (phase === "in") return "from-blue-400 to-cyan-400";
    if (phase === "hold") return "from-purple-400 to-pink-400";
    if (phase === "out") return "from-green-400 to-emerald-400";
    return "from-gray-300 to-gray-400";
  };

  return (
    <Card className="border-none shadow-xl bg-gradient-to-br from-indigo-50 to-blue-50 overflow-hidden">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Wind className="w-5 h-5 text-blue-500" />
          {t.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col items-center justify-center py-8">
          <motion.div
            animate={{ scale: getCircleScale() }}
            transition={{ duration: phase === "in" ? 4 : phase === "out" ? 6 : 0.5, ease: "easeInOut" }}
            className={`w-32 h-32 rounded-full bg-gradient-to-br ${getCircleColor()} shadow-2xl flex items-center justify-center`}
          >
            <motion.div
              animate={{ opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-white font-bold text-center"
            >
              <div className="text-lg">{getPhaseText()}</div>
              {isActive && <div className="text-3xl mt-2">{Math.ceil(timer)}</div>}
            </motion.div>
          </motion.div>

          {cycles > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 text-center"
            >
              <p className="text-2xl font-bold text-gray-900">{cycles}</p>
              <p className="text-sm text-gray-600">{t.cycles}</p>
            </motion.div>
          )}
        </div>

        <div className="flex gap-2">
          {!isActive ? (
            <Button
              onClick={handleStart}
              className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white"
            >
              <Play className="w-4 h-4 mr-2" />
              {t.start}
            </Button>
          ) : (
            <>
              <Button
                onClick={() => setIsActive(false)}
                variant="outline"
                className="flex-1"
              >
                <Pause className="w-4 h-4 mr-2" />
                {t.pause}
              </Button>
              <Button
                onClick={handleReset}
                variant="outline"
              >
                <RotateCcw className="w-4 h-4" />
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}