import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Lightbulb, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

const tips = {
  fr: [
    {
      title: "Respiration profonde",
      content: "Prenez 5 minutes pour pratiquer la respiration profonde : inspirez pendant 4 secondes, retenez pendant 4 secondes, expirez pendant 6 secondes."
    },
    {
      title: "Gratitude quotidienne",
      content: "Notez trois choses pour lesquelles vous êtes reconnaissant aujourd'hui. La gratitude améliore l'humeur et réduit le stress."
    },
    {
      title: "Mouvement doux",
      content: "Une marche de 10 minutes peut améliorer votre humeur et réduire l'anxiété. Le mouvement libère des endorphines naturelles."
    },
    {
      title: "Connexion sociale",
      content: "Contactez un ami ou un proche. Les connexions sociales sont essentielles pour le bien-être mental."
    },
    {
      title: "Pause numérique",
      content: "Accordez-vous une pause de 30 minutes sans écran. Votre cerveau a besoin de repos pour se régénérer."
    }
  ],
  en: [
    {
      title: "Deep Breathing",
      content: "Take 5 minutes for deep breathing: inhale for 4 seconds, hold for 4 seconds, exhale for 6 seconds."
    },
    {
      title: "Daily Gratitude",
      content: "Write down three things you're grateful for today. Gratitude improves mood and reduces stress."
    },
    {
      title: "Gentle Movement",
      content: "A 10-minute walk can improve your mood and reduce anxiety. Movement releases natural endorphins."
    },
    {
      title: "Social Connection",
      content: "Reach out to a friend or loved one. Social connections are essential for mental well-being."
    },
    {
      title: "Digital Detox",
      content: "Take a 30-minute break from screens. Your brain needs rest to regenerate."
    }
  ]
};

export default function WellnessTip({ language }) {
  const [currentTip, setCurrentTip] = useState(0);
  const t = tips[language];

  const getNewTip = () => {
    const newIndex = Math.floor(Math.random() * t.length);
    setCurrentTip(newIndex);
  };

  useEffect(() => {
    getNewTip();
  }, [language]);

  const tip = t[currentTip];

  return (
    <Card className="border-none shadow-xl bg-gradient-to-br from-amber-50 to-orange-50">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            {language === "fr" ? "Conseil du jour" : "Tip of the Day"}
          </CardTitle>
          <Button 
            variant="ghost" 
            size="icon"
            aria-label="Afficher un nouveau conseil"
            onClick={getNewTip}
            className="hover:bg-amber-100"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <h3 className="font-semibold text-lg text-gray-900 mb-2">{tip.title}</h3>
        <p className="text-gray-600 leading-relaxed">{tip.content}</p>
      </CardContent>
    </Card>
  );
}