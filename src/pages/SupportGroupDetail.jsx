import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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
  UserPlus
} from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { createPageUrl } from "@/utils";
import DiscussionThread from "../components/community/DiscussionThread";

const translations = {
  fr: {
    back: "Retour",
    join: "Rejoindre",
    leave: "Quitter",
    discussions: "Discussions",
    members: "Membres",
    meetings: "Réunions",
    resources: "Ressources",
    polls: "Sondages",
    writeMessage: "Écrire un message...",
    send: "Envoyer",
    moderators: "Modérateurs",
    rules: "Règles du groupe",
    nextMeeting: "Prochaine réunion",
    noMeetings: "Aucune réunion prévue",
    joinMeeting: "Rejoindre",
    schedule: "Horaires",
    memberCount: "membres",
    activeMembers: "Membres actifs",
    recentMessages: "Messages récents",
    sharedResources: "Ressources partagées",
    upcomingEvents: "Événements à venir",
    groupStats: "Statistiques",
    about: "À propos"
  },
  en: {
    back: "Back",
    join: "Join",
    leave: "Leave",
    discussions: "Discussions",
    members: "Members",
    meetings: "Meetings",
    resources: "Resources",
    polls: "Polls",
    writeMessage: "Write a message...",
    send: "Send",
    moderators: "Moderators",
    rules: "Group rules",
    nextMeeting: "Next meeting",
    noMeetings: "No scheduled meetings",
    joinMeeting: "Join",
    schedule: "Schedule",
    memberCount: "members",
    activeMembers: "Active members",
    recentMessages: "Recent messages",
    sharedResources: "Shared resources",
    upcomingEvents: "Upcoming events",
    groupStats: "Statistics",
    about: "About"
  }
};

