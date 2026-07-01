import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, 
  Search, 
  Plus, 
  Heart, 
  Brain, 
  Shield, 
  TrendingUp,
  MessageCircle,
  Calendar,
  Lock,
  Unlock,
  Star,
  ArrowRight,
  CheckCircle,
  Settings
} from "lucide-react";
import { createPageUrl } from "@/utils";
import { PageTransition, ScaleIn, ListItemTransition, PressableCard } from "../components/ui/page-transition";
import { Skeleton, SkeletonGroup, SkeletonCard } from "../components/ui/skeleton";
import { PullToRefresh } from "../components/ui/pull-to-refresh";
import ThematicForums from "../components/community/ThematicForums";
import DirectMessaging from "../components/community/DirectMessaging";
import PrivateGroups from "../components/community/PrivateGroups";
import PrivateGroupChat from "../components/community/PrivateGroupChat";
import PrivacySettings from "../components/community/PrivacySettings";
import CommunityFeed from "../components/community/CommunityFeed";
import ModerationPanel from "../components/community/ModerationPanel";

const translations = {
  fr: {
    title: "Centre Communautaire",
    subtitle: "Rejoignez des espaces d'entraide et de soutien thématiques",
    search: "Rechercher un groupe...",
    all: "Tous",
    myGroups: "Mes groupes",
    suggested: "Suggérés",
    popular: "Populaires",
    members: "membres",
    join: "Rejoindre",
    joined: "Membre",
    open: "Ouvert",
    closed: "Fermé",
    private: "Privé",
    viewGroup: "Voir le groupe",
    createGroup: "Créer un groupe",
    noGroups: "Aucun groupe trouvé",
    exploreGroups: "Explorez les groupes de soutien",
    meetingScheduled: "Réunion prévue",
    activeMembers: "Membres actifs",
    recentActivity: "Activité récente",
    categories: {
      anxiety: "Anxiété",
      depression: "Dépression",
      stress: "Stress",
      trauma: "Trauma & PTSD",
      addiction: "Addiction",
      grief: "Deuil",
      relationships: "Relations",
      parenting: "Parentalité",
      lgbtq: "LGBTQ+",
      veterans: "Vétérans",
      students: "Étudiants",
      general: "Général"
    },
    benefits: {
      title: "Pourquoi rejoindre un groupe ?",
      community: "Communauté bienveillante",
      support: "Soutien mutuel 24/7",
      resources: "Ressources partagées",
      meetings: "Réunions régulières"
    }
  },
  en: {
    title: "Community Hub",
    subtitle: "Join themed support and mutual aid spaces",
    search: "Search a group...",
    all: "All",
    myGroups: "My groups",
    suggested: "Suggested",
    popular: "Popular",
    members: "members",
    join: "Join",
    joined: "Member",
    open: "Open",
    closed: "Closed",
    private: "Private",
    viewGroup: "View group",
    createGroup: "Create group",
    noGroups: "No groups found",
    exploreGroups: "Explore support groups",
    meetingScheduled: "Meeting scheduled",
    activeMembers: "Active members",
    recentActivity: "Recent activity",
    categories: {
      anxiety: "Anxiety",
      depression: "Depression",
      stress: "Stress",
      trauma: "Trauma & PTSD",
      addiction: "Addiction",
      grief: "Grief",
      relationships: "Relationships",
      parenting: "Parenting",
      lgbtq: "LGBTQ+",
      veterans: "Veterans",
      students: "Students",
      general: "General"
    },
    benefits: {
      title: "Why join a group?",
      community: "Caring community",
      support: "Mutual support 24/7",
      resources: "Shared resources",
      meetings: "Regular meetings"
    }
  }
};

const categoryIcons = {
  anxiety: Brain,
  depression: Heart,
  stress: Shield,
  trauma: Shield,
  addiction: TrendingUp,
  grief: Heart,
  relationships: Users,
  parenting: Users,
  lgbtq: Heart,
  veterans: Shield,
  students: Brain,
  general: MessageCircle
};

