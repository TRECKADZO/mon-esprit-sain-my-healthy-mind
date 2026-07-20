import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Heart } from "lucide-react";
import { motion } from "framer-motion";

export default function FinalCTA({ language, isAuthenticated, onLogin, onSignup, onDashboard }) {
  const t = {
    fr: {
      title: "Votre bien-être commence",
      titleAccent: "aujourd'hui.",
      sub: "Rejoignez des milliers de personnes qui ont choisi de prendre leur santé mentale en main.",
      cta: "Commencer gratuitement",
      ctaDash: "Accéder à mon espace",
    },
    en: {
      title: "Your wellbeing starts",
      titleAccent: "today.",
      sub: "Join thousands of people who have chosen to take control of their mental health.",
      cta: "Start for free",
      ctaDash: "Go to my space",
    }
  }[language];

  return (
    <section className="py-28 bg-[#0D1120] relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-violet-600/20 to-cyan-500/10 blur-[100px]" />
      </div>
      <div className="relative max-w-3xl mx-auto px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <Heart className="w-12 h-12 text-violet-400 mx-auto mb-6" />
          <h2 className="text-5xl md:text-6xl font-black text-white mb-6">
            {t.title}<br />
            <span className="bg-gradient-to-r from-violet-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">{t.titleAccent}</span>
          </h2>
          <p className="text-white/60 text-xl mb-10">{t.sub}</p>
          <Button
            onClick={isAuthenticated ? onDashboard : onSignup}
            size="lg"
            className="bg-gradient-to-r from-violet-500 to-cyan-500 hover:opacity-90 text-white text-lg px-10 h-16 rounded-2xl font-bold shadow-xl shadow-violet-500/30"
          >
            {isAuthenticated ? t.ctaDash : t.cta}
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </motion.div>
      </div>
    </section>
  );
}