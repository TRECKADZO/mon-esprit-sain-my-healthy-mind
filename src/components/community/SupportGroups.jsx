import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Users, Calendar, Lock, Globe, Search, Plus, MessageCircle, Shield } from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Groupes de Soutien",
    subtitle: "Rejoignez une communauté de soutien",
    search: "Rechercher un groupe...",
    join: "Rejoindre",
    joined: "Membre",
    leave: "Quitter",
    members: "membres",
    meetings: "Réunions",
    openGroup: "Ouvert",
    closedGroup: "Fermé",
    privateGroup: "Privé",
    noGroups: "Aucun groupe disponible",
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
      weekly: "Hebdomadaire",
      biweekly: "Bi-hebdomadaire",
      monthly: "Mensuel"
    }
  },
  en: {
    title: "Support Groups",
    subtitle: "Join a support community",
    search: "Search groups...",
    join: "Join",
    joined: "Member",
    leave: "Leave",
    members: "members",
    meetings: "Meetings",
    openGroup: "Open",
    closedGroup: "Closed",
    privateGroup: "Private",
    noGroups: "No groups available",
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
      const membership = await base44.entities.GroupMembership.create({
        group_id: groupId,
        user_email: user.email,
        display_name: `Membre${Math.floor(Math.random() * 10000)}`,
        joined_date: new Date().toISOString(),
        last_activity: new Date().toISOString()
      });

      // Update member count
      const group = groups.find(g => g.id === groupId);
      await base44.entities.SupportGroup.update(groupId, {
        member_count: (group.member_count || 0) + 1
      });

      return membership;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groupMemberships'] });
      queryClient.invalidateQueries({ queryKey: ['supportGroups'] });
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
    return memberships.some(m => m.group_id === groupId && m.status === 'active');
  };

  const filteredGroups = groups.filter(group => {
    const matchesSearch = group.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         group.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || group.category === selectedCategory;
    return matchesSearch && matchesCategory && group.is_active;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t.title}</h2>
          <p className="text-gray-600">{t.subtitle}</p>
        </div>
      </div>

      {/* Search and Filters */}
      <Card className="border-none shadow-lg">
        <CardContent className="p-4">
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
                variant={selectedCategory === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory("all")}
              >
                Tous
              </Button>
              {Object.keys(t.categories).slice(0, 5).map((cat) => (
                <Button
                  key={cat}
                  variant={selectedCategory === cat ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(cat)}
                >
                  {t.categories[cat]}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Groups Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredGroups.length > 0 ? (
          filteredGroups.map((group, index) => (
            <motion.div
              key={group.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="border-none shadow-lg hover:shadow-xl transition-shadow h-full">
                <CardHeader>
                  <div className="flex items-start justify-between mb-3">
                    <Badge className={categoryColors[group.category]}>
                      {t.categories[group.category]}
                    </Badge>
                    <div className="flex items-center gap-1">
                      {group.type === 'open' && <Globe className="w-4 h-4 text-green-500" />}
                      {group.type === 'private' && <Lock className="w-4 h-4 text-gray-500" />}
                      {group.type === 'closed' && <Shield className="w-4 h-4 text-orange-500" />}
                      <span className="text-xs text-gray-500">
                        {t[group.type + 'Group']}
                      </span>
                    </div>
                  </div>
                  <CardTitle className="text-xl">{group.name}</CardTitle>
                </CardHeader>

                <CardContent className="space-y-4">
                  <p className="text-sm text-gray-600 line-clamp-3">
                    {group.description}
                  </p>

                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      <span>{group.member_count || 0} {t.members}</span>
                    </div>
                    {group.meeting_schedule && (
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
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

                  <div className="pt-4">
                    {isMember(group.id) ? (
                      <div className="space-y-2">
                        <Button
                          variant="outline"
                          className="w-full"
                          onClick={() => leaveGroupMutation.mutate(group.id)}
                          disabled={leaveGroupMutation.isPending}
                        >
                          {t.leave}
                        </Button>
                        <Button
                          className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                          onClick={() => {
                            // Navigate to group chat/forum
                            window.location.href = `/Community?group=${group.id}`;
                          }}
                        >
                          <MessageCircle className="w-4 h-4 mr-2" />
                          Participer
                        </Button>
                      </div>
                    ) : (
                      <Button
                        className="w-full bg-gradient-to-r from-green-500 to-teal-500 text-white"
                        onClick={() => joinGroupMutation.mutate(group.id)}
                        disabled={joinGroupMutation.isPending || (group.max_members && group.member_count >= group.max_members)}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        {t.join}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">{t.noGroups}</p>
          </div>
        )}
      </div>
    </div>
  );
}