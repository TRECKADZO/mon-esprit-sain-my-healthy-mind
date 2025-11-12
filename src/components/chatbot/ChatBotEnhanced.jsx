import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  MessageCircle, 
  Send, 
  X, 
  Minimize2, 
  Maximize2, 
  Bot, 
  Shield, 
  Sparkles,
  TrendingUp,
  Calendar,
  Target,
  Brain,
  Loader2,
  Copy,
  ThumbsUp,
  ThumbsDown,
  Download
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { useEncryption } from "../security/useEncryption";

const translations = {
  fr: {
    title: "Assistant IA Santé Mentale",
    subtitle: "Analyse intelligente de vos données",
    placeholder: "Posez-moi une question sur votre santé mentale...",
    send: "Envoyer",
    minimize: "Réduire",
    maximize: "Agrandir",
    close: "Fermer",
    typing: "Assistant en train d'écrire...",
    thinking: "Analyse en cours...",
    encrypted: "Réponse cryptée",
    copy: "Copier",
    copied: "Copié!",
    helpful: "Utile?",
    download: "Télécharger",
    exampleQuestions: [
      "Quels étaient mes principaux déclencheurs d'anxiété la semaine dernière?",
      "Résume mes progrès sur mes objectifs",
      "Comment mon humeur a-t-elle évolué ce mois-ci?",
      "Quelles sont mes tendances de sommeil?",
      "Recommande-moi des ressources adaptées"
    ],
    dataContext: {
      moods: "entrées d'humeur",
      assessments: "évaluations",
      goals: "objectifs",
      appointments: "rendez-vous",
      sessions: "sessions"
    }
  },
  en: {
    title: "Mental Health AI Assistant",
    subtitle: "Intelligent analysis of your data",
    placeholder: "Ask me about your mental health...",
    send: "Send",
    minimize: "Minimize",
    maximize: "Maximize",
    close: "Close",
    typing: "Assistant is typing...",
    thinking: "Analyzing...",
    encrypted: "Encrypted response",
    copy: "Copy",
    copied: "Copied!",
    helpful: "Helpful?",
    download: "Download",
    exampleQuestions: [
      "What were my main anxiety triggers last week?",
      "Summarize my progress on my goals",
      "How has my mood evolved this month?",
      "What are my sleep patterns?",
      "Recommend suitable resources for me"
    ],
    dataContext: {
      moods: "mood entries",
      assessments: "assessments",
      goals: "goals",
      appointments: "appointments",
      sessions: "sessions"
    }
  }
};

