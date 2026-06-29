import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sparkles,
  Wind,
  BookOpen,
  Heart,
  Brain,
  Music,
  Leaf,
  ChevronRight,
  RefreshCw,
  Play,
  ExternalLink
} from "lucide-react";

// ── Static suggestion banks per domain ──────────────────────────────────────

const EXERCISES = {
  fr: {
    breathing: [
      {
        id: "box",
        title: "Respiration en carré",
        duration: "5 min",
        description: "Inspirez 4 s, retenez 4 s, expirez 4 s, retenez 4 s. Répétez 5 fois.",
        icon: Wind,
        color: "from-sky-400 to-blue-500",
        tags: ["anxiété", "stress", "urgence"]
      },
      {
        id: "478",
        title: "Technique 4-7-8",
        duration: "3 min",
        description: "Inspirez 4 s, retenez 7 s, expirez lentement en 8 s. Favorise la relaxation profonde.",
        icon: Wind,
        color: "from-cyan-400 to-teal-500",
        tags: ["sommeil", "anxiété", "stress"]
      },
      {
        id: "coherence",
        title: "Cohérence cardiaque",
        duration: "5 min",
        description: "Inspirez 5 s, expirez 5 s (6 cycles/min) pendant 5 minutes. Régule le système nerveux.",
        icon: Heart,
        color: "from-rose-400 to-pink-500",
        tags: ["stress", "émotions", "équilibre"]
      }
    ],
    mindfulness: [
      {
        id: "scan",
        title: "Scan corporel",
        duration: "10 min",
        description: "Allongez-vous et portez attention à chaque partie de votre corps, des pieds jusqu'à la tête, sans jugement.",
        icon: Leaf,
        color: "from-green-400 to-emerald-500",
        tags: ["tension", "douleur", "conscience"]
      },
      {
        id: "5senses",
        title: "Ancrage 5 sens",
        duration: "3 min",
        description: "Nommez 5 choses que vous voyez, 4 que vous entendez, 3 que vous touchez, 2 que vous sentez, 1 que vous goûtez.",
        icon: Brain,
        color: "from-violet-400 to-purple-500",
        tags: ["anxiété", "panique", "présent"]
      },
      {
        id: "gratitude",
        title: "Gratitude guidée",
        duration: "5 min",
        description: "Fermez les yeux et pensez à 3 choses pour lesquelles vous êtes reconnaissant(e) aujourd'hui. Ressentez chaque émotion.",
        icon: Sparkles,
        color: "from-amber-400 to-orange-500",
        tags: ["dépression", "humeur", "positivité"]
      }
    ],
    relaxation: [
      {
        id: "pmr",
        title: "Relaxation musculaire progressive",
        duration: "15 min",
        description: "Contractez et relâchez chaque groupe musculaire pendant 5-10 s. Commencez par les pieds, terminez par le visage.",
        icon: Leaf,
        color: "from-teal-400 to-green-500",
        tags: ["tension", "stress", "insomnie"]
      },
      {
        id: "visualisation",
        title: "Visualisation apaisante",
        duration: "10 min",
        description: "Imaginez un lieu sûr et calme. Décrivez mentalement les détails sensoriels : couleurs, sons, odeurs.",
        icon: Music,
        color: "from-indigo-400 to-blue-500",
        tags: ["anxiété", "TSPT", "calme"]
      }
    ]
  },
  en: {
    breathing: [
      {
        id: "box",
        title: "Box Breathing",
        duration: "5 min",
        description: "Inhale 4s, hold 4s, exhale 4s, hold 4s. Repeat 5 times.",
        icon: Wind,
        color: "from-sky-400 to-blue-500",
        tags: ["anxiety", "stress", "urgent"]
      },
      {
        id: "478",
        title: "4-7-8 Technique",
        duration: "3 min",
        description: "Inhale 4s, hold 7s, exhale slowly over 8s. Promotes deep relaxation.",
        icon: Wind,
        color: "from-cyan-400 to-teal-500",
        tags: ["sleep", "anxiety", "stress"]
      },
      {
        id: "coherence",
        title: "Heart Coherence",
        duration: "5 min",
        description: "Inhale 5s, exhale 5s (6 cycles/min) for 5 minutes. Regulates the nervous system.",
        icon: Heart,
        color: "from-rose-400 to-pink-500",
        tags: ["stress", "emotions", "balance"]
      }
    ],
    mindfulness: [
      {
        id: "scan",
        title: "Body Scan",
        duration: "10 min",
        description: "Lie down and bring attention to each part of your body, from feet to head, without judgment.",
        icon: Leaf,
        color: "from-green-400 to-emerald-500",
        tags: ["tension", "pain", "awareness"]
      },
      {
        id: "5senses",
        title: "5 Senses Grounding",
        duration: "3 min",
        description: "Name 5 things you see, 4 you hear, 3 you can touch, 2 you smell, 1 you taste.",
        icon: Brain,
        color: "from-violet-400 to-purple-500",
        tags: ["anxiety", "panic", "present"]
      },
      {
        id: "gratitude",
        title: "Guided Gratitude",
        duration: "5 min",
        description: "Close your eyes and think of 3 things you're grateful for today. Feel each emotion fully.",
        icon: Sparkles,
        color: "from-amber-400 to-orange-500",
        tags: ["depression", "mood", "positivity"]
      }
    ],
    relaxation: [
      {
        id: "pmr",
        title: "Progressive Muscle Relaxation",
        duration: "15 min",
        description: "Tense and release each muscle group for 5-10s. Start from feet, end at the face.",
        icon: Leaf,
        color: "from-teal-400 to-green-500",
        tags: ["tension", "stress", "insomnia"]
      },
      {
        id: "visualisation",
        title: "Soothing Visualisation",
        duration: "10 min",
        description: "Imagine a safe, calm place. Mentally describe sensory details: colors, sounds, smells.",
        icon: Music,
        color: "from-indigo-400 to-blue-500",
        tags: ["anxiety", "PTSD", "calm"]
      }
    ]
  }
};

