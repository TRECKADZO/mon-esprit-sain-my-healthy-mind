import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MobileSelect } from "@/components/ui/mobile-select";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  Plus, 
  Lock, 
  Unlock,
  Crown,
  UserPlus,
  LogOut,
  Settings,
  MessageCircle,
  Check,
  X,
  Shield,
  Bell,
  Search,
  Filter,
  TrendingUp,
  Clock,
  Sparkles,
  SortAsc,
  SortDesc,
  Star
} from "lucide-react";
import GroupNotifications from "./GroupNotifications";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: {
    title: "Groupes Privés",
    subtitle: "Créez ou rejoignez des groupes privés",
    createGroup: "Créer un groupe",
    myGroups: "Mes groupes",
    discover: "Découvrir",
    groupName: "Nom du groupe",
    groupDescription: "Description",
    category: "Catégorie",
    inviteOnly: "Sur invitation uniquement",
    maxMembers: "Membres max",
    create: "Créer",
    cancel: "Annuler",
    join: "Rejoindre",
    leave: "Quitter",
    manage: "Gérer",
    members: "membres",
    pendingRequests: "Demandes en attente",
    approve: "Approuver",
    reject: "Rejeter",
    requestToJoin: "Demander à rejoindre",
    requestSent: "Demande envoyée",
    enterGroup: "Entrer",
    noGroups: "Aucun groupe",
    createFirst: "Créez votre premier groupe privé",
    search: "Rechercher un groupe...",
    filters: "Filtres",
    allCategories: "Toutes catégories",
    sortBy: "Trier par",
    recommended: "Recommandés",
    mostPopular: "Plus populaires",
    newest: "Plus récents",
    mostActive: "Plus actifs",
    forYou: "Pour vous",
    similarToYours: "Similaires à vos groupes",
    noResults: "Aucun groupe trouvé",
    tryDifferent: "Essayez d'autres filtres",
    categories: {
      support: "Soutien",
      experiences: "Partage d'expériences",
      exercises: "Exercices",
      wellness: "Bien-être",
      recovery: "Rétablissement",
      general: "Général"
    }
  },
  en: {
    title: "Private Groups",
    subtitle: "Create or join private groups",
    createGroup: "Create group",
    myGroups: "My groups",
    discover: "Discover",
    groupName: "Group name",
    groupDescription: "Description",
    category: "Category",
    inviteOnly: "Invite only",
    maxMembers: "Max members",
    create: "Create",
    cancel: "Cancel",
    join: "Join",
    leave: "Leave",
    manage: "Manage",
    members: "members",
    pendingRequests: "Pending requests",
    approve: "Approve",
    reject: "Reject",
    requestToJoin: "Request to join",
    requestSent: "Request sent",
    enterGroup: "Enter",
    noGroups: "No groups",
    createFirst: "Create your first private group",
    search: "Search a group...",
    filters: "Filters",
    allCategories: "All categories",
    sortBy: "Sort by",
    recommended: "Recommended",
    mostPopular: "Most popular",
    newest: "Newest",
    mostActive: "Most active",
    forYou: "For you",
    similarToYours: "Similar to your groups",
    noResults: "No groups found",
    tryDifferent: "Try different filters",
    categories: {
      support: "Support",
      experiences: "Share experiences",
      exercises: "Exercises",
      wellness: "Wellness",
      recovery: "Recovery",
      general: "General"
    }
  }
};

const categoryColors = {
  support: "from-blue-500 to-cyan-500",
  experiences: "from-purple-500 to-pink-500",
  exercises: "from-green-500 to-emerald-500",
  wellness: "from-orange-500 to-yellow-500",
  recovery: "from-indigo-500 to-purple-500",
  general: "from-gray-500 to-gray-600"
};

