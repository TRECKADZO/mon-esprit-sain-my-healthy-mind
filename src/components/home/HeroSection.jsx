import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Play, MapPin } from "lucide-react";
import { motion } from "framer-motion";

export default function HeroSection({ language, isAuthenticated, user, onLogin, onSignup, onDashboard }) {
  const t = {
    fr: {
      badge: "🌍 La 1ère plateforme de santé mentale dédiée à l'Afrique",
      headline1: "Votre santé mentale",
      headline2: "mérite les meilleurs soins.",
      sub: "Consultez des thérapeutes certifiés, suivez votre bien-être et rejoignez une communauté bienveillante — disponible dans 14 pays africains.",
      cta: "Commencer gratuitement",
      ctaSub: "Aucune carte bancaire requise",
      login: "Se connecter",
      dashboard: "Mon espace",
      countries: "14 pays couverts",
      stat1: "2 000+",
      stat1l: "consultations réalisées",
      stat2: "98%",
      stat2l: "taux de satisfaction",
      stat3: "50+",
      stat3l: "thérapeutes certifiés",
    },
    en: {
      badge: "🌍 Africa's #1 mental health platform",
      headline1: "Your mental health",
      headline2: "deserves the best care.",
      sub: "Connect with certified therapists, track your wellbeing and join a caring community — available in 14 African countries.",
      cta: "Start for free",
      ctaSub: "No credit card required",
      login: "Log in",
      dashboard: "My space",
      countries: "14 countries covered",
      stat1: "2,000+",
      stat1l: "consultations done",
      stat2: "98%",
      stat2l: "satisfaction rate",
      stat3: "50+",
      stat3l: "certified therapists",
    }
  }[language];

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-[#0B0F1A]">
      {/* Background gradient blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-violet-600/30 to-cyan-500/20 blur-[120px]" />
        <div className="absolute -bottom-40 -left-20 w-[500px] h-[500px] rounded-full bg-gradient-to-br from-emerald-500/20 to-blue-600/20 blur-[100px]" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 w-full">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              {/* Badge */}
              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-white text-sm font-medium px-4 py-2 rounded-full mb-8 backdrop-blur-sm">
                <MapPin className="w-4 h-4 text-emerald-400" />
                {t.badge}
              </div>

              {/* Headline */}
              <h1 className="text-5xl md:text-7xl font-black text-white leading-[1.05] tracking-tight mb-6">
                {t.headline1}<br />
                <span className="bg-gradient-to-r from-violet-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">
                  {t.headline2}
                </span>
              </h1>

              <p className="text-lg text-white/60 mb-10 max-w-lg leading-relaxed">
                {t.sub}
              </p>

              {/* CTAs */}
              {isAuthenticated ? (
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button
                    onClick={onDashboard}
                    size="lg"
                    className="bg-gradient-to-r from-violet-500 to-cyan-500 hover:opacity-90 text-white text-base px-8 h-14 rounded-2xl font-semibold shadow-lg shadow-violet-500/30"
                  >
                    {t.dashboard}
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-4 items-start">
                  <div>
                    <Button
                      onClick={onSignup}
                      size="lg"
                      className="bg-gradient-to-r from-violet-500 to-cyan-500 hover:opacity-90 text-white text-base px-8 h-14 rounded-2xl font-semibold shadow-lg shadow-violet-500/30"
                    >
                      {t.cta}
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                    <p className="text-white/40 text-xs mt-2 ml-1">{t.ctaSub}</p>
                  </div>
                  <Button
                    onClick={onLogin}
                    variant="outline"
                    size="lg"
                    className="border-white/20 text-white hover:bg-white/10 text-base px-8 h-14 rounded-2xl bg-transparent"
                  >
                    {t.login}
                  </Button>
                </div>
              )}

              {/* Stats row */}
              <div className="flex flex-wrap gap-8 mt-14">
                {[
                  { value: t.stat1, label: t.stat1l },
                  { value: t.stat2, label: t.stat2l },
                  { value: t.stat3, label: t.stat3l },
                ].map((s, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 + i * 0.1 }}
                  >
                    <p className="text-3xl font-black text-white">{s.value}</p>
                    <p className="text-sm text-white/50 mt-1">{s.label}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right — Image + floating cards */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="relative hidden lg:block"
          >
            <div className="relative rounded-3xl overflow-hidden border border-white/10 shadow-2xl shadow-black/50">
              <img
                src="https://images.unsplash.com/photo-1573497620053-ea5300f94f21?w=800&q=80"
                alt="Therapy session"
                className="w-full h-[500px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F1A]/80 via-transparent to-transparent" />
            </div>

            {/* Floating card 1 */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
              className="absolute -left-8 top-1/3 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-4 text-white shadow-xl"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white font-bold text-sm">A</div>
                <div>
                  <p className="text-sm font-semibold">Dr. Aminata Koné</p>
                  <p className="text-xs text-white/60">Psychologue · Abidjan</p>
                </div>
              </div>
              <div className="flex gap-1 mt-2">
                {[1,2,3,4,5].map(i => <span key={i} className="text-yellow-400 text-xs">★</span>)}
              </div>
            </motion.div>

            {/* Floating card 2 */}
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut", delay: 1 }}
              className="absolute -right-6 bottom-24 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-4 text-white shadow-xl"
            >
              <p className="text-xs text-white/60 mb-1">{language === 'fr' ? 'Prochain RDV' : 'Next appointment'}</p>
              <p className="text-sm font-bold">Aujourd'hui · 15h00</p>
              <div className="mt-2 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs text-emerald-400">{language === 'fr' ? 'En ligne' : 'Online'}</span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}