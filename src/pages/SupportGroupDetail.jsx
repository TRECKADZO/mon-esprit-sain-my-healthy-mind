import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  MessageCircle,
  BarChart3,
  Link as LinkIcon,
  Plus,
  ExternalLink,
  FileText,
  Heart,
  Eye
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
    polls: "Sondages",
    resources: "Ressources",
    about: "À propos",
    join: "Rejoindre",
    leave: "Quitter",
    sendMessage: "Envoyer un message...",
    upcomingMeetings: "Prochaines réunions",
    noMeetings: "Aucune réunion planifiée",
    virtual: "Virtuel",
    inPerson: "Présentiel",
    hybrid: "Hybride",
    register: "S'inscrire",
    rules: "Règles du groupe",
    groupChat: "Chat du groupe",
    noMessages: "Aucun message",
    startConversation: "Commencez la conversation",
    analyzing: "Analyse...",
    createPoll: "Créer un sondage",
    pollQuestion: "Question du sondage",
    pollDescription: "Description (optionnel)",
    addOption: "Ajouter une option",
    option: "Option",
    create: "Créer",
    cancel: "Annuler",
    vote: "Voter",
    voted: "✓ Voté",
    votes: "votes",
    activePolls: "Sondages actifs",
    noPolls: "Aucun sondage",
    createFirst: "Créez le premier sondage",
    shareResource: "Partager une ressource",
    resourceTitle: "Titre",
    resourceUrl: "Lien URL",
    resourceDescription: "Description",
    resourceType: "Type",
    share: "Partager",
    sharedResources: "Ressources partagées",
    noResources: "Aucune ressource",
    shareFirst: "Partagez la première ressource",
    openLink: "Ouvrir",
    types: {
      article: "Article",
      video: "Vidéo",
      audio: "Audio",
      document: "Document",
      link: "Lien",
      image: "Image"
    }
  },
  en: {
    back: "Back",
    members: "Members",
    meetings: "Meetings",
    chat: "Chat",
    polls: "Polls",
    resources: "Resources",
    about: "About",
    join: "Join",
    leave: "Leave",
    sendMessage: "Send a message...",
    upcomingMeetings: "Upcoming meetings",
    noMeetings: "No meetings scheduled",
    virtual: "Virtual",
    inPerson: "In-person",
    hybrid: "Hybrid",
    register: "Register",
    rules: "Group rules",
    groupChat: "Group chat",
    noMessages: "No messages",
    startConversation: "Start the conversation",
    analyzing: "Analyzing...",
    createPoll: "Create poll",
    pollQuestion: "Poll question",
    pollDescription: "Description (optional)",
    addOption: "Add option",
    option: "Option",
    create: "Create",
    cancel: "Cancel",
    vote: "Vote",
    voted: "✓ Voted",
    votes: "votes",
    activePolls: "Active polls",
    noPolls: "No polls",
    createFirst: "Create the first poll",
    shareResource: "Share resource",
    resourceTitle: "Title",
    resourceUrl: "URL Link",
    resourceDescription: "Description",
    resourceType: "Type",
    share: "Share",
    sharedResources: "Shared resources",
    noResources: "No resources",
    shareFirst: "Share the first resource",
    openLink: "Open",
    types: {
      article: "Article",
      video: "Video",
      audio: "Audio",
      document: "Document",
      link: "Link",
      image: "Image"
    }
  }
};

