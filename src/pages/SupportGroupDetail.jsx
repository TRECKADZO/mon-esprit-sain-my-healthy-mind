
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  Calendar, 
  Send, 
  Video, 
  MapPin, 
  Clock, 
  Shield,
  ArrowLeft,
  UserPlus,
  UserMinus,
  Bell,
  Loader2,
  AlertTriangle,
  MessageCircle
} from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { analyzeContent, getContentStatus } from "../components/community/ContentAnalyzer";

const translations = {
  fr: {
    back: "Retour",
    members: "Membres",
    meetings: "Réunions",
    chat: "Discussion",
    about: "À propos",
    join: "Rejoindre",
    leave: "Quitter",
    joined: "Membre",
    sendMessage: "Envoyer un message...",
    upcomingMeetings: "Prochaines réunions",
    noMeetings: "Aucune réunion planifiée",
    virtual: "Virtuel",
    inPerson: "Présentiel",
    hybrid: "Hybride",
    register: "S'inscrire",
    registered: "Inscrit",
    rules: "Règles du groupe",
    moderators: "Modérateurs",
    groupChat: "Chat du groupe",
    noMessages: "Aucun message",
    startConversation: "Commencez la conversation",
    memberSince: "Membre depuis",
    analyzing: "Analyse...",
    messageFlagged: "Message signalé",
    status: {
      scheduled: "Planifiée",
      ongoing: "En cours",
      completed: "Terminée",
      cancelled: "Annulée"
    }
  },
  en: {
    back: "Back",
    members: "Members",
    meetings: "Meetings",
    chat: "Chat",
    about: "About",
    join: "Join",
    leave: "Leave",
    joined: "Member",
    sendMessage: "Send a message...",
    upcomingMeetings: "Upcoming meetings",
    noMeetings: "No meetings scheduled",
    virtual: "Virtual",
    inPerson: "In-person",
    hybrid: "Hybrid",
    register: "Register",
    registered: "Registered",
    rules: "Group rules",
    moderators: "Moderators",
    groupChat: "Group chat",
    noMessages: "No messages",
    startConversation: "Start the conversation",
    memberSince: "Member since",
    analyzing: "Analyzing...",
    messageFlagged: "Message flagged",
    status: {
      scheduled: "Scheduled",
      ongoing: "Ongoing",
      completed: "Completed",
      cancelled: "Cancelled"
    }
  }
};

