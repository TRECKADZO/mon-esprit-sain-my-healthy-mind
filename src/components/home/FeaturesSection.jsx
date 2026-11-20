import React from "react";
import { Bot, Video, Heart, ClipboardCheck, Users, BarChart3, Target, Lock } from "lucide-react";
import { motion } from "framer-motion";

export default function FeaturesSection({ language }) {
  const t = {
    fr: {
      tag: "Fonctionnalités",
      title: "Tout ce qu'il vous faut,",
      titleAccent: "dans une seule app.",
      features: [
        { icon: Bot, color: "from-violet-500 to-purple-600", title: "Assistant IA 24/7", desc: "Un coach bien-être IA disponible à toute heure pour vous écouter et vous guider.", badge: "IA" },
        { icon: Video, color: "from-blue-500 to-cyan-500", title: "Consultations vidéo", desc: "Consultez des thérapeutes certifiés par vidéo, téléphone ou chat sécurisé." },
        { icon: Heart, color: "from-pink-500 to-rose-500", title: "Journal d'humeur", desc: "Suivez votre bien-être quotidien avec des outils validés scientifiquement." },
        { icon: ClipboardCheck, color: "from-amber-500 to-orange-500", title: "20+ tests cliniques", desc: "PHQ-9, GAD-7, DASS, COPSOQ et bien d'autres protocoles reconnus." },
        { icon: Users, color: "from-emerald-500 to-teal-500", title: "Communauté sécurisée", desc: "Groupes de soutien privés, forums thématiques et pairs bienveillants." },
        { icon: BarChart3, color: "from-indigo-500 to-blue-500", title: "Analytics prédictives", desc: "Insights IA sur vos tendances émotionnelles et recommandations personnalisées.", badge: "NEW" },
        { icon: Target, color: "from-cyan-500 to-sky-500", title: "Objectifs de bien-être", desc: "Définissez et suivez vos objectifs avec des rappels et célébrations." },
        { icon: Lock, color: "from-slate-500 to-gray-600", title: "Confidentialité totale", desc: "Chiffrement de bout en bout. Vos données ne sont jamais partagées." },
      ]
    },
    en: {
      tag: "Features",
      title: "Everything you need,",
      titleAccent: "in one app.",
      features: [
        { icon: Bot, color: "from-violet-500 to-purple-600", title: "AI Assistant 24/7", desc: "An AI wellness coach available at any hour to listen and guide you.", badge: "AI" },
        { icon: Video, color: "from-blue-500 to-cyan-500", title: "Video consultations", desc: "Consult certified therapists by video, phone or secure chat." },
        { icon: Heart, color: "from-pink-500 to-rose-500", title: "Mood journal", desc: "Track your daily wellbeing with scientifically validated tools." },
        { icon: ClipboardCheck, color: "from-amber-500 to-orange-500", title: "20+ clinical tests", desc: "PHQ-9, GAD-7, DASS, COPSOQ and many other recognized protocols." },
        { icon: Users, color: "from-emerald-500 to-teal-500", title: "Secure community", desc: "Private support groups, thematic forums and caring peers." },
        { icon: BarChart3, color: "from-indigo-500 to-blue-500", title: "Predictive analytics", desc: "AI insights on your emotional trends and personalized recommendations.", badge: "NEW" },
        { icon: Target, color: "from-cyan-500 to-sky-500", title: "Wellness goals", desc: "Set and track your goals with reminders and celebrations." },
        { icon: Lock, color: "from-slate-500 to-gray-600", title: "Total privacy", desc: "End-to-end encryption. Your data is never shared." },
      ]
    }
  }[language];

  return (
    <section className="py-28 bg-[#0D1120]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-violet-400 text-sm font-semibold uppercase tracking-widest">{t.tag}</span>
          <h2 className="text-4xl md:text-5xl font-black text-white mt-3">
            {t.title}<br />
            <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">{t.titleAccent}</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {t.features.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07 }}
              className="group relative bg-white/5 hover:bg-white/8 border border-white/10 hover:border-violet-500/40 rounded-2xl p-6 transition-all duration-300"
            >
              {f.badge && (
                <span className="absolute top-4 right-4 bg-gradient-to-r from-violet-500 to-cyan-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {f.badge}
                </span>
              )}
              <div className={`w-11 h-11 bg-gradient-to-br ${f.color} rounded-xl flex items-center justify-center mb-4 shadow-lg`}>
                <f.icon className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-white font-bold mb-2 text-base">{f.title}</h3>
              <p className="text-white/50 text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}