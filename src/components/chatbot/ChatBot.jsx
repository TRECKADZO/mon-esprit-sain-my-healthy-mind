import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MessageCircle, X, Send, Minimize2, Maximize2, Sparkles, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    title: "Assistant IA",
    subtitle: "Comment puis-je vous aider ?",
    placeholder: "Posez-moi une question...",
    send: "Envoyer",
    close: "Fermer",
    suggestions: [
      "Comment enregistrer mon humeur ?",
      "Comment trouver un thérapeute ?",
      "Comment fonctionne l'auto-évaluation ?",
      "Quels sont les plans de traitement ?"
    ],
    greeting: "Bonjour ! Je suis votre assistant IA pour MonEspritSain. Je peux vous aider avec :\n\n• Navigation dans l'application\n• Comprendre les fonctionnalités\n• Conseils de bien-être mental\n• Trouver un spécialiste\n• Gérer vos rendez-vous\n\nComment puis-je vous aider aujourd'hui ?"
  },
  en: {
    title: "AI Assistant",
    subtitle: "How can I help you?",
    placeholder: "Ask me a question...",
    send: "Send",
    close: "Close",
    suggestions: [
      "How do I log my mood?",
      "How do I find a therapist?",
      "How does self-assessment work?",
      "What are treatment plans?"
    ],
    greeting: "Hello! I'm your AI assistant for MonEspritSain. I can help you with:\n\n• App navigation\n• Understanding features\n• Mental wellness tips\n• Finding a specialist\n• Managing appointments\n\nHow can I assist you today?"
  }
};

export default function ChatBot({ language }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [user, setUser] = useState(null);
  const t = translations[language];

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
      } catch (error) {
        console.error("Error loading user:", error);
      }
    };
    loadUser();
  }, []);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([
        {
          role: "assistant",
          content: t.greeting,
          timestamp: new Date()
        }
      ]);
    }
  }, [isOpen]);

  const sendMessageMutation = useMutation({
    mutationFn: async (userMessage) => {
      // Get user context
      const context = await buildUserContext();
      
      // Build conversation history
      const conversationHistory = messages.map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      // Create enhanced prompt
      const systemPrompt = `Tu es un assistant virtuel bienveillant pour MonEspritSain, une application de santé mentale. 

CONTEXTE UTILISATEUR:
${context}

CAPACITÉS:
- Aide à la navigation dans l'app
- Explique les fonctionnalités (journal d'humeur, auto-évaluations, plans de traitement, etc.)
- Donne des conseils de bien-être mental généraux
- Guide pour trouver et réserver des thérapeutes
- Aide à la gestion des rendez-vous
- Support émotionnel de base (mais rappelle toujours de consulter un professionnel)

INSTRUCTIONS:
- Réponds en français
- Sois empathique et bienveillant
- Garde les réponses concises (2-3 paragraphes max)
- Si question médicale sérieuse, recommande de consulter un spécialiste
- Utilise des emojis appropriés pour l'empathie
- Propose des actions concrètes dans l'app quand pertinent

Question de l'utilisateur: ${userMessage}`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: systemPrompt,
        add_context_from_internet: false
      });

      return response;
    },
    onSuccess: (response) => {
      setMessages(prev => [...prev, {
        role: "assistant",
        content: response,
        timestamp: new Date()
      }]);
    },
  });

  const buildUserContext = async () => {
    let context = `Type de profil: ${user?.profile_type || 'non défini'}\n`;
    
    try {
      // Get mood entries
      const moodEntries = await base44.entities.MoodEntry.list('-date', 7);
      if (moodEntries.length > 0) {
        const avgMood = moodEntries.reduce((sum, entry) => sum + entry.intensity, 0) / moodEntries.length;
        context += `Humeur moyenne (7 derniers jours): ${avgMood.toFixed(1)}/10\n`;
      }

      // Get appointments
      const appointments = await base44.entities.Appointment.filter({ patient_email: user?.email });
      const upcoming = appointments.filter(apt => new Date(apt.appointment_date) > new Date()).length;
      context += `Rendez-vous à venir: ${upcoming}\n`;

      // Get treatment plans
      const plans = await base44.entities.TreatmentPlan.list();
      const activePlan = plans.find(p => p.status === 'active');
      if (activePlan) {
        context += `Plan de traitement actif: ${activePlan.title} (${activePlan.completion_percentage}% complété)\n`;
      }
    } catch (error) {
      console.error("Error building context:", error);
    }

    return context;
  };

  const handleSend = () => {
    if (!inputValue.trim()) return;

    const userMessage = inputValue.trim();
    setMessages(prev => [...prev, {
      role: "user",
      content: userMessage,
      timestamp: new Date()
    }]);
    setInputValue("");

    sendMessageMutation.mutate(userMessage);
  };

  const handleSuggestionClick = (suggestion) => {
    setInputValue(suggestion);
  };

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="fixed bottom-6 right-6 z-50"
        >
          <Button
            onClick={() => setIsOpen(true)}
            className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 hover:opacity-90 text-white shadow-2xl"
          >
            <MessageCircle className="w-8 h-8" />
          </Button>
        </motion.div>
      )}

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ 
              opacity: 1, 
              scale: 1, 
              y: 0,
              height: isMinimized ? "60px" : "600px"
            }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="fixed bottom-6 right-6 w-[400px] bg-white rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-white">{t.title}</h3>
                  <p className="text-xs text-white/80">{t.subtitle}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Réduire ou agrandir l'assistant"
                  onClick={() => setIsMinimized(!isMinimized)}
                  className="text-white hover:bg-white/20"
                >
                  {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Fermer l'assistant"
                  onClick={() => setIsOpen(false)}
                  className="text-white hover:bg-white/20"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Messages */}
            {!isMinimized && (
              <>
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                  {messages.map((message, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] p-3 rounded-2xl ${
                          message.role === 'user'
                            ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                            : 'bg-white text-gray-900 shadow-md'
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                      </div>
                    </motion.div>
                  ))}
                  
                  {sendMessageMutation.isPending && (
                    <div className="flex justify-start">
                      <div className="bg-white p-3 rounded-2xl shadow-md">
                        <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
                      </div>
                    </div>
                  )}

                  {/* Suggestions */}
                  {messages.length === 1 && (
                    <div className="space-y-2">
                      <p className="text-xs text-gray-500 text-center">Suggestions:</p>
                      {t.suggestions.map((suggestion, index) => (
                        <motion.button
                          key={index}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          onClick={() => handleSuggestionClick(suggestion)}
                          className="w-full p-3 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow text-sm text-left text-gray-700"
                        >
                          {suggestion}
                        </motion.button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Input */}
                <div className="p-4 bg-white border-t">
                  <div className="flex gap-2">
                    <Textarea
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      placeholder={t.placeholder}
                      className="flex-1 min-h-[50px] max-h-[100px]"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSend();
                        }
                      }}
                    />
                    <Button
                      onClick={handleSend}
                      disabled={!inputValue.trim() || sendMessageMutation.isPending}
                      className="bg-gradient-to-r from-blue-500 to-purple-500 hover:opacity-90 text-white"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}