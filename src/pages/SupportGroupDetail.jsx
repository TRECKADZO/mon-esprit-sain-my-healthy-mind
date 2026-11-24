import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { openExternalUrl } from "@/lib/safeUrl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, 
  MessageCircle, 
  Calendar, 
  BookOpen, 
  ArrowLeft,
  Shield,
  Clock,
  Video,
  Heart,
  Star,
  UserPlus,
  LogOut,
  AlertCircle
} from "lucide-react";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { createPageUrl } from "@/utils";
import { PageTransition, ScaleIn } from "@/components/ui/page-transition";
import { Skeleton } from "@/components/ui/skeleton";
import GroupDiscussions from "@/components/community/GroupDiscussions";

const translations = {
  fr: {
    back: "Retour",
    join: "Rejoindre le groupe",
    leave: "Quitter le groupe",
    discussions: "Discussions",
    members: "Membres",
    meetings: "Réunions",
    about: "À propos",
    moderators: "Modérateurs",
    rules: "Règles du groupe",
    nextMeeting: "Prochaine réunion",
    noMeetings: "Aucune réunion prévue",
    joinMeeting: "Rejoindre",
    schedule: "Horaires",
    memberCount: "membres",
    activeMembers: "Membres actifs",
    recentMessages: "Messages récents",
    upcomingEvents: "Événements",
    groupNotFound: "Groupe introuvable",
    loading: "Chargement...",
    joined: "Membre",
    confirmLeave: "Êtes-vous sûr de vouloir quitter ce groupe ?",
    online: "En ligne",
    recentlyActive: "Actif récemment",
    inactive: "Inactif",
    admin: "Admin",
    moderator: "Modérateur",
    member: "Membre",
    frequency: "Fréquence",
    day: "Jour",
    time: "Heure"
  },
  en: {
    back: "Back",
    join: "Join Group",
    leave: "Leave Group",
    discussions: "Discussions",
    members: "Members",
    meetings: "Meetings",
    about: "About",
    moderators: "Moderators",
    rules: "Group Rules",
    nextMeeting: "Next Meeting",
    noMeetings: "No scheduled meetings",
    joinMeeting: "Join",
    schedule: "Schedule",
    memberCount: "members",
    activeMembers: "Active members",
    recentMessages: "Recent messages",
    upcomingEvents: "Events",
    groupNotFound: "Group not found",
    loading: "Loading...",
    joined: "Member",
    confirmLeave: "Are you sure you want to leave this group?",
    online: "Online",
    recentlyActive: "Recently active",
    inactive: "Inactive",
    admin: "Admin",
    moderator: "Moderator",
    member: "Member",
    frequency: "Frequency",
    day: "Day",
    time: "Time"
  }
};