const ARTICLES = {
  fr: {
    depression: [
      { title: "Comprendre la dépression : signes et solutions", category: "Santé mentale", readTime: "5 min", url: "https://www.who.int/fr/news-room/fact-sheets/detail/depression" },
      { title: "Activité physique et humeur : le lien scientifique", category: "Bien-être", readTime: "4 min", url: "https://www.mayoclinic.org/diseases-conditions/depression/in-depth/depression-and-exercise/art-20046495" },
      { title: "Journaling thérapeutique : comment ça marche", category: "Outils pratiques", readTime: "6 min", url: "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3505409/" }
    ],
    anxiety: [
      { title: "L'anxiété : comprendre pour mieux agir", category: "Santé mentale", readTime: "5 min", url: "https://www.who.int/fr/news-room/fact-sheets/detail/anxiety-disorders" },
      { title: "TCC et anxiété : techniques validées", category: "Thérapie", readTime: "7 min", url: "https://www.apa.org/topics/anxiety" },
      { title: "Alimentation et anxiété : les aliments à privilégier", category: "Mode de vie", readTime: "4 min", url: "https://www.health.harvard.edu/mind-and-mood/nutritional-strategies-to-ease-anxiety" }
    ],
    stress: [
      { title: "Gérer le stress chronique : guide complet", category: "Santé mentale", readTime: "8 min", url: "https://www.who.int/fr/news-room/fact-sheets/detail/mental-health-strengthening-our-response" },
      { title: "Mindfulness et réduction du stress (MBSR)", category: "Pleine conscience", readTime: "6 min", url: "https://www.mindful.org/what-is-mindfulness/" },
      { title: "Hygiène du sommeil pour réduire le stress", category: "Mode de vie", readTime: "5 min", url: "https://www.sleepfoundation.org/sleep-hygiene" }
    ],
    wellbeing: [
      { title: "Les 5 piliers du bien-être mental selon l'OMS", category: "Bien-être", readTime: "5 min", url: "https://www.who.int/fr/campaigns/world-mental-health-day" },
      { title: "Construire sa résilience psychologique", category: "Développement personnel", readTime: "7 min", url: "https://www.apa.org/topics/resilience" },
      { title: "Connexions sociales : le meilleur antidépresseur naturel", category: "Relations", readTime: "4 min", url: "https://www.health.harvard.edu/mental-health/can-relationships-boost-longevity-and-well-being" }
    ],
    work: [
      { title: "Burnout : reconnaître et prévenir l'épuisement", category: "Travail", readTime: "6 min", url: "https://www.who.int/news/item/28-05-2019-burn-out-an-occupational-phenomenon-international-classification-of-diseases" },
      { title: "Équilibre vie pro / vie perso : stratégies efficaces", category: "Travail", readTime: "5 min", url: "https://www.apa.org/topics/healthy-workplaces" },
      { title: "Assertivité au travail pour réduire le stress", category: "Compétences", readTime: "4 min", url: "https://www.mindtools.com/pages/article/newCS_85.htm" }
    ]
  },
  en: {
    depression: [
      { title: "Understanding Depression: Signs and Solutions", category: "Mental Health", readTime: "5 min", url: "https://www.who.int/news-room/fact-sheets/detail/depression" },
      { title: "Physical Activity and Mood: The Science", category: "Well-being", readTime: "4 min", url: "https://www.mayoclinic.org/diseases-conditions/depression/in-depth/depression-and-exercise/art-20046495" },
      { title: "Therapeutic Journaling: How It Works", category: "Practical Tools", readTime: "6 min", url: "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3505409/" }
    ],
    anxiety: [
      { title: "Anxiety: Understand to Act Better", category: "Mental Health", readTime: "5 min", url: "https://www.who.int/news-room/fact-sheets/detail/anxiety-disorders" },
      { title: "CBT and Anxiety: Validated Techniques", category: "Therapy", readTime: "7 min", url: "https://www.apa.org/topics/anxiety" },
      { title: "Diet and Anxiety: Foods to Prioritize", category: "Lifestyle", readTime: "4 min", url: "https://www.health.harvard.edu/mind-and-mood/nutritional-strategies-to-ease-anxiety" }
    ],
    stress: [
      { title: "Managing Chronic Stress: A Complete Guide", category: "Mental Health", readTime: "8 min", url: "https://www.who.int/news-room/fact-sheets/detail/mental-health-strengthening-our-response" },
      { title: "Mindfulness and Stress Reduction (MBSR)", category: "Mindfulness", readTime: "6 min", url: "https://www.mindful.org/what-is-mindfulness/" },
      { title: "Sleep Hygiene to Reduce Stress", category: "Lifestyle", readTime: "5 min", url: "https://www.sleepfoundation.org/sleep-hygiene" }
    ],
    wellbeing: [
      { title: "The 5 Pillars of Mental Well-Being (WHO)", category: "Well-being", readTime: "5 min", url: "https://www.who.int/campaigns/world-mental-health-day" },
      { title: "Building Psychological Resilience", category: "Personal Growth", readTime: "7 min", url: "https://www.apa.org/topics/resilience" },
      { title: "Social Connections: The Best Natural Antidepressant", category: "Relationships", readTime: "4 min", url: "https://www.health.harvard.edu/mental-health/can-relationships-boost-longevity-and-well-being" }
    ],
    work: [
      { title: "Burnout: Recognize and Prevent Exhaustion", category: "Work", readTime: "6 min", url: "https://www.who.int/news/item/28-05-2019-burn-out-an-occupational-phenomenon-international-classification-of-diseases" },
      { title: "Work-Life Balance: Effective Strategies", category: "Work", readTime: "5 min", url: "https://www.apa.org/topics/healthy-workplaces" },
      { title: "Assertiveness at Work to Reduce Stress", category: "Skills", readTime: "4 min", url: "https://www.mindtools.com/pages/article/newCS_85.htm" }
    ]
  }
};

