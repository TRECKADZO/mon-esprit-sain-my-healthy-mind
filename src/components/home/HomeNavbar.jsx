import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Brain, Globe, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function HomeNavbar({ language, onToggleLanguage, isAuthenticated, user, onLogin, onSignup, onDashboard, onLogout }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const t = {
    fr: { features: "Fonctionnalités", pricing: "Tarifs", login: "Se connecter", cta: "Commencer", dashboard: "Mon espace", logout: "Déconnexion" },
    en: { features: "Features", pricing: "Pricing", login: "Log in", cta: "Get started", dashboard: "My space", logout: "Log out" }
  }[language];

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-[#0B0F1A]/95 backdrop-blur-xl border-b border-white/10 shadow-xl shadow-black/20' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-br from-violet-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/30">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <span className="text-white font-bold text-lg">Mon Esprit Sain</span>
          </div>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-white/60 hover:text-white text-sm font-medium transition-colors">{t.features}</a>
            <Link to={createPageUrl("Pricing")} className="text-white/60 hover:text-white text-sm font-medium transition-colors">{t.pricing}</Link>
            <button onClick={onToggleLanguage} className="text-white/60 hover:text-white transition-colors">
              <Globe className="w-4 h-4" />
            </button>
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-2 text-sm text-white/70">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-400 to-cyan-400 flex items-center justify-center text-white text-xs font-bold">
                    {user?.full_name?.[0]?.toUpperCase() || "U"}
                  </div>
                  <span>{user?.full_name}</span>
                </div>
                <Button onClick={onDashboard} size="sm" className="bg-gradient-to-r from-violet-500 to-cyan-500 hover:opacity-90 text-white rounded-xl px-5">
                  {t.dashboard}
                </Button>
                <Button onClick={onLogout} variant="ghost" size="sm" className="text-white/60 hover:text-white hover:bg-white/10 rounded-xl">
                  {t.logout}
                </Button>
              </>
            ) : (
              <>
                <Button onClick={onLogin} variant="ghost" size="sm" className="text-white/70 hover:text-white hover:bg-white/10 rounded-xl">
                  {t.login}
                </Button>
                <Button onClick={onSignup} size="sm" className="bg-gradient-to-r from-violet-500 to-cyan-500 hover:opacity-90 text-white rounded-xl px-5 shadow-lg shadow-violet-500/20">
                  {t.cta}
                </Button>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden text-white p-1">
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-[#0B0F1A]/98 border-t border-white/10 px-4 py-4 space-y-3"
          >
            <button onClick={onToggleLanguage} className="flex items-center gap-2 text-white/60 text-sm">
              <Globe className="w-4 h-4" /> {language === 'fr' ? 'English' : 'Français'}
            </button>
            {isAuthenticated ? (
              <>
                <Button onClick={onDashboard} className="w-full bg-gradient-to-r from-violet-500 to-cyan-500 text-white rounded-xl">{t.dashboard}</Button>
                <Button onClick={onLogout} variant="ghost" className="w-full text-white/60 hover:bg-white/10 rounded-xl">{t.logout}</Button>
              </>
            ) : (
              <>
                <Button onClick={onSignup} className="w-full bg-gradient-to-r from-violet-500 to-cyan-500 text-white rounded-xl">{t.cta}</Button>
                <Button onClick={onLogin} variant="ghost" className="w-full text-white/60 hover:bg-white/10 rounded-xl">{t.login}</Button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}