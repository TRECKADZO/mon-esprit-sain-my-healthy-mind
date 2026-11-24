import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Bot, 
  Send, 
  X, 
  Minimize2, 
  Maximize2, 
  Loader2,
  Heart,
  Brain,
  Sparkles,
  TrendingUp,
  Calendar,
  Target,
  Wind,
  Play,
  Pause,
  Mic,
  MicOff,
  Volume2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    greeting: "Bonjour! Je suis votre coach bien-être IA. Comment puis-je vous aider aujourd'hui?",
    placeholder: "Posez-moi une question...",
    placeholderVoice: "🎤 Parlez ou écrivez...",
    exampleQuestions: [
      "✨ Résumé de ma semaine",
      "🎯 Mes progrès",
      "💭 Ressources pour mon humeur",
      "🌬️ Exercice de respiration",
      "🧘 Méditation guidée",
      "📊 Sur quoi me concentrer?"
    ],
    analyzing: "Analyse en cours...",
    listening: "🎤 À l'écoute...",
    processing: "Traitement...",
    weeklyReport: "📊 Rapport Hebdomadaire",
    resources: "📚 Ressources Recommandées",
    exercise: "🌬️ Exercice",
    meditation: "🧘 Méditation",
    focusAreas: "🎯 Zones de Focus",
    voiceNotSupported: "Vocal non supporté par votre navigateur"
  },
  en: {
    greeting: "Hello! I'm your AI wellness coach. How can I help you today?",
    placeholder: "Ask me a question...",
    placeholderVoice: "🎤 Speak or type...",
    exampleQuestions: [
      "✨ Weekly summary",
      "🎯 My progress",
      "💭 Resources for my mood",
      "🌬️ Breathing exercise",
      "🧘 Guided meditation",
      "📊 What to focus on?"
    ],
    analyzing: "Analyzing...",
    listening: "🎤 Listening...",
    processing: "Processing...",
    weeklyReport: "📊 Weekly Report",
    resources: "📚 Recommended Resources",
    exercise: "🌬️ Exercise",
    meditation: "🧘 Meditation",
    focusAreas: "🎯 Focus Areas",
    voiceNotSupported: "Voice not supported by your browser"
  }
};

