import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessageCircle, Send, CheckCircle, Clock, Loader2, FileText, Bot, AlertCircle, Mic } from "lucide-react";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-hot-toast";
import VoiceMessageRecorder from "../components/community/VoiceMessageRecorder";
import VoiceMessagePlayer from "../components/community/VoiceMessagePlayer";

const translations = {
  fr: {
    title: "Support & Assistance",
    subtitle: "Nous sommes là pour vous aider",
    chatbot: "Chatbot IA",
    feedback: "Envoyer un feedback",
    myFeedbacks: "Mes feedbacks",
    askQuestion: "Posez votre question...",
    send: "Envoyer",
    sending: "Envoi...",
    type: "Type",
    priority: "Priorité",
    subject: "Sujet",
    message: "Message",
    submit: "Soumettre",
    submitting: "Envoi...",
    success: "Feedback envoyé avec succès !",
    types: {
      bug: "🐛 Bug",
      feature: "✨ Nouvelle fonctionnalité",
      improvement: "📈 Amélioration",
      question: "❓ Question",
      other: "📝 Autre"
    },
    priorities: {
      low: "Faible",
      medium: "Moyenne",
      high: "Élevée",
      urgent: "Urgente"
    },
    status: {
      new: "Nouveau",
      in_progress: "En cours",
      resolved: "Résolu",
      closed: "Fermé"
    },
    noFeedbacks: "Aucun feedback pour le moment",
    adminResponse: "Réponse de l'équipe",
    chatPlaceholder: "Décrivez votre problème ou posez votre question..."
  },
  en: {
    title: "Support & Help",
    subtitle: "We're here to help you",
    chatbot: "AI Chatbot",
    feedback: "Send feedback",
    myFeedbacks: "My feedbacks",
    askQuestion: "Ask your question...",
    send: "Send",
    sending: "Sending...",
    type: "Type",
    priority: "Priority",
    subject: "Subject",
    message: "Message",
    submit: "Submit",
    submitting: "Submitting...",
    success: "Feedback sent successfully!",
    types: {
      bug: "🐛 Bug",
      feature: "✨ Feature request",
      improvement: "📈 Improvement",
      question: "❓ Question",
      other: "📝 Other"
    },
    priorities: {
      low: "Low",
      medium: "Medium",
      high: "High",
      urgent: "Urgent"
    },
    status: {
      new: "New",
      in_progress: "In progress",
      resolved: "Resolved",
      closed: "Closed"
    },
    noFeedbacks: "No feedback yet",
    adminResponse: "Team response",
    chatPlaceholder: "Describe your issue or ask a question..."
  }
};