export default function SupportGroupDetail() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [messageText, setMessageText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const urlParams = new URLSearchParams(window.location.search);
  const groupId = urlParams.get('id');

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

  const { data: group } = useQuery({
    queryKey: ['supportGroup', groupId],
    queryFn: async () => {
      const groups = await base44.entities.SupportGroup.filter({ id: groupId });
      return groups[0];
    },
    enabled: !!groupId,
  });

  const { data: membership } = useQuery({
    queryKey: ['groupMembership', groupId, user?.email],
    queryFn: () => base44.entities.GroupMembership.filter({ group_id: groupId, user_email: user?.email }),
    enabled: !!groupId && !!user?.email,
    initialData: [],
  });

  const { data: meetings } = useQuery({
    queryKey: ['groupMeetings', groupId],
    queryFn: () => base44.entities.GroupMeeting.filter({ group_id: groupId }),
    enabled: !!groupId,
    initialData: [],
  });

  const { data: messages } = useQuery({
    queryKey: ['groupMessages', groupId],
    queryFn: () => base44.entities.GroupMessage.filter({ group_id: groupId, status: 'published' }, '-created_date', 50),
    enabled: !!groupId,
    initialData: [],
    refetchInterval: 5000,
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const joinGroupMutation = useMutation({
    mutationFn: async () => {
      await base44.entities.GroupMembership.create({
        group_id: groupId,
        user_email: user.email,
        display_name: `Membre${Math.floor(Math.random() * 10000)}`,
        joined_date: new Date().toISOString(),
        last_activity: new Date().toISOString()
      });
      await base44.entities.SupportGroup.update(groupId, {
        member_count: (group.member_count || 0) + 1
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groupMembership'] });
      queryClient.invalidateQueries({ queryKey: ['supportGroup'] });
    },
  });

  const leaveGroupMutation = useMutation({
    mutationFn: async () => {
      const userMembership = membership[0];
      if (userMembership) {
        await base44.entities.GroupMembership.delete(userMembership.id);
        await base44.entities.SupportGroup.update(groupId, {
          member_count: Math.max(0, (group.member_count || 0) - 1)
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groupMembership'] });
      queryClient.invalidateQueries({ queryKey: ['supportGroup'] });
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (content) => {
      // 🤖 AI CONTENT ANALYSIS FOR GROUP MESSAGES
      setIsAnalyzing(true);
      const analysis = await analyzeContent(content, language, 'group_message');
      
      const status = getContentStatus(analysis);
      const userMembership = membership[0];
      
      const message = await base44.entities.GroupMessage.create({
        group_id: groupId,
        sender_email: user.email,
        sender_display_name: userMembership?.display_name || `Membre${Math.floor(Math.random() * 1000)}`,
        content,
        message_type: "text",
        status,
        ai_analysis: analysis
      });

      // Create auto-moderation report if flagged
      if (analysis.requiresReview) {
        await base44.entities.ForumReport.create({
          description: `🤖 SIGNALEMENT AUTO - Message Groupe\n\nGroupe: ${group.name}\nSévérité: ${analysis.severity}\nConfiance: ${(analysis.confidence * 100).toFixed(0)}%\n\nAnalyse: ${analysis.reasoning}\n\nViolations:\n${analysis.violations.map(v => `- ${v}`).join('\n')}`,
          report_type: analysis.violations[0] || "other",
          status: "pending",
          created_by: "system_ai_moderator"
        });
      }

      setIsAnalyzing(false);
      
      // Show warning if high severity
      if (analysis.severity === 'high') {
        alert(`⚠️ Votre message a été signalé pour révision.\n\nRaison: ${analysis.reasoning}`);
      }
      
      return message;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groupMessages'] });
      setMessageText("");
    },
  });

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    sendMessageMutation.mutate(messageText);
  };

  const isMember = membership.length > 0 && membership[0].status === 'active';

  const upcomingMeetings = meetings
    .filter(m => new Date(m.meeting_date) > new Date() && m.status === 'scheduled')
    .sort((a, b) => new Date(a.meeting_date) - new Date(b.meeting_date));

  if (!group) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-96">
            <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      {/* Mobile Header */}
      <div className="sticky top-0 z-10 bg-white/90 backdrop-blur-lg border-b px-4 py-3 md:px-8 md:py-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3 md:gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => window.history.back()}
              className="h-8 w-8 md:h-10 md:w-10"
            >
              <ArrowLeft className="w-4 h-4 md:w-5 md:h-5" />
            </Button>
            <div className="flex-1 min-w-0">
              <h1 className="text-lg md:text-2xl font-bold text-gray-900 truncate">{group.name}</h1>
              <p className="text-xs md:text-sm text-gray-600">
                {group.member_count} {t.members}
              </p>
            </div>
            {isMember ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => leaveGroupMutation.mutate()}
                disabled={leaveGroupMutation.isPending}
                className="text-xs md:text-sm"
              >
                <UserMinus className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
                {t.leave}
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => joinGroupMutation.mutate()}
                disabled={joinGroupMutation.isPending}
                className="bg-gradient-to-r from-green-500 to-teal-500 text-white text-xs md:text-sm"
              >
                <UserPlus className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
                {t.join}
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-4 md:space-y-6">
            {/* Group Chat with AI Moderation */}
            {isMember && (
              <Card className="border-none shadow-xl">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg md:text-xl flex items-center gap-2">
                      <MessageCircle className="w-5 h-5 text-purple-500" />
                      {t.groupChat}
                    </CardTitle>
                    <Badge className="bg-blue-100 text-blue-800 text-xs">
                      <Shield className="w-3 h-3 mr-1" />
                      🤖 Modéré IA
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 mb-4 max-h-[400px] md:max-h-[500px] overflow-y-auto p-2">
                    {messages.length === 0 ? (
                      <div className="text-center py-8 md:py-12">
                        <MessageCircle className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-3 md:mb-4" />
                        <p className="text-sm md:text-base text-gray-400">{t.noMessages}</p>
                        <p className="text-xs md:text-sm text-gray-500 mt-2">{t.startConversation}</p>
                      </div>
                    ) : (
                      messages.map((msg, idx) => {
                        const isOwn = msg.sender_email === user?.email;
                        const isFlagged = msg.status === 'under_review';
                        
                        return (
                          <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.03 }}
                            className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                          >
                            <div className={`max-w-[85%] md:max-w-[75%] ${
                              isOwn 
                                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white' 
                                : 'bg-white border'
                            } rounded-2xl p-3 shadow-sm`}>
                              {!isOwn && (
                                <div className="flex items-center gap-2 mb-1">
                                  <p className="text-xs font-semibold text-purple-600">
                                    {msg.sender_display_name}
                                  </p>
                                  {isFlagged && (
                                    <Badge className="bg-orange-100 text-orange-800 text-xs">
                                      <AlertTriangle className="w-2 h-2 mr-1" />
                                    </Badge>
                                  )}
                                </div>
                              )}
                              <p className="text-sm">{msg.content}</p>
                              <div className="flex items-center justify-between mt-1">
                                <p className={`text-xs ${isOwn ? 'text-white/70' : 'text-gray-500'}`}>
                                  {format(new Date(msg.created_date), 'HH:mm', { locale })}
                                </p>
                                {isOwn && isFlagged && (
                                  <AlertTriangle className="w-3 h-3 text-yellow-300" />
                                )}
                              </div>
                            </div>
                          </motion.div>
                        );
                      })
                    )}
                  </div>

                  <form onSubmit={handleSendMessage} className="flex gap-2">
                    <Input
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder={t.sendMessage}
                      className="flex-1 text-sm md:text-base"
                      disabled={sendMessageMutation.isPending || isAnalyzing}
                    />
                    <Button
                      type="submit"
                      disabled={!messageText.trim() || sendMessageMutation.isPending || isAnalyzing}
                      className="bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                    >
                      {isAnalyzing ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                    </Button>
                  </form>
                  {isAnalyzing && (
                    <p className="text-xs text-blue-600 mt-2 flex items-center gap-1">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      {t.analyzing}
                    </p>
                  )}
                </CardContent>
              </Card>
            )}

            {/* About */}
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle className="text-lg md:text-xl">{t.about}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm md:text-base text-gray-700 mb-4">{group.description}</p>
                
                {group.rules && group.rules.length > 0 && (
                  <div className="mt-6">
                    <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                      <Shield className="w-4 h-4 md:w-5 md:h-5 text-blue-500" />
                      {t.rules}
                    </h4>
                    <ul className="space-y-2">
                      {group.rules.map((rule, idx) => (
                        <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                          <span className="text-purple-500 flex-shrink-0">•</span>
                          <span>{rule}</span>
                        </li>
                      ))}
                      <li className="text-sm text-gray-700 flex items-start gap-2 mt-4 p-2 bg-blue-50 rounded">
                        <Shield className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                        <span><strong>🤖 Modération automatique:</strong> Tous les messages sont analysés par IA pour garantir un espace sûr</span>
                      </li>
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-4 md:space-y-6">
            {/* Upcoming Meetings */}
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle className="text-lg md:text-xl flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-green-500" />
                  {t.upcomingMeetings}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {upcomingMeetings.length === 0 ? (
                  <div className="text-center py-6 md:py-8">
                    <Calendar className="w-10 h-10 md:w-12 md:h-12 text-gray-300 mx-auto mb-2 md:mb-3" />
                    <p className="text-sm text-gray-400">{t.noMeetings}</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {upcomingMeetings.map((meeting, idx) => (
                      <motion.div
                        key={meeting.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="p-3 md:p-4 bg-gradient-to-r from-green-50 to-teal-50 rounded-xl"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-bold text-sm md:text-base text-gray-900">{meeting.title}</h4>
                          <Badge className="bg-green-500 text-white text-xs">
                            {meeting.meeting_type === 'virtual' && <Video className="w-3 h-3 mr-1" />}
                            {meeting.meeting_type === 'in_person' && <MapPin className="w-3 h-3 mr-1" />}
                            {t[meeting.meeting_type]}
                          </Badge>
                        </div>
                        <div className="space-y-1 text-xs md:text-sm text-gray-600">
                          <p className="flex items-center gap-2">
                            <Calendar className="w-3 h-3 md:w-4 md:h-4" />
                            {format(new Date(meeting.meeting_date), "EEEE d MMM yyyy", { locale })}
                          </p>
                          <p className="flex items-center gap-2">
                            <Clock className="w-3 h-3 md:w-4 md:h-4" />
                            {format(new Date(meeting.meeting_date), "HH:mm", { locale })} ({meeting.duration_minutes} min)
                          </p>
                        </div>
                        {meeting.description && (
                          <p className="text-xs md:text-sm text-gray-700 mt-2">{meeting.description}</p>
                        )}
                        <Button
                          size="sm"
                          className="w-full mt-3 bg-gradient-to-r from-green-500 to-teal-500 text-white"
                        >
                          <Bell className="w-3 h-3 md:w-4 md:h-4 mr-2" />
                          {t.register}
                        </Button>
                      </motion.div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Group Info */}
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle className="text-lg md:text-xl">{t.about}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 md:w-5 md:h-5 text-purple-500" />
                    <span className="text-sm md:text-base text-gray-700">{t.members}</span>
                  </div>
                  <Badge variant="outline" className="text-sm">{group.member_count}</Badge>
                </div>

                {group.meeting_schedule && (
                  <div className="p-3 bg-gray-50 rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="w-4 h-4 md:w-5 md:h-5 text-blue-500" />
                      <span className="text-sm md:text-base font-semibold text-gray-900">
                        {group.meeting_schedule.frequency}
                      </span>
                    </div>
                    <p className="text-xs md:text-sm text-gray-600">
                      {group.meeting_schedule.day} à {group.meeting_schedule.time}
                    </p>
                  </div>
                )}

                {group.tags && group.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {group.tags.map((tag, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs">
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
