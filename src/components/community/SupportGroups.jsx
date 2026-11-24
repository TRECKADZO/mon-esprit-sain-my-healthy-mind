import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Users, Calendar, Lock, Globe, Search, Plus, MessageCircle, Shield, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Groupes de Soutien",
    subtitle: "Rejoignez une communauté",
    search: "Rechercher...",
    join: "Rejoindre",
    joined: "✓ Membre",
    leave: "Quitter",
    members: "membres",
    meetings: "Réunions",
    openGroup: "Ouvert",
    closedGroup: "Fermé",
    privateGroup: "Privé",
    noGroups: "Aucun groupe",
    viewDetails: "Voir détails",
    categories: {
      anxiety: "Anxiété",
      depression: "Dépression",
      stress: "Stress",
      trauma: "Trauma",
      addiction: "Addiction",
      grief: "Deuil",
      relationships: "Relations",
      parenting: "Parentalité",
      lgbtq: "LGBTQ+",
      veterans: "Vétérans",
      students: "Étudiants",
      general: "Général"
    },
    schedules: {
      daily: "Quotidien",
      weekly: "Hebdo",
      biweekly: "Bi-hebdo",
      monthly: "Mensuel"
    }
  },
  en: {
    title: "Support Groups",
    subtitle: "Join a community",
    search: "Search...",
    join: "Join",
    joined: "✓ Member",
    leave: "Leave",
    members: "members",
    meetings: "Meetings",
    openGroup: "Open",
    closedGroup: "Closed",
    privateGroup: "Private",
    noGroups: "No groups",
    viewDetails: "View details",
    categories: {
      anxiety: "Anxiety",
      depression: "Depression",
      stress: "Stress",
      trauma: "Trauma",
      addiction: "Addiction",
      grief: "Grief",
      relationships: "Relationships",
      parenting: "Parenting",
      lgbtq: "LGBTQ+",
      veterans: "Veterans",
      students: "Students",
      general: "General"
    },
    schedules: {
      daily: "Daily",
      weekly: "Weekly",
      biweekly: "Bi-weekly",
      monthly: "Monthly"
    }
  }
};

const categoryColors = {
  anxiety: "bg-blue-100 text-blue-800",
  depression: "bg-purple-100 text-purple-800",
  stress: "bg-red-100 text-red-800",
  trauma: "bg-indigo-100 text-indigo-800",
  addiction: "bg-orange-100 text-orange-800",
  grief: "bg-gray-100 text-gray-800",
  relationships: "bg-pink-100 text-pink-800",
  parenting: "bg-green-100 text-green-800",
  lgbtq: "bg-rainbow-100 text-rainbow-800",
  veterans: "bg-yellow-100 text-yellow-800",
  students: "bg-cyan-100 text-cyan-800",
  general: "bg-slate-100 text-slate-800"
};