export default function SupportGroupDetail() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [groupId, setGroupId] = useState(null);
  const [joinError, setJoinError] = useState("");
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    setGroupId(id);
  }, []);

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

  const { data: group, isLoading: loadingGroup } = useQuery({
    queryKey: ['supportGroup', groupId],
    queryFn: async () => {
      const groups = await base44.entities.SupportGroup.filter({ id: groupId });
      return groups[0];
    },
    enabled: !!groupId,
  });

  const { data: membership } = useQuery({
    queryKey: ['groupMembership', groupId, user?.email],
    queryFn: async () => {
      const memberships = await base44.entities.GroupMembership.filter({ 
        group_id: groupId, 
        user_email: user.email 
      });
      return memberships[0];
    },
    enabled: !!groupId && !!user?.email,
  });

  const { data: members, isLoading: loadingMembers } = useQuery({
    queryKey: ['groupMembers', groupId],
    queryFn: () => base44.entities.GroupMembership.filter({ group_id: groupId }),
    enabled: !!groupId,
    initialData: [],
  });

  const { data: messages } = useQuery({
    queryKey: ['groupMessages', groupId],
    queryFn: () => base44.entities.GroupMessage.filter({ 
      group_id: groupId,
      status: 'published'
    }),
    enabled: !!groupId,
    initialData: [],
  });

  const { data: meetings } = useQuery({
    queryKey: ['groupMeetings', groupId],
    queryFn: () => base44.entities.GroupMeeting.filter({ group_id: groupId }),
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
      const response = await base44.functions.invoke('joinGroup', { group_id: groupId });
      if (response.data?.error) {
        throw new Error(response.data.error);
      }
      return response.data?.membership;
    },
    onSuccess: () => {
      setJoinError("");
      queryClient.invalidateQueries({ queryKey: ['groupMembership'] });
      queryClient.invalidateQueries({ queryKey: ['supportGroup'] });
      queryClient.invalidateQueries({ queryKey: ['groupMembers'] });
    },
    onError: (error) => {
      const messages = {
        approval_required: language === 'fr'
          ? "Ce groupe demande l'accord d'un modérateur."
          : "This group requires a moderator's approval.",
        group_full: language === 'fr' ? "Ce groupe est complet." : "This group is full.",
        group_inactive: language === 'fr' ? "Ce groupe n'est plus actif." : "This group is no longer active.",
        already_member: language === 'fr' ? "Vous êtes déjà membre de ce groupe." : "You are already a member of this group.",
      };
      setJoinError(messages[error.message] || (language === 'fr' ? "Impossible de rejoindre ce groupe." : "Unable to join this group."));
    },
  });

  const leaveGroupMutation = useMutation({
    mutationFn: async () => {
      if (!membership) return;
      
      await base44.entities.GroupMembership.delete(membership.id);
      
      await base44.entities.SupportGroup.update(groupId, {
        member_count: Math.max(0, (group.member_count || 1) - 1)
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groupMembership'] });
      queryClient.invalidateQueries({ queryKey: ['supportGroup'] });
      queryClient.invalidateQueries({ queryKey: ['groupMembers'] });
    },
  });

  if (!groupId) {
    return (
      <PageTransition>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8 pb-24 flex items-center justify-center">
          <Card className="border-none shadow-xl max-w-md">
            <CardContent className="p-8 text-center">
              <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">{t.groupNotFound}</p>
              <Button
                variant="outline"
                onClick={() => window.location.href = createPageUrl("CommunityHub")}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t.back}
              </Button>
            </CardContent>
          </Card>
        </div>
      </PageTransition>
    );
  }

  if (loadingGroup) {
    return (
      <PageTransition>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8 pb-24">
          <div className="max-w-7xl mx-auto space-y-6">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-64 w-full" />
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Skeleton className="h-32" />
              <Skeleton className="h-32" />
              <Skeleton className="h-32" />
              <Skeleton className="h-32" />
            </div>
          </div>
        </div>
      </PageTransition>
    );
  }

  if (!group) {
    return (
      <PageTransition>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8 pb-24 flex items-center justify-center">
          <Card className="border-none shadow-xl max-w-md">
            <CardContent className="p-8 text-center">
              <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">{t.groupNotFound}</p>
              <Button
                variant="outline"
                onClick={() => window.location.href = createPageUrl("CommunityHub")}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t.back}
              </Button>
            </CardContent>
          </Card>
        </div>
      </PageTransition>
    );
  }

  const isMember = !!membership;
  const upcomingMeetings = meetings.filter(m => new Date(m.meeting_date) > new Date());
  const moderators = members.filter(m => m.role === 'moderator' || m.role === 'admin');

  const handleLeave = () => {
    if (confirm(t.confirmLeave)) {
      leaveGroupMutation.mutate();
    }
  };

  return (
    <PageTransition variant="slide">
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-3 md:p-8 pb-24 md:pb-8">
        <div className="max-w-7xl mx-auto">
          {/* Back Button */}
          <Button
            variant="ghost"
            onClick={() => window.location.href = createPageUrl("CommunityHub")}
            className="mb-4 md:mb-6 active:scale-95"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t.back}
          </Button>

          {/* Group Header */}
          <ScaleIn>
            <Card className="border-none shadow-xl mb-6 bg-gradient-to-r from-blue-500 to-purple-500 text-white overflow-hidden">
              <CardContent className="p-4 md:p-8">
                <div className="flex flex-col md:flex-row items-start justify-between gap-4">
                  <div className="flex-1 min-w-0 w-full">
                    <h1 className="text-2xl md:text-4xl font-bold mb-2 md:mb-3 break-words">{group.name}</h1>
                    <p className="text-sm md:text-lg text-white/90 mb-3 md:mb-4 line-clamp-3">{group.description}</p>
                    <div className="flex flex-wrap gap-2">
                      <Badge className="bg-white/20 text-white backdrop-blur-sm text-xs">
                        <Users className="w-3 h-3 mr-1" />
                        {group.member_count || 0} {t.memberCount}
                      </Badge>
                      {group.meeting_schedule && (
                        <Badge className="bg-white/20 text-white backdrop-blur-sm text-xs">
                          <Calendar className="w-3 h-3 mr-1" />
                          {group.meeting_schedule.frequency}
                        </Badge>
                      )}
                      <Badge className="bg-white/20 text-white backdrop-blur-sm text-xs">
                        {group.type}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="flex gap-2 w-full md:w-auto flex-shrink-0">
                    {isMember ? (
                      <>
                        <Badge className="bg-green-500 text-white text-sm md:text-base px-3 md:px-4 py-2 flex-1 md:flex-initial justify-center">
                          ✓ {t.joined}
                        </Badge>
                        <Button
                          onClick={handleLeave}
                          disabled={leaveGroupMutation.isPending}
                          variant="outline"
                          className="bg-white/10 border-white/30 text-white hover:bg-white/20 active:scale-95"
                        >
                          <LogOut className="w-4 h-4 md:mr-2" />
                          <span className="hidden md:inline">{t.leave}</span>
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          onClick={() => joinGroupMutation.mutate()}
                          disabled={joinGroupMutation.isPending}
                          size="lg"
                          className="bg-white text-blue-600 hover:bg-gray-100 w-full md:w-auto active:scale-95"
                        >
                          <UserPlus className="w-4 h-4 mr-2" />
                          {t.join}
                        </Button>
                        {joinError && (
                          <p className="mt-2 text-sm text-white bg-black/25 rounded-lg px-3 py-2">{joinError}</p>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </ScaleIn>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6 mb-6">
            <ScaleIn delay={0.1}>
              <Card className="border-none shadow-lg overflow-hidden">
                <CardContent className="p-3 md:p-6">
                  <div className="flex items-center justify-between">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs md:text-sm text-gray-600 mb-1 truncate">{t.activeMembers}</p>
                      <p className="text-xl md:text-2xl font-bold text-gray-900">{members.length}</p>
                    </div>
                    <Users className="w-8 h-8 md:w-10 md:h-10 text-blue-500 flex-shrink-0" />
                  </div>
                </CardContent>
              </Card>
            </ScaleIn>

            <ScaleIn delay={0.2}>
              <Card className="border-none shadow-lg overflow-hidden">
                <CardContent className="p-3 md:p-6">
                  <div className="flex items-center justify-between">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs md:text-sm text-gray-600 mb-1 truncate">{t.recentMessages}</p>
                      <p className="text-xl md:text-2xl font-bold text-gray-900">{messages.length}</p>
                    </div>
                    <MessageCircle className="w-8 h-8 md:w-10 md:h-10 text-purple-500 flex-shrink-0" />
                  </div>
                </CardContent>
              </Card>
            </ScaleIn>

            <ScaleIn delay={0.3}>
              <Card className="border-none shadow-lg overflow-hidden">
                <CardContent className="p-3 md:p-6">
                  <div className="flex items-center justify-between">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs md:text-sm text-gray-600 mb-1 truncate">{t.upcomingEvents}</p>
                      <p className="text-xl md:text-2xl font-bold text-gray-900">{upcomingMeetings.length}</p>
                    </div>
                    <Calendar className="w-8 h-8 md:w-10 md:h-10 text-green-500 flex-shrink-0" />
                  </div>
                </CardContent>
              </Card>
            </ScaleIn>

            <ScaleIn delay={0.4}>
              <Card className="border-none shadow-lg overflow-hidden">
                <CardContent className="p-3 md:p-6">
                  <div className="flex items-center justify-between">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs md:text-sm text-gray-600 mb-1 truncate">{t.moderators}</p>
                      <p className="text-xl md:text-2xl font-bold text-gray-900">{moderators.length}</p>
                    </div>
                    <Shield className="w-8 h-8 md:w-10 md:h-10 text-orange-500 flex-shrink-0" />
                  </div>
                </CardContent>
              </Card>
            </ScaleIn>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2">
              <Tabs defaultValue="discussions" className="space-y-4">
                <TabsList className="grid w-full grid-cols-3 bg-white shadow-lg h-auto p-1">
                  <TabsTrigger value="discussions" className="text-xs md:text-sm py-2">
                    <MessageCircle className="w-4 h-4 md:mr-2" />
                    <span className="hidden md:inline">{t.discussions}</span>
                  </TabsTrigger>
                  <TabsTrigger value="meetings" className="text-xs md:text-sm py-2">
                    <Calendar className="w-4 h-4 md:mr-2" />
                    <span className="hidden md:inline">{t.meetings}</span>
                  </TabsTrigger>
                  <TabsTrigger value="members" className="text-xs md:text-sm py-2">
                    <Users className="w-4 h-4 md:mr-2" />
                    <span className="hidden md:inline">{t.members}</span>
                  </TabsTrigger>
                </TabsList>

                {/* Discussions Tab */}
                <TabsContent value="discussions">
                  <Card className="border-none shadow-xl overflow-hidden">
                    <GroupDiscussions
                      groupId={groupId}
                      messages={messages}
                      membership={membership}
                      user={user}
                      language={language}
                      isMember={isMember}
                      onJoinGroup={() => joinGroupMutation.mutate()}
                    />
                  </Card>
                </TabsContent>

                {/* Meetings Tab */}
                <TabsContent value="meetings">
                  <div className="space-y-4">
                    {upcomingMeetings.length > 0 ? (
                      upcomingMeetings.map((meeting) => (
                        <Card key={meeting.id} className="border-none shadow-lg">
                          <CardContent className="p-4 md:p-6">
                            <div className="flex flex-col md:flex-row items-start justify-between gap-4">
                              <div className="flex-1 min-w-0 w-full">
                                <h3 className="font-bold text-lg md:text-xl text-gray-900 mb-2">{meeting.title}</h3>
                                <p className="text-sm text-gray-600 mb-3 line-clamp-2">{meeting.description}</p>
                                <div className="flex flex-wrap gap-2 text-xs md:text-sm">
                                  <div className="flex items-center gap-2 text-gray-600">
                                    <Calendar className="w-4 h-4" />
                                    {format(new Date(meeting.meeting_date), "d MMMM yyyy", { locale })}
                                  </div>
                                  <div className="flex items-center gap-2 text-gray-600">
                                    <Clock className="w-4 h-4" />
                                    {format(new Date(meeting.meeting_date), "HH:mm")}
                                  </div>
                                  {meeting.meeting_type === 'virtual' && (
                                    <Badge className="bg-blue-100 text-blue-800 text-xs">
                                      <Video className="w-3 h-3 mr-1" />
                                      Virtuelle
                                    </Badge>
                                  )}
                                </div>
                              </div>
                              {meeting.meeting_link && isMember && (
                                <Button
                                  onClick={() => openExternalUrl(meeting.meeting_link)}
                                  className="bg-gradient-to-r from-green-500 to-emerald-500 text-white w-full md:w-auto active:scale-95"
                                >
                                  <Video className="w-4 h-4 mr-2" />
                                  {t.joinMeeting}
                                </Button>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      ))
                    ) : (
                      <Card className="border-none shadow-lg">
                        <CardContent className="p-8 md:p-12 text-center">
                          <Calendar className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-4" />
                          <p className="text-gray-400 text-sm md:text-base">{t.noMeetings}</p>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </TabsContent>

                {/* Members Tab */}
                <TabsContent value="members">
                  <Card className="border-none shadow-xl">
                    <CardContent className="p-3 md:p-6">
                      {loadingMembers ? (
                        <div className="space-y-3">
                          <Skeleton className="h-16" />
                          <Skeleton className="h-16" />
                          <Skeleton className="h-16" />
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {members.map((member) => {
                            const lastActivity = member.last_activity ? new Date(member.last_activity) : null;
                            const now = new Date();
                            const isOnline = lastActivity && (now - lastActivity) < 5 * 60 * 1000;
                            const isRecentlyActive = lastActivity && (now - lastActivity) < 24 * 60 * 60 * 1000;
                            
                            return (
                              <div key={member.id} className="flex items-center gap-3 p-3 md:p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                                <div className="relative flex-shrink-0">
                                  <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                                    <span className="text-white font-bold text-sm md:text-lg">
                                      {member.display_name?.[0]?.toUpperCase()}
                                    </span>
                                  </div>
                                  {isOnline ? (
                                    <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 md:w-4 md:h-4 bg-green-500 rounded-full border-2 border-white" />
                                  ) : isRecentlyActive ? (
                                    <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 md:w-4 md:h-4 bg-yellow-500 rounded-full border-2 border-white" />
                                  ) : (
                                    <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 md:w-4 md:h-4 bg-gray-300 rounded-full border-2 border-white" />
                                  )}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-1">
                                    <p className="font-semibold text-sm md:text-base text-gray-900 truncate">{member.display_name}</p>
                                    <Badge className={`text-xs ${
                                      member.role === 'admin' ? 'bg-red-100 text-red-800' : 
                                      member.role === 'moderator' ? 'bg-yellow-100 text-yellow-800' : 
                                      'bg-blue-100 text-blue-800'
                                    }`}>
                                      {t[member.role]}
                                    </Badge>
                                  </div>
                                  <p className="text-xs md:text-xs text-gray-500 truncate">
                                    {isOnline ? (
                                      <span className="text-green-600 font-medium">{t.online}</span>
                                    ) : lastActivity ? (
                                      format(lastActivity, language === 'fr' ? "d MMM 'à' HH:mm" : "MMM d 'at' HH:mm", { locale })
                                    ) : (
                                      t.inactive
                                    )}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>

            {/* Sidebar */}
            <div className="space-y-4 md:space-y-6">
              {/* Rules */}
              {group.rules && group.rules.length > 0 && (
                <ScaleIn delay={0.5}>
                  <Card className="border-none shadow-lg">
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                        <Shield className="w-4 h-4 md:w-5 md:h-5 text-blue-500" />
                        {t.rules}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {group.rules.map((rule, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-xs md:text-sm text-gray-700">
                            <span className="text-blue-500 mt-1 flex-shrink-0">•</span>
                            <span className="break-words">{rule}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </ScaleIn>
              )}

              {/* Moderators */}
              {moderators.length > 0 && (
                <ScaleIn delay={0.6}>
                  <Card className="border-none shadow-lg">
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                        <Star className="w-4 h-4 md:w-5 md:h-5 text-yellow-500" />
                        {t.moderators}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {moderators.map((mod) => (
                          <div key={mod.id} className="flex items-center gap-2">
                            <div className="w-7 h-7 md:w-8 md:h-8 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
                              <span className="text-white font-bold text-xs">
                                {mod.display_name?.[0]?.toUpperCase()}
                              </span>
                            </div>
                            <span className="text-xs md:text-sm font-medium text-gray-900 truncate">{mod.display_name}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </ScaleIn>
              )}

              {/* Meeting Schedule */}
              {group.meeting_schedule && (
                <ScaleIn delay={0.7}>
                  <Card className="border-none shadow-lg">
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                        <Calendar className="w-4 h-4 md:w-5 md:h-5 text-green-500" />
                        {t.schedule}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-xs md:text-sm text-gray-700">
                        <p><strong>{t.frequency}:</strong> {group.meeting_schedule.frequency}</p>
                        {group.meeting_schedule.day && (
                          <p><strong>{t.day}:</strong> {group.meeting_schedule.day}</p>
                        )}
                        {group.meeting_schedule.time && (
                          <p><strong>{t.time}:</strong> {group.meeting_schedule.time}</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </ScaleIn>
              )}
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}