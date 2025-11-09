import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  MessageCircle,
  Send,
  X,
  Minimize2,
  Heart,
  Brain,
  HelpCircle,
  Sparkles,
  User,
  Bot
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    title: "Assistant IA",
    subtitle: "Je suis là pour vous aider",
    placeholder: "Tapez votre message...",
    send: "Envoyer",
    typing: "En train d'écrire...",
    quickActions: "Questions rapides",
    suggestions: [
      "Comment gérer mon anxiété ?",
      "Quelles sont les fonctionnalités de l'app ?",
      "Comment réserver une consultation ?",
      "Des conseils pour mieux dormir ?",
      "Comment utiliser le journal d'humeur ?"
    ],
    welcome: "Bonjour ! 👋 Je suis votre assistant virtuel. Comment puis-je vous aider aujourd'hui ?",
    error: "Désolé, une erreur s'est produite. Réessayez s'il vous plaît."
  },
  en: {
    title: "AI Assistant",
    subtitle: "I'm here to help you",
    placeholder: "Type your message...",
    send: "Send",
    typing: "Typing...",
    quickActions: "Quick questions",
    suggestions: [
      "How to manage my anxiety?",
      "What are the app features?",
      "How to book a consultation?",
      "Tips for better sleep?",
      "How to use the mood journal?"
    ],
    welcome: "Hello! 👋 I'm your virtual assistant. How can I help you today?",
    error: "Sorry, an error occurred. Please try again."
  }
};

export default function ChatBot({ language = "fr" }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const messagesEndRef = useRef(null);
  const t = translations[language];

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([
        {
          id: Date.now(),
          text: t.welcome,
          sender: "bot",
          timestamp: new Date()
        }
      ]);
    }
  }, [isOpen, messages.length, t.welcome]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const chatMutation = useMutation({
    mutationFn: async (userMessage) => {
      const context = `Tu es un assistant virtuel bienveillant pour Mon Esprit Sain, une plateforme de bien-être mental en Côte d'Ivoire et en Afrique. Tu aides les utilisateurs avec:

1. Des conseils sur la santé mentale (anxiété, dépression, stress, sommeil)
2. L'utilisation des fonctionnalités de l'app (journal d'humeur, auto-évaluations, consultations, ressources, communauté, objectifs)
3. Comment réserver une consultation avec un thérapeute
4. Des check-ins émotionnels bienveillants
5. Des informations sur les tarifs et services

IMPORTANT: 
- Sois chaleureux, empathique et professionnel
- Si quelqu'un exprime des pensées suicidaires ou une détresse grave, recommande immédiatement de contacter les services d'urgence ou un professionnel
- Tu n'es pas un thérapeute, tu fournis uniquement des informations et du soutien général
- Réponds en français si le message est en français, en anglais si en anglais
- Sois concis (2-3 paragraphes max)
- Utilise des emojis avec modération

Message de l'utilisateur: ${userMessage}`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: context,
        add_context_from_internet: false
      });

      return response;
    },
    onSuccess: (data) => {
      setMessages(prev => [...prev, {
        id: Date.now(),
        text: data,
        sender: "bot",
        timestamp: new Date()
      }]);
    },
    onError: () => {
      setMessages(prev => [...prev, {
        id: Date.now(),
        text: t.error,
        sender: "bot",
        timestamp: new Date(),
        isError: true
      }]);
    }
  });

  const handleSendMessage = (message = inputMessage) => {
    if (!message.trim()) return;

    const userMessage = {
      id: Date.now(),
      text: message,
      sender: "user",
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage("");
    chatMutation.mutate(message);
  };

  const handleSuggestionClick = (suggestion) => {
    handleSendMessage(suggestion);
  };

  if (!isOpen) {
    return (
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className="fixed bottom-6 right-6 z-50"
      >
        <Button
          onClick={() => setIsOpen(true)}
          className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 hover:opacity-90 shadow-2xl"
          size="icon"
        >
          <MessageCircle className="w-8 h-8 text-white" />
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full animate-pulse"></span>
        </Button>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ 
        opacity: 1, 
        y: 0, 
        scale: 1,
        height: isMinimized ? "auto" : "600px"
      }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      className="fixed bottom-6 right-6 z-50 w-full max-w-md"
    >
      <Card className="border-none shadow-2xl h-full flex flex-col">
        <CardHeader className="bg-gradient-to-r from-blue-500 to-purple-500 text-white p-4 rounded-t-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <CardTitle className="text-lg font-bold">{t.title}</CardTitle>
                <p className="text-xs text-white/80">{t.subtitle}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMinimized(!isMinimized)}
                className="text-white hover:bg-white/20"
              >
                <Minimize2 className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                className="text-white hover:bg-white/20"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>

        {!isMinimized && (
          <>
            <CardContent className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
              <AnimatePresence>
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-2 ${message.sender === "user" ? "justify-end" : "justify-start"}`}
                  >
                    {message.sender === "bot" && (
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <Bot className="w-4 h-4 text-white" />
                      </div>
                    )}
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                        message.sender === "user"
                          ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                          : message.isError
                          ? "bg-red-50 text-red-900 border border-red-200"
                          : "bg-white text-gray-900 shadow-md"
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap leading-relaxed">
                        {message.text}
                      </p>
                      <p className={`text-xs mt-1 ${
                        message.sender === "user" ? "text-white/70" : "text-gray-400"
                      }`}>
                        {message.timestamp.toLocaleTimeString(language === "fr" ? "fr-FR" : "en-US", { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </p>
                    </div>
                    {message.sender === "user" && (
                      <div className="w-8 h-8 bg-gradient-to-br from-gray-400 to-gray-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <User className="w-4 h-4 text-white" />
                      </div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>

              {chatMutation.isPending && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex gap-2 items-center"
                >
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                  <div className="bg-white rounded-2xl px-4 py-3 shadow-md">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></span>
                      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></span>
                    </div>
                  </div>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </CardContent>

            {messages.length <= 1 && (
              <div className="p-4 bg-gray-50 border-t">
                <p className="text-xs font-semibold text-gray-600 mb-2">{t.quickActions}</p>
                <div className="flex flex-wrap gap-2">
                  {t.suggestions.slice(0, 3).map((suggestion, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="text-xs hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300"
                      disabled={chatMutation.isPending}
                    >
                      {suggestion}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            <div className="p-4 bg-white border-t">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex gap-2"
              >
                <Input
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder={t.placeholder}
                  disabled={chatMutation.isPending}
                  className="flex-1"
                />
                <Button
                  type="submit"
                  disabled={!inputMessage.trim() || chatMutation.isPending}
                  className="bg-gradient-to-r from-blue-500 to-purple-500 hover:opacity-90 text-white"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            </div>
          </>
        )}
      </Card>
    </motion.div>
  );
}