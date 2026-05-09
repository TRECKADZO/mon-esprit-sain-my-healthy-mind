import React from "react";
import { Button } from "@/components/ui/button";
import { Briefcase, ArrowRight, Calendar, Video, Bot, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";

export default function SpecialistCTA({ language, onLogin }) {
  const t = {
    fr: {
      tag: "Pour les professionnels",
      title: "Développez votre pratique",
      titleAccent: "avec des outils modernes.",
      sub: "Rejoignez notre réseau de thérapeutes certifiés et accédez à une patientèle qualifiée dans toute l'Afrique francophone.",
      cta: "Rejoindre comme professionnel",
      perks: ["Agenda intelligent", "Téléconsultation", "Notes IA", "Analytics cabinet"]
    },
    en: {
      tag: "For professionals",
      title: "Grow your practice",
      titleAccent: "with modern tools.",
      sub: "Join our network of certified therapists and access qualified patients across French-speaking Africa.",
      cta: "Join as a professional",
      perks: ["Smart scheduling", "Teleconsultation", "AI notes", "Practice analytics"]
    }
  }[language];

  const icons = [Calendar, Video, Bot, TrendingUp];

  return (
    <section className="py-20 bg-[#0B0F1A]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <span className="text-emerald-400 text-sm font-semibold uppercase tracking-widest flex items-center justify-center gap-2 mb-4">
            <Briefcase className="w-4 h-4" />
            {t.tag}
          </span>
          <h2 className="text-4xl md:text-5xl font-black text-white mb-4">
            {t.title}<br />
            <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">{t.titleAccent}</span>
          </h2>
          <p className="text-white/60 text-lg mb-8 max-w-2xl mx-auto">{t.sub}</p>

          <div className="flex flex-wrap justify-center gap-3 mb-10">
            {t.perks.map((perk, i) => {
              const Icon = icons[i];
              return (
                <div key={i} className="flex items-center gap-2 bg-white/10 border border-white/10 text-white/80 text-sm px-4 py-2 rounded-full">
                  <Icon className="w-4 h-4 text-emerald-400" />
                  {perk}
                </div>
              );
            })}
          </div>

          <Button
            onClick={onLogin}
            size="lg"
            className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-90 text-white text-base px-8 h-14 rounded-2xl font-semibold shadow-lg shadow-emerald-500/30"
          >
            <Briefcase className="w-5 h-5 mr-2" />
            {t.cta}
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </motion.div>
      </div>
    </section>
  );
}