// ── Map test+severity to domains ──────────────────────────────────────────────

function getDomains(testType, severity) {
  const map = {
    "PHQ-9": { domains: ["depression", "wellbeing"], urgent: ["moderate", "moderately_severe", "severe"] },
    "PHQ-2": { domains: ["depression", "wellbeing"], urgent: ["moderate", "severe"] },
    "GAD-7": { domains: ["anxiety", "stress"], urgent: ["moderate", "severe"] },
    "DASS":  { domains: ["depression", "anxiety", "stress"], urgent: ["moderate", "severe"] },
    "PCL-5": { domains: ["anxiety", "stress", "wellbeing"], urgent: ["moderate", "severe"] },
    "WHO-5": { domains: ["wellbeing", "depression"], urgent: ["moderate"] },
    "K10":   { domains: ["stress", "anxiety"], urgent: ["moderate", "severe"] },
    "PSS-10":{ domains: ["stress", "wellbeing"], urgent: ["moderate", "severe"] },
    "COPSOQ":{ domains: ["work", "stress"], urgent: ["moderate", "severe"] },
    "JCQ":   { domains: ["work", "stress"], urgent: ["moderate", "severe"] },
    "UWES-9":{ domains: ["work", "wellbeing"], urgent: ["moderate", "severe"] },
    "ERI":   { domains: ["work", "stress"], urgent: ["moderate", "severe"] },
    "JAWS":  { domains: ["work", "wellbeing"], urgent: ["moderate", "severe"] },
    "MAYO-WBI": { domains: ["work", "wellbeing", "stress"], urgent: ["moderate", "severe"] },
    "NIOSH": { domains: ["work", "wellbeing"], urgent: ["moderate", "severe"] },
    "SATIN": { domains: ["work", "stress"], urgent: ["moderate", "severe"] },
    "COPSOQ-FULL": { domains: ["work", "stress", "wellbeing"], urgent: ["moderate", "severe"] },
    "CDC-WORKSITE": { domains: ["work", "wellbeing"], urgent: [] },
    "WEMWBS":{ domains: ["wellbeing", "depression"], urgent: ["moderate", "severe"] },
    "DIENER":{ domains: ["wellbeing", "depression"], urgent: ["moderate", "severe"] },
    "AUDIT": { domains: ["stress", "wellbeing"], urgent: ["moderate", "severe"] }
  };
  return map[testType] || { domains: ["wellbeing"], urgent: [] };
}

