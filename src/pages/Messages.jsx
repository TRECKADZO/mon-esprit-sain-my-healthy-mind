import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  MessageCircle, 
  ArrowLeft, 
  Search, 
  MoreVertical, 
  ShieldCheck,
  Calendar,
  CheckCheck,
  Check
} from "lucide-react";
import { format, formatDistanceToNow, parseISO } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion, AnimatePresence } from "framer-motion";
import StartConversationModal from "../components/messages/StartConversationModal";
import VideoCallButton from "../components/video/VideoCallButton";
import { useEncryption } from "../components/security/useEncryption";
import EncryptionIndicator, { EncryptionBanner } from "../components/security/EncryptionIndicator";
import EnhancedMessageInput from "../components/messages/EnhancedMessageInput";
import FileAttachment from "../components/messages/FileAttachment";
import AppointmentReminderCard from "../components/messages/AppointmentReminderCard";
import MessageNotifications from "../components/messages/MessageNotifications";

const translations = {
  fr: {
    title: "Messages",
    subtitle: "Communiquez avec vos thérapeutes/patients",
    noConversations: "Aucune conversation",
    startConversation: "Démarrer une conversation",
    selectConversation: "Sélectionnez une conversation",
    typeMessage: "Écrivez votre message...",
    send: "Envoyer",
    search: "Rechercher...",
    online: "En ligne",
    offline: "Hors ligne",
    unread: "non lu(s)",
    you: "Vous",
    attachment: "Pièce jointe",
    startVideoCall: "Démarrer un appel vidéo",
    read: "Lu",
    delivered: "Distribué",
    upcomingAppointment: "Prochain RDV"
  },
  en: {
    title: "Messages",
    subtitle: "Communicate with your therapists/patients",
    noConversations: "No conversations",
    startConversation: "Start a conversation",
    selectConversation: "Select a conversation",
    typeMessage: "Type your message...",
    send: "Send",
    search: "Search...",
    online: "Online",
    offline: "Offline",
    unread: "unread",
    you: "You",
    attachment: "Attachment",
    startVideoCall: "Start video call",
    read: "Read",
    delivered: "Delivered",
    upcomingAppointment: "Upcoming appointment"
  }
};

