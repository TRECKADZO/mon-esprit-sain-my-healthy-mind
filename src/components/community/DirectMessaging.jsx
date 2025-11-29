import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  MessageCircle, 
  Send, 
  ArrowLeft, 
  Search,
  User,
  Shield,
  Lock,
  Check,
  CheckCheck
} from "lucide-react";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    title: "Messages Directs",
    subtitle: "Discutez en privé avec les membres",
    search: "Rechercher un membre...",
    newConversation: "Nouvelle conversation",
    typeMessage: "Écrire un message...",
    noConversations: "Aucune conversation",
    startChatting: "Commencez à discuter!",
    privacyNote: "Vos messages sont privés et sécurisés",
    messagesDisabled: "Cette personne n'accepte pas les messages",
    you: "Vous",
    online: "En ligne",
    offline: "Hors ligne",
    selectMember: "Sélectionner un membre"
  },
  en: {
    title: "Direct Messages",
    subtitle: "Chat privately with members",
    search: "Search a member...",
    newConversation: "New conversation",
    typeMessage: "Write a message...",
    noConversations: "No conversations",
    startChatting: "Start chatting!",
    privacyNote: "Your messages are private and secure",
    messagesDisabled: "This person doesn't accept messages",
    you: "You",
    online: "Online",
    offline: "Offline",
    selectMember: "Select a member"
  }
};

