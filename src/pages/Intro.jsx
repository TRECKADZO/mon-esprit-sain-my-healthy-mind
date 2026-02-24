import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Brain, Sparkles, Users, ArrowRight, Circle } from "lucide-react";
import { createPageUrl } from "@/utils";

const translations = {
  fr: {
    greeting: "Bonjour! 👋",
    skip: "Passer",
    next: "Suivant",
    start: "Commencer",
    slides: [
      {
        title: "Bienvenue dans votre espace de bien-être",
        description: "Un sanctuaire numérique pour prendre soin de votre santé mentale",
        icon: Heart,
        gradient: "from-rose-400 via-pink-400 to-purple-400"
      },
      {
        title: "Suivez votre humeur au quotidien",
        description: "Comprenez vos émotions et identifiez les patterns qui influencent votre bien-être",
        icon: Brain,
        gradient: "from-blue-400 via-cyan-400 to-teal-400"
      },
      {
        title: "Intelligence artificielle personnalisée",
        description: "Recevez des recommandations adaptées à votre parcours unique",
        icon: Sparkles,
        gradient: "from-purple-400 via-violet-400 to-indigo-400"
      },
      {
        title: "Connectez-vous avec des professionnels",
        description: "Accédez à un réseau de thérapeutes qualifiés près de chez vous",
        icon: Users,
        gradient: "from-emerald-400 via-teal-400 to-cyan-400"
      },
      {
        title: "Commençons votre parcours de bien-être",
        description: "Explorez nos outils de suivi d'humeur, d'auto-évaluation et de connexion avec des thérapeutes",
        icon: Sparkles,
        gradient: "from-indigo-400 via-purple-400 to-pink-400"
      }
    ]
  },
  en: {
    greeting: "Hello! 👋",
    skip: "Skip",
    next: "Next",
    start: "Get Started",
    slides: [
      {
        title: "Welcome to your wellness space",
        description: "A digital sanctuary to take care of your mental health",
        icon: Heart,
        gradient: "from-rose-400 via-pink-400 to-purple-400"
      },
      {
        title: "Track your daily mood",
        description: "Understand your emotions and identify patterns that influence your wellbeing",
        icon: Brain,
        gradient: "from-blue-400 via-cyan-400 to-teal-400"
      },
      {
        title: "Personalized artificial intelligence",
        description: "Receive recommendations tailored to your unique journey",
        icon: Sparkles,
        gradient: "from-purple-400 via-violet-400 to-indigo-400"
      },
      {
        title: "Connect with professionals",
        description: "Access a network of qualified therapists near you",
        icon: Users,
        gradient: "from-emerald-400 via-teal-400 to-cyan-400"
      },
      {
        title: "Let's begin your wellness journey",
        description: "Explore our mood tracking, self-assessment tools and connect with therapists",
        icon: Sparkles,
        gradient: "from-indigo-400 via-purple-400 to-pink-400"
      }
    ]
  }
};

export default function Intro() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [language, setLanguage] = useState("fr");
  const t = translations[language];

  // Don't redirect if intro is already completed - let user access page normally
  // useEffect(() => {
  //   const introSeen = localStorage.getItem('intro-completed');
  //   if (introSeen) {
  //     window.location.href = createPageUrl('Home');
  //   }
  // }, []);

  const handleNext = () => {
    if (currentSlide < t.slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      completeIntro();
    }
  };

  const handleSkip = () => {
    completeIntro();
  };

  const completeIntro = () => {
    localStorage.setItem('intro-completed', 'true');
    // Force complete page reload to Home
    window.location.replace(window.location.origin + '/#/Home');
  };

  const slide = t.slides[currentSlide];
  const Icon = slide.icon;
  const isLastSlide = currentSlide === t.slides.length - 1;

  return (
    <div className="h-screen w-full flex flex-col relative bg-white overflow-y-auto">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          key={currentSlide}
          initial={{ opacity: 0, scale: 1.2 }}
          animate={{ opacity: 0.1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className={`absolute inset-0 bg-gradient-to-br ${slide.gradient}`}
        />
        
        {/* Floating particles */}
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 rounded-full bg-white/20"
            initial={{ 
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
              scale: Math.random() * 0.5 + 0.5
            }}
            animate={{
              y: [null, Math.random() * window.innerHeight],
              x: [null, Math.random() * window.innerWidth],
              scale: [null, Math.random() * 0.5 + 0.5]
            }}
            transition={{
              duration: Math.random() * 10 + 10,
              repeat: Infinity,
              ease: "linear"
            }}
          />
        ))}
      </div>

      {/* Skip Button - Fixed at top */}
      <div className="sticky top-0 left-0 right-0 flex justify-end p-4 md:p-8 z-20 bg-gradient-to-b from-white/80 to-transparent backdrop-blur-sm">
        <Button
          onClick={handleSkip}
          variant="ghost"
          className="text-gray-600 hover:text-gray-900 font-medium"
        >
          {t.skip}
        </Button>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center px-6 py-8 relative z-10">
        <div className="max-w-2xl w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -50 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="text-center"
            >
              {/* Greeting */}
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="mb-6"
              >
                <p className="text-2xl md:text-3xl font-semibold text-gray-800">
                  {t.greeting}
                </p>
              </motion.div>

              {/* Icon */}
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ 
                  duration: 0.8, 
                  delay: 0.2,
                  ease: [0.16, 1, 0.3, 1]
                }}
                className="mb-8 inline-block"
              >
                <div className={`w-24 h-24 md:w-32 md:h-32 rounded-[2rem] md:rounded-[2.5rem] bg-gradient-to-br ${slide.gradient} flex items-center justify-center shadow-2xl`}>
                  <Icon className="w-12 h-12 md:w-16 md:h-16 text-white" strokeWidth={1.5} />
                </div>
              </motion.div>

              {/* Title */}
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 leading-tight px-4"
              >
                {slide.title}
              </motion.h1>

              {/* Description */}
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.5 }}
                className="text-base md:text-lg lg:text-xl text-gray-600 leading-relaxed max-w-xl mx-auto px-6"
              >
                {slide.description}
              </motion.p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Navigation */}
      <div className="relative z-10 pb-12 pt-8 px-6 bg-gradient-to-t from-white/80 to-transparent backdrop-blur-sm">
        <div className="max-w-2xl mx-auto">
          {/* Progress Indicators */}
          <div className="flex justify-center gap-2 mb-8">
            {t.slides.map((_, index) => (
              <motion.button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className="relative"
                whileHover={{ scale: 1.2 }}
                whileTap={{ scale: 0.9 }}
              >
                <Circle
                  className={`w-3 h-3 transition-all duration-500 ${
                    index === currentSlide
                      ? 'text-gray-900 fill-gray-900'
                      : index < currentSlide
                      ? 'text-gray-400 fill-gray-400'
                      : 'text-gray-300'
                  }`}
                />
                {index === currentSlide && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="absolute inset-0 bg-gray-900 rounded-full"
                    initial={false}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                  />
                )}
              </motion.button>
            ))}
          </div>

          {/* Next Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Button
              onClick={handleNext}
              size="lg"
              className={`w-full h-14 text-lg font-semibold rounded-2xl shadow-2xl bg-gradient-to-r ${slide.gradient} text-white border-0 hover:shadow-3xl transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]`}
            >
              {isLastSlide ? t.start : t.next}
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}