export default function SupportGroups({ language = "fr", user }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [joinError, setJoinError] = useState("");
  const queryClient = useQueryClient();
  const t = translations[language];

  const { data: groups } = useQuery({
    queryKey: ['supportGroups'],
    queryFn: () => base44.entities.SupportGroup.list(),
    initialData: [],
  });

  const { data: memberships } = useQuery({
    queryKey: ['groupMemberships', user?.email],
    queryFn: () => base44.entities.GroupMembership.filter({ user_email: user?.email }),
    enabled: !!user?.email,
    initialData: [],
  });

  const joinGroupMutation = useMutation({
    mutationFn: async (groupId) => {
      const response = await base44.functions.invoke('joinGroup', { group_id: groupId });
      if (response.data?.error) {
        throw new Error(response.data.error);
      }
      return response.data?.membership;
    },
    onSuccess: () => {
      setJoinError("");
      queryClient.invalidateQueries({ queryKey: ['groupMemberships'] });
      queryClient.invalidateQueries({ queryKey: ['supportGroups'] });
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
    mutationFn: async (groupId) => {
      const membership = memberships.find(m => m.group_id === groupId);
      if (membership) {
        await base44.entities.GroupMembership.delete(membership.id);
        const group = groups.find(g => g.id === groupId);
        await base44.entities.SupportGroup.update(groupId, {
          member_count: Math.max(0, (group.member_count || 0) - 1)
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groupMemberships'] });
      queryClient.invalidateQueries({ queryKey: ['supportGroups'] });
    },
  });

  const isMember = (groupId) => {
    return memberships.some(m => m.group_id === groupId && (m.status === 'active' || !m.status));
  };

  const filteredGroups = groups.filter(group => {
    const matchesSearch = group.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         group.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || group.category === selectedCategory;
    return matchesSearch && matchesCategory && group.is_active;
  });

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Search and Filters */}
      <Card className="border-none shadow-lg">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 md:w-5 md:h-5" />
              <Input
                type="text"
                placeholder={t.search}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 text-sm md:text-base"
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
              <Button
                variant={selectedCategory === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory("all")}
                className="whitespace-nowrap text-xs md:text-sm"
              >
                Tous
              </Button>
              {Object.keys(t.categories).slice(0, 5).map((cat) => (
                <Button
                  key={cat}
                  variant={selectedCategory === cat ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(cat)}
                  className="whitespace-nowrap text-xs md:text-sm"
                >
                  {t.categories[cat]}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Groups Grid - Mobile Optimized */}
      {joinError && (
        <div className="mb-4 rounded-xl border border-border bg-muted px-4 py-3 text-sm text-foreground">
          {joinError}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {filteredGroups.length > 0 ? (
          filteredGroups.map((group, index) => (
            <motion.div
              key={group.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="border-none shadow-lg hover:shadow-xl transition-shadow h-full">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between mb-2">
                    <Badge className={`${categoryColors[group.category]} text-xs md:text-sm`}>
                      {t.categories[group.category]}
                    </Badge>
                    <div className="flex items-center gap-1">
                      {group.type === 'open' && <Globe className="w-3 h-3 md:w-4 md:h-4 text-green-500" />}
                      {group.type === 'private' && <Lock className="w-3 h-3 md:w-4 md:h-4 text-gray-500" />}
                      {group.type === 'closed' && <Shield className="w-3 h-3 md:w-4 md:h-4 text-orange-500" />}
                    </div>
                  </div>
                  <CardTitle className="text-base md:text-xl">{group.name}</CardTitle>
                </CardHeader>

                <CardContent className="space-y-3 md:space-y-4">
                  <p className="text-xs md:text-sm text-gray-600 line-clamp-3">
                    {group.description}
                  </p>

                  <div className="flex items-center justify-between text-xs md:text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Users className="w-3 h-3 md:w-4 md:h-4" />
                      <span>{group.member_count || 0}</span>
                    </div>
                    {group.meeting_schedule && (
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 md:w-4 md:h-4" />
                        <span>{t.schedules[group.meeting_schedule.frequency]}</span>
                      </div>
                    )}
                  </div>

                  {group.tags && group.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {group.tags.slice(0, 3).map((tag, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          #{tag}
                        </Badge>
                      ))}
                    </div>
                  )}

                  <div className="pt-3 space-y-2">
                    {isMember(group.id) ? (
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 text-xs md:text-sm"
                          onClick={() => leaveGroupMutation.mutate(group.id)}
                          disabled={leaveGroupMutation.isPending}
                        >
                          {t.leave}
                        </Button>
                        <Button
                          size="sm"
                          className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white text-xs md:text-sm"
                          onClick={() => window.location.href = `/SupportGroupDetail?id=${group.id}`}
                        >
                          <MessageCircle className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
                          Chat
                        </Button>
                      </div>
                    ) : (
                      <Button
                        size="sm"
                        className="w-full bg-gradient-to-r from-green-500 to-teal-500 text-white text-xs md:text-sm"
                        onClick={() => joinGroupMutation.mutate(group.id)}
                        disabled={joinGroupMutation.isPending || (group.max_members && group.member_count >= group.max_members)}
                      >
                        <Plus className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
                        {t.join}
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full text-xs md:text-sm"
                      onClick={() => window.location.href = `/SupportGroupDetail?id=${group.id}`}
                    >
                      {t.viewDetails}
                      <ChevronRight className="w-3 h-3 md:w-4 md:h-4 ml-1" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        ) : (
          <div className="col-span-full text-center py-8 md:py-12">
            <Users className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-3 md:mb-4" />
            <p className="text-sm md:text-base text-gray-400">{t.noGroups}</p>
          </div>
        )}
      </div>
    </div>
  );
}