export default function SupportGroupDetail() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [messageText, setMessageText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showPollForm, setShowPollForm] = useState(false);
  const [showResourceForm, setShowResourceForm] = useState(false);
  const [newPoll, setNewPoll] = useState({
    title: "",
    description: "",
    options: ["", ""]
  });
  const [newResource, setNewResource] = useState({
    title: "",
    url: "",
    description: "",
    resource_type: "link"
  });
  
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
    refetchInterval: 3000, // Real-time refresh every 3s
  });

  const { data: polls } = useQuery({
    queryKey: ['groupPolls', groupId],
    queryFn: () => base44.entities.GroupPoll.filter({ group_id: groupId, is_active: true }, '-created_date'),
    enabled: !!groupId,
    initialData: [],
  });

  const { data: groupResources } = useQuery({
    queryKey: ['groupResources', groupId],
    queryFn: () => base44.entities.GroupResource.filter({ group_id: groupId, status: 'approved' }, '-created_date'),
    enabled: !!groupId,
    initialData: [],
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
        status
      });

      setIsAnalyzing(false);
      return message;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groupMessages'] });
      setMessageText("");
    },
  });

  const createPollMutation = useMutation({
    mutationFn: async (pollData) => {
      const formattedOptions = pollData.options
        .filter(opt => opt.trim())
        .map(opt => ({
          text: opt,
          votes: 0,
          voters: []
        }));

      await base44.entities.GroupPoll.create({
        group_id: groupId,
        title: pollData.title,
        description: pollData.description,
        options: formattedOptions,
        poll_type: "single_choice",
        is_active: true,
        total_votes: 0
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groupPolls'] });
      setShowPollForm(false);
      setNewPoll({ title: "", description: "", options: ["", ""] });
    },
  });

  const votePollMutation = useMutation({
    mutationFn: async ({ pollId, optionIndex }) => {
      const poll = polls.find(p => p.id === pollId);
      if (!poll) return;

      const updatedOptions = poll.options.map((opt, idx) => {
        if (idx === optionIndex) {
          return {
            ...opt,
            votes: opt.votes + 1,
            voters: [...(opt.voters || []), user.email]
          };
        }
        return opt;
      });

      await base44.entities.GroupPoll.update(pollId, {
        options: updatedOptions,
        total_votes: poll.total_votes + 1
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groupPolls'] });
    },
  });

  const shareResourceMutation = useMutation({
    mutationFn: async (resourceData) => {
      await base44.entities.GroupResource.create({
        group_id: groupId,
        ...resourceData,
        shared_by: user.email,
        shared_by_name: user.full_name,
        status: "approved", // Auto-approve for now
        likes: 0,
        views: 0
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groupResources'] });
      setShowResourceForm(false);
      setNewResource({ title: "", url: "", description: "", resource_type: "link" });
    },
  });

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    sendMessageMutation.mutate(messageText);
  };

  const handleCreatePoll = (e) => {
    e.preventDefault();
    createPollMutation.mutate(newPoll);
  };

  const handleShareResource = (e) => {
    e.preventDefault();
    shareResourceMutation.mutate(newResource);
  };

  const handleVote = (pollId, optionIndex) => {
    const poll = polls.find(p => p.id === pollId);
    const hasVoted = poll?.options.some(opt => opt.voters?.includes(user.email));
    if (hasVoted) return;
    
    votePollMutation.mutate({ pollId, optionIndex });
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
        <Tabs defaultValue="chat" className="space-y-4 md:space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-white shadow-lg rounded-xl h-auto p-1">
            <TabsTrigger value="chat" className="text-xs md:text-sm py-2 md:py-3 rounded-lg">
              <MessageCircle className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
              {t.chat}
            </TabsTrigger>
            <TabsTrigger value="polls" className="text-xs md:text-sm py-2 md:py-3 rounded-lg">
              <BarChart3 className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
              {t.polls}
            </TabsTrigger>
            <TabsTrigger value="resources" className="text-xs md:text-sm py-2 md:py-3 rounded-lg">
              <LinkIcon className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
              {t.resources}
            </TabsTrigger>
            <TabsTrigger value="about" className="text-xs md:text-sm py-2 md:py-3 rounded-lg">
              <Shield className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
              {t.about}
            </TabsTrigger>
          </TabsList>

          {/* Chat Tab */}
          <TabsContent value="chat">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
              <div className="lg:col-span-2">
                {isMember ? (
                  <Card className="border-none shadow-xl">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg md:text-xl flex items-center gap-2">
                        <MessageCircle className="w-5 h-5 text-purple-500" />
                        {t.groupChat}
                        <Badge className="bg-green-100 text-green-800 text-xs ml-auto">
                          🔴 En direct
                        </Badge>
                      </CardTitle>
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
                            return (
                              <motion.div
                                key={msg.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                              >
                                <div className={`max-w-[85%] md:max-w-[75%] ${
                                  isOwn 
                                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white' 
                                    : 'bg-white border'
                                } rounded-2xl p-3 shadow-sm`}>
                                  {!isOwn && (
                                    <p className="text-xs font-semibold text-purple-600 mb-1">
                                      {msg.sender_display_name}
                                    </p>
                                  )}
                                  <p className="text-sm">{msg.content}</p>
                                  <p className={`text-xs mt-1 ${isOwn ? 'text-white/70' : 'text-gray-500'}`}>
                                    {format(new Date(msg.created_date), 'HH:mm', { locale })}
                                  </p>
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
                    </CardContent>
                  </Card>
                ) : (
                  <Card className="border-none shadow-xl">
                    <CardContent className="p-12 text-center">
                      <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-600 mb-4">Rejoignez le groupe pour participer au chat</p>
                      <Button
                        onClick={() => joinGroupMutation.mutate()}
                        className="bg-gradient-to-r from-green-500 to-teal-500 text-white"
                      >
                        <UserPlus className="w-4 h-4 mr-2" />
                        {t.join}
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Meetings Sidebar */}
              <div>
                <Card className="border-none shadow-xl">
                  <CardHeader>
                    <CardTitle className="text-base md:text-lg flex items-center gap-2">
                      <Calendar className="w-4 h-4 md:w-5 md:h-5 text-green-500" />
                      {t.upcomingMeetings}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {upcomingMeetings.length === 0 ? (
                      <div className="text-center py-6">
                        <Calendar className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                        <p className="text-sm text-gray-400">{t.noMeetings}</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {upcomingMeetings.slice(0, 3).map((meeting) => (
                          <div
                            key={meeting.id}
                            className="p-3 bg-gradient-to-r from-green-50 to-teal-50 rounded-xl"
                          >
                            <h4 className="font-bold text-sm text-gray-900 mb-2">{meeting.title}</h4>
                            <div className="space-y-1 text-xs text-gray-600">
                              <p className="flex items-center gap-2">
                                <Calendar className="w-3 h-3" />
                                {format(new Date(meeting.meeting_date), "d MMM", { locale })}
                              </p>
                              <p className="flex items-center gap-2">
                                <Clock className="w-3 h-3" />
                                {format(new Date(meeting.meeting_date), "HH:mm", { locale })}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Polls Tab */}
          <TabsContent value="polls">
            <div className="space-y-4 md:space-y-6">
              {isMember && (
                <div className="flex justify-end">
                  <Button
                    onClick={() => setShowPollForm(true)}
                    className="bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    {t.createPoll}
                  </Button>
                </div>
              )}

              {polls.length === 0 ? (
                <Card className="border-none shadow-xl">
                  <CardContent className="p-12 text-center">
                    <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-400 mb-4">{t.noPolls}</p>
                    {isMember && (
                      <Button
                        onClick={() => setShowPollForm(true)}
                        className="bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                      >
                        {t.createFirst}
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {polls.map((poll, idx) => {
                    const hasVoted = poll.options.some(opt => opt.voters?.includes(user?.email));
                    return (
                      <motion.div
                        key={poll.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                      >
                        <Card className="border-none shadow-lg">
                          <CardHeader>
                            <CardTitle className="text-base md:text-lg">{poll.title}</CardTitle>
                            {poll.description && (
                              <p className="text-sm text-gray-600">{poll.description}</p>
                            )}
                          </CardHeader>
                          <CardContent className="space-y-3">
                            {poll.options.map((option, optIdx) => {
                              const percentage = poll.total_votes > 0 
                                ? Math.round((option.votes / poll.total_votes) * 100)
                                : 0;
                              const userVoted = option.voters?.includes(user?.email);
                              
                              return (
                                <button
                                  key={optIdx}
                                  onClick={() => !hasVoted && handleVote(poll.id, optIdx)}
                                  disabled={hasVoted}
                                  className={`w-full p-3 md:p-4 rounded-xl border-2 transition-all text-left ${
                                    userVoted
                                      ? 'border-blue-500 bg-blue-50'
                                      : hasVoted
                                      ? 'border-gray-200 bg-gray-50 cursor-default'
                                      : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
                                  }`}
                                >
                                  <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm md:text-base font-medium text-gray-900">
                                      {option.text}
                                    </span>
                                    {userVoted && (
                                      <Badge className="bg-blue-500 text-white text-xs">
                                        {t.voted}
                                      </Badge>
                                    )}
                                  </div>
                                  {hasVoted && (
                                    <div>
                                      <div className="w-full bg-gray-200 rounded-full h-2 mb-1">
                                        <div 
                                          className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all"
                                          style={{ width: `${percentage}%` }}
                                        />
                                      </div>
                                      <p className="text-xs text-gray-600">
                                        {option.votes} {t.votes} ({percentage}%)
                                      </p>
                                    </div>
                                  )}
                                </button>
                              );
                            })}
                            <p className="text-xs text-gray-500 text-center pt-2">
                              {poll.total_votes} {t.votes} • {format(new Date(poll.created_date), "d MMM", { locale })}
                            </p>
                          </CardContent>
                        </Card>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          </TabsContent>

          {/* Resources Tab */}
          <TabsContent value="resources">
            <div className="space-y-4 md:space-y-6">
              {isMember && (
                <div className="flex justify-end">
                  <Button
                    onClick={() => setShowResourceForm(true)}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    {t.shareResource}
                  </Button>
                </div>
              )}

              {groupResources.length === 0 ? (
                <Card className="border-none shadow-xl">
                  <CardContent className="p-12 text-center">
                    <LinkIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-400 mb-4">{t.noResources}</p>
                    {isMember && (
                      <Button
                        onClick={() => setShowResourceForm(true)}
                        className="bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                      >
                        {t.shareFirst}
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {groupResources.map((resource, idx) => (
                    <motion.div
                      key={resource.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                    >
                      <Card className="border-none shadow-lg hover:shadow-xl transition-shadow h-full">
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <Badge className="bg-purple-100 text-purple-800 mb-2 text-xs">
                                {t.types[resource.resource_type]}
                              </Badge>
                              <CardTitle className="text-base md:text-lg">{resource.title}</CardTitle>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          {resource.description && (
                            <p className="text-sm text-gray-600">{resource.description}</p>
                          )}
                          
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <Users className="w-3 h-3" />
                            <span>{resource.shared_by_name}</span>
                            <span>•</span>
                            <span>{format(new Date(resource.created_date), "d MMM", { locale })}</span>
                          </div>

                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <Heart className="w-3 h-3" />
                            <span>{resource.likes || 0}</span>
                            <span>•</span>
                            <Eye className="w-3 h-3" />
                            <span>{resource.views || 0}</span>
                          </div>

                          {resource.url && (
                            <a
                              href={resource.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg hover:shadow-md transition-shadow group"
                            >
                              <ExternalLink className="w-4 h-4 text-blue-600" />
                              <span className="text-sm font-medium text-blue-600">{t.openLink}</span>
                            </a>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          {/* About Tab */}
          <TabsContent value="about">
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle className="text-lg md:text-xl">{t.about}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm md:text-base text-gray-700 mb-6">{group.description}</p>
                
                {group.rules && group.rules.length > 0 && (
                  <div>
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
                    </ul>
                  </div>
                )}

                <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-gray-50 rounded-xl text-center">
                    <Users className="w-8 h-8 text-purple-500 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-gray-900">{group.member_count}</p>
                    <p className="text-sm text-gray-600">{t.members}</p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-xl text-center">
                    <Calendar className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-gray-900">{meetings.length}</p>
                    <p className="text-sm text-gray-600">{t.meetings}</p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-xl text-center">
                    <MessageCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-gray-900">{messages.length}</p>
                    <p className="text-sm text-gray-600">Messages</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Poll Creation Modal */}
      {showPollForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="max-w-2xl w-full"
          >
            <Card className="border-none shadow-2xl">
              <CardHeader>
                <CardTitle className="text-lg md:text-xl">{t.createPoll}</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreatePoll} className="space-y-4">
                  <Input
                    value={newPoll.title}
                    onChange={(e) => setNewPoll({ ...newPoll, title: e.target.value })}
                    placeholder={t.pollQuestion}
                    required
                  />
                  <Textarea
                    value={newPoll.description}
                    onChange={(e) => setNewPoll({ ...newPoll, description: e.target.value })}
                    placeholder={t.pollDescription}
                  />
                  {newPoll.options.map((option, idx) => (
                    <Input
                      key={idx}
                      value={option}
                      onChange={(e) => {
                        const newOptions = [...newPoll.options];
                        newOptions[idx] = e.target.value;
                        setNewPoll({ ...newPoll, options: newOptions });
                      }}
                      placeholder={`${t.option} ${idx + 1}`}
                      required
                    />
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setNewPoll({ ...newPoll, options: [...newPoll.options, ""] })}
                    className="w-full"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    {t.addOption}
                  </Button>
                  <div className="flex gap-3">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setShowPollForm(false)}
                      className="flex-1"
                    >
                      {t.cancel}
                    </Button>
                    <Button
                      type="submit"
                      className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                    >
                      {t.create}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      )}

      {/* Resource Sharing Modal */}
      {showResourceForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="max-w-2xl w-full"
          >
            <Card className="border-none shadow-2xl">
              <CardHeader>
                <CardTitle className="text-lg md:text-xl">{t.shareResource}</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleShareResource} className="space-y-4">
                  <Input
                    value={newResource.title}
                    onChange={(e) => setNewResource({ ...newResource, title: e.target.value })}
                    placeholder={t.resourceTitle}
                    required
                  />
                  <Input
                    value={newResource.url}
                    onChange={(e) => setNewResource({ ...newResource, url: e.target.value })}
                    placeholder={t.resourceUrl}
                    type="url"
                    required
                  />
                  <Textarea
                    value={newResource.description}
                    onChange={(e) => setNewResource({ ...newResource, description: e.target.value })}
                    placeholder={t.resourceDescription}
                  />
                  <select
                    value={newResource.resource_type}
                    onChange={(e) => setNewResource({ ...newResource, resource_type: e.target.value })}
                    className="w-full p-2 border rounded-lg"
                  >
                    {Object.entries(t.types).map(([key, value]) => (
                      <option key={key} value={key}>{value}</option>
                    ))}
                  </select>
                  <div className="flex gap-3">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setShowResourceForm(false)}
                      className="flex-1"
                    >
                      {t.cancel}
                    </Button>
                    <Button
                      type="submit"
                      className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                    >
                      {t.share}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      )}
    </div>
  );
}