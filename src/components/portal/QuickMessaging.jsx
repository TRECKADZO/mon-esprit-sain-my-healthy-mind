import React, { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { 
  MessageCircle, 
  Send, 
  Bell,
  CheckCircle,
  Clock,
  AlertCircle
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    title: "Messages rapides",
    subtitle: "Posez vos questions non urgentes",
    selectSpecialist: "Sélectionnez un spécialiste",
    typeMessage: "Tapez votre message...",
    send: "Envoyer",
    sending: "Envoi...",
    sent: "Envoyé !",
    recentMessages: "Messages récents",
    reply: "Réponse",
    you: "Vous",
    noConversations: "Aucune conversation",
    startFirst: "Démarrer conversation",
    notificationEnabled: "Notifications activées",
    responseTime: "Réponse sous 24-48h",
    urgent: "Pour urgence: 3114"
  },
  en: {
    title: "Quick messaging",
    subtitle: "Ask your non-urgent questions",
    selectSpecialist: "Select a specialist",
    typeMessage: "Type your message...",
    send: "Send",
    sending: "Sending...",
    sent: "Sent!",
    recentMessages: "Recent messages",
    reply: "Reply",
    you: "You",
    noConversations: "No conversations",
    startFirst: "Start conversation",
    notificationEnabled: "Notifications enabled",
    responseTime: "Response within 24-48h",
    urgent: "For emergency: hotline"
  }
};

export default function QuickMessaging({ language, user, conversations }) {
  const [selectedConv, setSelectedConv] = useState(conversations[0] || null);
  const [messageText, setMessageText] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const sendMessageMutation = useMutation({
    mutationFn: async (messageData) => {
      const message = await base44.entities.Message.create(messageData);
      
      const isPatient = user.profile_type === 'patient';
      const unreadField = isPatient ? 'unread_count_specialist' : 'unread_count_patient';
      
      await base44.entities.Conversation.update(selectedConv.id, {
        last_message: messageData.content.substring(0, 100),
        last_message_date: new Date().toISOString(),
        [unreadField]: (selectedConv[unreadField] || 0) + 1
      });
      
      return message;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      setMessageText("");
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);
    }
  });

  const handleSend = () => {
    if (!messageText.trim() || !selectedConv) return;

    const isPatient = user.profile_type === 'patient';
    const recipientEmail = isPatient ? selectedConv.specialist_email : selectedConv.patient_email;
    const recipientName = isPatient ? selectedConv.specialist_name : selectedConv.patient_name;

    sendMessageMutation.mutate({
      conversation_id: selectedConv.id,
      sender_email: user.email,
      sender_name: user.full_name,
      sender_type: user.profile_type,
      recipient_email: recipientEmail,
      recipient_name: recipientName,
      recipient_type: isPatient ? 'specialist' : 'patient',
      content: messageText
    });
  };

  if (!conversations || conversations.length === 0) {
    return (
      <Card className="border-none shadow-lg">
        <CardContent className="p-8 text-center">
          <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-400 text-sm mb-4">{t.noConversations}</p>
          <Button 
            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white h-9 text-xs"
            onClick={() => window.location.href = '/Messages'}
          >
            {t.startFirst}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-none shadow-lg overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm">
          <MessageCircle className="w-4 h-4 text-purple-500 flex-shrink-0" />
          <span className="truncate">{t.title}</span>
        </CardTitle>
        <p className="text-xs text-gray-600">{t.subtitle}</p>
      </CardHeader>
      <CardContent className="px-4 pb-4 space-y-3">
        {/* Notification Info */}
        <div className="flex items-center gap-2 p-2 bg-blue-50 rounded-lg">
          <Bell className="w-4 h-4 text-blue-500 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-xs text-blue-900 font-medium">{t.notificationEnabled}</p>
            <p className="text-[10px] text-blue-700">{t.responseTime}</p>
          </div>
        </div>

        {/* Specialist Selector */}
        {conversations.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4">
            {conversations.map(conv => (
              <Button
                key={conv.id}
                variant={selectedConv?.id === conv.id ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedConv(conv)}
                className="h-8 text-xs whitespace-nowrap flex-shrink-0"
              >
                {conv.specialist_name}
              </Button>
            ))}
          </div>
        )}

        {/* Quick Message Form */}
        <div className="space-y-2">
          <Textarea
            placeholder={t.typeMessage}
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            rows={3}
            className="resize-none text-sm"
          />
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <AlertCircle className="w-3 h-3" />
              <span className="text-[10px]">{t.urgent}</span>
            </div>
            <Button
              onClick={handleSend}
              disabled={!messageText.trim() || sendMessageMutation.isPending}
              className="bg-gradient-to-r from-purple-500 to-pink-500 text-white h-9 text-xs px-4"
            >
              {sendMessageMutation.isPending ? (
                t.sending
              ) : (
                <>
                  <Send className="w-3 h-3 mr-1" />
                  {t.send}
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Success Message */}
        <AnimatePresence>
          {showSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="p-3 bg-green-50 border-2 border-green-300 rounded-lg flex items-center gap-2"
            >
              <CheckCircle className="w-5 h-5 text-green-500" />
              <p className="text-sm font-medium text-green-900">{t.sent}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* View Full Messages */}
        <Button 
          variant="outline" 
          size="sm"
          className="w-full h-9 text-xs"
          onClick={() => window.location.href = '/Messages'}
        >
          {t.recentMessages}
        </Button>
      </CardContent>
    </Card>
  );
}