import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Send, Plus, Lock, Search } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: {
    newConversation: "Nouvelle conversation",
    selectColleague: "Sélectionner un confrère",
    subject: "Sujet",
    message: "Message",
    send: "Envoyer",
    noConversations: "Aucune conversation",
    confidential: "Confidentiel",
    typeMessage: "Écrivez votre message...",
    searchColleagues: "Rechercher confrères...",
    cancel: "Annuler"
  },
  en: {
    newConversation: "New conversation",
    selectColleague: "Select colleague",
    subject: "Subject",
    message: "Message",
    send: "Send",
    noConversations: "No conversations",
    confidential: "Confidential",
    typeMessage: "Type your message...",
    searchColleagues: "Search colleagues...",
    cancel: "Cancel"
  }
};

export default function SpecialistMessaging({ specialistEmail, language }) {
  const [showNewConversation, setShowNewConversation] = useState(false);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [newConvData, setNewConvData] = useState({
    colleague: "",
    subject: "",
    message: ""
  });
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const { data: conversations } = useQuery({
    queryKey: ['specialistConversations', specialistEmail],
    queryFn: () => base44.entities.SpecialistConversation.list('-last_message_date'),
    initialData: [],
  });

  const { data: specialists } = useQuery({
    queryKey: ['allSpecialists'],
    queryFn: () => base44.entities.Therapist.list(),
    initialData: [],
  });

  const { data: messages } = useQuery({
    queryKey: ['specialistMessages', selectedConversation?.id],
    queryFn: () => base44.entities.SpecialistMessage.filter({ conversation_id: selectedConversation.id }),
    enabled: !!selectedConversation,
    initialData: [],
  });

  const createConversationMutation = useMutation({
    mutationFn: async (data) => {
      const colleague = specialists.find(s => s.created_by === data.colleague);
      const conversation = await base44.entities.SpecialistConversation.create({
        specialist1_email: specialistEmail,
        specialist1_name: "Me",
        specialist2_email: data.colleague,
        specialist2_name: colleague?.full_name || data.colleague,
        subject: data.subject,
        last_message: data.message.substring(0, 100),
        last_message_date: new Date().toISOString()
      });

      await base44.entities.SpecialistMessage.create({
        conversation_id: conversation.id,
        sender_email: specialistEmail,
        sender_name: "Me",
        recipient_email: data.colleague,
        recipient_name: colleague?.full_name || data.colleague,
        content: data.message,
        is_confidential: true
      });

      return conversation;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['specialistConversations'] });
      setShowNewConversation(false);
      setNewConvData({ colleague: "", subject: "", message: "" });
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (messageData) => {
      const message = await base44.entities.SpecialistMessage.create(messageData);
      await base44.entities.SpecialistConversation.update(selectedConversation.id, {
        last_message: messageData.content.substring(0, 100),
        last_message_date: new Date().toISOString()
      });
      return message;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['specialistMessages'] });
      queryClient.invalidateQueries({ queryKey: ['specialistConversations'] });
      setNewMessage("");
    },
  });

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;
    const isSpec1 = selectedConversation.specialist1_email === specialistEmail;
    sendMessageMutation.mutate({
      conversation_id: selectedConversation.id,
      sender_email: specialistEmail,
      sender_name: isSpec1 ? selectedConversation.specialist1_name : selectedConversation.specialist2_name,
      recipient_email: isSpec1 ? selectedConversation.specialist2_email : selectedConversation.specialist1_email,
      recipient_name: isSpec1 ? selectedConversation.specialist2_name : selectedConversation.specialist1_name,
      content: newMessage,
      is_confidential: true
    });
  };

  if (showNewConversation) {
    return (
      <Card className="border-none shadow-xl">
        <CardHeader>
          <CardTitle>{t.newConversation}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">{t.selectColleague}</label>
            <select
              value={newConvData.colleague}
              onChange={(e) => setNewConvData({ ...newConvData, colleague: e.target.value })}
              className="w-full p-2 border border-gray-300 rounded-lg"
            >
              <option value="">{t.selectColleague}</option>
              {specialists.filter(s => s.created_by !== specialistEmail).map(spec => (
                <option key={spec.id} value={spec.created_by}>
                  {spec.full_name} - {spec.profession_type}
                </option>
              ))}
            </select>
          </div>
          <Input
            placeholder={t.subject}
            value={newConvData.subject}
            onChange={(e) => setNewConvData({ ...newConvData, subject: e.target.value })}
          />
          <Textarea
            placeholder={t.message}
            value={newConvData.message}
            onChange={(e) => setNewConvData({ ...newConvData, message: e.target.value })}
            className="min-h-[150px]"
          />
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setShowNewConversation(false)} className="flex-1">
              {t.cancel}
            </Button>
            <Button
              onClick={() => createConversationMutation.mutate(newConvData)}
              disabled={!newConvData.colleague || !newConvData.subject || !newConvData.message}
              className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 text-white"
            >
              {t.send}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (selectedConversation) {
    return (
      <Card className="border-none shadow-xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">{selectedConversation.subject}</CardTitle>
              <p className="text-sm text-gray-600">
                {selectedConversation.specialist1_email === specialistEmail 
                  ? selectedConversation.specialist2_name 
                  : selectedConversation.specialist1_name}
              </p>
            </div>
            <Button variant="outline" onClick={() => setSelectedConversation(null)}>
              Retour
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 mb-4 max-h-[400px] overflow-y-auto">
            {messages.map((msg, index) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`flex ${msg.sender_email === specialistEmail ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[70%] p-4 rounded-2xl ${
                  msg.sender_email === specialistEmail 
                    ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white' 
                    : 'bg-gray-100 text-gray-900'
                }`}>
                  <p className="mb-1">{msg.content}</p>
                  <div className="flex items-center gap-2 text-xs opacity-70">
                    {msg.is_confidential && <Lock className="w-3 h-3" />}
                    <span>{format(new Date(msg.created_date), 'HH:mm', { locale })}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="flex gap-2">
            <Textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder={t.typeMessage}
              className="flex-1"
            />
            <Button onClick={handleSendMessage} disabled={!newMessage.trim()}>
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{t.newConversation}</CardTitle>
          <Button onClick={() => setShowNewConversation(true)} className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white">
            <Plus className="w-4 h-4 mr-2" />
            {t.newConversation}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {conversations.length === 0 ? (
          <div className="text-center py-12">
            <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-400">{t.noConversations}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {conversations.map((conv, index) => (
              <motion.div
                key={conv.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => setSelectedConversation(conv)}
                className="p-4 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100"
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="font-bold text-gray-900">{conv.subject}</p>
                  <Badge className="bg-blue-100 text-blue-700">
                    <Lock className="w-3 h-3 mr-1" />
                    {t.confidential}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600 line-clamp-1">{conv.last_message}</p>
              </motion.div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}