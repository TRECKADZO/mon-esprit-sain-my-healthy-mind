import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  MessageCircle, 
  ArrowLeft, 
  Search, 
  MoreVertical, 
  ShieldCheck,
  CheckCheck,
  Check,
  Send
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import StartConversationModal from "../components/messages/StartConversationModal";
import VideoCallButton from "../components/video/VideoCallButton";
import { useEncryption } from "../components/security/useEncryption";
import EncryptionIndicator, { EncryptionBanner } from "../components/security/EncryptionIndicator";
import EnhancedMessageInput from "../components/messages/EnhancedMessageInput";
import FileAttachment from "../components/messages/FileAttachment";
import AppointmentReminderCard from "../components/messages/AppointmentReminderCard";
import MessageNotifications from "../components/messages/MessageNotifications";
import { PageTransition, SlideInBottom, ListItemTransition, ScaleIn } from "../components/ui/page-transition";
import { SkeletonMessage, Skeleton } from "../components/ui/skeleton";
import { PullToRefresh } from "../components/ui/pull-to-refresh";

const translations = {
  fr: {
    title: "Messages",
    subtitle: "Conversations sécurisées",
    noConversations: "Aucune conversation",
    startConversation: "Nouvelle",
    selectConversation: "Sélectionnez une conversation",
    typeMessage: "Message...",
    send: "Envoyer",
    search: "Rechercher...",
    online: "En ligne",
    you: "Vous",
    upcomingAppointment: "Prochain RDV",
    back: "Retour"
  },
  en: {
    title: "Messages",
    subtitle: "Secure conversations",
    noConversations: "No conversations",
    startConversation: "New",
    selectConversation: "Select a conversation",
    typeMessage: "Message...",
    send: "Send",
    search: "Search...",
    online: "Online",
    you: "You",
    upcomingAppointment: "Upcoming",
    back: "Back"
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

  const { data: conversations = [], refetch: refetchConversations, isLoading: loadingConversations } = useQuery({
    queryKey: ['conversations', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      const convs = await base44.entities.Conversation.list('-last_message_date');
      return convs.filter(c => 
        c.patient_email === user.email || c.specialist_email === user.email
      );
    },
    enabled: !!user?.email,
    refetchInterval: 15000,
  });

  const { data: messages = [], refetch: refetchMessages, isLoading: loadingMessages } = useQuery({
    queryKey: ['messages', selectedConversation?.id],
    queryFn: () => base44.entities.Message.filter({ conversation_id: selectedConversation.id }),
    enabled: !!selectedConversation,
    refetchInterval: 10000,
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
        (apt.status === 'confirmed' || apt.status === 'pending')
      );
      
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
    onMutate: async (messageData) => {
      // Optimistic UI: show the message instantly before the API responds
      await queryClient.cancelQueries({ queryKey: ['messages', selectedConversation?.id] });
      const previousMessages = queryClient.getQueryData(['messages', selectedConversation?.id]);

      queryClient.setQueryData(['messages', selectedConversation?.id], (old = []) => [
        ...old,
        {
          id: `temp-${Date.now()}`,
          ...messageData,
          created_date: new Date().toISOString(),
          is_read: false,
          is_encrypted: false,
          attachments: [],
        }
      ]);

      setMessageText("");
      setAttachedFiles([]);
      return { previousMessages };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages', selectedConversation?.id] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
    onError: (err, messageData, context) => {
      // Rollback on failure
      queryClient.setQueryData(['messages', selectedConversation?.id], context.previousMessages);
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

  const markingRef = useRef(false);
  useEffect(() => {
    if (selectedConversation && messages.length > 0 && !markingRef.current) {
      const hasUnread = messages.some(m => !m.is_read && m.recipient_email === user?.email);
      if (hasUnread) {
        markingRef.current = true;
        markAsReadMutation.mutate(undefined, {
          onSettled: () => { markingRef.current = false; },
        });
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
          return { ...msg, content: "[Message crypté]" };
        }
      }
      
      if (msg.attachment_url) {
        try {
          const attachments = JSON.parse(msg.attachment_url);
          return { ...msg, attachments: [] };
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

  const handleRefresh = async () => {
    if (selectedConversation) {
      await refetchMessages();
    } else {
      await refetchConversations();
    }
  };

  const isPatient = user?.profile_type === 'patient';

  if (selectedConversation) {
    const otherPersonName = getOtherPersonName(selectedConversation);

    return (
      <PageTransition variant="slideLeft">
        <div className="w-full max-w-full overflow-x-hidden min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 safe-bottom">
          <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-lg border-b border-gray-200 px-3 py-2 md:hidden blur-header safe-top">
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Retour aux conversations"
                onClick={() => setSelectedConversation(null)}
                className="h-8 w-8 flex-shrink-0 active:scale-95"
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-bold text-xs">
                    {otherPersonName?.[0]?.toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-gray-900 truncate">
                    {otherPersonName}
                  </p>
                  <p className="text-xs text-gray-500">{t.online}</p>
                </div>
              </div>
              <EncryptionIndicator 
                isEncrypted={isInitialized} 
                isLoading={false}
                language={language}
                size="sm"
              />
            </div>
          </div>

          <div className="hidden md:block p-6 pb-0">
            <Button
              variant="ghost"
              onClick={() => setSelectedConversation(null)}
              className="mb-4 active:scale-95"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              {t.back}
            </Button>
            <EncryptionBanner language={language} />
          </div>

          <div className="w-full max-w-5xl mx-auto p-0 md:p-6">
            <Card className="border-none md:shadow-xl flex flex-col h-[calc(100vh-60px)] md:h-[calc(100vh-250px)] overflow-hidden">
              <CardHeader className="border-b hidden md:flex flex-shrink-0 pb-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center shadow-lg flex-shrink-0">
                      <span className="text-white font-bold text-lg">
                        {otherPersonName?.[0]?.toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-gray-900 truncate">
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
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <VideoCallButton
                      roomId={`conversation-${selectedConversation.id}`}
                      userName={user?.full_name}
                      userEmail={user?.email}
                      language={language}
                      variant="outline"
                      size="sm"
                    />
                    <Button variant="ghost" size="icon" aria-label="Plus d'options" className="h-9 w-9">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="flex-1 overflow-y-auto p-3 md:p-6 momentum-scroll">
                {loadingMessages ? (
                  <div className="space-y-3">
                    <SkeletonMessage />
                    <SkeletonMessage />
                    <SkeletonMessage />
                  </div>
                ) : (
                  <PullToRefresh onRefresh={handleRefresh}>
                    <div className="space-y-3 md:space-y-4">
                      {upcomingAppointment && (
                        <SlideInBottom delay={0.1}>
                          <AppointmentReminderCard 
                            appointment={upcomingAppointment}
                            language={language}
                            userType={user?.profile_type}
                          />
                        </SlideInBottom>
                      )}

                      {decryptedMessages.map((message, index) => {
                        const isOwn = message.sender_email === user?.email;
                        
                        return (
                          <ListItemTransition key={message.id} index={index} delay={0.02}>
                            <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                              <div className={`max-w-[85%] md:max-w-[70%] ${
                                isOwn 
                                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white' 
                                  : 'bg-white text-gray-900 shadow-md'
                              } rounded-2xl p-3 md:p-4`}>
                                <div className="flex items-start gap-2">
                                  <p className="flex-1 whitespace-pre-wrap break-words text-sm md:text-base leading-relaxed">
                                    {message.content}
                                  </p>
                                  {message.is_encrypted && (
                                    <ShieldCheck className="w-3 h-3 flex-shrink-0 mt-0.5" />
                                  )}
                                </div>
                                
                                {message.attachments && message.attachments.length > 0 && (
                                  <div className="mt-2 space-y-1.5">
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
                                
                                <div className="flex items-center justify-between mt-2 gap-2">
                                  <p className={`text-xs ${isOwn ? 'text-white/70' : 'text-gray-500'}`}>
                                    {format(new Date(message.created_date), "HH:mm", { locale })}
                                  </p>
                                  {isOwn && (
                                    <div className="flex items-center gap-0.5 flex-shrink-0">
                                      {message.is_read ? (
                                        <CheckCheck className="w-3.5 h-3.5 text-white/70" />
                                      ) : (
                                        <Check className="w-3.5 h-3.5 text-white/50" />
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </ListItemTransition>
                        );
                      })}
                      <div ref={messagesEndRef} />
                    </div>
                  </PullToRefresh>
                )}
              </CardContent>

              <CardContent className="border-t p-3 md:p-4 flex-shrink-0 bg-white safe-bottom">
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
      </PageTransition>
    );
  }

  return (
    <PageTransition variant="fade">
      <div className="w-full max-w-full overflow-x-hidden min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-3 md:p-8 pb-24 md:pb-8 safe-bottom">
        <PullToRefresh onRefresh={handleRefresh}>
          <div className="max-w-7xl mx-auto">
            <div className="mb-6 flex items-center justify-between gap-3">
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl md:text-5xl font-bold text-gray-900 mb-1 flex items-center gap-2 truncate">
                  <MessageCircle className="w-6 h-6 md:w-10 md:h-10 text-purple-500 flex-shrink-0" />
                  <span className="truncate">{t.title}</span>
                </h1>
                <p className="text-sm md:text-lg text-gray-600 truncate">{t.subtitle}</p>
              </div>
              {isPatient && (
                <Button
                  onClick={() => setShowNewConversation(true)}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white h-10 md:h-auto text-xs md:text-base flex-shrink-0 active:scale-95"
                  size="sm"
                >
                  <MessageCircle className="w-4 h-4 md:mr-2" />
                  <span className="hidden md:inline">{t.startConversation}</span>
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 md:gap-6">
              <Card className="border-none shadow-lg flex flex-col overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      type="text"
                      placeholder={t.search}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 h-10 text-sm"
                    />
                  </div>
                </CardHeader>
                <CardContent className="px-3 pb-3">
                  {loadingConversations ? (
                    <div className="space-y-2">
                      <Skeleton variant="card" />
                      <Skeleton variant="card" />
                      <Skeleton variant="card" />
                    </div>
                  ) : filteredConversations.length === 0 ? (
                    <ScaleIn>
                      <div className="text-center py-8 md:py-12 empty-state">
                        <MessageCircle className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-3 md:mb-4" />
                        <p className="text-gray-400 text-sm md:text-base">{t.noConversations}</p>
                      </div>
                    </ScaleIn>
                  ) : (
                    <div className="space-y-2 momentum-scroll">
                      {filteredConversations.map((conv, index) => {
                        const unreadCount = getUnreadCount(conv);
                        const otherName = getOtherPersonName(conv);
                        
                        return (
                          <ListItemTransition key={conv.id} index={index}>
                            <div
                              className={`p-3 rounded-xl cursor-pointer transition-all active:scale-98 card-pressable ${
                                selectedConversation?.id === conv.id
                                  ? 'bg-gradient-to-r from-purple-100 to-pink-100 shadow-md'
                                  : 'bg-gray-50 hover:bg-gray-100'
                              }`}
                              onClick={() => setSelectedConversation(conv)}
                            >
                              <div className="flex items-start justify-between gap-2 mb-1.5">
                                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                                  <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center shadow-lg flex-shrink-0">
                                    <span className="text-white font-bold text-sm">
                                      {otherName?.[0]?.toUpperCase() || 'U'}
                                    </span>
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="font-bold text-sm text-gray-900 truncate">{otherName}</p>
                                    <p className="text-xs text-gray-600 line-clamp-1">
                                      {conv.last_message || "Aucun message"}
                                    </p>
                                  </div>
                                </div>
                                {unreadCount > 0 && (
                                  <Badge className="bg-red-500 text-white flex-shrink-0 h-5 px-2 text-xs">
                                    {unreadCount}
                                  </Badge>
                                )}
                              </div>
                              <p className="text-xs text-gray-500 truncate">
                                {conv.last_message_date && formatDistanceToNow(new Date(conv.last_message_date), { locale, addSuffix: true })}
                              </p>
                            </div>
                          </ListItemTransition>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </PullToRefresh>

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
    </PageTransition>
  );
}