function pickExercises(testType, severity, lang) {
  const { domains } = getDomains(testType, severity);
  const pool = EXERCISES[lang];
  const result = [];

  // Always include a breathing exercise
  result.push(pool.breathing[0]);

  // Severity-driven extras
  if (severity === "minimal" || severity === "mild") {
    result.push(pool.mindfulness[2]); // gratitude
    result.push(pool.relaxation[1]);  // visualisation
  } else if (severity === "moderate") {
    result.push(pool.breathing[2]);   // coherence
    result.push(pool.mindfulness[1]); // 5 senses
    result.push(pool.relaxation[0]);  // PMR
  } else {
    result.push(pool.breathing[1]);   // 4-7-8
    result.push(pool.mindfulness[1]); // 5 senses
    result.push(pool.relaxation[0]);  // PMR
  }

  // Deduplicate by id
  return result.filter((ex, idx, arr) => arr.findIndex(e => e.id === ex.id) === idx).slice(0, 3);
}

function pickArticles(testType, severity, lang) {
  const { domains } = getDomains(testType, severity);
  const pool = ARTICLES[lang];
  const result = [];

  for (const domain of domains) {
    if (pool[domain]) {
      const subset = severity === "minimal"
        ? [pool[domain][0]]
        : pool[domain].slice(0, 2);
      result.push(...subset);
    }
  }

  return result.filter((a, i, arr) => arr.findIndex(x => x.title === a.title) === i).slice(0, 4);
}

// ── Exercise player modal ─────────────────────────────────────────────────────

function ExercisePlayer({ exercise, language, onClose }) {
  const [step, setStep] = useState(0);
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);

  const labels = {
    fr: { start: "Commencer", stop: "Arrêter", done: "Terminé ✓", close: "Fermer", elapsed: "Temps écoulé" },
    en: { start: "Start", stop: "Stop", done: "Done ✓", close: "Close", elapsed: "Elapsed" }
  };
  const l = labels[language];

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(interval);
  }, [running]);

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  const Icon = exercise.icon;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        onClick={e => e.stopPropagation()}
        className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl"
      >
        <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${exercise.color} flex items-center justify-center mx-auto mb-4`}>
          <Icon className="w-8 h-8 text-white" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 text-center mb-2">{exercise.title}</h3>
        <p className="text-gray-600 text-sm text-center leading-relaxed mb-6">{exercise.description}</p>

        {/* Timer */}
        <div className="text-center mb-6">
          <div className="text-5xl font-mono font-bold text-gray-900">{fmt(seconds)}</div>
          <p className="text-xs text-gray-400 mt-1">{l.elapsed}</p>
        </div>

        <div className="flex gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={onClose}
          >{l.close}</Button>
          <Button
            className={`flex-1 bg-gradient-to-r ${exercise.color} text-white border-0`}
            onClick={() => setRunning(r => !r)}
          >
            {running ? l.stop : (seconds > 0 ? "▶ Reprendre" : l.start)}
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── AI-generated personalised tip ─────────────────────────────────────────────

function AITip({ testType, severity, score, language }) {
  const [tip, setTip] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `Tu es un expert en santé mentale bienveillant. Un utilisateur vient de compléter le test ${testType} avec un score de ${score} (niveau : ${severity}).
