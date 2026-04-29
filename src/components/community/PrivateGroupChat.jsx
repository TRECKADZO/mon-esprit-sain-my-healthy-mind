import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  Send, 
  Users,
  Settings,
  Crown,
  Reply,
  Flag,
  Shield,
  MoreVertical
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import GroupModeration from "./GroupModeration";
import ReportMemberDialog from "./ReportMemberDialog";
import { analyzeContent } from "./ContentAnalyzer";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: {
    typeMessage: "Écrire un message...",
    members: "membres",
    today: "Aujourd'hui",
    yesterday: "Hier"
  },
  en: {
    typeMessage: "Write a message...",
    members: "members",
    today: "Today",
    yesterday: "Yesterday"
  }
};

export default function PrivateGroupChat({ group, user, language = "fr", onBack }) {
  const [newMessage, setNewMessage] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const [showModeration, setShowModeration] = useState(false);
  const [reportTarget, setReportTarget] = useState(null);
  const messagesEndRef = useRef(null);
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const isCreator = group?.creator_email === user?.email;
  const isModerator = group?.moderator_emails?.includes(user?.email) || isCreator;

  const { data: messages = [] } = useQuery({
    queryKey: ['privateGroupMessages', group?.id],
    queryFn: () => base44.entities.PrivateGroupMessage.filter({ group_id: group.id }),
    enabled: !!group?.id,
    refetchInterval: 3000,
  });

  const sortedMessages = [...messages].sort((a, b) => 
    new Date(a.created_date) - new Date(b.created_date)
  );

  const sendMessageMutation = useMutation({
    mutationFn: async (content) => {
      if (!user?.email || !group?.id) {
        throw new Error("User or group not available");
      }

      // AI moderation before sending
      const analysis = await analyzeContent(content, language, "message");

      if (analysis.recommendation === "rejected" && analysis.confidence > 0.8) {
        throw new Error(language === 'fr'
          ? 'Ce message viole les règles du groupe et ne peut pas être envoyé.'
          : 'This message violates group rules and cannot be sent.');
      }

      return base44.entities.PrivateGroupMessage.create({
        group_id: group.id,
        sender_email: user.email,
        sender_display_name: user.full_name || 'Membre',
        content,
        reply_to_id: replyTo?.id || null,
        is_flagged: analysis.requiresReview || false,
        moderation_status: analysis.recommendation
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['privateGroupMessages', group.id] });
      setNewMessage("");
      setReplyTo(null);
    },
    onError: (error) => {
      console.error("Error sending message:", error);
      toast.error(error.message || (language === 'fr' ? 'Erreur lors de l\'envoi' : 'Error sending message'));
    }
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [sortedMessages]);

  // Handle case where user or group is not loaded yet
  if (!user || !group) {
    return (
      <Card className="border-none shadow-xl h-[600px] flex items-center justify-center">
        <div className="text-center text-gray-500">
          {language === "fr" ? "Chargement..." : "Loading..."}
        </div>
      </Card>
    );
  }

  const handleSend = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    sendMessageMutation.mutate(newMessage.trim());
  };

  const groupMessagesByDate = (messages) => {
    const groups = {};
    messages.forEach(msg => {
      const date = new Date(msg.created_date).toDateString();
      if (!groups[date]) groups[date] = [];
      groups[date].push(msg);
    });
    return groups;
  };

  const formatDateHeader = (dateStr) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return t.today;
    if (date.toDateString() === yesterday.toDateString()) return t.yesterday;
    return format(date, "d MMMM yyyy", { locale });
  };

  const messageGroups = groupMessagesByDate(sortedMessages);

  return (
    <Card className="border-none shadow-xl h-[600px] flex flex-col overflow-hidden">
      <CardHeader className="border-b flex-shrink-0 bg-gradient-to-r from-purple-500 to-pink-500 text-white">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={onBack} className="text-white hover:bg-white/20">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <p className="font-semibold">{group.name}</p>
              {isCreator && <Crown className="w-4 h-4 text-yellow-300" />}
              {isModerator && !isCreator && <Shield className="w-4 h-4 text-purple-200" />}
            </div>
            <p className="text-xs text-white/80">
              {group.member_emails?.length || 0} {t.members}
            </p>
          </div>
          {isModerator && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setShowModeration(!showModeration)} 
              className="text-white hover:bg-white/20"
            >
              <Settings className="w-4 h-4" />
            </Button>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 overflow-y-auto p-4 bg-gray-50">
        {showModeration && isModerator && (
          <div className="mb-4">
            <GroupModeration 
              group={group} 
              user={user} 
              language={language}
              onUpdate={() => queryClient.invalidateQueries({ queryKey: ['privateGroups'] })}
            />
          </div>
        )}
        
        {Object.entries(messageGroups).map(([date, msgs]) => (
          <div key={date}>
            <div className="flex items-center justify-center my-4">
              <span className="px-3 py-1 bg-gray-200 rounded-full text-xs text-gray-600">
                {formatDateHeader(date)}
              </span>
            </div>
            {msgs.map((msg, idx) => {
            const isMine = msg.sender_email === user.email;
              const repliedMessage = msg.reply_to_id ? sortedMessages.find(m => m.id === msg.reply_to_id) : null;
              
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`mb-3 ${isMine ? 'flex justify-end' : 'flex justify-start'}`}
                >
                  <div className={`max-w-[80%] ${isMine ? 'items-end' : 'items-start'}`}>
                    {!isMine && (
                      <p className="text-xs text-gray-500 mb-1 ml-1">{msg.sender_display_name}</p>
                    )}
                    
                    {repliedMessage && (
                      <div className={`text-xs p-2 mb-1 rounded-lg border-l-2 ${
                        isMine ? 'bg-purple-100 border-purple-400' : 'bg-gray-100 border-gray-400'
                      }`}>
                        <p className="font-medium text-gray-600">{repliedMessage.sender_display_name}</p>
                        <p className="text-gray-500 truncate">{repliedMessage.content}</p>
                      </div>
                    )}
                    
                    <div className="relative group/msg">
                      <div 
                        className={`p-3 rounded-2xl ${
                          isMine 
                            ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-br-md' 
                            : 'bg-white text-gray-900 rounded-bl-md shadow-sm'
                        }`}
                        onClick={() => !isMine && setReplyTo(msg)}
                      >
                        <p className="text-sm">{msg.content}</p>
                        <p className={`text-xs mt-1 ${isMine ? 'text-white/70' : 'text-gray-500'}`}>
                          {format(new Date(msg.created_date), "HH:mm", { locale })}
                        </p>
                      </div>
                      {!isMine && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="absolute -right-8 top-1 opacity-0 group-hover/msg:opacity-100 h-6 w-6 p-0"
                            >
                              <MoreVertical className="w-3 h-3" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent>
                            <DropdownMenuItem onClick={() => setReplyTo(msg)}>
                              <Reply className="w-3 h-3 mr-2" />
                              {language === 'fr' ? 'Répondre' : 'Reply'}
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => setReportTarget({ type: 'message', messageId: msg.id, email: msg.sender_email })}
                              className="text-red-600"
                            >
                              <Flag className="w-3 h-3 mr-2" />
                              {language === 'fr' ? 'Signaler' : 'Report'}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </CardContent>

      <div className="border-t p-4 flex-shrink-0 bg-white">
        {replyTo && (
          <div className="flex items-center gap-2 mb-2 p-2 bg-gray-100 rounded-lg">
            <Reply className="w-4 h-4 text-gray-500" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-gray-600">{replyTo.sender_display_name}</p>
              <p className="text-xs text-gray-500 truncate">{replyTo.content}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setReplyTo(null)} className="h-6 w-6 p-0">
              ×
            </Button>
          </div>
        )}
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

      {/* Report Dialog */}
      <ReportMemberDialog
        isOpen={!!reportTarget}
        onClose={() => setReportTarget(null)}
        group={group}
        user={user}
        language={language}
        reportType={reportTarget?.type || 'message'}
        targetEmail={reportTarget?.email}
        targetMessageId={reportTarget?.messageId}
      />
    </Card>
  );
}