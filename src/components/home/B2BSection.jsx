import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Building2, Sparkles, Award, BarChart3, Users, ArrowRight, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function B2BSection({ language }) {
  const t = {
    fr: {
      tag: "Pour les entreprises",
      title: "Le bien-être de vos équipes,",
      titleAccent: "un avantage compétitif.",
      sub: "Les entreprises qui investissent dans la santé mentale voient leur productivité augmenter de 20% en moyenne.",
      cta: "Démarrer l'essai gratuit",
      ctaSub: "✓ Sans carte bancaire  •  ✓ 14 jours d'essai",
      perks: [
        "Dashboard RH avec analytics anonymisés",
        "Défis bien-être personnalisés par IA",
        "Gamification et engagement des équipes",
        "Déploiement en moins de 5 minutes",
        "Support dédié en français",
        "Conformité RGPD & normes internationales",
      ]
    },
    en: {
      tag: "For businesses",
      title: "Your team's wellbeing,",
      titleAccent: "a competitive advantage.",
      sub: "Companies that invest in mental health see productivity increase by 20% on average.",
      cta: "Start free trial",
      ctaSub: "✓ No credit card  •  ✓ 14-day trial",
      perks: [
        "HR dashboard with anonymized analytics",
        "AI-personalized wellness challenges",
        "Gamification and team engagement",
        "Deployment in under 5 minutes",
        "Dedicated support",
        "GDPR compliant",
      ]
    }
  }[language];

  return (
    <section className="py-28 bg-[#0D1120]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600/20 via-purple-900/30 to-cyan-900/20 border border-violet-500/20 p-10 md:p-16">
          {/* Background decoration */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative grid md:grid-cols-2 gap-12 items-center">
            {/* Left */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-violet-400 text-sm font-semibold uppercase tracking-widest flex items-center gap-2 mb-4">
                <Building2 className="w-4 h-4" />
                {t.tag}
              </span>
              <h2 className="text-4xl md:text-5xl font-black text-white mb-4 leading-tight">
                {t.title}<br />
                <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">{t.titleAccent}</span>
              </h2>
              <p className="text-white/60 text-lg mb-8">{t.sub}</p>
              <Link to={createPageUrl("OrganizationSignup")}>
                <Button size="lg" className="bg-gradient-to-r from-violet-500 to-cyan-500 hover:opacity-90 text-white text-base px-8 h-14 rounded-2xl font-semibold shadow-lg shadow-violet-500/30">
                  {t.cta}
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <p className="text-white/30 text-sm mt-3">{t.ctaSub}</p>
            </motion.div>

            {/* Right — perks */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="grid grid-cols-1 gap-3"
            >
              {t.perks.map((perk, i) => (
                <div key={i} className="flex items-center gap-3 bg-white/5 rounded-xl px-4 py-3 border border-white/10">
                  <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  <span className="text-white/80 text-sm font-medium">{perk}</span>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}