export default function Messages() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messageText, setMessageText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showNewConversation, setShowNewConversation] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState([]);
  const messagesEndRef = useRef(null);
  const queryClient = useQueryClient();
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

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  const { data: conversations } = useQuery({
    queryKey: ['conversations', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      const convs = await base44.entities.Conversation.list('-last_message_date');
      return convs.filter(c => 
        c.patient_email === user.email || c.specialist_email === user.email
      );
    },
    enabled: !!user?.email,
    initialData: [],
    refetchInterval: 5000, // Refresh every 5 seconds
  });

  const { data: messages } = useQuery({
    queryKey: ['messages', selectedConversation?.id],
    queryFn: () => base44.entities.Message.filter({ conversation_id: selectedConversation.id }),
    enabled: !!selectedConversation,
    initialData: [],
    refetchInterval: 3000, // Refresh every 3 seconds
  });

  const { data: upcomingAppointment } = useQuery({
    queryKey: ['upcomingAppointmentInConv', selectedConversation?.id],
    queryFn: async () => {
      if (!selectedConversation || !user?.email) return null;
      
      const isPatient = user.profile_type === 'patient';
      const otherEmail = isPatient ? selectedConversation.specialist_email : selectedConversation.patient_email;
      
      const apts = await base44.entities.Appointment.list();
      const relevantApts = apts.filter(apt => 
        ((apt.patient_email === user.email && apt.specialist_email === otherEmail) ||
         (apt.specialist_email === user.email && apt.patient_email === otherEmail)) &&
        apt.status === 'confirmed'
      );
      
      // Get next upcoming appointment
      const now = new Date();
      const upcoming = relevantApts
        .filter(apt => new Date(apt.appointment_date) > now)
        .sort((a, b) => new Date(a.appointment_date) - new Date(b.appointment_date))[0];
      
      return upcoming || null;
    },
    enabled: !!selectedConversation && !!user?.email,
    initialData: null,
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessageMutation = useMutation({
    mutationFn: async (messageData) => {
      let finalMessageData = { ...messageData };
      
      if (isInitialized) {
        try {
          const encryptedPayload = await encryptMessage(
            { 
              content: messageData.content,
              attachments: attachedFiles 
            },
            messageData.recipient_email
          );
          
          finalMessageData.content = JSON.stringify(encryptedPayload);
          finalMessageData.is_encrypted = true;
        } catch (error) {
          console.error("Encryption failed, sending unencrypted:", error);
          finalMessageData.is_encrypted = false;
        }
      } else {
        finalMessageData.is_encrypted = false;
      }

      // Add attachment URL if files attached
      if (attachedFiles.length > 0 && !finalMessageData.is_encrypted) {
        finalMessageData.attachment_url = JSON.stringify(attachedFiles);
      }

      const message = await base44.entities.Message.create(finalMessageData);
      
      const isPatient = user.profile_type === 'patient';
      const unreadField = isPatient ? 'unread_count_specialist' : 'unread_count_patient';
      
      await base44.entities.Conversation.update(selectedConversation.id, {
        last_message: messageData.content.substring(0, 100),
        last_message_date: new Date().toISOString(),
        [unreadField]: (selectedConversation[unreadField] || 0) + 1
      });
      
      return message;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages', selectedConversation?.id] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      setMessageText("");
      setAttachedFiles([]);
    },
  });

  const markAsReadMutation = useMutation({
    mutationFn: async () => {
      const isPatient = user.profile_type === 'patient';
      const unreadField = isPatient ? 'unread_count_patient' : 'unread_count_specialist';
      
      const unreadMessages = messages.filter(m => !m.is_read && m.recipient_email === user.email);
      await Promise.all(
        unreadMessages.map(msg => 
          base44.entities.Message.update(msg.id, { is_read: true, read_at: new Date().toISOString() })
        )
      );
      
      await base44.entities.Conversation.update(selectedConversation.id, {
        [unreadField]: 0
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    }
  });

  useEffect(() => {
    if (selectedConversation && messages.length > 0) {
      const hasUnread = messages.some(m => !m.is_read && m.recipient_email === user?.email);
      if (hasUnread) {
        markAsReadMutation.mutate();
      }
    }
  }, [selectedConversation, messages, user?.email]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!messageText.trim() && attachedFiles.length === 0) return;
    if (!selectedConversation) return;

    const isPatient = user.profile_type === 'patient';
    const recipientEmail = isPatient ? selectedConversation.specialist_email : selectedConversation.patient_email;
    const recipientName = isPatient ? selectedConversation.specialist_name : selectedConversation.patient_name;

    sendMessageMutation.mutate({
      conversation_id: selectedConversation.id,
      sender_email: user.email,
      sender_name: user.full_name,
      sender_type: user.profile_type,
      recipient_email: recipientEmail,
      recipient_name: recipientName,
      recipient_type: isPatient ? 'specialist' : 'patient',
      content: messageText
    });
  };

  const decryptedMessages = React.useMemo(() => {
    if (!messages || messages.length === 0) return [];
    
    return messages.map(msg => {
      if (msg.is_encrypted && isInitialized) {
        try {
          const encryptedPayload = JSON.parse(msg.content);
          const decrypted = decryptMessage(encryptedPayload);
          return { 
            ...msg, 
            content: decrypted.content || msg.content,
            attachments: decrypted.attachments || []
          };
        } catch (error) {
          console.error("Decryption failed:", error);
          return { ...msg, content: "[Message crypté - impossible de déchiffrer]" };
        }
      }
      
      // Parse attachments if not encrypted
      if (msg.attachment_url) {
        try {
          const attachments = JSON.parse(msg.attachment_url);
          return { ...msg, attachments: attachments || [] };
        } catch {
          return { ...msg, attachments: [] };
        }
      }
      
      return { ...msg, attachments: [] };
    });
  }, [messages, isInitialized, decryptMessage]);

  const filteredConversations = conversations.filter(conv => {
    const isPatient = user?.profile_type === 'patient';
    const otherName = isPatient ? conv.specialist_name : conv.patient_name;
    return otherName?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const getUnreadCount = (conv) => {
    const isPatient = user?.profile_type === 'patient';
    return isPatient ? conv.unread_count_patient : conv.unread_count_specialist;
  };

  const getOtherPersonName = (conv) => {
    const isPatient = user?.profile_type === 'patient';
    return isPatient ? conv.specialist_name : conv.patient_name;
  };

  const isPatient = user?.profile_type === 'patient';

  if (selectedConversation) {
    const otherPersonName = getOtherPersonName(selectedConversation);

    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-4 md:p-8">
        <div className="max-w-5xl mx-auto">
          <Button
            variant="ghost"
            onClick={() => setSelectedConversation(null)}
            className="mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour
          </Button>

          <EncryptionBanner language={language} />

          <Card className="border-none shadow-xl flex flex-col h-[calc(100vh-250px)]">
            <CardHeader className="border-b flex-shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center shadow-lg">
                    <span className="text-white font-bold text-lg">
                      {otherPersonName?.[0]?.toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-gray-900">
                        {otherPersonName}
                      </p>
                      <EncryptionIndicator 
                        isEncrypted={isInitialized} 
                        isLoading={false}
                        language={language}
                      />
                    </div>
                    <p className="text-sm text-gray-500">{t.online}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <VideoCallButton
                    roomId={`conversation-${selectedConversation.id}`}
                    userName={user?.full_name}
                    userEmail={user?.email}
                    language={language}
                    variant="outline"
                    size="sm"
                  />
                  <Button variant="ghost" size="icon">
                    <MoreVertical className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent className="flex-1 overflow-y-auto p-6">
              <div className="space-y-4">
                {/* Upcoming Appointment Reminder */}
                {upcomingAppointment && (
                  <AppointmentReminderCard 
                    appointment={upcomingAppointment}
                    language={language}
                    userType={user?.profile_type}
                  />
                )}

                {/* Messages */}
                {decryptedMessages.map((message, index) => {
                  const isOwn = message.sender_email === user?.email;
                  
                  return (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[70%] ${isOwn ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white' : 'bg-white text-gray-900 shadow-md'} rounded-2xl p-4`}>
                        <div className="flex items-center gap-2 mb-1">
                          <p className="flex-1 whitespace-pre-wrap break-words">{message.content}</p>
                          {message.is_encrypted && (
                            <ShieldCheck className="w-3 h-3 flex-shrink-0" />
                          )}
                        </div>
                        
                        {/* File Attachments */}
                        {message.attachments && message.attachments.length > 0 && (
                          <div className="mt-3 space-y-2">
                            {message.attachments.map((file, idx) => (
                              <FileAttachment
                                key={idx}
                                fileUri={file.uri}
                                fileName={file.name}
                                fileType={file.type}
                                fileSize={file.size}
                                language={language}
                              />
                            ))}
                          </div>
                        )}
                        
                        <div className="flex items-center justify-between mt-2">
                          <p className={`text-xs ${isOwn ? 'text-white/70' : 'text-gray-500'}`}>
                            {format(new Date(message.created_date), "HH:mm", { locale })}
                          </p>
                          {isOwn && (
                            <div className="flex items-center gap-1">
                              {message.is_read ? (
                                <CheckCheck className="w-4 h-4 text-white/70" />
                              ) : (
                                <Check className="w-4 h-4 text-white/50" />
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
            </CardContent>

            <CardContent className="border-t p-4 flex-shrink-0">
              <EnhancedMessageInput
                value={messageText}
                onChange={setMessageText}
                onSend={handleSendMessage}
                disabled={sendMessageMutation.isPending}
                language={language}
                isEncrypted={isInitialized}
                onFilesChange={setAttachedFiles}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2 flex items-center gap-3">
              <MessageCircle className="w-10 h-10 text-purple-500" />
              {t.title}
            </h1>
            <p className="text-lg text-gray-600">{t.subtitle}</p>
          </div>
          {isPatient && (
            <Button
              onClick={() => setShowNewConversation(true)}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white"
            >
              <MessageCircle className="w-5 h-5 mr-2" />
              {t.startConversation}
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-250px)]">
          <Card className="border-none shadow-xl lg:col-span-1 flex flex-col">
            <CardHeader className="pb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  type="text"
                  placeholder={t.search}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto">
              {filteredConversations.length === 0 ? (
                <div className="text-center py-12">
                  <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-400">{t.noConversations}</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredConversations.map((conv) => {
                    const unreadCount = getUnreadCount(conv);
                    const otherName = getOtherPersonName(conv);
                    
                    return (
                      <motion.div
                        key={conv.id}
                        whileHover={{ scale: 1.02 }}
                        className={`p-4 rounded-xl cursor-pointer transition-all ${
                          selectedConversation?.id === conv.id
                            ? 'bg-gradient-to-r from-purple-100 to-pink-100 shadow-md'
                            : 'bg-gray-50 hover:bg-gray-100'
                        }`}
                        onClick={() => setSelectedConversation(conv)}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center shadow-lg flex-shrink-0">
                              <span className="text-white font-bold text-lg">
                                {otherName?.[0]?.toUpperCase() || 'U'}
                              </span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-bold text-gray-900 truncate">{otherName}</p>
                              <p className="text-sm text-gray-600 line-clamp-1">
                                {conv.last_message || "Aucun message"}
                              </p>
                            </div>
                          </div>
                          {unreadCount > 0 && (
                            <Badge className="bg-red-500 text-white flex-shrink-0 ml-2">
                              {unreadCount}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-gray-500">
                          {conv.last_message_date && formatDistanceToNow(new Date(conv.last_message_date), { locale, addSuffix: true })}
                        </p>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl lg:col-span-2 flex flex-col">
            <CardContent className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageCircle className="w-24 h-24 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-400 text-lg">{t.selectConversation}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Notification System */}
      <MessageNotifications 
        userEmail={user?.email}
        language={language}
        position="bottom-right"
      />

      {showNewConversation && (
        <StartConversationModal
          open={showNewConversation}
          onClose={() => setShowNewConversation(false)}
          language={language}
          user={user}
        />
      )}
    </div>
  );
}