export default function PrivateGroups({ language = "fr", user, onSelectGroup }) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeTab, setActiveTab] = useState("myGroups");
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("recommended");
  const [showFilters, setShowFilters] = useState(false);
  const [newGroup, setNewGroup] = useState({
    name: "",
    description: "",
    category: "general",
    max_members: 20,
    is_invite_only: true
  });

  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const { data: groups } = useQuery({
    queryKey: ['privateGroups'],
    queryFn: () => base44.entities.PrivateGroup.list('-created_date'),
    initialData: [],
  });

  const myGroups = groups.filter(g => 
    g.creator_email === user?.email || 
    g.member_emails?.includes(user?.email)
  );

  // Get user's group categories for recommendations
  const userCategories = useMemo(() => {
    const cats = myGroups.map(g => g.category).filter(Boolean);
    return [...new Set(cats)];
  }, [myGroups]);

  // Filter and sort discover groups
  const discoverGroups = useMemo(() => {
    let filtered = groups.filter(g => 
      g.is_active && 
      g.creator_email !== user?.email && 
      !g.member_emails?.includes(user?.email)
    );

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(g => 
        g.name?.toLowerCase().includes(query) ||
        g.description?.toLowerCase().includes(query)
      );
    }

    // Apply category filter
    if (categoryFilter !== "all") {
      filtered = filtered.filter(g => g.category === categoryFilter);
    }

    // Sort groups
    switch (sortBy) {
      case "recommended":
        // Prioritize groups matching user's interests
        filtered = filtered.sort((a, b) => {
          const aMatch = userCategories.includes(a.category) ? 1 : 0;
          const bMatch = userCategories.includes(b.category) ? 1 : 0;
          if (bMatch !== aMatch) return bMatch - aMatch;
          return (b.member_emails?.length || 0) - (a.member_emails?.length || 0);
        });
        break;
      case "popular":
        filtered = filtered.sort((a, b) => 
          (b.member_emails?.length || 0) - (a.member_emails?.length || 0)
        );
        break;
      case "newest":
        filtered = filtered.sort((a, b) => 
          new Date(b.created_date) - new Date(a.created_date)
        );
        break;
      case "active":
        // Sort by member count as proxy for activity
        filtered = filtered.sort((a, b) => 
          (b.member_emails?.length || 0) - (a.member_emails?.length || 0)
        );
        break;
      default:
        break;
    }

    return filtered;
  }, [groups, user?.email, searchQuery, categoryFilter, sortBy, userCategories]);

  // Get recommended groups (matching user categories)
  const recommendedGroups = useMemo(() => {
    if (userCategories.length === 0) return [];
    return discoverGroups.filter(g => userCategories.includes(g.category)).slice(0, 3);
  }, [discoverGroups, userCategories]);

  const createGroupMutation = useMutation({
    mutationFn: async (data) => {
      return base44.entities.PrivateGroup.create({
        ...data,
        creator_email: user.email,
        member_emails: [user.email],
        join_requests: [],
        rules: []
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['privateGroups'] });
      setShowCreateModal(false);
      setNewGroup({ name: "", description: "", category: "general", max_members: 20, is_invite_only: true });
    },
  });

  const joinGroupMutation = useMutation({
    mutationFn: async ({ groupId, group }) => {
      if (group.is_invite_only) {
        // Send join request
        const requests = group.join_requests || [];
        requests.push({
          email: user.email,
          display_name: user.full_name || 'Anonyme',
          message: '',
          requested_at: new Date().toISOString()
        });
        await base44.entities.PrivateGroup.update(groupId, { join_requests: requests });
        
        // Notify creator and moderators
        const recipients = [group.creator_email, ...(group.moderator_emails || [])];
        for (const email of recipients) {
          await base44.entities.PrivateGroupNotification.create({
            recipient_email: email,
            group_id: groupId,
            group_name: group.name,
            type: 'join_request',
            message: language === 'fr'
              ? `${user.full_name || 'Un utilisateur'} souhaite rejoindre votre groupe`
              : `${user.full_name || 'A user'} wants to join your group`,
            related_user_email: user.email,
            related_user_name: user.full_name
          });
        }
      } else {
        // Direct join
        const members = group.member_emails || [];
        members.push(user.email);
        return base44.entities.PrivateGroup.update(groupId, { member_emails: members });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['privateGroups'] });
      queryClient.invalidateQueries({ queryKey: ['groupNotifications'] });
    },
  });

  const leaveGroupMutation = useMutation({
    mutationFn: async ({ groupId, group }) => {
      const members = (group.member_emails || []).filter(e => e !== user.email);
      return base44.entities.PrivateGroup.update(groupId, { member_emails: members });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['privateGroups'] });
    },
  });

  const handleRequestMutation = useMutation({
    mutationFn: async ({ groupId, group, requestEmail, approve }) => {
      const requests = (group.join_requests || []).filter(r => r.email !== requestEmail);
      const members = group.member_emails || [];
      
      if (approve) {
        members.push(requestEmail);
      }
      
      await base44.entities.PrivateGroup.update(groupId, { 
        join_requests: requests,
        member_emails: members
      });

      // Notify the requester
      await base44.entities.PrivateGroupNotification.create({
        recipient_email: requestEmail,
        group_id: groupId,
        group_name: group.name,
        type: approve ? 'join_approved' : 'join_rejected',
        message: approve
          ? (language === 'fr' 
              ? `Votre demande pour rejoindre "${group.name}" a été acceptée !`
              : `Your request to join "${group.name}" has been approved!`)
          : (language === 'fr'
              ? `Votre demande pour rejoindre "${group.name}" a été refusée`
              : `Your request to join "${group.name}" has been declined`)
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['privateGroups'] });
      queryClient.invalidateQueries({ queryKey: ['groupNotifications'] });
    },
  });

  const hasRequestedJoin = (group) => {
    return group.join_requests?.some(r => r.email === user?.email);
  };

  const { data: notifications } = useQuery({
    queryKey: ['groupNotifications', user?.email],
    queryFn: () => base44.entities.PrivateGroupNotification.list('-created_date', 50),
    enabled: !!user?.email,
    initialData: [],
  });

  const unreadNotificationsCount = notifications.filter(n => !n.is_read).length;

  const GroupCard = ({ group, showActions = true }) => {
    const isCreator = group.creator_email === user?.email;
    const isModerator = group.moderator_emails?.includes(user?.email);
    const isMember = group.member_emails?.includes(user?.email);
    const pendingRequests = group.join_requests?.length || 0;

    return (
      <Card className="border-none shadow-lg hover:shadow-xl transition-all overflow-hidden">
        <div className={`h-2 bg-gradient-to-r ${categoryColors[group.category] || categoryColors.general}`} />
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className={`w-10 h-10 bg-gradient-to-br ${categoryColors[group.category]} rounded-xl flex items-center justify-center`}>
                <Users className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-foreground">{group.name}</h3>
                <Badge variant="secondary" className="text-sm">
                  {t.categories[group.category]}
                </Badge>
              </div>
            </div>
            {group.is_invite_only ? (
              <Lock className="w-4 h-4 text-muted-foreground" />
            ) : (
              <Unlock className="w-4 h-4 text-green-500" />
            )}
          </div>

          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{group.description}</p>

          <div className="flex items-center gap-3 text-sm text-muted-foreground mb-4">
            <div className="flex items-center gap-1">
              <Users className="w-3 h-3" />
              <span>{group.member_emails?.length || 0}/{group.max_members} {t.members}</span>
            </div>
            {isCreator && (
              <Badge className="bg-yellow-100 text-yellow-800 text-sm">
                <Crown className="w-3 h-3 mr-1" />
                Créateur
              </Badge>
            )}
            {isModerator && !isCreator && (
              <Badge className="bg-purple-100 text-purple-800 text-sm">
                <Shield className="w-3 h-3 mr-1" />
                Mod
              </Badge>
            )}
          </div>

          {isCreator && pendingRequests > 0 && (
            <div className="mb-3 p-2 bg-orange-50 rounded-lg">
              <p className="text-sm text-orange-700 font-medium mb-2">
                {pendingRequests} {t.pendingRequests}
              </p>
              <div className="space-y-2">
                {group.join_requests?.slice(0, 3).map((req) => (
                  <div key={req.email} className="flex items-center justify-between bg-card p-2 rounded-lg">
                    <span className="text-sm font-medium">{req.display_name}</span>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0 text-green-600 hover:bg-green-50"
                        onClick={() => handleRequestMutation.mutate({ groupId: group.id, group, requestEmail: req.email, approve: true })}
                      >
                        <Check className="w-3 h-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0 text-red-600 hover:bg-red-50"
                        onClick={() => handleRequestMutation.mutate({ groupId: group.id, group, requestEmail: req.email, approve: false })}
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {showActions && (
            <div className="flex gap-2">
              {isMember ? (
                <>
                  <Button
                    onClick={() => onSelectGroup?.(group)}
                    className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                    size="sm"
                  >
                    <MessageCircle className="w-4 h-4 mr-1" />
                    {t.enterGroup}
                  </Button>
                  {!isCreator && (
                    <Button
                      onClick={() => leaveGroupMutation.mutate({ groupId: group.id, group })}
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="w-4 h-4" />
                    </Button>
                  )}
                </>
              ) : hasRequestedJoin(group) ? (
                <Button disabled className="flex-1" size="sm" variant="outline">
                  {t.requestSent}
                </Button>
              ) : (
                <Button
                  onClick={() => joinGroupMutation.mutate({ groupId: group.id, group })}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                  size="sm"
                >
                  <UserPlus className="w-4 h-4 mr-1" />
                  {group.is_invite_only ? t.requestToJoin : t.join}
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Lock className="w-6 h-6 text-purple-500" />
            {t.title}
          </h2>
          <p className="text-sm text-muted-foreground">{t.subtitle}</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative"
          >
            <Bell className="w-4 h-4" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-sm rounded-full flex items-center justify-center">
                {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
              </span>
            )}
          </Button>
          <Button
            onClick={() => setShowCreateModal(true)}
            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            {t.createGroup}
          </Button>
        </div>
      </div>

      {showNotifications ? (
        <GroupNotifications user={user} language={language} />
      ) : (
        <>
          <div className="flex gap-2 mb-4">
            <Button
              variant={activeTab === "myGroups" ? "default" : "outline"}
              onClick={() => setActiveTab("myGroups")}
              size="sm"
            >
              {t.myGroups} ({myGroups.length})
            </Button>
            <Button
              variant={activeTab === "discover" ? "default" : "outline"}
              onClick={() => setActiveTab("discover")}
              size="sm"
            >
              {t.discover} ({discoverGroups.length})
            </Button>
          </div>

          {/* Search and Filters for Discover Tab */}
          {activeTab === "discover" && (
            <Card className="border-none shadow-md mb-4">
              <CardContent className="p-4">
                <div className="flex flex-col gap-3">
                  {/* Search Bar */}
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t.search}
                      className="pl-10"
                    />
                  </div>

                  {/* Filter Toggle */}
                  <div className="flex items-center justify-between">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowFilters(!showFilters)}
                      className="text-muted-foreground"
                    >
                      <Filter className="w-4 h-4 mr-2" />
                      {t.filters}
                    </Button>
                    
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">{t.sortBy}:</span>
                      <MobileSelect
                        value={sortBy}
                        onValueChange={setSortBy}
                        placeholder={t.sortBy}
                        className="w-[140px] h-8 text-sm"
                        options={[
                          {
                            value: "recommended",
                            label: (
                              <span className="flex items-center gap-1">
                                <Sparkles className="w-3 h-3" />
                                {t.recommended}
                              </span>
                            ),
                          },
                          {
                            value: "popular",
                            label: (
                              <span className="flex items-center gap-1">
                                <TrendingUp className="w-3 h-3" />
                                {t.mostPopular}
                              </span>
                            ),
                          },
                          {
                            value: "newest",
                            label: (
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {t.newest}
                              </span>
                            ),
                          },
                          {
                            value: "active",
                            label: (
                              <span className="flex items-center gap-1">
                                <Users className="w-3 h-3" />
                                {t.mostActive}
                              </span>
                            ),
                          },
                        ]}
                      />
                    </div>
                  </div>

                  {/* Category Filters */}
                  {showFilters && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="flex flex-wrap gap-2 pt-2 border-t"
                    >
                      <Button
                        variant={categoryFilter === "all" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCategoryFilter("all")}
                        className="text-sm"
                      >
                        {t.allCategories}
                      </Button>
                      {Object.entries(t.categories).map(([key, label]) => (
                        <Button
                          key={key}
                          variant={categoryFilter === key ? "default" : "outline"}
                          size="sm"
                          onClick={() => setCategoryFilter(key)}
                          className="text-sm"
                        >
                          {label}
                        </Button>
                      ))}
                    </motion.div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recommended Section */}
          {activeTab === "discover" && recommendedGroups.length > 0 && sortBy !== "recommended" && (
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <Star className="w-5 h-5 text-yellow-500" />
                <h3 className="font-bold text-foreground">{t.forYou}</h3>
                <Badge variant="secondary" className="text-sm">{t.similarToYours}</Badge>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {recommendedGroups.map((group) => (
                  <motion.div
                    key={`rec-${group.id}`}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                  >
                    <GroupCard group={group} />
                  </motion.div>
                ))}
              </div>
            </div>
          )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence>
          {(activeTab === "myGroups" ? myGroups : discoverGroups).map((group, idx) => (
            <motion.div
              key={group.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: idx * 0.05 }}
            >
              <GroupCard group={group} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

          {(activeTab === "myGroups" ? myGroups : discoverGroups).length === 0 && (
            <Card className="border-none shadow-lg">
              <CardContent className="p-12 text-center">
                <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-2">
                  {activeTab === "discover" && (searchQuery || categoryFilter !== "all") 
                    ? t.noResults 
                    : t.noGroups}
                </p>
                {activeTab === "discover" && (searchQuery || categoryFilter !== "all") ? (
                  <Button
                    variant="outline"
                    onClick={() => { setSearchQuery(""); setCategoryFilter("all"); }}
                  >
                    {t.tryDifferent}
                  </Button>
                ) : (
                  <Button
                    onClick={() => setShowCreateModal(true)}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                  >
                    {t.createFirst}
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Create Group Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="max-w-lg w-full"
          >
            <Card className="border-none shadow-2xl">
              <CardHeader>
                <CardTitle>{t.createGroup}</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={(e) => { e.preventDefault(); createGroupMutation.mutate(newGroup); }} className="space-y-4">
                  <Input
                    value={newGroup.name}
                    onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })}
                    placeholder={t.groupName}
                    required
                  />
                  <Textarea
                    value={newGroup.description}
                    onChange={(e) => setNewGroup({ ...newGroup, description: e.target.value })}
                    placeholder={t.groupDescription}
                    className="min-h-[100px]"
                    required
                  />
                  <MobileSelect
                    value={newGroup.category}
                    onValueChange={(value) => setNewGroup({ ...newGroup, category: value })}
                    options={Object.entries(t.categories).map(([key, value]) => ({ value: key, label: value }))}
                    className="w-full"
                  />
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <label className="text-sm text-muted-foreground mb-1 block">{t.maxMembers}</label>
                      <Input
                        type="number"
                        value={newGroup.max_members}
                        onChange={(e) => setNewGroup({ ...newGroup, max_members: parseInt(e.target.value) || 20 })}
                        min={2}
                        max={100}
                      />
                    </div>
                    <div className="flex items-center gap-2 pt-6">
                      <input
                        type="checkbox"
                        id="inviteOnly"
                        checked={newGroup.is_invite_only}
                        onChange={(e) => setNewGroup({ ...newGroup, is_invite_only: e.target.checked })}
                      />
                      <label htmlFor="inviteOnly" className="text-sm">{t.inviteOnly}</label>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Button type="button" variant="outline" onClick={() => setShowCreateModal(false)} className="flex-1">
                      {t.cancel}
                    </Button>
                    <Button
                      type="submit"
                      disabled={createGroupMutation.isPending}
                      className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white"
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
    </div>
  );
}