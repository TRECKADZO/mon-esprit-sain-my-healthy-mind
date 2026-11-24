import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { X, Heart } from "lucide-react";
import Mascot from "./Mascot";
import confetti from "canvas-confetti";

const translations = {
  fr: {
    title: "Câlin quotidien",
    accept: "Accepter le câlin",
    messages: [
      "Tu es incroyable, ne l'oublie jamais ! 💖",
      "Chaque petit pas compte, tu fais du super boulot ! 🌟",
      "Tu mérites tout le bonheur du monde 🌈",
      "Sois fier de toi aujourd'hui ! ✨",
      "Tu es plus fort que tu ne le penses 💪",
      "Respire... Tu gères à merveille ! 🌸",
      "Ta présence illumine le monde 🌟",
      "Continue comme ça, tu es sur la bonne voie ! 🎯",
      "Tu as le droit d'être fier de chaque effort 🦋",
      "Aujourd'hui est une nouvelle opportunité de briller ☀️",
      "Ton sourire peut changer la journée de quelqu'un 😊",
      "Tu es exactement là où tu dois être 🌿",
      "Prends soin de toi, tu le mérites ! 🫶",
      "Tu es une source d'inspiration pour les autres 🌺",
      "Chaque journée avec toi est un cadeau 🎁",
      "Ta bienveillance est une force immense 💫",
      "Crois en toi, tu es capable de grandes choses 🚀",
      "Tu fais une différence dans le monde, même sans t'en rendre compte 🌍",
      "Ta gentillesse est contagieuse, continue ! 🤗",
      "Aujourd'hui, célèbre tes petites victoires 🏆",
      "Tu es aimé(e) et apprécié(e) 💗",
      "Chaque respiration est une nouvelle chance 🍃",
      "Tu es unique et c'est ta plus grande force 🦄",
      "Ton courage inspire ceux qui t'entourent 🌠",
      "Même les petits pas mènent loin 👣",
      "Tu rayonnes de l'intérieur 🌟",
      "La vie est plus belle avec toi dedans 🌸",
      "Tu mérites toute la douceur du monde 🍯",
      "Aujourd'hui, tu es exactement assez 💝",
      "Ton potentiel est illimité ✨"
    ]
  },
  en: {
    title: "Daily Hug",
    accept: "Accept the hug",
    messages: [
      "You're amazing, never forget that! 💖",
      "Every little step counts, you're doing great! 🌟",
      "You deserve all the happiness in the world 🌈",
      "Be proud of yourself today! ✨",
      "You're stronger than you think 💪",
      "Breathe... You're handling this beautifully! 🌸",
      "Your presence lights up the world 🌟",
      "Keep going, you're on the right path! 🎯",
      "You have every right to be proud of your efforts 🦋",
      "Today is a new opportunity to shine ☀️",
      "Your smile can change someone's day 😊",
      "You are exactly where you need to be 🌿",
      "Take care of yourself, you deserve it! 🫶",
      "You are an inspiration to others 🌺",
      "Every day with you is a gift 🎁",
      "Your kindness is an immense strength 💫",
      "Believe in yourself, you are capable of great things 🚀",
      "You make a difference in the world, even without realizing it 🌍",
      "Your kindness is contagious, keep it up! 🤗",
      "Today, celebrate your small victories 🏆",
      "You are loved and appreciated 💗",
      "Every breath is a new chance 🍃",
      "You are unique and that's your greatest strength 🦄",
      "Your courage inspires those around you 🌠",
      "Even small steps lead far 👣",
      "You radiate from within 🌟",
      "Life is more beautiful with you in it 🌸",
      "You deserve all the gentleness in the world 🍯",
      "Today, you are exactly enough 💝",
      "Your potential is unlimited ✨"
    ]
  }
};

// Get a deterministic message index based on the day of the year
function getDailyMessageIndex(messagesCount) {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now - start;
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);
  return dayOfYear % messagesCount;
}

export default function DailyHug({ language = "fr" }) {
  const [isVisible, setIsVisible] = useState(false);
  const [message, setMessage] = useState("");
  const [hasAccepted, setHasAccepted] = useState(false);
  const t = translations[language];

  useEffect(() => {
    const lastHug = localStorage.getItem('last-hug-date');
    const today = new Date().toDateString();
    
    if (lastHug !== today) {
      // Mark as shown immediately so it doesn't reappear on reload
      localStorage.setItem('last-hug-date', today);
      setTimeout(() => {
        setIsVisible(true);
        const randomMessage = t.messages[getDailyMessageIndex(t.messages.length)];
        setMessage(randomMessage);
      }, 2000);
    }
  }, [language]);

  const handleAccept = () => {
    setHasAccepted(true);
    
    // Confetti explosion
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#FF6B9D', '#C44569', '#FFC048', '#F8B500']
    });

    setTimeout(() => {
      setIsVisible(false);
      setHasAccepted(false);
    }, 3000);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm"
          onClick={() => setIsVisible(false)}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 50 }}
            transition={{ type: "spring", damping: 20 }}
            onClick={(e) => e.stopPropagation()}
          >
            <Card className="p-8 max-w-md mx-auto bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 border-2 border-pink-200/50 shadow-2xl relative overflow-hidden">
              {/* Close button */}
              <Button
                variant="ghost"
                size="icon"
                aria-label="Fermer"
                className="absolute top-2 right-2"
                onClick={() => setIsVisible(false)}
              >
                <X className="w-4 h-4" />
              </Button>

              {/* Floating hearts */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {[...Array(8)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute"
                    initial={{ 
                      x: Math.random() * 100 + "%",
                      y: "100%",
                      opacity: 0.6
                    }}
                    animate={{
                      y: "-20%",
                      opacity: 0
                    }}
                    transition={{
                      duration: 3 + Math.random() * 2,
                      delay: Math.random() * 2,
                      repeat: Infinity
                    }}
                  >
                    <Heart className="w-4 h-4 text-pink-400 fill-pink-400" />
                  </motion.div>
                ))}
              </div>

              <div className="text-center space-y-6 relative z-10">
                <h3 className="text-2xl font-bold text-gray-800">{t.title}</h3>
                
                <Mascot 
                  expression={hasAccepted ? "celebrating" : "loving"}
                  size="lg"
                />

                <motion.p
                  key={message}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-lg font-medium text-gray-700 leading-relaxed"
                >
                  {message}
                </motion.p>

                {!hasAccepted ? (
                  <Button
                    onClick={handleAccept}
                    size="lg"
                    className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white shadow-lg hover:shadow-xl transition-all"
                  >
                    <Heart className="w-5 h-5 mr-2 fill-current" />
                    {t.accept}
                  </Button>
                ) : (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="text-6xl"
                  >
                    🤗
                  </motion.div>
                )}
              </div>
            </Card>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}