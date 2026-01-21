import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Sparkles, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

const quotes = {
  fr: [
    {
      text: "La vie n'est pas d'attendre que l'orage passe, c'est d'apprendre à danser sous la pluie.",
      author: "Sénèque"
    },
    {
      text: "Le bonheur n'est pas une destination, c'est une façon de voyager.",
      author: "Margaret Lee Runbeck"
    },
    {
      text: "Chaque jour est une nouvelle chance de changer votre vie.",
      author: "Anonyme"
    },
    {
      text: "La seule façon de faire du bon travail est d'aimer ce que vous faites.",
      author: "Steve Jobs"
    },
    {
      text: "Soyez le changement que vous voulez voir dans le monde.",
      author: "Gandhi"
    },
    {
      text: "Le meilleur moment pour planter un arbre était il y a 20 ans. Le deuxième meilleur moment est maintenant.",
      author: "Proverbe chinois"
    },
    {
      text: "La paix vient de l'intérieur. Ne la cherchez pas à l'extérieur.",
      author: "Bouddha"
    },
    {
      text: "Vous êtes plus courageux que vous ne le croyez, plus fort que vous ne le semblez.",
      author: "A.A. Milne"
    }
  ],
  en: [
    {
      text: "Life isn't about waiting for the storm to pass, it's about learning to dance in the rain.",
      author: "Seneca"
    },
    {
      text: "Happiness is not a destination, it's a way of traveling.",
      author: "Margaret Lee Runbeck"
    },
    {
      text: "Every day is a new chance to change your life.",
      author: "Anonymous"
    },
    {
      text: "The only way to do great work is to love what you do.",
      author: "Steve Jobs"
    },
    {
      text: "Be the change you want to see in the world.",
      author: "Gandhi"
    },
    {
      text: "The best time to plant a tree was 20 years ago. The second best time is now.",
      author: "Chinese Proverb"
    },
    {
      text: "Peace comes from within. Do not seek it without.",
      author: "Buddha"
    },
    {
      text: "You are braver than you believe, stronger than you seem.",
      author: "A.A. Milne"
    }
  ]
};

export default function DailyInspiration({ language = "fr" }) {
  const [quoteIndex, setQuoteIndex] = useState(0);
  const languageQuotes = quotes[language];

  useEffect(() => {
    const today = new Date().getDate();
    setQuoteIndex(today % languageQuotes.length);
  }, [language]);

  const handleRefresh = () => {
    setQuoteIndex((prev) => (prev + 1) % languageQuotes.length);
  };

  const currentQuote = languageQuotes[quoteIndex];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card className="border-none shadow-xl bg-gradient-to-br from-amber-50 to-orange-50 overflow-hidden">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <Sparkles className="w-6 h-6 text-amber-500" />
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRefresh}
              className="h-8 w-8 p-0"
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
          <motion.div
            key={quoteIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-lg font-medium text-gray-900 mb-3 italic">
              "{currentQuote.text}"
            </p>
            <p className="text-sm text-gray-600 font-semibold">
              — {currentQuote.author}
            </p>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  );
}