Génère UNE seule phrase d'encouragement personnalisée (max 2 phrases), chaleureuse, positive et adaptée au niveau de sévérité.
Ne mentionne pas de diagnostic. Ne donne pas de conseil médical. En ${language === 'fr' ? 'français' : 'English'}.`,
        model: "gpt_5_mini"
      });
      setTip(typeof res === "string" ? res : res?.text || null);
    } catch {
      setTip(null);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  if (!tip && !loading) return null;

  return (
    <div className="p-4 bg-gradient-to-r from-violet-50 to-purple-50 rounded-2xl border border-violet-100 flex items-start gap-3">
      <Sparkles className="w-5 h-5 text-violet-500 flex-shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        {loading ? (
          <div className="space-y-2">
            <div className="h-3 bg-violet-200 rounded animate-pulse w-3/4" />
            <div className="h-3 bg-violet-200 rounded animate-pulse w-1/2" />
          </div>
        ) : (
          <p className="text-sm text-violet-800 leading-relaxed">{tip}</p>
        )}
      </div>
      {!loading && (
        <button onClick={load} className="text-violet-400 hover:text-violet-600 flex-shrink-0">
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

// ── Main export ────────────────────────────────────────────────────────────────

export default function SmartSuggestions({ result, language }) {
  const [activeExercise, setActiveExercise] = useState(null);
  const [tab, setTab] = useState("exercises"); // "exercises" | "articles"

  const { assessment_type, severity_level, total_score } = result;
  const exercises = pickExercises(assessment_type, severity_level, language);
  const articles = pickArticles(assessment_type, severity_level, language);

  const labels = {
    fr: {
      title: "Suggestions personnalisées",
      subtitle: "Basées sur vos résultats",
      exercises: "Exercices",
      articles: "Articles",
      start: "Démarrer",
      read: "Lire",
      min: "min",
      aiTipLabel: "Message personnalisé"
    },
    en: {
      title: "Personalised Suggestions",
      subtitle: "Based on your results",
      exercises: "Exercises",
      articles: "Articles",
      start: "Start",
      read: "Read",
      min: "min",
      aiTipLabel: "Personalised message"
    }
  };
  const l = labels[language];

  return (
    <>
      <AnimatePresence>
        {activeExercise && (
          <ExercisePlayer
            exercise={activeExercise}
            language={language}
            onClose={() => setActiveExercise(null)}
          />
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="space-y-4"
      >
        {/* Header */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900">{l.title}</h3>
            <p className="text-xs text-gray-500">{l.subtitle}</p>
          </div>
        </div>

        {/* AI tip */}
        <AITip
          testType={assessment_type}
          severity={severity_level}
          score={total_score}
          language={language}
        />

        {/* Tabs */}
        <div className="grid grid-cols-2 h-10 p-1 bg-gray-100 rounded-xl gap-1">
          {["exercises", "articles"].map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`text-sm font-medium rounded-lg transition-all ${
                tab === t
                  ? "bg-white shadow text-gray-900"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {t === "exercises" ? l.exercises : l.articles}
            </button>
          ))}
        </div>

        {/* Exercises tab */}
        {tab === "exercises" && (
          <motion.div
            key="exercises"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-3"
          >
            {exercises.map((ex, i) => {
              const Icon = ex.icon;
              return (
                <motion.div
                  key={ex.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                >
                  <Card className="border border-gray-100 hover:shadow-md transition-shadow">
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${ex.color} flex items-center justify-center flex-shrink-0`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-gray-900 text-sm">{ex.title}</p>
                          <Badge variant="secondary" className="text-xs px-2 py-0">{ex.duration}</Badge>
                        </div>
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">{ex.description}</p>
                      </div>
                      <Button
                        size="sm"
                        className={`flex-shrink-0 bg-gradient-to-r ${ex.color} text-white border-0 gap-1 text-xs px-3`}
                        onClick={() => setActiveExercise(ex)}
                      >
                        <Play className="w-3 h-3" />
                        {l.start}
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* Articles tab */}
        {tab === "articles" && (
          <motion.div
            key="articles"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-3"
          >
            {articles.map((art, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
              >
                <a href={art.url} target="_blank" rel="noopener noreferrer">
                  <Card className="border border-gray-100 hover:shadow-md hover:border-blue-200 transition-all cursor-pointer">
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                        <BookOpen className="w-5 h-5 text-blue-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 text-sm line-clamp-2">{art.title}</p>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <Badge variant="outline" className="text-xs px-2 py-0">{art.category}</Badge>
                          <span className="text-xs text-gray-400">{art.readTime} {l.read.toLowerCase()}</span>
                        </div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-gray-300 flex-shrink-0" />
                    </CardContent>
                  </Card>
                </a>
              </motion.div>
            ))}
          </motion.div>
        )}
      </motion.div>
    </>
  );
}