export default function Support() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
  const [feedbackForm, setFeedbackForm] = useState({
    type: "question",
    priority: "medium",
    subject: "",
    message: ""
  });
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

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

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  const { data: feedbacks = [], isLoading: loadingFeedbacks } = useQuery({
    queryKey: ['feedbacks', user?.email],
    queryFn: () => base44.entities.Feedback.filter({ created_by: user?.email }),
    enabled: !!user?.email,
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const submitFeedbackMutation = useMutation({
    mutationFn: async (data) => {
      return await base44.entities.Feedback.create({
        user_email: user?.email,
        user_name: user?.full_name || user?.email,
        type: data.type,
        priority: data.priority,
        subject: data.subject,
        message: data.message,
        page_url: window.location.href,
        status: "new"
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['feedbacks']);
      toast.success(t.success);
      setFeedbackForm({
        type: "question",
        priority: "medium",
        subject: "",
        message: ""
      });
    },
    onError: (error) => {
      toast.error("Erreur lors de l'envoi");
      console.error(error);
    }
  });

  const handleChatSubmit = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMessage = chatInput;
    setChatMessages(prev => [...prev, { role: 'user', content: userMessage, type: 'text' }]);
    setChatInput("");
    setIsChatLoading(true);

    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `Tu es un assistant de support pour Mon Esprit Sain, une application de santé mentale.
        
Réponds de manière professionnelle, empathique et concise en ${language === 'fr' ? 'français' : 'anglais'}.

Question de l'utilisateur: ${userMessage}`,
        add_context_from_internet: false
      });

      setChatMessages(prev => [...prev, { role: 'assistant', content: response, type: 'text' }]);
    } catch (error) {
      console.error("Chat error:", error);
      setChatMessages(prev => [...prev, { 
        role: 'assistant', 
        content: language === 'fr' 
          ? "Désolé, une erreur s'est produite. Veuillez réessayer." 
          : "Sorry, an error occurred. Please try again.",
        type: 'text'
      }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleVoiceMessage = async (audioUrl, duration, transcription) => {
    setChatMessages(prev => [...prev, { 
      role: 'user', 
      content: transcription || (language === 'fr' ? 'Message vocal' : 'Voice message'), 
      type: 'audio',
      audioUrl,
      duration 
    }]);
    setShowVoiceRecorder(false);
    setIsChatLoading(true);

    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `Tu es un assistant de support pour Mon Esprit Sain, une application de santé mentale.
        
Réponds de manière professionnelle, empathique et concise en ${language === 'fr' ? 'français' : 'anglais'}.

L'utilisateur a envoyé un message vocal avec la transcription suivante: ${transcription || 'Message vocal sans transcription'}`,
        add_context_from_internet: false
      });

      setChatMessages(prev => [...prev, { role: 'assistant', content: response, type: 'text' }]);
    } catch (error) {
      console.error("Chat error:", error);
      setChatMessages(prev => [...prev, { 
        role: 'assistant', 
        content: language === 'fr' 
          ? "Désolé, une erreur s'est produite. Veuillez réessayer." 
          : "Sorry, an error occurred. Please try again.",
        type: 'text'
      }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    submitFeedbackMutation.mutate(feedbackForm);
  };

  const statusColors = {
    new: "bg-blue-100 text-blue-800",
    in_progress: "bg-yellow-100 text-yellow-800",
    resolved: "bg-green-100 text-green-800",
    closed: "bg-gray-100 text-gray-800"
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8 pb-32">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6 md:mb-8">
          <h1 className="text-2xl md:text-4xl font-bold text-gray-900 mb-2 flex items-center gap-2">
            <MessageCircle className="w-7 h-7 md:w-10 md:h-10 text-blue-500" />
            {t.title}
          </h1>
          <p className="text-sm md:text-lg text-gray-600">{t.subtitle}</p>
        </div>

        <Tabs defaultValue="chatbot" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="chatbot" className="text-xs md:text-sm">
              <Bot className="w-4 h-4 mr-1 md:mr-2" />
              <span className="hidden md:inline">{t.chatbot}</span>
              <span className="md:hidden">IA</span>
            </TabsTrigger>
            <TabsTrigger value="feedback" className="text-xs md:text-sm">
              <FileText className="w-4 h-4 mr-1 md:mr-2" />
              <span className="hidden md:inline">{t.feedback}</span>
              <span className="md:hidden">Feedback</span>
            </TabsTrigger>
            <TabsTrigger value="my-feedbacks" className="text-xs md:text-sm">
              <Clock className="w-4 h-4 mr-1 md:mr-2" />
              <span className="hidden md:inline">{t.myFeedbacks}</span>
              <span className="md:hidden">Mes retours</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="chatbot">
            <Card className="border-none shadow-xl">
              <CardHeader className="border-b">
                <CardTitle className="flex items-center gap-2 text-lg md:text-xl">
                  <Bot className="w-5 h-5 md:w-6 md:h-6 text-purple-500" />
                  {t.chatbot}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="h-[400px] md:h-[500px] overflow-y-auto p-4 space-y-4">
                  <AnimatePresence>
                    {chatMessages.map((msg, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[80%] p-3 rounded-2xl ${
                            msg.role === 'user'
                              ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                              : 'bg-gray-100 text-gray-900'
                          }`}
                        >
                          {msg.type === 'audio' ? (
                            <div>
                              <VoiceMessagePlayer 
                                audioUrl={msg.audioUrl} 
                                duration={msg.duration}
                                variant={msg.role === 'user' ? 'primary' : 'secondary'}
                              />
                              {msg.content && (
                                <p className="text-xs mt-2 opacity-80">{msg.content}</p>
                              )}
                            </div>
                          ) : (
                            <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  {isChatLoading && (
                    <div className="flex justify-start">
                      <div className="bg-gray-100 p-3 rounded-2xl">
                        <Loader2 className="w-5 h-5 animate-spin text-gray-600" />
                      </div>
                    </div>
                  )}
                </div>
                <form onSubmit={handleChatSubmit} className="p-4 border-t">
                  {showVoiceRecorder ? (
                    <div className="mb-3">
                      <VoiceMessageRecorder
                        onRecordingComplete={handleVoiceMessage}
                        onCancel={() => setShowVoiceRecorder(false)}
                        language={language}
                      />
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShowVoiceRecorder(true)}
                        disabled={isChatLoading}
                      >
                        <Mic className="w-4 h-4" />
                      </Button>
                      <Input
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder={t.chatPlaceholder}
                        disabled={isChatLoading}
                      />
                      <Button type="submit" disabled={isChatLoading || !chatInput.trim()}>
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="feedback">
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg md:text-xl">
                  <FileText className="w-5 h-5 md:w-6 md:h-6 text-green-500" />
                  {t.feedback}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleFeedbackSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>{t.type}</Label>
                      <Select
                        value={feedbackForm.type}
                        onValueChange={(value) => setFeedbackForm({...feedbackForm, type: value})}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(t.types).map(([key, label]) => (
                            <SelectItem key={key} value={key}>{label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>{t.priority}</Label>
                      <Select
                        value={feedbackForm.priority}
                        onValueChange={(value) => setFeedbackForm({...feedbackForm, priority: value})}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(t.priorities).map(([key, label]) => (
                            <SelectItem key={key} value={key}>{label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label>{t.subject}</Label>
                    <Input
                      value={feedbackForm.subject}
                      onChange={(e) => setFeedbackForm({...feedbackForm, subject: e.target.value})}
                      required
                      placeholder="En quelques mots..."
                    />
                  </div>

                  <div>
                    <Label>{t.message}</Label>
                    <Textarea
                      value={feedbackForm.message}
                      onChange={(e) => setFeedbackForm({...feedbackForm, message: e.target.value})}
                      required
                      rows={6}
                      placeholder="Décrivez en détail..."
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={submitFeedbackMutation.isPending}
                    className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:opacity-90"
                  >
                    {submitFeedbackMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        {t.submitting}
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        {t.submit}
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="my-feedbacks">
            <div className="space-y-4">
              {loadingFeedbacks ? (
                <div className="space-y-3">
                  {[0, 1, 2].map((i) => (
                    <Card key={i} className="border-none shadow-lg">
                      <CardContent className="p-6">
                        <div className="h-4 w-1/3 bg-gray-200 rounded animate-pulse mb-3" />
                        <div className="h-3 w-2/3 bg-gray-100 rounded animate-pulse" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : feedbacks.length === 0 ? (
                <Card className="border-none shadow-xl">
                  <CardContent className="p-12 text-center">
                    <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">{t.noFeedbacks}</p>
                  </CardContent>
                </Card>
              ) : (
                feedbacks.map((feedback) => (
                  <motion.div
                    key={feedback.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <Card className="border-none shadow-lg hover:shadow-xl transition-shadow">
                      <CardContent className="p-4 md:p-6">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2 flex-wrap">
                              <h3 className="font-bold text-gray-900">{feedback.subject}</h3>
                              <Badge className={statusColors[feedback.status]}>
                                {t.status[feedback.status]}
                              </Badge>
                              <Badge variant="outline">{t.types[feedback.type]}</Badge>
                            </div>
                            <p className="text-sm text-gray-600 mb-2">{feedback.message}</p>
                            <p className="text-xs text-gray-500">
                              {format(new Date(feedback.created_date), "PPP 'à' HH:mm", { locale })}
                            </p>
                          </div>
                        </div>

                        {feedback.admin_response && (
                          <div className="mt-4 p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                            <p className="text-sm font-semibold text-blue-900 mb-1">{t.adminResponse}</p>
                            <p className="text-sm text-blue-800">{feedback.admin_response}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}