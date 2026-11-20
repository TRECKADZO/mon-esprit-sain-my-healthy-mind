import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { HeartHandshake, AlertTriangle, MessageCircle, Compass, Share2, Phone, CheckCircle2 } from "lucide-react";

const translations = {
  fr: {
    title: "Je m'inquiète pour quelqu'un",
    subtitle: "Vous pouvez l'aider, même de loin",
    introTitle: "Introduction",
    intro: "Quand on s'inquiète pour un proche, on ne sait pas toujours quoi faire. Voici des pistes concrètes et bienveillantes.",
    signsTitle: "Signes qui peuvent alerter",
    signs: [
      "Il/elle s'isole beaucoup",
      "Changements d'humeur ou de sommeil",
      "Parle de se sentir inutile ou fatigué(e) de tout",
      "Baisse d'intérêt pour ce qui lui plaisait"
    ],
    doTitle: "Que faire / Que dire",
    dos: [
      "Écoutez sans juger",
      "Dites : « Je suis là si tu as besoin de parler »",
      "Évitez : « Tu n'as qu'à te secouer » ou « Ce n'est pas grave »",
      "Proposez-lui de faire un test sur Mon Esprit Sain (anonyme)"
    ],
    orientTitle: "Comment l'orienter",
    emergencyBtn: "Voir les numéros d'aide d'urgence",
    shareBtn: "Partager l'application",
    shareCopied: "Lien copié !",
    quote: "L'important n'est pas d'avoir toutes les réponses, mais d'être présent.",
    closingTitle: "Un mot pour vous",
    closing: "Prendre soin de quelqu'un commence souvent par une simple présence. Vous n'êtes pas seul(e) non plus."
  },
  en: {
    title: "I'm worried about someone",
    subtitle: "You can help, even from a distance",
    introTitle: "Introduction",
    intro: "When you're worried about someone close to you, it's not always easy to know what to do. Here are some concrete, caring steps.",
    signsTitle: "Signs that may be a warning",
    signs: [
      "They isolate themselves a lot",
      "Changes in mood or sleep",
      "They talk about feeling useless or tired of everything",
      "Loss of interest in what they used to enjoy"
    ],
    doTitle: "What to do / What to say",
    dos: [
      "Listen without judging",
      "Say: \"I'm here if you need to talk\"",
      "Avoid: \"Just snap out of it\" or \"It's not a big deal\"",
      "Suggest they take a test on Healthy Mind (anonymous)"
    ],
    orientTitle: "How to guide them",
    emergencyBtn: "See emergency helplines",
    shareBtn: "Share the app",
    shareCopied: "Link copied!",
    quote: "What matters isn't having all the answers, but being present.",
    closingTitle: "A word for you",
    closing: "Caring for someone often starts with simple presence. You're not alone either."
  }
};

export default function ConcernedForLovedOne() {
  const [language, setLanguage] = useState("fr");
  const [copied, setCopied] = useState(false);

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const t = translations[language];

  const handleShare = async () => {
    const url = window.location.origin;
    if (navigator.share) {
      try {
        await navigator.share({ title: language === 'fr' ? 'Mon Esprit Sain' : 'Healthy Mind', url });
        return;
      } catch (e) {
        // user cancelled or share unavailable, fall through to copy
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      // clipboard unavailable
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-orange-50 to-amber-50 p-4 md:p-8 pb-24 safe-bottom">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-rose-400 to-orange-400 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <HeartHandshake className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">{t.title}</h1>
          <p className="text-base md:text-lg text-gray-600">{t.subtitle}</p>
        </div>

        <div className="space-y-5">
          <Card className="border-none shadow-lg">
            <CardContent className="p-5 md:p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-2">{t.introTitle}</h2>
              <p className="text-gray-700 leading-relaxed">{t.intro}</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardContent className="p-5 md:p-6">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="w-5 h-5 text-orange-500" />
                <h2 className="text-lg font-bold text-gray-900">{t.signsTitle}</h2>
              </div>
              <ul className="space-y-2">
                {t.signs.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-gray-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-orange-400 mt-2 flex-shrink-0" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardContent className="p-5 md:p-6">
              <div className="flex items-center gap-2 mb-3">
                <MessageCircle className="w-5 h-5 text-rose-500" />
                <h2 className="text-lg font-bold text-gray-900">{t.doTitle}</h2>
              </div>
              <ul className="space-y-2">
                {t.dos.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-gray-700">
                    <CheckCircle2 className="w-4 h-4 text-rose-400 mt-0.5 flex-shrink-0" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardContent className="p-5 md:p-6">
              <div className="flex items-center gap-2 mb-4">
                <Compass className="w-5 h-5 text-blue-500" />
                <h2 className="text-lg font-bold text-gray-900">{t.orientTitle}</h2>
              </div>
              <div className="space-y-3">
                <Link
                  to="/Emergency"
                  className="flex items-center justify-center gap-2 w-full rounded-xl px-4 py-3.5 text-white font-semibold shadow-md active:scale-[0.98] transition-transform"
                  style={{ background: "linear-gradient(135deg, #F97316 0%, #EF4444 100%)" }}
                >
                  <Phone className="w-5 h-5" />
                  {t.emergencyBtn}
                </Link>
                <Button onClick={handleShare} variant="outline" className="w-full justify-center gap-2 h-12">
                  <Share2 className="w-4 h-4" />
                  {copied ? t.shareCopied : t.shareBtn}
                </Button>
              </div>
              <p className="mt-4 text-center italic text-gray-600">{t.quote}</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-rose-50 to-orange-50">
            <CardContent className="p-5 md:p-6 text-center">
              <h2 className="text-lg font-bold text-gray-900 mb-2">{t.closingTitle}</h2>
              <p className="text-gray-700 leading-relaxed">{t.closing}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}