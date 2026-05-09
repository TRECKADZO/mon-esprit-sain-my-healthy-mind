/**
 * RGSSI 2025 B16.4 : Protection de la vie privée et des DCP
 * B11.5 : Accords de confidentialité / non-divulgation
 */
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Shield, X, ChevronDown, ChevronUp } from "lucide-react";

export default function ConsentBanner({ language = "fr" }) {
  const [visible, setVisible] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const t = {
    fr: {
      title: "Protection de vos données (RGSSI 2025)",
      short: "Cette application traite des données de santé à caractère personnel. Conformément au RGSSI 2025 et à la Loi n°2013-450 sur la protection des DCP, vos données sont chiffrées et ne sont jamais vendues.",
      details: "Vos données sont stockées dans un environnement sécurisé (B8.1). Seuls les professionnels autorisés y ont accès (B7.2). Vous pouvez demander la suppression de vos données à tout moment (B10.8). Un journal des accès est maintenu (B10.9). En cas d'incident, vous serez notifié conformément au B14.2.",
      accept: "J'accepte",
      decline: "Refuser les optionnels",
      more: "En savoir plus",
      less: "Réduire",
    },
    en: {
      title: "Data Protection (RGSSI 2025)",
      short: "This app processes personal health data. In accordance with RGSSI 2025 and Law n°2013-450 on DCP protection, your data is encrypted and never sold.",
      details: "Your data is stored in a secure environment (B8.1). Only authorized professionals can access it (B7.2). You can request data deletion at any time (B10.8). An access log is maintained (B10.9). In case of incident, you will be notified per B14.2.",
      accept: "Accept",
      decline: "Decline optional",
      more: "Learn more",
      less: "Collapse",
    }
  };
  const text = t[language] || t.fr;

  useEffect(() => {
    const consent = localStorage.getItem("rgssi_consent_v2");
    if (!consent) {
      // Show after 1s delay
      const timer = setTimeout(() => setVisible(true), 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem("rgssi_consent_v2", JSON.stringify({
      accepted: true,
      date: new Date().toISOString(),
      version: "RGSSI_2025_v2"
    }));
    setVisible(false);
  };

  const handleDecline = () => {
    localStorage.setItem("rgssi_consent_v2", JSON.stringify({
      accepted: false,
      optionalDeclined: true,
      date: new Date().toISOString(),
      version: "RGSSI_2025_v2"
    }));
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ type: "spring", damping: 25 }}
          className="fixed bottom-20 md:bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-md z-50"
        >
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden">
            <div className="p-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Shield className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 text-sm">{text.title}</p>
                  <p className="text-xs text-gray-600 mt-1 leading-relaxed">{text.short}</p>

                  <AnimatePresence>
                    {expanded && (
                      <motion.p
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="text-xs text-gray-500 mt-2 leading-relaxed border-t border-gray-100 pt-2 overflow-hidden"
                      >
                        {text.details}
                      </motion.p>
                    )}
                  </AnimatePresence>

                  <button
                    onClick={() => setExpanded(v => !v)}
                    className="text-xs text-blue-600 mt-1 flex items-center gap-1 hover:underline"
                  >
                    {expanded ? <><ChevronUp className="w-3 h-3" />{text.less}</> : <><ChevronDown className="w-3 h-3" />{text.more}</>}
                  </button>
                </div>
                <button onClick={handleDecline} className="text-gray-400 hover:text-gray-600 flex-shrink-0">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex gap-2 mt-3">
                <Button size="sm" onClick={handleAccept} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs">
                  {text.accept}
                </Button>
                <Button size="sm" variant="outline" onClick={handleDecline} className="flex-1 text-xs">
                  {text.decline}
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}