export default function SupportGroupDetail() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [groupId, setGroupId] = useState(null);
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

  const { data: group } = useQuery({
    queryKey: ['supportGroup', groupId],
    queryFn: () => base44.entities.SupportGroup.filter({ id: groupId }),
    enabled: !!groupId,
    select: (data) => data[0],
  });

  const { data: membership } = useQuery({
    queryKey: ['groupMembership', groupId, user?.email],
    queryFn: () => base44.entities.GroupMembership.filter({ 
      group_id: groupId, 
      user_email: user.email 
    }),
    enabled: !!groupId && !!user?.email,
    select: (data) => data[0],
  });

  const { data: members } = useQuery({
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
    refetchInterval: 5000,
  });

  const { data: meetings } = useQuery({
    queryKey: ['groupMeetings', groupId],
    queryFn: () => base44.entities.GroupMeeting.filter({ group_id: groupId }),
    enabled: !!groupId,
    initialData: [],
  });

  const { data: resources } = useQuery({
    queryKey: ['groupResources', groupId],
    queryFn: () => base44.entities.GroupResource.filter({ group_id: groupId }),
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
        role: 'member',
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
      queryClient.invalidateQueries({ queryKey: ['groupMembers'] });
    },
  });



  if (!groupId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-8 flex items-center justify-center">
        <Card className="border-none shadow-xl p-12">
          <CardContent>
            <p className="text-center text-gray-500">Groupe introuvable</p>
            <Button
              variant="outline"
              onClick={() => window.location.href = createPageUrl("CommunityHub")}
              className="mt-4 mx-auto"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Retour
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-8 flex items-center justify-center">
        <Card className="border-none shadow-xl p-12">
          <CardContent>
            <p className="text-center text-gray-500">Chargement...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isMember = !!membership;
  const upcomingMeetings = meetings.filter(m => new Date(m.meeting_date) > new Date());
  const moderators = members.filter(m => m.role === 'moderator' || m.role === 'admin');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => window.location.href = createPageUrl("CommunityHub")}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          {t.back}
        </Button>

        {/* Group Header */}
        <Card className="border-none shadow-xl mb-8 bg-gradient-to-r from-blue-500 to-purple-500 text-white">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row items-start justify-between gap-6">
              <div className="flex-1">
                <h1 className="text-3xl md:text-4xl font-bold mb-3">{group.name}</h1>
                <p className="text-lg text-white/90 mb-4">{group.description}</p>
                <div className="flex flex-wrap gap-3">
                  <Badge className="bg-white/20 text-white backdrop-blur-sm">
                    <Users className="w-4 h-4 mr-1" />
                    {group.member_count || 0} {t.memberCount}
                  </Badge>
                  {group.meeting_schedule && (
                    <Badge className="bg-white/20 text-white backdrop-blur-sm">
                      <Calendar className="w-4 h-4 mr-1" />
                      {group.meeting_schedule.frequency}
                    </Badge>
                  )}
                  <Badge className="bg-white/20 text-white backdrop-blur-sm">
                    {group.type}
                  </Badge>
                </div>
              </div>
              
              {!isMember ? (
                <Button
                  onClick={() => joinGroupMutation.mutate()}
                  disabled={joinGroupMutation.isPending}
                  size="lg"
                  className="bg-white text-blue-600 hover:bg-gray-100"
                >
                  <UserPlus className="w-5 h-5 mr-2" />
                  {t.join}
                </Button>
              ) : (
                <Badge className="bg-green-500 text-white text-lg px-4 py-2">
                  ✓ Membre
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="border-none shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{t.activeMembers}</p>
                  <p className="text-2xl font-bold text-gray-900">{members.length}</p>
                </div>
                <Users className="w-10 h-10 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{t.recentMessages}</p>
                  <p className="text-2xl font-bold text-gray-900">{messages.length}</p>
                </div>
                <MessageCircle className="w-10 h-10 text-purple-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{t.upcomingEvents}</p>
                  <p className="text-2xl font-bold text-gray-900">{upcomingMeetings.length}</p>
                </div>
                <Calendar className="w-10 h-10 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{t.sharedResources}</p>
                  <p className="text-2xl font-bold text-gray-900">{resources.length}</p>
                </div>
                <BookOpen className="w-10 h-10 text-orange-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="discussions" className="space-y-6">
              <TabsList className="grid w-full grid-cols-4 bg-white shadow-lg">
                <TabsTrigger value="discussions">{t.discussions}</TabsTrigger>
                <TabsTrigger value="meetings">{t.meetings}</TabsTrigger>
                <TabsTrigger value="resources">{t.resources}</TabsTrigger>
                <TabsTrigger value="members">{t.members}</TabsTrigger>
              </TabsList>

              {/* Discussions Tab */}
              <TabsContent value="discussions">
                <Card className="border-none shadow-xl overflow-hidden">
                  <DiscussionThread
                    groupId={groupId}
                    messages={messages}
                    membership={membership}
                    user={user}
                    language={language}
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
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h3 className="font-bold text-xl text-gray-900 mb-2">{meeting.title}</h3>
                              <p className="text-gray-600 mb-4">{meeting.description}</p>
                              <div className="flex flex-wrap gap-3 text-sm">
                                <div className="flex items-center gap-2 text-gray-600">
                                  <Calendar className="w-4 h-4" />
                                  {format(new Date(meeting.meeting_date), "d MMMM yyyy", { locale })}
                                </div>
                                <div className="flex items-center gap-2 text-gray-600">
                                  <Clock className="w-4 h-4" />
                                  {format(new Date(meeting.meeting_date), "HH:mm", { locale })}
                                </div>
                                {meeting.meeting_type === 'virtual' && (
                                  <Badge className="bg-blue-100 text-blue-800">
                                    <Video className="w-3 h-3 mr-1" />
                                    Virtuelle
                                  </Badge>
                                )}
                              </div>
                            </div>
                            {meeting.meeting_link && isMember && (
                              <Button
                                onClick={() => window.open(meeting.meeting_link, '_blank')}
                                className="bg-gradient-to-r from-green-500 to-emerald-500 text-white"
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
                      <CardContent className="p-12 text-center">
                        <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-400">{t.noMeetings}</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>

              {/* Resources Tab */}
              <TabsContent value="resources">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {resources.map((resource) => (
                    <Card key={resource.id} className="border-none shadow-lg">
                      <CardContent className="p-6">
                        <div className="flex items-start gap-3 mb-3">
                          <BookOpen className="w-8 h-8 text-blue-500 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-gray-900 mb-1 truncate">{resource.title}</h3>
                            <p className="text-sm text-gray-600 line-clamp-2">{resource.description}</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <Badge variant="secondary">{resource.resource_type}</Badge>
                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <Heart className="w-4 h-4" />
                            {resource.likes || 0}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              {/* Members Tab */}
              <TabsContent value="members">
                <Card className="border-none shadow-xl">
                  <CardContent className="p-6">
                    <div className="space-y-3">
                      {members.map((member) => {
                        const lastActivity = member.last_activity ? new Date(member.last_activity) : null;
                        const now = new Date();
                        const isRecentlyActive = lastActivity && (now - lastActivity) < 24 * 60 * 60 * 1000; // 24h
                        const isOnline = lastActivity && (now - lastActivity) < 5 * 60 * 1000; // 5 min
                        
                        return (
                          <div key={member.id} className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                            <div className="relative">
                              <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                                <span className="text-white font-bold text-lg">
                                  {member.display_name?.[0]?.toUpperCase()}
                                </span>
                              </div>
                              {/* Activity indicator */}
                              {isOnline ? (
                                <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-green-500 rounded-full border-2 border-white" title={language === 'fr' ? 'En ligne' : 'Online'} />
                              ) : isRecentlyActive ? (
                                <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-yellow-500 rounded-full border-2 border-white" title={language === 'fr' ? 'Actif récemment' : 'Recently active'} />
                              ) : (
                                <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-gray-300 rounded-full border-2 border-white" title={language === 'fr' ? 'Inactif' : 'Inactive'} />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <p className="font-semibold text-gray-900 truncate">{member.display_name}</p>
                                <Badge className={`text-xs ${member.role === 'admin' ? 'bg-red-100 text-red-800' : member.role === 'moderator' ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'}`}>
                                  {member.role}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-3 text-xs text-gray-500">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {lastActivity ? (
                                    isOnline ? (
                                      <span className="text-green-600 font-medium">{language === 'fr' ? 'En ligne' : 'Online'}</span>
                                    ) : (
                                      format(lastActivity, language === 'fr' ? "d MMM 'à' HH:mm" : "MMM d 'at' HH:mm", { locale })
                                    )
                                  ) : (
                                    <span className="text-gray-400">{language === 'fr' ? 'Jamais' : 'Never'}</span>
                                  )}
                                </span>
                                {member.participation_level && (
                                  <Badge variant="outline" className="text-[10px]">
                                    {member.participation_level}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Rules */}
            {group.rules && group.rules.length > 0 && (
              <Card className="border-none shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-blue-500" />
                    {t.rules}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {group.rules.map((rule, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                        <span className="text-blue-500 mt-1">•</span>
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* Moderators */}
            {moderators.length > 0 && (
              <Card className="border-none shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-yellow-500" />
                    {t.moderators}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {moderators.map((mod) => (
                      <div key={mod.id} className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                          <span className="text-white font-bold text-xs">
                            {mod.display_name?.[0]?.toUpperCase()}
                          </span>
                        </div>
                        <span className="text-sm font-medium text-gray-900">{mod.display_name}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Meeting Schedule */}
            {group.meeting_schedule && (
              <Card className="border-none shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-green-500" />
                    {t.schedule}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm text-gray-700">
                    <p><strong>Fréquence:</strong> {group.meeting_schedule.frequency}</p>
                    {group.meeting_schedule.day && (
                      <p><strong>Jour:</strong> {group.meeting_schedule.day}</p>
                    )}
                    {group.meeting_schedule.time && (
                      <p><strong>Heure:</strong> {group.meeting_schedule.time}</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}