export default function ChatBotEnhanced({ language = "fr", isFullPage = false }) {
  const [isOpen, setIsOpen] = useState(isFullPage);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [user, setUser] = useState(null);
  const messagesEndRef = useRef(null);
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const { encryptMessage, decryptMessage, isInitialized } = useEncryption(user?.email);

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

  // Fetch comprehensive user data for context
  const { data: userData } = useQuery({
    queryKey: ['chatbotUserData', user?.email],
    queryFn: async () => {
      if (!user?.email) return null;

      const [moods, assessments, goals, appointments, sessions, treatmentPlans, therapistLinks] = await Promise.all([
        base44.entities.MoodEntry.list('-date', 60),
        base44.entities.WellnessAssessment.list('-date', 30),
        base44.entities.MentalHealthGoal.list(),
        base44.entities.Appointment.list('-appointment_date', 30),
        base44.entities.TherapySession.list('-session_date', 30),
        base44.entities.TreatmentPlan.list('-created_date', 10),
        base44.entities.PatientTherapistLink.list()
      ]);

      return {
        moods,
        assessments,
        goals,
        appointments,
        sessions,
        treatmentPlans,
        therapistLinks,
        userProfile: {
          email: user.email,
          name: user.full_name,
          profile_type: user.profile_type
        }
      };
    },
    enabled: !!user?.email,
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessageMutation = useMutation({
    mutationFn: async (userMessage) => {
      // Build comprehensive context
      const context = {
        user_profile: userData?.userProfile,
        mood_entries: userData?.moods?.slice(0, 30),
        recent_assessments: userData?.assessments?.slice(0, 10),
        active_goals: userData?.goals?.filter(g => g.status === 'active'),
        recent_appointments: userData?.appointments?.slice(0, 10),
        treatment_plans: userData?.treatmentPlans?.filter(p => p.status === 'active'),
        therapist_links: userData?.therapistLinks
      };

      const prompt = `Tu es un assistant IA spécialisé en santé mentale. Tu as accès aux données complètes du patient.

CONTEXTE COMPLET DU PATIENT:
${JSON.stringify(context, null, 2)}

QUESTION DU PATIENT:
"${userMessage}"

INSTRUCTIONS CRITIQUES:
1. Analyse les données en profondeur
2. Identifie les patterns, tendances et corrélations
3. Réponds de manière empathique et professionnelle
4. Cite des données spécifiques quand pertinent
5. Donne des insights actionnables
6. Si besoin de clarification, demande
7. Respecte la confidentialité

Format de réponse:
- Commence par une réponse directe
- Fournis des détails avec données
- Termine avec recommandations si approprié
- Utilise markdown pour la mise en forme (gras, listes, etc.)

RÉPONDS EN ${language === 'fr' ? 'FRANÇAIS' : 'ANGLAIS'}:`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt,
        add_context_from_internet: false
      });

      return {
        content: response,
        isEncrypted: false,
        context: {
          dataUsed: {
            moods: userData?.moods?.length || 0,
            assessments: userData?.assessments?.length || 0,
            goals: userData?.goals?.length || 0
          }
        }
      };
    },
    onSuccess: (response) => {
      setMessages(prev => [...prev, {
        type: 'assistant',
        content: response.content,
        isEncrypted: response.isEncrypted,
        context: response.context,
        timestamp: new Date().toISOString()
      }]);
    },
  });

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || sendMessageMutation.isPending) return;

    const userMsg = inputMessage.trim();
    setInputMessage("");
    
    setMessages(prev => [...prev, {
      type: 'user',
      content: userMsg,
      timestamp: new Date().toISOString()
    }]);

    sendMessageMutation.mutate(userMsg);
  };

  const handleCopy = (content, index) => {
    navigator.clipboard.writeText(content);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleExampleClick = (question) => {
    setInputMessage(question);
  };

  const renderMessage = (message, index) => {
    const isUser = message.type === 'user';
    
    return (
      <motion.div
        key={index}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
      >
        <div className={`max-w-[85%] ${isUser ? 'order-2' : 'order-1'}`}>
          {!isUser && (
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm font-medium text-gray-700">{t.title}</span>
              {message.isEncrypted && (
                <Badge className="bg-green-100 text-green-800 text-xs">
                  <Shield className="w-3 h-3 mr-1" />
                  {t.encrypted}
                </Badge>
              )}
            </div>
          )}
          
          <div className={`rounded-2xl p-4 ${
            isUser 
              ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white' 
              : 'bg-white border border-gray-200 shadow-md'
          }`}>
            <div className={`text-sm ${isUser ? 'text-white' : 'text-gray-800'}`}>
              {message.content.split('\n').map((line, i) => {
                // Parse markdown-style formatting
                if (line.startsWith('**') && line.endsWith('**')) {
                  return <p key={i} className="font-bold mb-2">{line.slice(2, -2)}</p>;
                }
                if (line.startsWith('- ') || line.startsWith('• ')) {
                  return <li key={i} className="ml-4 mb-1">{line.slice(2)}</li>;
                }
                if (line.trim() === '') {
                  return <br key={i} />;
                }
                return <p key={i} className="mb-2">{line}</p>;
              })}
            </div>

            {!isUser && message.context && (
              <div className="mt-3 pt-3 border-t border-gray-200">
                <p className="text-xs text-gray-500 flex items-center gap-2">
                  <Brain className="w-3 h-3" />
                  Analyse basée sur: {message.context.dataUsed.moods} {t.dataContext.moods}, 
                  {message.context.dataUsed.assessments} {t.dataContext.assessments}, 
                  {message.context.dataUsed.goals} {t.dataContext.goals}
                </p>
              </div>
            )}
          </div>

          {!isUser && (
            <div className="flex items-center gap-2 mt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleCopy(message.content, index)}
                className="text-gray-500 hover:text-gray-700"
              >
                {copiedIndex === index ? (
                  <>
                    <span className="text-xs mr-1">{t.copied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 mr-1" />
                    <span className="text-xs">{t.copy}</span>
                  </>
                )}
              </Button>
              <div className="flex items-center gap-1">
                <span className="text-xs text-gray-500">{t.helpful}</span>
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                  <ThumbsUp className="w-3 h-3" />
                </Button>
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                  <ThumbsDown className="w-3 h-3" />
                </Button>
              </div>
            </div>
          )}

          {isUser && (
            <p className="text-xs text-gray-500 text-right mt-1">
              {format(new Date(message.timestamp), 'HH:mm', { locale })}
            </p>
          )}
        </div>
      </motion.div>
    );
  };

  if (isFullPage) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-4 md:p-8">
        <div className="max-w-5xl mx-auto">
          <Card className="border-none shadow-2xl h-[calc(100vh-8rem)]">
            <CardHeader className="border-b bg-gradient-to-r from-purple-500 to-pink-500 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                    <Bot className="w-6 h-6" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">{t.title}</CardTitle>
                    <p className="text-sm text-white/80">{t.subtitle}</p>
                  </div>
                </div>
                <Badge className="bg-white/20 text-white">
                  <Sparkles className="w-3 h-3 mr-1" />
                  IA Avancée
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="flex flex-col h-[calc(100%-100px)] p-0">
              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.length === 0 && (
                  <div className="text-center py-12">
                    <Bot className="w-16 h-16 text-purple-300 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-gray-900 mb-2">
                      Comment puis-je vous aider?
                    </h3>
                    <p className="text-gray-600 mb-6">
                      Posez-moi des questions sur vos données de santé mentale
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-2xl mx-auto">
                      {t.exampleQuestions.map((question, idx) => (
                        <Button
                          key={idx}
                          variant="outline"
                          onClick={() => handleExampleClick(question)}
                          className="text-left h-auto py-3 px-4 whitespace-normal"
                        >
                          <Sparkles className="w-4 h-4 mr-2 flex-shrink-0 text-purple-500" />
                          <span className="text-sm">{question}</span>
                        </Button>
                      ))}
                    </div>
                  </div>
                )}

                {messages.map((message, index) => renderMessage(message, index))}

                {sendMessageMutation.isPending && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-2 text-gray-500"
                  >
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm">{t.thinking}</span>
                  </motion.div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="border-t bg-gray-50 p-4">
                <form onSubmit={handleSendMessage} className="flex gap-3">
                  <Input
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder={t.placeholder}
                    className="flex-1"
                    disabled={sendMessageMutation.isPending}
                  />
                  <Button
                    type="submit"
                    disabled={!inputMessage.trim() || sendMessageMutation.isPending}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                  >
                    {sendMessageMutation.isPending ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Send className="w-5 h-5" />
                    )}
                  </Button>
                </form>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Floating widget version
  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="fixed bottom-24 right-6 z-50"
          >
            <Card className={`border-none shadow-2xl ${isMinimized ? 'w-80' : 'w-96'} ${isMinimized ? 'h-16' : 'h-[600px]'}`}>
              <CardHeader className="border-b bg-gradient-to-r from-purple-500 to-pink-500 text-white p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bot className="w-5 h-5" />
                    <span className="font-bold text-sm">{t.title}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setIsMinimized(!isMinimized)}
                      className="h-8 w-8 text-white hover:bg-white/20"
                    >
                      {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setIsOpen(false)}
                      className="h-8 w-8 text-white hover:bg-white/20"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>

              {!isMinimized && (
                <CardContent className="flex flex-col h-[calc(100%-60px)] p-0">
                  <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {messages.length === 0 && (
                      <div className="text-center py-6">
                        <Bot className="w-12 h-12 text-purple-300 mx-auto mb-3" />
                        <p className="text-sm text-gray-600">
                          Posez-moi une question sur vos données
                        </p>
                      </div>
                    )}

                    {messages.map((message, index) => renderMessage(message, index))}

                    {sendMessageMutation.isPending && (
                      <div className="flex items-center gap-2 text-gray-500">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        <span className="text-xs">{t.thinking}</span>
                      </div>
                    )}

                    <div ref={messagesEndRef} />
                  </div>

                  <div className="border-t p-3">
                    <form onSubmit={handleSendMessage} className="flex gap-2">
                      <Input
                        value={inputMessage}
                        onChange={(e) => setInputMessage(e.target.value)}
                        placeholder={t.placeholder}
                        className="flex-1 text-sm"
                        disabled={sendMessageMutation.isPending}
                      />
                      <Button
                        type="submit"
                        size="icon"
                        disabled={!inputMessage.trim() || sendMessageMutation.isPending}
                        className="bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                      >
                        <Send className="w-4 h-4" />
                      </Button>
                    </form>
                  </div>
                </CardContent>
              )}
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Button */}
      {!isOpen && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full shadow-2xl flex items-center justify-center text-white hover:shadow-purple-500/50 transition-shadow"
        >
          <Bot className="w-7 h-7" />
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full animate-pulse" />
        </motion.button>
      )}
    </>
  );
}