export default function ChatBotEnhanced({ 
  language = "fr", 
  isFullPage = false 
}) {
  const [isOpen, setIsOpen] = useState(isFullPage);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [user, setUser] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState(null);
  const messagesEndRef = useRef(null);
  const t = translations[language];

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      
      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = false;
      recognitionInstance.lang = language === 'fr' ? 'fr-FR' : 'en-US';
      
      recognitionInstance.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
      };
      
      recognitionInstance.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };
      
      recognitionInstance.onend = () => {
        setIsListening(false);
      };
      
      setRecognition(recognitionInstance);
    }
  }, [language]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Fetch user data
  const { data: moodEntries } = useQuery({
    queryKey: ['moodEntries'],
    queryFn: () => base44.entities.MoodEntry.list('-date', 30),
    initialData: [],
  });

  const { data: assessments } = useQuery({
    queryKey: ['assessments'],
    queryFn: () => base44.entities.WellnessAssessment.list('-date', 10),
    initialData: [],
  });

  const { data: goals } = useQuery({
    queryKey: ['goals'],
    queryFn: () => base44.entities.MentalHealthGoal.list(),
    initialData: [],
  });

  const { data: resources } = useQuery({
    queryKey: ['resources'],
    queryFn: () => base44.entities.Resource.list(),
    initialData: [],
  });

  const { data: treatmentPlans } = useQuery({
    queryKey: ['treatmentPlans'],
    queryFn: () => base44.entities.TreatmentPlan.list('-created_date', 5),
    initialData: [],
  });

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
      setMessages([{
        role: "assistant",
        content: t.greeting,
        timestamp: new Date()
      }]);
    }
  }, [isOpen, t.greeting, messages.length]);

  const toggleVoiceInput = () => {
    if (!recognition) {
      alert(t.voiceNotSupported);
      return;
    }

    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      recognition.start();
      setIsListening(true);
    }
  };

  const sendMessageMutation = useMutation({
    mutationFn: async (userMessage) => {
      const recentMoods = moodEntries.slice(0, 7);
      const latestAssessment = assessments[0];
      const activeGoals = goals.filter(g => g.status === 'active');
      const activePlan = treatmentPlans.find(p => p.status === 'active');

      const avgIntensity = recentMoods.length > 0 
        ? recentMoods.reduce((sum, m) => sum + (m.intensity || 0), 0) / recentMoods.length 
        : 0;
      
      const moodCounts = recentMoods.reduce((acc, m) => {
        acc[m.mood] = (acc[m.mood] || 0) + 1;
        return acc;
      }, {});
      
      const dominantMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'neutral';

      const lowerMessage = userMessage.toLowerCase();
      const isWeeklySummary = lowerMessage.includes('semaine') || lowerMessage.includes('week') || lowerMessage.includes('résumé') || lowerMessage.includes('summary');
      const isResourceRequest = lowerMessage.includes('ressource') || lowerMessage.includes('resource') || lowerMessage.includes('aide') || lowerMessage.includes('help');
      const isBreathingExercise = lowerMessage.includes('respiration') || lowerMessage.includes('breathing') || lowerMessage.includes('breathe');
      const isMeditation = lowerMessage.includes('méditation') || lowerMessage.includes('meditation') || lowerMessage.includes('calme') || lowerMessage.includes('calm');
      const isFocusAreas = lowerMessage.includes('concentrer') || lowerMessage.includes('focus') || lowerMessage.includes('priorité') || lowerMessage.includes('priority');

      const systemPrompt = `Tu es un coach bien-être IA empathique et professionnel spécialisé en santé mentale.

DONNÉES UTILISATEUR ACTUELLES:

HUMEUR (7 derniers jours):
${recentMoods.map(m => `- ${m.date}: ${m.mood} (intensité: ${m.intensity}/10)${m.notes ? ` - "${m.notes}"` : ''}`).join('\n')}

Humeur dominante: ${dominantMood}
Intensité moyenne: ${avgIntensity.toFixed(1)}/10

${latestAssessment ? `
DERNIÈRE ÉVALUATION (${latestAssessment.assessment_type}):
- Score: ${latestAssessment.total_score}
- Sévérité: ${latestAssessment.severity_level}
- Date: ${latestAssessment.date}
` : ''}

${activeGoals.length > 0 ? `
OBJECTIFS ACTIFS:
${activeGoals.map(g => `- ${g.title} (${g.progress_percentage}% complété)`).join('\n')}
` : ''}

${activePlan ? `
PLAN DE TRAITEMENT ACTIF:
- Titre: ${activePlan.title}
- Progression: ${activePlan.completion_percentage}%
- Focus: ${activePlan.primary_focus?.join(', ')}
` : ''}

RESSOURCES DISPONIBLES:
${resources.slice(0, 5).map(r => `- ${language === 'fr' ? r.title_fr : r.title_en} (${r.type}, ${r.category})`).join('\n')}

INTENTION DÉTECTÉE:
${isWeeklySummary ? '- Demande de résumé hebdomadaire' : ''}
${isResourceRequest ? '- Demande de ressources personnalisées' : ''}
${isBreathingExercise ? '- Demande d\'exercice de respiration' : ''}
${isMeditation ? '- Demande de méditation guidée' : ''}
${isFocusAreas ? '- Demande de zones de focus' : ''}

DIRECTIVES DE RÉPONSE:

1. **RÉSUMÉ HEBDOMADAIRE**: Analyse les 7 derniers jours, identifie patterns, progrès et défis. Sois spécifique avec les données.

2. **RESSOURCES PERSONNALISÉES**: Recommande 3-4 ressources précises de la liste, en expliquant pourquoi elles correspondent à l'état actuel de l'utilisateur.

3. **EXERCICE DE RESPIRATION**: Propose un exercice adapté à l'intensité émotionnelle:
   - Si stress élevé (>7): Respiration 4-7-8 (calme profond)
   - Si anxiété modérée (5-7): Box breathing (équilibre)
   - Si énergie basse (<5): Respiration énergisante

4. **MÉDITATION GUIDÉE**: Propose une méditation de 5-10 min adaptée à l'humeur dominante:
   - Anxiété → Méditation d'ancrage
   - Tristesse → Méditation de compassion
   - Stress → Body scan relaxant

5. **ZONES DE FOCUS**: Analyse les objectifs, progression, et patterns pour suggérer 3 priorités concrètes pour la semaine prochaine.

IMPORTANT:
- Sois empathique mais pas condescendant
- Utilise les données réelles de l'utilisateur
- Donne des conseils actionnables
- Encourage les progrès observés
- Suggère des étapes concrètes
- Respecte le contexte culturel et linguistique

MESSAGE UTILISATEUR: "${userMessage}"

Réponds en ${language === 'fr' ? 'français' : 'anglais'} de manière structurée et personnalisée.`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: systemPrompt
      });

      return {
        role: "assistant",
        content: response,
        timestamp: new Date(),
        metadata: {
          moodContext: dominantMood,
          avgIntensity,
          hasAssessment: !!latestAssessment,
          intentDetected: {
            weeklySummary: isWeeklySummary,
            resources: isResourceRequest,
            breathing: isBreathingExercise,
            meditation: isMeditation,
            focus: isFocusAreas
          }
        }
      };
    },
  });

  const handleSend = async (text = input) => {
    if (!text.trim()) return;

    const userMessage = {
      role: "user",
      content: text,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");

    try {
      const assistantMessage = await sendMessageMutation.mutateAsync(text);
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Error sending message:", error);
      setMessages(prev => [...prev, {
        role: "assistant",
        content: language === 'fr' ? "Désolé, une erreur s'est produite. Veuillez réessayer." : "Sorry, an error occurred. Please try again.",
        timestamp: new Date(),
        isError: true
      }]);
    }
  };

  const handleQuickAction = (question) => {
    handleSend(question);
  };

  // Full page view
  if (isFullPage) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="sticky top-0 z-10 bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-3 md:px-6 md:py-4 shadow-lg">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2 md:gap-3">
              <div className="w-8 h-8 md:w-10 md:h-10 bg-white/20 rounded-full flex items-center justify-center">
                <Bot className="w-4 h-4 md:w-6 md:h-6" />
              </div>
              <div>
                <h1 className="text-base md:text-xl font-bold">Coach Bien-Être IA</h1>
                <p className="text-xs md:text-sm text-white/80">Personnalisé pour vous</p>
              </div>
            </div>
            <Badge className="bg-white/20 text-white border-white/30 text-xs">
              <Sparkles className="w-3 h-3 mr-1" />
              IA
            </Badge>
          </div>
        </div>

        <div className="max-w-7xl mx-auto p-4 md:p-8">
          <Card className="border-none shadow-2xl mb-6">
            <CardContent className="p-4 md:p-6">
              <div className="flex flex-col items-center gap-3 mb-6">
                <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                  <Bot className="w-8 h-8 md:w-10 md:h-10 text-white" />
                </div>
                <div className="text-center">
                  <h2 className="text-lg md:text-2xl font-bold text-gray-900">
                    Comment puis-je vous aider?
                  </h2>
                  <p className="text-xs md:text-sm text-gray-600">
                    {language === 'fr' ? 'Recommandations personnalisées basées sur votre parcours' : 'Personalized recommendations based on your journey'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {t.exampleQuestions.map((question, idx) => (
                  <motion.button
                    key={idx}
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleQuickAction(question);
                    }}
                    className="p-3 md:p-4 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl border-2 border-transparent hover:border-blue-300 transition-all text-left text-sm md:text-base cursor-pointer active:scale-95"
                  >
                    {question}
                  </motion.button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-2xl">
            <CardContent className="p-4 md:p-6">
              <div className="flex flex-col h-[calc(100vh-28rem)] md:h-[500px]">
                <div className="flex-1 overflow-y-auto space-y-4 mb-4 px-2">
                  {messages.map((message, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[90%] md:max-w-[85%] rounded-2xl p-3 md:p-4 ${
                          message.role === 'user'
                            ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
                            : 'bg-gray-100 text-gray-900'
                        }`}
                      >
                        {message.role === 'assistant' && (
                          <div className="flex items-center gap-2 mb-2">
                            <Bot className="w-4 h-4 text-blue-600" />
                            <span className="text-xs font-semibold text-blue-600">Coach IA</span>
                          </div>
                        )}
                        <p className="text-sm md:text-base whitespace-pre-wrap">{message.content}</p>
                        {message.metadata && (
                          <div className="mt-2 pt-2 border-t border-gray-200 flex flex-wrap gap-1">
                            {message.metadata.moodContext && (
                              <Badge variant="outline" className="text-xs">
                                <Heart className="w-2 h-2 mr-1" />
                                {message.metadata.moodContext}
                              </Badge>
                            )}
                            {message.metadata.intentDetected?.breathing && (
                              <Badge variant="outline" className="text-xs">
                                <Wind className="w-2 h-2 mr-1" />
                                {language === 'fr' ? 'Respiration' : 'Breathing'}
                              </Badge>
                            )}
                            {message.metadata.intentDetected?.meditation && (
                              <Badge variant="outline" className="text-xs">
                                🧘 {language === 'fr' ? 'Méditation' : 'Meditation'}
                              </Badge>
                            )}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                  {sendMessageMutation.isPending && (
                    <div className="flex justify-start">
                      <div className="bg-gray-100 rounded-2xl p-3 md:p-4">
                        <div className="flex items-center gap-2">
                          <Loader2 className="w-4 h-4 md:w-5 md:h-5 animate-spin text-blue-600" />
                          <span className="text-xs md:text-sm text-gray-600">{t.analyzing}</span>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                <div className="flex gap-2 md:gap-3">
                  {recognition && (
                    <Button
                      type="button"
                      onClick={toggleVoiceInput}
                      variant={isListening ? "default" : "outline"}
                      className={`h-10 md:h-12 w-10 md:w-12 p-0 flex-shrink-0 ${
                        isListening ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse' : ''
                      }`}
                    >
                      {isListening ? <MicOff className="w-4 h-4 md:w-5 md:h-5" /> : <Mic className="w-4 h-4 md:w-5 md:h-5" />}
                    </Button>
                  )}
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    placeholder={recognition ? t.placeholderVoice : t.placeholder}
                    disabled={sendMessageMutation.isPending || isListening}
                    className="flex-1 text-sm md:text-base h-10 md:h-12"
                  />
                  <Button
                    onClick={() => handleSend()}
                    disabled={!input.trim() || sendMessageMutation.isPending || isListening}
                    className="bg-gradient-to-r from-blue-500 to-purple-600 text-white h-10 md:h-12 w-10 md:w-12 p-0 flex-shrink-0"
                  >
                    <Send className="w-4 h-4 md:w-5 md:h-5" />
                  </Button>
                </div>

                {isListening && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-2 p-2 bg-red-50 border border-red-200 rounded-lg text-center"
                  >
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                      <span className="text-xs md:text-sm text-red-700 font-medium">{t.listening}</span>
                    </div>
                  </motion.div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Floating widget
  return (
    <>
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 md:bottom-8 right-6 md:right-8 w-14 h-14 md:w-16 md:h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full shadow-2xl flex items-center justify-center text-white z-50 hover:shadow-3xl transition-shadow"
          >
            <Bot className="w-6 h-6 md:w-8 md:h-8" />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 md:bottom-8 right-6 md:right-8 w-[calc(100vw-3rem)] md:w-96 z-50"
          >
            <Card className="border-none shadow-2xl">
              <CardHeader className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-3 md:p-4 rounded-t-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bot className="w-4 h-4 md:w-5 md:h-5" />
                    <CardTitle className="text-sm md:text-base">Coach IA</CardTitle>
                    {recognition && (
                      <Badge className="bg-white/20 text-white border-white/30 text-xs">
                        <Mic className="w-2 h-2 mr-1" />
                        Vocal
                      </Badge>
                    )}
                  </div>
                  <div className="flex gap-1 md:gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Réduire ou agrandir l'assistant"
                      onClick={() => setIsMinimized(!isMinimized)}
                      className="h-7 w-7 md:h-8 md:w-8 text-white hover:bg-white/20"
                    >
                      {isMinimized ? <Maximize2 className="w-3 h-3 md:w-4 md:h-4" /> : <Minimize2 className="w-3 h-3 md:w-4 md:h-4" />}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Fermer l'assistant"
                      onClick={() => setIsOpen(false)}
                      className="h-7 w-7 md:h-8 md:w-8 text-white hover:bg-white/20"
                    >
                      <X className="w-3 h-3 md:w-4 md:h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>

              {!isMinimized && (
                <CardContent className="p-3 md:p-4">
                  <div className="flex flex-col h-[400px] md:h-[500px]">
                    <div className="flex-1 overflow-y-auto space-y-3 mb-3 px-1">
                      {messages.map((message, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[85%] rounded-2xl p-2 md:p-3 text-xs md:text-sm ${
                              message.role === 'user'
                                ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
                                : 'bg-gray-100 text-gray-900'
                            }`}
                          >
                            {message.role === 'assistant' && (
                              <div className="flex items-center gap-1 mb-1">
                                <Bot className="w-3 h-3 text-blue-600" />
                                <span className="text-xs font-semibold text-blue-600">IA</span>
                              </div>
                            )}
                            <p className="whitespace-pre-wrap">{message.content}</p>
                          </div>
                        </motion.div>
                      ))}
                      {sendMessageMutation.isPending && (
                        <div className="flex justify-start">
                          <div className="bg-gray-100 rounded-2xl p-2 md:p-3">
                            <Loader2 className="w-3 h-3 md:w-4 md:h-4 animate-spin text-blue-600" />
                          </div>
                        </div>
                      )}
                      <div ref={messagesEndRef} />
                    </div>

                    <div className="flex gap-2">
                      {recognition && (
                        <Button
                          type="button"
                          onClick={toggleVoiceInput}
                          variant={isListening ? "default" : "outline"}
                          className={`h-9 md:h-10 w-9 md:w-10 p-0 flex-shrink-0 ${
                            isListening ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse' : ''
                          }`}
                        >
                          {isListening ? <MicOff className="w-3 h-3 md:w-4 md:h-4" /> : <Mic className="w-3 h-3 md:w-4 md:h-4" />}
                        </Button>
                      )}
                      <Input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        placeholder={recognition ? t.placeholderVoice : t.placeholder}
                        disabled={sendMessageMutation.isPending || isListening}
                        className="flex-1 text-xs md:text-sm h-9 md:h-10"
                      />
                      <Button
                        onClick={() => handleSend()}
                        disabled={!input.trim() || sendMessageMutation.isPending || isListening}
                        className="bg-gradient-to-r from-blue-500 to-purple-600 text-white h-9 md:h-10 w-9 md:w-10 p-0 flex-shrink-0"
                      >
                        <Send className="w-3 h-3 md:w-4 md:h-4" />
                      </Button>
                    </div>

                    {isListening && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="mt-2 p-2 bg-red-50 border border-red-200 rounded-lg text-center"
                      >
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                          <span className="text-xs text-red-700 font-medium">{t.listening}</span>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </CardContent>
              )}
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}