export default function DirectMessaging({ language = "fr", user }) {
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showNewConversation, setShowNewConversation] = useState(false);
  const messagesEndRef = useRef(null);
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const { data: messages } = useQuery({
    queryKey: ['communityMessages', user?.email],
    queryFn: () => base44.entities.CommunityMessage.list('-created_date'),
    enabled: !!user?.email,
    initialData: [],
    refetchInterval: 5000,
  });

  const { data: privacySettings } = useQuery({
    queryKey: ['memberPrivacySettings'],
    queryFn: () => base44.entities.MemberPrivacySettings.list(),
    initialData: [],
  });

  const { data: myPrivacy } = useQuery({
    queryKey: ['myPrivacySettings', user?.email],
    queryFn: async () => {
      const settings = await base44.entities.MemberPrivacySettings.list();
      return settings[0] || null;
    },
    enabled: !!user?.email,
  });

  const { data: groupMemberships } = useQuery({
    queryKey: ['allGroupMemberships'],
    queryFn: () => base44.entities.GroupMembership.list(),
    initialData: [],
  });

  // Get unique conversations
  const conversations = React.useMemo(() => {
    const convMap = new Map();
    messages.forEach(msg => {
      const otherEmail = msg.sender_email === user?.email ? msg.receiver_email : msg.sender_email;
      const convId = [msg.sender_email, msg.receiver_email].sort().join('_');
      
      if (!convMap.has(convId) || new Date(msg.created_date) > new Date(convMap.get(convId).lastMessage.created_date)) {
        const unreadCount = messages.filter(m => 
          m.sender_email === otherEmail && 
          m.receiver_email === user?.email && 
          !m.is_read
        ).length;

        convMap.set(convId, {
          id: convId,
          otherEmail,
          otherName: msg.sender_email === user?.email ? msg.receiver_display_name || otherEmail : msg.sender_display_name,
          lastMessage: msg,
          unreadCount
        });
      }
    });
    return Array.from(convMap.values()).sort((a, b) => 
      new Date(b.lastMessage.created_date) - new Date(a.lastMessage.created_date)
    );
  }, [messages, user?.email]);

  // Get members for new conversation
  const availableMembers = React.useMemo(() => {
    const memberEmails = new Set();
    groupMemberships.forEach(m => {
      if (m.user_email !== user?.email) {
        memberEmails.add(m.user_email);
      }
    });
    return Array.from(memberEmails).map(email => {
      const membership = groupMemberships.find(m => m.user_email === email);
      return {
        email,
        displayName: membership?.display_name || email.split('@')[0]
      };
    }).filter(m => 
      m.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.email.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [groupMemberships, user?.email, searchQuery]);

  const conversationMessages = React.useMemo(() => {
    if (!selectedConversation) return [];
    return messages.filter(msg => {
      const convId = [msg.sender_email, msg.receiver_email].sort().join('_');
      return convId === selectedConversation.id;
    }).sort((a, b) => new Date(a.created_date) - new Date(b.created_date));
  }, [messages, selectedConversation]);

  const sendMessageMutation = useMutation({
    mutationFn: async (data) => {
      return base44.entities.CommunityMessage.create({
        ...data,
        sender_email: user.email,
        sender_display_name: myPrivacy?.display_name || user.full_name || 'Anonyme',
        conversation_id: [user.email, data.receiver_email].sort().join('_'),
        is_read: false
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['communityMessages'] });
      setNewMessage("");
    },
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (messageIds) => {
      await Promise.all(messageIds.map(id => 
        base44.entities.CommunityMessage.update(id, { is_read: true })
      ));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['communityMessages'] });
    },
  });

  useEffect(() => {
    if (selectedConversation && conversationMessages.length > 0) {
      const unreadIds = conversationMessages
        .filter(m => m.receiver_email === user?.email && !m.is_read)
        .map(m => m.id);
      if (unreadIds.length > 0) {
        markAsReadMutation.mutate(unreadIds);
      }
    }
  }, [selectedConversation, conversationMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversationMessages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConversation) return;
    sendMessageMutation.mutate({
      receiver_email: selectedConversation.otherEmail,
      content: newMessage.trim()
    });
  };

  const startNewConversation = (member) => {
    setSelectedConversation({
      id: [user.email, member.email].sort().join('_'),
      otherEmail: member.email,
      otherName: member.displayName,
      unreadCount: 0
    });
    setShowNewConversation(false);
    setSearchQuery("");
  };

  if (selectedConversation) {
    return (
      <Card className="border-none shadow-xl h-[600px] flex flex-col overflow-hidden">
        <CardHeader className="border-b flex-shrink-0">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => setSelectedConversation(null)}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center">
              <span className="text-white font-bold">{selectedConversation.otherName?.[0]?.toUpperCase()}</span>
            </div>
            <div>
              <p className="font-semibold">{selectedConversation.otherName}</p>
              <p className="text-xs text-gray-500">{t.privacyNote}</p>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="flex-1 overflow-y-auto p-4 space-y-3">
          {conversationMessages.map((msg, idx) => {
            const isMine = msg.sender_email === user?.email;
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[75%] p-3 rounded-2xl ${
                  isMine 
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-br-md' 
                    : 'bg-gray-100 text-gray-900 rounded-bl-md'
                }`}>
                  <p className="text-sm">{msg.content}</p>
                  <div className={`flex items-center gap-1 mt-1 text-xs ${isMine ? 'text-white/70' : 'text-gray-500'}`}>
                    <span>{format(new Date(msg.created_date), "HH:mm", { locale })}</span>
                    {isMine && (
                      msg.is_read ? <CheckCheck className="w-3 h-3" /> : <Check className="w-3 h-3" />
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
          <div ref={messagesEndRef} />
        </CardContent>

        <div className="border-t p-4 flex-shrink-0">
          <form onSubmit={handleSend} className="flex gap-2">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder={t.typeMessage}
              className="flex-1"
            />
            <Button 
              type="submit" 
              disabled={!newMessage.trim() || sendMessageMutation.isPending}
              className="bg-gradient-to-r from-purple-500 to-pink-500 text-white"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </Card>
    );
  }

  if (showNewConversation) {
    return (
      <Card className="border-none shadow-xl overflow-hidden">
        <CardHeader className="border-b">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => setShowNewConversation(false)}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <CardTitle>{t.selectMember}</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-4">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              type="text"
              placeholder={t.search}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {availableMembers.map((member) => (
              <div
                key={member.email}
                onClick={() => startNewConversation(member)}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold">{member.displayName[0]?.toUpperCase()}</span>
                </div>
                <div>
                  <p className="font-medium">{member.displayName}</p>
                  <p className="text-xs text-gray-500">{member.email}</p>
                </div>
              </div>
            ))}
            {availableMembers.length === 0 && (
              <p className="text-center text-gray-500 py-8">
                {language === 'fr' ? 'Aucun membre trouvé' : 'No members found'}
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-none shadow-xl overflow-hidden">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-purple-500" />
              {t.title}
            </CardTitle>
            <p className="text-sm text-gray-500 mt-1">{t.subtitle}</p>
          </div>
          <Button
            onClick={() => setShowNewConversation(true)}
            size="sm"
            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white"
          >
            {t.newConversation}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2 mb-4 p-2 bg-blue-50 rounded-lg text-sm text-blue-700">
          <Shield className="w-4 h-4 flex-shrink-0" />
          <span>{t.privacyNote}</span>
        </div>

        <div className="space-y-2">
          {conversations.length > 0 ? (
            conversations.map((conv) => (
              <div
                key={conv.id}
                onClick={() => setSelectedConversation(conv)}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <div className="relative">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-lg">{conv.otherName?.[0]?.toUpperCase()}</span>
                  </div>
                  {conv.unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                      {conv.unreadCount}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold truncate">{conv.otherName}</p>
                    <span className="text-xs text-gray-500">
                      {format(new Date(conv.lastMessage.created_date), "HH:mm", { locale })}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 truncate">
                    {conv.lastMessage.sender_email === user?.email && `${t.you}: `}
                    {conv.lastMessage.content}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12">
              <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-400 mb-4">{t.noConversations}</p>
              <Button
                onClick={() => setShowNewConversation(true)}
                className="bg-gradient-to-r from-purple-500 to-pink-500 text-white"
              >
                {t.startChatting}
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}