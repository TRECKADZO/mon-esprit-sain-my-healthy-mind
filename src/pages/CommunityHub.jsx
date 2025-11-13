import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  Search, 
  Plus, 
  Heart, 
  Brain, 
  Shield, 
  TrendingUp,
  Moon,
  MessageCircle,
  Calendar,
  Lock,
  Unlock,
  Star,
  ArrowRight,
  Filter,
  CheckCircle
} from "lucide-react";
import { motion } from "framer-motion";
import { createPageUrl } from "@/utils";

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

  const { data: groups } = useQuery({
    queryKey: ['supportGroups'],
    queryFn: () => base44.entities.SupportGroup.list('-created_date'),
    initialData: [],
  });

  const { data: memberships } = useQuery({
    queryKey: ['groupMemberships', user?.email],
    queryFn: () => user?.email ? base44.entities.GroupMembership.filter({ user_email: user.email }) : [],
    enabled: !!user?.email,
    initialData: [],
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

  const joinGroupMutation = useMutation({
    mutationFn: async (groupId) => {
      const group = groups.find(g => g.id === groupId);
      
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
      queryClient.invalidateQueries({ queryKey: ['groupMemberships'] });
      queryClient.invalidateQueries({ queryKey: ['supportGroups'] });
    },
  });

  const filteredGroups = groups.filter(group => {
    const matchesSearch = searchQuery === "" || 
      group.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      group.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (selectedFilter === "all") return matchesSearch && group.is_active;
    if (selectedFilter === "myGroups") {
      const isMember = memberships.some(m => m.group_id === group.id);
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

  const myGroupIds = memberships.map(m => m.group_id);
  const upcomingMeetings = meetings.filter(m => 
    new Date(m.meeting_date) > new Date() && 
    myGroupIds.includes(m.group_id)
  );

  const GroupCard = ({ group }) => {
    const Icon = categoryIcons[group.category] || MessageCircle;
    const colorGradient = categoryColors[group.category] || categoryColors.general;
    const isMember = memberships.some(m => m.group_id === group.id);
    const nextMeeting = meetings.find(m => 
      m.group_id === group.id && 
      new Date(m.meeting_date) > new Date()
    );

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -5 }}
        transition={{ duration: 0.2 }}
      >
        <Card className="border-none shadow-lg hover:shadow-2xl transition-all h-full flex flex-col">
          <CardHeader>
            <div className="flex items-start justify-between mb-3">
              <div className={`w-14 h-14 bg-gradient-to-br ${colorGradient} rounded-2xl flex items-center justify-center shadow-lg`}>
                <Icon className="w-7 h-7 text-white" />
              </div>
              <div className="flex flex-col gap-1 items-end">
                <Badge className={
                  group.type === 'open' ? 'bg-green-100 text-green-800' :
                  group.type === 'closed' ? 'bg-orange-100 text-orange-800' :
                  'bg-gray-100 text-gray-800'
                }>
                  {group.type === 'open' && <Unlock className="w-3 h-3 mr-1" />}
                  {group.type === 'closed' && <Lock className="w-3 h-3 mr-1" />}
                  {group.type === 'private' && <Lock className="w-3 h-3 mr-1" />}
                  {t[group.type]}
                </Badge>
                {isMember && (
                  <Badge className="bg-blue-100 text-blue-800">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    {t.joined}
                  </Badge>
                )}
              </div>
            </div>
            <CardTitle className="text-xl mb-2">{group.name}</CardTitle>
            <Badge variant="secondary" className="w-fit mb-2">
              {t.categories[group.category]}
            </Badge>
            <p className="text-sm text-gray-600 line-clamp-2">
              {group.description}
            </p>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-end">
            <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
              <div className="flex items-center gap-1">
                <Users className="w-4 h-4" />
                <span>{group.member_count || 0} {t.members}</span>
              </div>
              {nextMeeting && (
                <div className="flex items-center gap-1 text-blue-600">
                  <Calendar className="w-4 h-4" />
                  <span className="text-xs">{t.meetingScheduled}</span>
                </div>
              )}
            </div>

            {group.tags && group.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-4">
                {group.tags.slice(0, 3).map((tag, idx) => (
                  <span key={idx} className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              {!isMember && (
                <Button
                  onClick={() => joinGroupMutation.mutate(group.id)}
                  disabled={joinGroupMutation.isPending}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  {t.join}
                </Button>
              )}
              <Button
                onClick={() => window.location.href = `${createPageUrl("SupportGroupDetail")}?id=${group.id}`}
                variant={isMember ? "default" : "outline"}
                className={isMember ? "flex-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white" : "flex-1"}
              >
                {t.viewGroup}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <Users className="w-10 h-10 text-blue-500" />
            {t.title}
          </h1>
          <p className="text-lg text-gray-600">{t.subtitle}</p>
        </div>

        {/* Stats & Benefits */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="border-none shadow-lg bg-gradient-to-br from-blue-50 to-cyan-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{t.activeMembers}</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {groups.reduce((sum, g) => sum + (g.member_count || 0), 0)}
                  </p>
                </div>
                <Users className="w-12 h-12 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-purple-50 to-pink-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{t.benefits.community}</p>
                  <p className="text-3xl font-bold text-gray-900">{groups.length}</p>
                </div>
                <Heart className="w-12 h-12 text-purple-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-green-50 to-emerald-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{t.myGroups}</p>
                  <p className="text-3xl font-bold text-gray-900">{memberships.length}</p>
                </div>
                <CheckCircle className="w-12 h-12 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-orange-50 to-red-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{t.benefits.meetings}</p>
                  <p className="text-3xl font-bold text-gray-900">{upcomingMeetings.length}</p>
                </div>
                <Calendar className="w-12 h-12 text-orange-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search & Filters */}
        <Card className="border-none shadow-lg mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  type="text"
                  placeholder={t.search}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex gap-2 flex-wrap">
                <Button
                  variant={selectedFilter === "all" ? "default" : "outline"}
                  onClick={() => setSelectedFilter("all")}
                  size="sm"
                >
                  {t.all}
                </Button>
                <Button
                  variant={selectedFilter === "myGroups" ? "default" : "outline"}
                  onClick={() => setSelectedFilter("myGroups")}
                  size="sm"
                >
                  {t.myGroups}
                </Button>
                <Button
                  variant={selectedFilter === "suggested" ? "default" : "outline"}
                  onClick={() => setSelectedFilter("suggested")}
                  size="sm"
                >
                  <Star className="w-4 h-4 mr-1" />
                  {t.suggested}
                </Button>
                <Button
                  variant={selectedFilter === "popular" ? "default" : "outline"}
                  onClick={() => setSelectedFilter("popular")}
                  size="sm"
                >
                  <TrendingUp className="w-4 h-4 mr-1" />
                  {t.popular}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Groups Grid */}
        {filteredGroups.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGroups.map((group) => (
              <GroupCard key={group.id} group={group} />
            ))}
          </div>
        ) : (
          <Card className="border-none shadow-xl">
            <CardContent className="p-12 text-center">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-400 text-lg mb-4">{t.noGroups}</p>
              <Button
                onClick={() => setSelectedFilter("all")}
                className="bg-gradient-to-r from-blue-500 to-purple-500 text-white"
              >
                {t.exploreGroups}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Benefits Section */}
        <Card className="border-none shadow-xl mt-12 bg-gradient-to-r from-blue-500 to-purple-500 text-white">
          <CardContent className="p-8 md:p-12">
            <h2 className="text-3xl font-bold mb-6 text-center">{t.benefits.title}</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center">
                <Users className="w-12 h-12 mx-auto mb-3" />
                <h3 className="font-bold mb-2">{t.benefits.community}</h3>
                <p className="text-sm text-white/80">Connexions authentiques et bienveillantes</p>
              </div>
              <div className="text-center">
                <Heart className="w-12 h-12 mx-auto mb-3" />
                <h3 className="font-bold mb-2">{t.benefits.support}</h3>
                <p className="text-sm text-white/80">Entraide et écoute disponible 24/7</p>
              </div>
              <div className="text-center">
                <Shield className="w-12 h-12 mx-auto mb-3" />
                <h3 className="font-bold mb-2">{t.benefits.resources}</h3>
                <p className="text-sm text-white/80">Outils et contenus partagés par la communauté</p>
              </div>
              <div className="text-center">
                <Calendar className="w-12 h-12 mx-auto mb-3" />
                <h3 className="font-bold mb-2">{t.benefits.meetings}</h3>
                <p className="text-sm text-white/80">Réunions virtuelles et événements</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}