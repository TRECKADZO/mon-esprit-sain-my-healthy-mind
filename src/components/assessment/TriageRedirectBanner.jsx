import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Stethoscope, ChevronRight, X, AlertTriangle, Sparkles, Star } from "lucide-react";
import {
  getPriorityLevel,
  getRecommendedSpecialties,
  buildTherapyUrl,
  TRIAGE_REDIRECT_LABELS
} from "@/lib/triageEngine";

/**
 * Bannière de triage affichée après les résultats d'évaluation.
 * Redirige vers la page Therapy avec les filtres pré-remplis selon le score.
 */
export default function TriageRedirectBanner({ testType, severity, score, language }) {
  const [dismissed, setDismissed] = useState(false);
  const navigate = useNavigate();

  const priority = getPriorityLevel(testType, severity);
  const labels = TRIAGE_REDIRECT_LABELS[priority];

  // Pas de bannière pour niveau low
  if (!labels || dismissed) return null;

  const l = labels[language] || labels.fr;
  const specialties = getRecommendedSpecialties(testType, severity);
  const therapyUrl = buildTherapyUrl(testType, severity);

  const isUrgent = priority === "urgent";
  const isHigh   = priority === "high";

  const bannerStyle = isUrgent
    ? "from-red-50 to-orange-50 border-red-200"
    : isHigh
    ? "from-amber-50 to-yellow-50 border-amber-200"
    : "from-blue-50 to-indigo-50 border-blue-200";

  const iconStyle = isUrgent
    ? "bg-red-100 text-red-600"
    : isHigh
    ? "bg-amber-100 text-amber-600"
    : "bg-blue-100 text-blue-600";

  const badgeStyle = isUrgent
    ? "bg-red-100 text-red-700 border-red-200"
    : isHigh
    ? "bg-amber-100 text-amber-700 border-amber-200"
    : "bg-blue-100 text-blue-700 border-blue-200";

  const ctaStyle = isUrgent
    ? "from-red-500 to-orange-500"
    : isHigh
    ? "from-amber-500 to-yellow-500"
    : "from-blue-500 to-indigo-500";

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.4, delay: 0.6 }}
        className={`rounded-2xl border-2 bg-gradient-to-br ${bannerStyle} p-5 relative`}
      >
        {/* Dismiss button */}
        <button
          onClick={() => setDismissed(true)}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-start gap-4">
          {/* Icon */}
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${iconStyle}`}>
            {isUrgent ? (
              <AlertTriangle className="w-6 h-6" />
            ) : isHigh ? (
              <Stethoscope className="w-6 h-6" />
            ) : (
              <Sparkles className="w-6 h-6" />
            )}
          </div>

          <div className="flex-1 min-w-0 pr-4">
            {/* Header */}
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h4 className="font-bold text-gray-900 text-sm md:text-base">{l.title}</h4>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${badgeStyle}`}>
                {l.badge}
              </span>
            </div>

            <p className="text-sm text-gray-600 leading-relaxed mb-3">{l.message}</p>

            {/* Spécialités recommandées */}
            <div className="flex flex-wrap gap-1.5 mb-4">
              {specialties.slice(0, 4).map((sp, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-white/80 border border-white rounded-full text-xs font-medium text-gray-700 shadow-sm"
                >
                  <Star className="w-2.5 h-2.5 text-yellow-500" />
                  {sp}
                </span>
              ))}
            </div>

            {/* CTA */}
            <Button
              onClick={() => navigate(therapyUrl)}
              className={`bg-gradient-to-r ${ctaStyle} text-white border-0 gap-2 text-sm font-semibold shadow-md hover:opacity-90`}
            >
              <Stethoscope className="w-4 h-4" />
              {l.cta}
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}