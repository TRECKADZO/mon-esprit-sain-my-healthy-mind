import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { 
  Smile, Frown, Meh, Zap, CloudRain, Sun, Cloud, Heart,
  ThumbsUp, Coffee, Brain, Star, Moon, Angry, Laugh,
  Frown as Worried, Activity, Award, Gift, Music, X, Plus
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const predefinedEmotions = {
  fr: [
    { id: "joyful", label: "Joyeux", icon: Sun, color: "from-yellow-400 to-orange-400" },
    { id: "happy", label: "Heureux", icon: Smile, color: "from-green-400 to-emerald-400" },
    { id: "calm", label: "Calme", icon: Cloud, color: "from-blue-400 to-cyan-400" },
    { id: "excited", label: "Excité", icon: Zap, color: "from-purple-400 to-pink-400" },
    { id: "grateful", label: "Reconnaissant", icon: Heart, color: "from-pink-400 to-rose-400" },
    { id: "proud", label: "Fier", icon: Award, color: "from-indigo-400 to-purple-400" },
    { id: "peaceful", label: "Paisible", icon: Moon, color: "from-indigo-300 to-blue-300" },
    { id: "energetic", label: "Énergique", icon: Activity, color: "from-orange-400 to-red-400" },
    { id: "neutral", label: "Neutre", icon: Meh, color: "from-gray-400 to-slate-400" },
    { id: "tired", label: "Fatigué", icon: Coffee, color: "from-amber-400 to-yellow-500" },
    { id: "anxious", label: "Anxieux", icon: Worried, color: "from-orange-400 to-amber-400" },
    { id: "sad", label: "Triste", icon: Frown, color: "from-indigo-400 to-purple-400" },
    { id: "stressed", label: "Stressé", icon: CloudRain, color: "from-red-400 to-pink-400" },
    { id: "angry", label: "En colère", icon: Angry, color: "from-red-500 to-rose-500" },
    { id: "lonely", label: "Seul", icon: Cloud, color: "from-gray-500 to-slate-500" },
    { id: "overwhelmed", label: "Submergé", icon: Brain, color: "from-purple-500 to-indigo-500" }
  ],
  en: [
    { id: "joyful", label: "Joyful", icon: Sun, color: "from-yellow-400 to-orange-400" },
    { id: "happy", label: "Happy", icon: Smile, color: "from-green-400 to-emerald-400" },
    { id: "calm", label: "Calm", icon: Cloud, color: "from-blue-400 to-cyan-400" },
    { id: "excited", label: "Excited", icon: Zap, color: "from-purple-400 to-pink-400" },
    { id: "grateful", label: "Grateful", icon: Heart, color: "from-pink-400 to-rose-400" },
    { id: "proud", label: "Proud", icon: Award, color: "from-indigo-400 to-purple-400" },
    { id: "peaceful", label: "Peaceful", icon: Moon, color: "from-indigo-300 to-blue-300" },
    { id: "energetic", label: "Energetic", icon: Activity, color: "from-orange-400 to-red-400" },
    { id: "neutral", label: "Neutral", icon: Meh, color: "from-gray-400 to-slate-400" },
    { id: "tired", label: "Tired", icon: Coffee, color: "from-amber-400 to-yellow-500" },
    { id: "anxious", label: "Anxious", icon: Worried, color: "from-orange-400 to-amber-400" },
    { id: "sad", label: "Sad", icon: Frown, color: "from-indigo-400 to-purple-400" },
    { id: "stressed", label: "Stressed", icon: CloudRain, color: "from-red-400 to-pink-400" },
    { id: "angry", label: "Angry", icon: Angry, color: "from-red-500 to-rose-500" },
    { id: "lonely", label: "Lonely", icon: Cloud, color: "from-gray-500 to-slate-500" },
    { id: "overwhelmed", label: "Overwhelmed", icon: Brain, color: "from-purple-500 to-indigo-500" }
  ]
};

const translations = {
  fr: {
    selectEmotions: "Sélectionnez vos émotions",
    intensity: "Intensité",
    addCustom: "Ajouter émotion personnalisée",
    customPlaceholder: "Ex: nostalgique, inspiré...",
    add: "Ajouter"
  },
  en: {
    selectEmotions: "Select your emotions",
    intensity: "Intensity",
    addCustom: "Add custom emotion",
    customPlaceholder: "Ex: nostalgic, inspired...",
    add: "Add"
  }
};

export default function MultiEmotionSelector({ selectedEmotions = [], onChange, language = "fr" }) {
  const [customInput, setCustomInput] = useState("");
  const [showCustomInput, setShowCustomInput] = useState(false);
  const t = translations[language];
  const emotions = predefinedEmotions[language];

  const handleToggleEmotion = (emotionId) => {
    const exists = selectedEmotions.find(e => e.emotion === emotionId);
    
    if (exists) {
      onChange(selectedEmotions.filter(e => e.emotion !== emotionId));
    } else {
      onChange([...selectedEmotions, { emotion: emotionId, intensity: 5 }]);
    }
  };

  const handleIntensityChange = (emotionId, intensity) => {
    onChange(
      selectedEmotions.map(e => 
        e.emotion === emotionId ? { ...e, intensity } : e
      )
    );
  };

  const handleAddCustom = () => {
    if (customInput.trim()) {
      onChange([...selectedEmotions, { emotion: customInput.trim(), intensity: 5 }]);
      setCustomInput("");
      setShowCustomInput(false);
    }
  };

  const getEmotionData = (emotionId) => {
    return emotions.find(e => e.id === emotionId) || {
      label: emotionId,
      icon: Star,
      color: "from-purple-400 to-pink-400"
    };
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold text-gray-900 mb-4">{t.selectEmotions}</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {emotions.map((emotion) => {
            const Icon = emotion.icon;
            const isSelected = selectedEmotions.some(e => e.emotion === emotion.id);

            return (
              <motion.button
                key={emotion.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleToggleEmotion(emotion.id)}
                className={`relative p-3 rounded-xl transition-all ${
                  isSelected 
                    ? 'ring-4 ring-purple-400 shadow-xl' 
                    : 'hover:shadow-lg'
                }`}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${emotion.color} rounded-xl ${isSelected ? 'opacity-100' : 'opacity-70'}`} />
                <div className="relative flex flex-col items-center gap-2">
                  <Icon className="w-6 h-6 text-white" />
                  <span className="text-xs font-medium text-white text-center">{emotion.label}</span>
                  {isSelected && (
                    <div className="absolute -top-1 -right-1 w-5 h-5 bg-white rounded-full flex items-center justify-center">
                      <span className="text-purple-600 text-xs font-bold">✓</span>
                    </div>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Custom emotion input */}
      <div>
        {showCustomInput ? (
          <div className="flex gap-2">
            <Input
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder={t.customPlaceholder}
              className="flex-1"
              onKeyPress={(e) => e.key === 'Enter' && handleAddCustom()}
            />
            <Button onClick={handleAddCustom} className="bg-purple-500 text-white">
              <Plus className="w-4 h-4 mr-2" />
              {t.add}
            </Button>
            <Button variant="ghost" onClick={() => setShowCustomInput(false)}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <Button 
            variant="outline" 
            onClick={() => setShowCustomInput(true)}
            className="w-full"
          >
            <Plus className="w-4 h-4 mr-2" />
            {t.addCustom}
          </Button>
        )}
      </div>

      {/* Selected emotions with intensity sliders */}
      <AnimatePresence>
        {selectedEmotions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-4"
          >
            {selectedEmotions.map((selected) => {
              const emotionData = getEmotionData(selected.emotion);
              const Icon = emotionData.icon;

              return (
                <motion.div
                  key={selected.emotion}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="bg-gray-50 rounded-xl p-4"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-10 h-10 bg-gradient-to-br ${emotionData.color} rounded-lg flex items-center justify-center`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-gray-900">{emotionData.label}</p>
                      <p className="text-sm text-gray-600">{t.intensity}: {selected.intensity}/10</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleToggleEmotion(selected.emotion)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                  <Slider
                    value={[selected.intensity]}
                    onValueChange={(vals) => handleIntensityChange(selected.emotion, vals[0])}
                    max={10}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}