import React, { useState, useRef, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Send,
  Mic,
  MicOff,
  Smile,
  Image,
  MoreVertical,
  Reply,
  Heart,
  Flag,
  Trash2,
  Loader2,
  CheckCheck,
  Clock
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { motion, AnimatePresence } from "framer-motion";
import { format, isToday, isYesterday } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import VoiceMessagePlayer from "./VoiceMessagePlayer";
import { analyzeContent, getContentStatus } from "./ContentAnalyzer";

const translations = {
  fr: {
    writeMessage: "Écrire un message...",
    send: "Envoyer",
    recording: "Enregistrement...",
    today: "Aujourd'hui",
    yesterday: "Hier",
    reply: "Répondre",
    like: "J'aime",
    report: "Signaler",
    delete: "Supprimer",
    edited: "modifié",
    voiceMessage: "Message vocal",
    startDiscussion: "Lancez la discussion !",
    beFirst: "Soyez le premier à envoyer un message dans ce groupe.",
    sending: "Envoi...",
    joinToParticipate: "Rejoignez le groupe pour participer",
    emptyMessage: "Le message ne peut pas être vide"
  },
  en: {
    writeMessage: "Write a message...",
    send: "Send",
    recording: "Recording...",
    today: "Today",
    yesterday: "Yesterday",
    reply: "Reply",
    like: "Like",
    report: "Report",
    delete: "Delete",
    edited: "edited",
    voiceMessage: "Voice message",
    startDiscussion: "Start the discussion!",
    beFirst: "Be the first to send a message in this group.",
    sending: "Sending...",
    joinToParticipate: "Join the group to participate",
    emptyMessage: "Message cannot be empty"
  }
};

export default function DiscussionThread({ 
  groupId, 
  messages, 
  membership, 
  user, 
  language = "fr",
  onJoinGroup
}) {
  const [newMessage, setNewMessage] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [replyingTo, setReplyingTo] = useState(null);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordingIntervalRef = useRef(null);
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const isMember = !!membership;

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px';
    }
  }, [newMessage]);

  const sendMessageMutation = useMutation({
    mutationFn: async ({ content, audioUrl = null, audioDuration = 0, replyToId = null }) => {
      if (!content.trim() && !audioUrl) {
        throw new Error(t.emptyMessage);
      }

      const analysis = await analyzeContent(content, language, 'group_message');
      const status = getContentStatus(analysis);

      await base44.entities.GroupMessage.create({
        group_id: groupId,
        sender_email: user.email,
        sender_display_name: membership?.display_name || user.full_name?.split(' ')[0] || "Membre",
        content: content.trim(),
        audio_url: audioUrl,
        audio_duration: audioDuration,
        audio_transcription: audioUrl ? content : null,
        has_audio: !!audioUrl,
        message_type: audioUrl ? 'voice' : 'text',
        reply_to_id: replyToId,
        status,
        ai_analysis: analysis,
        likes: 0
      });

      // Update last activity
      if (membership) {
        await base44.entities.GroupMembership.update(membership.id, {
          last_activity: new Date().toISOString()
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groupMessages'] });
      setNewMessage("");
      setReplyingTo(null);
    }
  });

  const likeMessageMutation = useMutation({
    mutationFn: async (messageId) => {
      const message = messages.find(m => m.id === messageId);
      if (message) {
        await base44.entities.GroupMessage.update(messageId, {
          likes: (message.likes || 0) + 1
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groupMessages'] });
    }
  });

  const handleSend = (e) => {
    e?.preventDefault();
    if (!newMessage.trim() || sendMessageMutation.isPending) return;
    
    sendMessageMutation.mutate({ 
      content: newMessage,
      replyToId: replyingTo?.id 
    });
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Voice Recording Functions
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        stream.getTracks().forEach(track => track.stop());
        await processVoiceMessage(audioBlob);
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setRecordingTime(0);
      
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (error) {
      console.error("Error starting recording:", error);
      alert(language === 'fr' ? "Impossible d'accéder au microphone" : "Cannot access microphone");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
    }
  };

  const processVoiceMessage = async (audioBlob) => {
    setIsTranscribing(true);
    const duration = recordingTime;
    
    try {
      // Convert blob to File for upload
      const audioFile = new File([audioBlob], `voice_${Date.now()}.webm`, { type: 'audio/webm' });
      
      // Upload audio file
      const uploadResult = await base44.integrations.Core.UploadFile({ file: audioFile });
      const file_url = uploadResult?.file_url;
      
      if (!file_url) {
        throw new Error("Upload failed");
      }

      // Try to transcribe, but don't fail if transcription doesn't work
      let transcription = language === 'fr' ? "Message vocal" : "Voice message";
      
      try {
        const transcriptionResult = await base44.integrations.Core.InvokeLLM({
          prompt: `Transcris ce message vocal en texte. Si tu ne peux pas transcrire, retourne "Message vocal". Retourne uniquement la transcription.`,
          file_urls: [file_url],
          response_json_schema: {
            type: "object",
            properties: {
              transcription: { type: "string", description: "La transcription du message vocal" }
            },
            required: ["transcription"]
          }
        });
        
        if (transcriptionResult?.transcription) {
          transcription = transcriptionResult.transcription;
        }
      } catch (transcribeError) {
        console.warn("Transcription failed, using default:", transcribeError);
      }
      
      // Send voice message with transcription
      await sendMessageMutation.mutateAsync({
        content: transcription,
        audioUrl: file_url,
        audioDuration: duration,
        replyToId: replyingTo?.id
      });

    } catch (error) {
      console.error("Error processing voice message:", error);
      alert(language === 'fr' ? "Erreur lors de l'envoi du message vocal. Veuillez réessayer." : "Error sending voice message. Please try again.");
    } finally {
      setIsTranscribing(false);
      setRecordingTime(0);
    }
  };

  const formatRecordingTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatMessageDate = (dateString) => {
    const date = new Date(dateString);
    if (isToday(date)) {
      return format(date, "HH:mm", { locale });
    } else if (isYesterday(date)) {
      return `${t.yesterday} ${format(date, "HH:mm", { locale })}`;
    }
    return format(date, "d MMM HH:mm", { locale });
  };

  const groupMessagesByDate = (msgs) => {
    const groups = {};
    msgs.forEach(msg => {
      const date = new Date(msg.created_date).toDateString();
      if (!groups[date]) groups[date] = [];
      groups[date].push(msg);
    });
    return groups;
  };

  const getDateLabel = (dateString) => {
    const date = new Date(dateString);
    if (isToday(date)) return t.today;
    if (isYesterday(date)) return t.yesterday;
    return format(date, "d MMMM yyyy", { locale });
  };

  const groupedMessages = groupMessagesByDate(messages);

  // Not a member view
  if (!isMember) {
    return (
      <Card className="border-none shadow-lg">
        <CardContent className="p-8 text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Send className="w-8 h-8 text-blue-500" />
          </div>
          <p className="text-gray-600 mb-4">{t.joinToParticipate}</p>
          {onJoinGroup && (
            <Button 
              onClick={onJoinGroup}
              className="bg-gradient-to-r from-blue-500 to-purple-500 text-white"
            >
              Rejoindre le groupe
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[500px] min-h-[300px]">
        {messages.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Send className="w-10 h-10 text-blue-500" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">{t.startDiscussion}</h3>
            <p className="text-gray-500 text-sm">{t.beFirst}</p>
          </div>
        ) : (
          <>
            {Object.entries(groupedMessages).map(([date, msgs]) => (
              <div key={date}>
                {/* Date Separator */}
                <div className="flex items-center justify-center my-4">
                  <div className="bg-gray-200 text-gray-600 text-xs px-3 py-1 rounded-full">
                    {getDateLabel(date)}
                  </div>
                </div>
                
                {/* Messages */}
                <AnimatePresence>
                  {msgs.map((message, idx) => {
                    const isOwnMessage = message.sender_email === user?.email;
                    const replyMessage = message.reply_to_id 
                      ? messages.find(m => m.id === message.reply_to_id)
                      : null;

                    return (
                      <motion.div
                        key={message.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ delay: idx * 0.02 }}
                        className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} mb-3`}
                      >
                        <div className={`max-w-[80%] ${isOwnMessage ? 'order-2' : 'order-1'}`}>
                          {/* Reply Preview */}
                          {replyMessage && (
                            <div className={`text-xs bg-gray-100 rounded-t-lg px-3 py-2 border-l-2 border-blue-400 mb-1 ${isOwnMessage ? 'ml-auto' : ''}`}>
                              <span className="font-medium text-blue-600">{replyMessage.sender_display_name}</span>
                              <p className="text-gray-500 truncate">{replyMessage.content}</p>
                            </div>
                          )}
                          
                          <div className={`rounded-2xl px-4 py-2 ${
                            isOwnMessage 
                              ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-tr-sm' 
                              : 'bg-white shadow-md rounded-tl-sm'
                          }`}>
                            {/* Sender Name (for others) */}
                            {!isOwnMessage && (
                              <p className="text-xs font-semibold text-blue-600 mb-1">
                                {message.sender_display_name}
                              </p>
                            )}
                            
                            {/* Voice Message */}
                            {message.has_audio && message.audio_url && (
                              <div className="mb-2">
                                <VoiceMessagePlayer
                                  audioUrl={message.audio_url}
                                  duration={message.audio_duration || 0}
                                  transcription={message.audio_transcription}
                                  compact={true}
                                  language={language}
                                  isOwnMessage={isOwnMessage}
                                />
                              </div>
                            )}
                            
                            {/* Text Content */}
                            {!message.has_audio && (
                              <p className={`text-sm ${isOwnMessage ? 'text-white' : 'text-gray-800'}`}>
                                {message.content}
                              </p>
                            )}
                            
                            {/* Time & Status */}
                            <div className={`flex items-center justify-end gap-1 mt-1 ${isOwnMessage ? 'text-white/70' : 'text-gray-400'}`}>
                              <span className="text-[10px]">{formatMessageDate(message.created_date)}</span>
                              {isOwnMessage && <CheckCheck className="w-3 h-3" />}
                            </div>
                          </div>
                          
                          {/* Actions */}
                          <div className={`flex items-center gap-2 mt-1 ${isOwnMessage ? 'justify-end' : 'justify-start'}`}>
                            <button 
                              onClick={() => setReplyingTo(message)}
                              className="text-xs text-gray-400 hover:text-blue-500 flex items-center gap-1"
                            >
                              <Reply className="w-3 h-3" />
                            </button>
                            <button 
                              onClick={() => likeMessageMutation.mutate(message.id)}
                              className="text-xs text-gray-400 hover:text-red-500 flex items-center gap-1"
                            >
                              <Heart className={`w-3 h-3 ${message.likes > 0 ? 'fill-red-500 text-red-500' : ''}`} />
                              {message.likes > 0 && <span>{message.likes}</span>}
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Reply Preview */}
      <AnimatePresence>
        {replyingTo && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-blue-50 border-l-4 border-blue-500 px-4 py-2 flex items-center justify-between"
          >
            <div className="flex-1 min-w-0">
              <p className="text-xs text-blue-600 font-medium">
                Répondre à {replyingTo.sender_display_name}
              </p>
              <p className="text-xs text-gray-600 truncate">{replyingTo.content}</p>
            </div>
            <button 
              onClick={() => setReplyingTo(null)}
              className="text-gray-400 hover:text-gray-600 ml-2"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input Area */}
      <div className="border-t bg-white p-3">
        {/* Recording Indicator */}
        {(isRecording || isTranscribing) && (
          <div className="flex items-center justify-center gap-3 mb-3 py-2 bg-red-50 rounded-xl">
            {isRecording ? (
              <>
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                <span className="text-red-600 font-medium">{t.recording}</span>
                <span className="text-red-600 font-mono">{formatRecordingTime(recordingTime)}</span>
              </>
            ) : (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                <span className="text-blue-600">{language === 'fr' ? 'Transcription en cours...' : 'Transcribing...'}</span>
              </>
            )}
          </div>
        )}

        <form onSubmit={handleSend} className="flex items-end gap-2">
          <div className="flex-1 relative">
            <Textarea
              ref={textareaRef}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={t.writeMessage}
              className="min-h-[44px] max-h-[120px] resize-none pr-10 rounded-2xl border-gray-200"
              rows={1}
              disabled={sendMessageMutation.isPending || isRecording || isTranscribing}
            />
          </div>
          
          {/* Voice Recording Button */}
          <Button
            type="button"
            onClick={isRecording ? stopRecording : startRecording}
            disabled={sendMessageMutation.isPending || isTranscribing}
            className={`h-11 w-11 rounded-full p-0 flex-shrink-0 ${
              isRecording 
                ? 'bg-red-500 hover:bg-red-600 animate-pulse' 
                : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
            }`}
          >
            {isRecording ? (
              <MicOff className="w-5 h-5 text-white" />
            ) : (
              <Mic className="w-5 h-5" />
            )}
          </Button>
          
          <Button
            type="submit"
            disabled={!newMessage.trim() || sendMessageMutation.isPending || isRecording || isTranscribing}
            className="h-11 w-11 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 text-white p-0 flex-shrink-0"
          >
            {sendMessageMutation.isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}