const categoryColors = {
  anxiety: "from-blue-500 to-cyan-500",
  depression: "from-purple-500 to-pink-500",
  stress: "from-orange-500 to-red-500",
  trauma: "from-red-500 to-pink-500",
  addiction: "from-green-500 to-emerald-500",
  grief: "from-gray-500 to-slate-600",
  relationships: "from-pink-500 to-rose-500",
  parenting: "from-yellow-500 to-orange-500",
  lgbtq: "from-rainbow-start to-rainbow-end",
  veterans: "from-indigo-500 to-blue-500",
  students: "from-cyan-500 to-teal-500",
  general: "from-gray-500 to-gray-600"
};

export default function CommunityHub() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("groups");
  const [selectedPrivateGroup, setSelectedPrivateGroup] = useState(null);
  const queryClient = useQueryClient();
  const t = translations[language];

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

  const { data: groups, isPending: loadingGroups, isError: groupsError, refetch: refetchGroups } = useQuery({
    queryKey: ['supportGroups'],
    queryFn: () => base44.entities.SupportGroup.list('-created_date'),
  });

  const { data: memberships, refetch: refetchMemberships, isPending: loadingMemberships } = useQuery({
    queryKey: ['groupMemberships', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      const userMemberships = await base44.entities.GroupMembership.list();
      return userMemberships.filter(m => m.status !== 'banned');
    },
    enabled: !!user?.email,
  });

  const { data: meetings } = useQuery({
    queryKey: ['groupMeetings'],
    queryFn: () => base44.entities.GroupMeeting.list('-meeting_date', 10),
    initialData: [],
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);



  const handleRefresh = async () => {
    await Promise.all([
      refetchGroups(),
      refetchMemberships()
    ]);
  };

  const joinGroupMutation = useMutation({
    mutationFn: async (groupId) => {
      if (!user || !user.email) {
        throw new Error("User not authenticated");
      }
      
      // Use backend function to handle membership creation and count update
      const response = await base44.functions.invoke('joinGroup', {
        group_id: groupId
      });
      
      if (response.data.error) {
        throw new Error(response.data.error);
      }
      
      return response.data.membership;
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['groupMemberships'] }),
        queryClient.invalidateQueries({ queryKey: ['supportGroups'] }),
        refetchMemberships(),
        refetchGroups()
      ]);
    },
    onError: (error) => {
      if (error.message !== "already_member") {
        console.error("Error joining group:", error);
      }
    }
  });

  const safeGroups = groups || [];
  const filteredGroups = safeGroups.filter(group => {
    const matchesSearch = searchQuery === "" || 
      group.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      group.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (selectedFilter === "all") {
      return matchesSearch && group.is_active;
    }
    
    if (selectedFilter === "myGroups") {
      const isMember = (memberships || []).some(m => m.group_id === group.id);
      return matchesSearch && isMember && group.is_active;
    }
    
    if (selectedFilter === "suggested") {
      return matchesSearch && group.is_active && (group.member_count || 0) < 50;
    }
    if (selectedFilter === "popular") {
      return matchesSearch && group.is_active && (group.member_count || 0) >= 20;
    }
    return matchesSearch && group.is_active;
  });

  const myGroupIds = (memberships || []).map(m => m.group_id);
  const upcomingMeetings = meetings.filter(m => 
    new Date(m.meeting_date) > new Date() && 
    myGroupIds.includes(m.group_id)
  );

  const GroupCard = ({ group }) => {
    const Icon = categoryIcons[group.category] || MessageCircle;
    const colorGradient = categoryColors[group.category] || categoryColors.general;
    const isMember = (memberships || []).some(m => m.group_id === group.id && m.status !== 'banned');
    const nextMeeting = meetings.find(m => 
      m.group_id === group.id && 
      new Date(m.meeting_date) > new Date()
    );

    const handleJoin = async () => {
      if (!user) {
        alert(language === 'fr' ? "Veuillez vous connecter pour rejoindre un groupe" : "Please log in to join a group");
        return;
      }

      // Bloquer si déjà membre ou mutation en cours
      if (isMember || joinGroupMutation.isPending) return;

      try {
        await joinGroupMutation.mutateAsync(group.id);
      } catch (error) {
        if (error.message === 'already_member') {
          // Force refresh memberships to sync state
          await refetchMemberships();
        }
      }
    };

    return (
      <PressableCard
        onPress={() => window.location.href = `${createPageUrl("SupportGroupDetail")}?id=${group.id}`}
      >
        <Card className="border-none shadow-lg hover:shadow-2xl transition-all h-full flex flex-col overflow-hidden card-pressable">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between mb-3 gap-2">
              <div className={`w-12 h-12 bg-gradient-to-br ${colorGradient} rounded-2xl flex items-center justify-center shadow-lg flex-shrink-0`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
              <div className="flex flex-col gap-1 items-end flex-shrink-0">
                <Badge className={
                  group.type === 'open' ? 'bg-green-100 text-green-800 text-xs' :
                  group.type === 'closed' ? 'bg-orange-100 text-orange-800 text-xs' :
                  'bg-gray-100 text-gray-800 text-xs'
                }>
                  {group.type === 'open' && <Unlock className="w-2.5 h-2.5 mr-1" />}
                  {group.type === 'closed' && <Lock className="w-2.5 h-2.5 mr-1" />}
                  {group.type === 'private' && <Lock className="w-2.5 h-2.5 mr-1" />}
                  {t[group.type]}
                </Badge>
                {isMember && (
                  <Badge className="bg-blue-100 text-blue-800 text-xs">
                    <CheckCircle className="w-2.5 h-2.5 mr-1" />
                    {t.joined}
                  </Badge>
                )}
              </div>
            </div>
            <CardTitle className="text-base font-bold mb-2 line-clamp-2">{group.name}</CardTitle>
            <Badge variant="secondary" className="w-fit mb-2 text-xs">
              {t.categories[group.category]}
            </Badge>
            <p className="text-xs text-gray-600 line-clamp-2">
              {group.description}
            </p>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-end px-4 pb-4">
            <div className="flex items-center gap-3 text-xs text-gray-500 mb-3 flex-wrap">
              <div className="flex items-center gap-1">
                <Users className="w-3 h-3" />
                <span>{group.member_count || 0} {t.members}</span>
              </div>
              {nextMeeting && (
                <div className="flex items-center gap-1 text-blue-600">
                  <Calendar className="w-3 h-3" />
                  <span className="text-xs">{t.meetingScheduled}</span>
                </div>
              )}
            </div>

            {group.tags && group.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-3">
                {group.tags.slice(0, 3).map((tag, idx) => (
                  <span key={idx} className="text-[10px] px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              {isMember ? (
                <Button
                  onClick={(e) => {
                    e.stopPropagation();
                    window.location.href = `${createPageUrl("SupportGroupDetail")}?id=${group.id}`;
                  }}
                  className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white h-9 text-xs active:scale-95"
                >
                  <MessageCircle className="w-3 h-3 mr-1" />
                  {language === 'fr' ? 'Participer' : 'Participate'}
                </Button>
              ) : (
                <>
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleJoin();
                    }}
                    disabled={isMember || joinGroupMutation.isPending}
                    className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white h-9 text-xs active:scale-95 disabled:opacity-50"
                  >
                    {joinGroupMutation.isPending ? (
                      <>Adhésion...</>
                    ) : (
                      <>
                        <Plus className="w-3 h-3 mr-1" />
                        {t.join}
                      </>
                    )}
                  </Button>
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      window.location.href = `${createPageUrl("SupportGroupDetail")}?id=${group.id}`;
                    }}
                    variant="outline"
                    className="h-9 text-xs active:scale-95 px-3"
                  >
                    <ArrowRight className="w-3 h-3" />
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </PressableCard>
    );
  };

  // If viewing a private group chat
  if (selectedPrivateGroup) {
    return (
      <PageTransition variant="slide">
        <div className="w-full max-w-full overflow-x-hidden min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-3 md:p-8 pb-24 md:pb-8 safe-bottom">
          <div className="max-w-4xl mx-auto">
            <PrivateGroupChat
              group={selectedPrivateGroup}
              user={user}
              language={language}
              onBack={() => setSelectedPrivateGroup(null)}
            />
          </div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition variant="slide">
      <div className="w-full max-w-full overflow-x-hidden min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-3 md:p-8 pb-24 md:pb-8 safe-bottom">
        <PullToRefresh onRefresh={handleRefresh}>
          <div className="max-w-7xl mx-auto">
            {/* Header - Mobile optimized */}
            <div className="mb-6">
              <h1 className="text-2xl md:text-5xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                <Users className="w-6 h-6 md:w-10 md:h-10 text-blue-500" />
                <span className="truncate">{t.title}</span>
              </h1>
              <p className="text-sm md:text-lg text-gray-600 line-clamp-2">{t.subtitle}</p>
            </div>

            {/* Main Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
              <TabsList className="grid w-full grid-cols-6 bg-white shadow-lg h-auto p-1">
                <TabsTrigger value="feed" className="text-xs md:text-sm py-2">
                  <MessageCircle className="w-4 h-4 md:mr-1" />
                  <span className="hidden md:inline">{language === 'fr' ? 'Fil' : 'Feed'}</span>
                </TabsTrigger>
                <TabsTrigger value="groups" className="text-xs md:text-sm py-2">
                  <Users className="w-4 h-4 md:mr-1" />
                  <span className="hidden md:inline">{language === 'fr' ? 'Groupes' : 'Groups'}</span>
                </TabsTrigger>
                <TabsTrigger value="forums" className="text-xs md:text-sm py-2">
                  <Brain className="w-4 h-4 md:mr-1" />
                  <span className="hidden md:inline">{language === 'fr' ? 'Forums' : 'Forums'}</span>
                </TabsTrigger>
                <TabsTrigger value="private" className="text-xs md:text-sm py-2">
                  <Lock className="w-4 h-4 md:mr-1" />
                  <span className="hidden md:inline">{language === 'fr' ? 'Privés' : 'Private'}</span>
                </TabsTrigger>
                {user?.role === 'admin' && (
                  <TabsTrigger value="moderation" className="text-xs md:text-sm py-2">
                    <Shield className="w-4 h-4 md:mr-1" />
                    <span className="hidden md:inline">{language === 'fr' ? 'Modération' : 'Moderation'}</span>
                  </TabsTrigger>
                )}
                <TabsTrigger value="settings" className="text-xs md:text-sm py-2">
                  <Settings className="w-4 h-4 md:mr-1" />
                  <span className="hidden md:inline">{language === 'fr' ? 'Paramètres' : 'Settings'}</span>
                </TabsTrigger>
              </TabsList>

              {/* Community Feed Tab */}
              <TabsContent value="feed" className="mt-6">
                <CommunityFeed user={user} language={language} />
              </TabsContent>

              {/* Forums Tab */}
              <TabsContent value="forums" className="mt-6">
                <ThematicForums language={language} />
              </TabsContent>

              {/* Private Groups Tab */}
              <TabsContent value="private" className="mt-6">
                <PrivateGroups 
                  language={language} 
                  user={user} 
                  onSelectGroup={(group) => setSelectedPrivateGroup(group)}
                />
              </TabsContent>

              {/* Moderation Tab */}
              {user?.role === 'admin' && (
                <TabsContent value="moderation" className="mt-6">
                  <ModerationPanel user={user} language={language} />
                </TabsContent>
              )}

              {/* Privacy Settings Tab */}
              <TabsContent value="settings" className="mt-6">
                <div className="max-w-2xl mx-auto">
                  <PrivacySettings language={language} user={user} />
                </div>
              </TabsContent>

              {/* Support Groups Tab (existing content) */}
              <TabsContent value="groups" className="mt-6">
                {/* Stats - Mobile optimized with skeleton */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-6 mb-6">
              {loadingGroups ? (
                <>
                  <Skeleton variant="card" />
                  <Skeleton variant="card" />
                  <Skeleton variant="card" />
                  <Skeleton variant="card" />
                </>
              ) : (
                <>
                  <ScaleIn delay={0.1}>
                    <Card className="border-none shadow-md bg-gradient-to-br from-blue-50 to-cyan-50 overflow-hidden">
                      <CardContent className="p-3 md:p-6">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] md:text-sm text-gray-600 mb-0.5 truncate">{t.activeMembers}</p>
                            <p className="text-xl md:text-3xl font-bold text-gray-900">
                              {safeGroups.reduce((sum, g) => sum + (g.member_count || 0), 0)}
                            </p>
                          </div>
                          <Users className="w-8 h-8 md:w-12 md:h-12 text-blue-500 flex-shrink-0" />
                        </div>
                      </CardContent>
                    </Card>
                  </ScaleIn>

                  <ScaleIn delay={0.2}>
                    <Card className="border-none shadow-md bg-gradient-to-br from-purple-50 to-pink-50 overflow-hidden">
                      <CardContent className="p-3 md:p-6">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] md:text-sm text-gray-600 mb-0.5 truncate">{t.benefits.community}</p>
                            <p className="text-xl md:text-3xl font-bold text-gray-900">{safeGroups.length}</p>
                          </div>
                          <Heart className="w-8 h-8 md:w-12 md:h-12 text-purple-500 flex-shrink-0" />
                        </div>
                      </CardContent>
                    </Card>
                  </ScaleIn>

                  <ScaleIn delay={0.3}>
                    <Card className="border-none shadow-md bg-gradient-to-br from-green-50 to-emerald-50 overflow-hidden">
                      <CardContent className="p-3 md:p-6">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] md:text-sm text-gray-600 mb-0.5 truncate">{t.myGroups}</p>
                            <p className="text-xl md:text-3xl font-bold text-gray-900">{(memberships || []).length}</p>
                          </div>
                          <CheckCircle className="w-8 h-8 md:w-12 md:h-12 text-green-500 flex-shrink-0" />
                        </div>
                      </CardContent>
                    </Card>
                  </ScaleIn>

                  <ScaleIn delay={0.4}>
                    <Card className="border-none shadow-md bg-gradient-to-br from-orange-50 to-red-50 overflow-hidden">
                      <CardContent className="p-3 md:p-6">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] md:text-sm text-gray-600 mb-0.5 truncate">{t.benefits.meetings}</p>
                            <p className="text-xl md:text-3xl font-bold text-gray-900">{upcomingMeetings.length}</p>
                          </div>
                          <Calendar className="w-8 h-8 md:w-12 md:h-12 text-orange-500 flex-shrink-0" />
                        </div>
                      </CardContent>
                    </Card>
                  </ScaleIn>
                </>
                )}
                </div>

                {/* Search & Filters - Mobile optimized */}
                <Card className="border-none shadow-md mb-6 overflow-hidden">
                  <CardContent className="p-3 md:p-6">
                    <div className="flex flex-col gap-3">
                      <div className="relative">
                        <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <Input
                          type="text"
                          placeholder={t.search}
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-8 h-10 text-sm"
                        />
                      </div>
                      <div className="flex gap-1.5 overflow-x-auto pb-2 -mx-3 px-3 no-scrollbar">
                        <Button
                          variant={selectedFilter === "all" ? "default" : "outline"}
                          onClick={() => setSelectedFilter("all")}
                          size="sm"
                          className="h-8 text-xs px-3 whitespace-nowrap flex-shrink-0 active:scale-95"
                        >
                          {t.all}
                        </Button>
                        <Button
                          variant={selectedFilter === "myGroups" ? "default" : "outline"}
                          onClick={() => setSelectedFilter("myGroups")}
                          size="sm"
                          className="h-8 text-xs px-3 whitespace-nowrap flex-shrink-0 active:scale-95"
                        >
                          {t.myGroups}
                        </Button>
                        <Button
                          variant={selectedFilter === "suggested" ? "default" : "outline"}
                          onClick={() => setSelectedFilter("suggested")}
                          size="sm"
                          className="h-8 text-xs px-3 whitespace-nowrap flex-shrink-0 active:scale-95"
                        >
                          <Star className="w-3 h-3 mr-1" />
                          <span className="hidden md:inline">{t.suggested}</span>
                          <span className="md:hidden">Suggérés</span>
                        </Button>
                        <Button
                          variant={selectedFilter === "popular" ? "default" : "outline"}
                          onClick={() => setSelectedFilter("popular")}
                          size="sm"
                          className="h-8 text-xs px-3 whitespace-nowrap flex-shrink-0 active:scale-95"
                        >
                          <TrendingUp className="w-3 h-3 mr-1" />
                          <span className="hidden md:inline">{t.popular}</span>
                          <span className="md:hidden">Populaires</span>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Groups Grid - With skeleton and animations */}
                {loadingGroups || loadingMemberships ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                    <SkeletonGroup />
                    <SkeletonGroup />
                    <SkeletonGroup />
                    <SkeletonGroup />
                    <SkeletonGroup />
                    <SkeletonGroup />
                  </div>
                ) : groupsError ? (
                  <ScaleIn>
                    <Card className="border-none shadow-lg overflow-hidden">
                      <CardContent className="p-8 md:p-12 text-center empty-state">
                        <p className="text-red-400 text-sm md:text-lg mb-4">
                          {language === 'fr' ? 'Erreur de chargement des groupes' : 'Error loading groups'}
                        </p>
                        <Button
                          onClick={() => refetchGroups()}
                          variant="outline"
                          className="active:scale-95"
                        >
                          {language === 'fr' ? 'Réessayer' : 'Retry'}
                        </Button>
                      </CardContent>
                    </Card>
                  </ScaleIn>
                ) : filteredGroups.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                    {filteredGroups.map((group, index) => (
                      <ListItemTransition key={group.id} index={index} delay={0.05}>
                        <GroupCard group={group} />
                      </ListItemTransition>
                    ))}
                  </div>
                ) : (
                  <ScaleIn>
                    <Card className="border-none shadow-lg overflow-hidden">
                      <CardContent className="p-8 md:p-12 text-center empty-state">
                        <Users className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-3 md:mb-4" />
                        <p className="text-gray-400 text-sm md:text-lg mb-4">{t.noGroups}</p>
                        <Button
                          onClick={() => {
                            setActiveTab("groups");
                            setSelectedFilter("all");
                            setSearchQuery("");
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="bg-gradient-to-r from-blue-500 to-purple-500 text-white h-10 md:h-auto text-xs md:text-base active:scale-95"
                        >
                          {t.exploreGroups}
                        </Button>
                      </CardContent>
                    </Card>
                  </ScaleIn>
                )}

                {/* Benefits Section - Mobile optimized */}
                <ScaleIn delay={0.5}>
                  <Card className="border-none shadow-lg mt-8 md:mt-12 bg-gradient-to-r from-blue-500 to-purple-500 text-white overflow-hidden">
                    <CardContent className="p-6 md:p-12">
                      <h2 className="text-xl md:text-3xl font-bold mb-4 md:mb-6 text-center">{t.benefits.title}</h2>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                        <div className="text-center">
                          <Users className="w-8 h-8 md:w-12 h-12 mx-auto mb-2 md:mb-3" />
                          <h3 className="font-bold text-xs md:text-base mb-1 md:mb-2">{t.benefits.community}</h3>
                          <p className="text-[10px] md:text-sm text-white/80 line-clamp-2">Connexions authentiques</p>
                        </div>
                        <div className="text-center">
                          <Heart className="w-8 h-8 md:w-12 h-12 mx-auto mb-2 md:mb-3" />
                          <h3 className="font-bold text-xs md:text-base mb-1 md:mb-2">{t.benefits.support}</h3>
                          <p className="text-[10px] md:text-sm text-white/80 line-clamp-2">Entraide 24/7</p>
                        </div>
                        <div className="text-center">
                          <Shield className="w-8 h-8 md:w-12 h-12 mx-auto mb-2 md:mb-3" />
                          <h3 className="font-bold text-xs md:text-base mb-1 md:mb-2">{t.benefits.resources}</h3>
                          <p className="text-[10px] md:text-sm text-white/80 line-clamp-2">Outils partagés</p>
                        </div>
                        <div className="text-center">
                          <Calendar className="w-8 h-8 md:w-12 h-12 mx-auto mb-2 md:mb-3" />
                          <h3 className="font-bold text-xs md:text-base mb-1 md:mb-2">{t.benefits.meetings}</h3>
                          <p className="text-[10px] md:text-sm text-white/80 line-clamp-2">Événements virtuels</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </ScaleIn>
              </TabsContent>
            </Tabs>
          </div>
        </PullToRefresh>
      </div>
    </PageTransition>
  );
}