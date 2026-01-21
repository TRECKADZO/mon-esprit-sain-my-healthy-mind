import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Plus, X, Sparkles } from "lucide-react";
import confetti from "canvas-confetti";

const translations = {
  fr: {
    title: "Journal de gratitude",
    subtitle: "Pour quoi êtes-vous reconnaissant(e) aujourd'hui ?",
    placeholder: "J'apprécie...",
    add: "Ajouter",
    completed: "Journal complété !",
    keepGoing: "Continuez comme ça !",
    items: "choses notées",
    todayEntry: "Entrée du jour"
  },
  en: {
    title: "Gratitude Journal",
    subtitle: "What are you grateful for today?",
    placeholder: "I appreciate...",
    add: "Add",
    completed: "Journal completed!",
    keepGoing: "Keep it up!",
    items: "items noted",
    todayEntry: "Today's entry"
  }
};

export default function GratitudeJournal({ language = "fr" }) {
  const [gratitudeText, setGratitudeText] = useState("");
  const [items, setItems] = useState([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const queryClient = useQueryClient();
  const t = translations[language];

  const today = new Date().toISOString().split('T')[0];

  const { data: todayEntry } = useQuery({
    queryKey: ['gratitudeEntry', today],
    queryFn: async () => {
      try {
        const entries = await base44.entities.GratitudeEntry.filter({ date: today });
        return entries[0] || null;
      } catch (error) {
        console.error('Error loading gratitude entry:', error);
        return null;
      }
    },
  });

  useEffect(() => {
    if (todayEntry?.gratitude_items) {
      setItems(todayEntry.gratitude_items);
    }
  }, [todayEntry]);

  const saveEntryMutation = useMutation({
    mutationFn: async (gratitudeItems) => {
      if (todayEntry) {
        await base44.entities.GratitudeEntry.update(todayEntry.id, {
          gratitude_items: gratitudeItems
        });
      } else {
        await base44.entities.GratitudeEntry.create({
          date: today,
          gratitude_items: gratitudeItems
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gratitudeEntry'] });
    },
  });

  const handleAdd = () => {
    const trimmed = gratitudeText.trim();
    
    // Validation de sécurité
    if (!trimmed) return;
    if (trimmed.length > 500) {
      alert(language === 'fr' ? "Texte trop long (max 500 caractères)" : "Text too long (max 500 characters)");
      return;
    }
    if (items.length >= 20) {
      alert(language === 'fr' ? "Maximum 20 entrées par jour" : "Maximum 20 entries per day");
      return;
    }

    const newItems = [...items, trimmed];
    setItems(newItems);
    setGratitudeText("");
    saveEntryMutation.mutate(newItems);

    if (newItems.length === 3) {
      setShowSuccess(true);
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 }
      });
      setTimeout(() => setShowSuccess(false), 3000);
    }
  };

  const handleRemove = (index) => {
    const newItems = items.filter((_, i) => i !== index);
    setItems(newItems);
    saveEntryMutation.mutate(newItems);
  };

  return (
    <Card className="border-none shadow-xl bg-gradient-to-br from-pink-50 to-rose-50 overflow-hidden">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Heart className="w-5 h-5 text-pink-500" />
          {t.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-600">{t.subtitle}</p>

        <div className="flex gap-2">
          <Input
            value={gratitudeText}
            onChange={(e) => setGratitudeText(e.target.value)}
            placeholder={t.placeholder}
            onKeyPress={(e) => e.key === 'Enter' && handleAdd()}
            className="flex-1"
          />
          <Button
            onClick={handleAdd}
            disabled={!gratitudeText.trim()}
            className="bg-gradient-to-r from-pink-500 to-rose-500 text-white"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        <AnimatePresence>
          {items.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-2"
            >
              {items.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="flex items-center gap-2 p-3 bg-white rounded-lg shadow-sm"
                >
                  <span className="text-pink-500">💖</span>
                  <span className="flex-1 text-sm text-gray-900 break-words">{item}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemove(index)}
                    className="h-8 w-8 p-0"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center p-4 bg-green-100 rounded-lg"
          >
            <Sparkles className="w-8 h-8 text-green-500 mx-auto mb-2" />
            <p className="font-bold text-green-900">{t.completed}</p>
            <p className="text-sm text-green-700">{t.keepGoing}</p>
          </motion.div>
        )}

        {items.length > 0 && (
          <div className="text-center text-sm text-gray-500">
            {items.length} {t.items}
          </div>
        )}
      </CardContent>
    </Card>
  );
}