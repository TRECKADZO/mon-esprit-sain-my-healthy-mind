
import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  MessageSquare, 
  Plus, 
  Eye, 
  ThumbsUp, 
  Pin,
  Lock,
  TrendingUp,
  Send,
  Search
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Forum Professionnel",
    subtitle: "Échangez avec vos pairs sur des sujets professionnels",
    newDiscussion: "Nouvelle discussion",
    search: "Rechercher...",
    all: "Toutes",
    popular: "Populaires",
    recent: "Récentes",
    myDiscussions: "Mes discussions",
    createTitle: "Créer une discussion",
    discussionTitle: "Titre",
    category: "Catégorie",
    content: "Contenu",
    tags: "Tags",
    publish: "Publier",
    cancel: "Annuler",
    replies: "réponses",
    views: "vues",
    helpful: "utile",
    pinned: "Épinglé",
    locked: "Verrouillé",
    reply: "Répondre",
    noDiscussions: "Aucune discussion",
    categories: {
      best_practices: "Bonnes pratiques",
      case_consultation: "Consultation de cas",
      research: "Recherche",
      ethics: "Éthique",
      technology: "Technologie",
      professional_development: "Développement professionnel",
      regulations: "Réglementation",
      general: "Général"
    }
  },
  en: {
    title: "Professional Forum",
    subtitle: "Exchange with peers on professional topics",
    newDiscussion: "New discussion",
    search: "Search...",
    all: "All",
    popular: "Popular",
    recent: "Recent",
    myDiscussions: "My discussions",
    createTitle: "Create discussion",
    discussionTitle: "Title",
    category: "Category",
    content: "Content",
    tags: "Tags",
    publish: "Publish",
    cancel: "Cancel",
    replies: "replies",
    views: "views",
    helpful: "helpful",
    pinned: "Pinned",
    locked: "Locked",
    reply: "Reply",
    noDiscussions: "No discussions",
    categories: {
      best_practices: "Best practices",
      case_consultation: "Case consultation",
      research: "Research",
      ethics: "Ethics",
      technology: "Technology",
      professional_development: "Professional development",
      regulations: "Regulations",
      general: "General"
    }
  }
};

const categoryColors = {
  best_practices: "bg-blue-100 text-blue-800",
  case_consultation: "bg-purple-100 text-purple-800",
  research: "bg-green-100 text-green-800",
  ethics: "bg-red-100 text-red-800",
  technology: "bg-cyan-100 text-cyan-800",
  professional_development: "bg-orange-100 text-orange-800",
  regulations: "bg-gray-100 text-gray-800",
  general: "bg-pink-100 text-pink-800"
};

export default function SpecialistForum({ language = "fr", user }) {
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [formData, setFormData] = useState({
    title: "",
    category: "",
    content: "",
    tags: []
  });
  const [newTag, setNewTag] = useState("");
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const { data: discussions } = useQuery({
    queryKey: ['discussions'],
    queryFn: () => base44.entities.SpecialistDiscussion.list('-last_activity'),
    initialData: [],
  });

  const createDiscussionMutation = useMutation({
    mutationFn: async (data) => {
      return await base44.entities.SpecialistDiscussion.create({
        ...data,
        author_name: user?.full_name,
        author_profession: user?.profession_type,
        reply_count: 0,
        view_count: 0,
        helpful_votes: 0,
        last_activity: new Date().toISOString()
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['discussions'] });
      setShowForm(false);
      setFormData({ title: "", category: "", content: "", tags: [] });
    },
  });

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }));
      setNewTag("");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    createDiscussionMutation.mutate(formData);
  };

  const filteredDiscussions = discussions.filter(disc => {
    const matchesSearch = searchQuery === "" ||
      disc.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      disc.content?.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (filter === "all") return matchesSearch;
    if (filter === "popular") return matchesSearch && disc.reply_count >= 5;
    if (filter === "recent") return matchesSearch;
    if (filter === "mine") return matchesSearch && disc.created_by === user?.email;
    
    return matchesSearch;
  });

  const pinnedDiscussions = filteredDiscussions.filter(d => d.is_pinned);
  const regularDiscussions = filteredDiscussions.filter(d => !d.is_pinned);

  if (showForm) {
    return (
      <Card className="border-none shadow-2xl">
        <CardHeader>
          <CardTitle className="text-2xl">{t.createTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>{t.discussionTitle} *</Label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                placeholder="Approches innovantes pour l'anxiété résistante..."
                required
              />
            </div>

            <div>
              <Label>{t.category} *</Label>
              <Select 
                value={formData.category}
                onValueChange={(value) => setFormData({...formData, category: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t.category} />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(t.categories).map(key => (
                    <SelectItem key={key} value={key}>
                      {t.categories[key]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>{t.content} *</Label>
              <Textarea
                value={formData.content}
                onChange={(e) => setFormData({...formData, content: e.target.value})}
                placeholder="Partagez votre question ou observation..."
                rows={6}
                required
              />
            </div>

            <div>
              <Label>{t.tags}</Label>
              <div className="flex gap-2 mb-2">
                <Input
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  placeholder="TCC, anxiété, thérapie..."
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                />
                <Button type="button" onClick={addTag}>+</Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.tags.map((tag, idx) => (
                  <Badge key={idx} className="bg-blue-100 text-blue-800 cursor-pointer"
                    onClick={() => setFormData({...formData, tags: formData.tags.filter((_, i) => i !== idx)})}>
                    {tag} ×
                  </Badge>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="flex-1">
                {t.cancel}
              </Button>
              <Button type="submit" disabled={createDiscussionMutation.isPending} className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                <Send className="w-4 h-4 mr-2" />
                {t.publish}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t.title}</h2>
          <p className="text-gray-600">{t.subtitle}</p>
        </div>
        <Button
          onClick={() => setShowForm(true)}
          className="bg-gradient-to-r from-blue-500 to-purple-500 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          {t.newDiscussion}
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.search}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant={filter === "all" ? "default" : "outline"} onClick={() => setFilter("all")} size="sm">
            {t.all}
          </Button>
          <Button variant={filter === "popular" ? "default" : "outline"} onClick={() => setFilter("popular")} size="sm">
            <TrendingUp className="w-4 h-4 mr-1" />
            {t.popular}
          </Button>
          <Button variant={filter === "recent" ? "default" : "outline"} onClick={() => setFilter("recent")} size="sm">
            {t.recent}
          </Button>
          <Button variant={filter === "mine" ? "default" : "outline"} onClick={() => setFilter("mine")} size="sm">
            {t.myDiscussions}
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {pinnedDiscussions.map((disc, idx) => (
          <DiscussionCard key={disc.id} discussion={disc} isPinned language={language} locale={locale} t={t} />
        ))}
        
        {regularDiscussions.map((disc, idx) => (
          <DiscussionCard key={disc.id} discussion={disc} language={language} locale={locale} t={t} delay={idx * 0.05} />
        ))}

        {filteredDiscussions.length === 0 && (
          <Card className="border-none shadow-xl">
            <CardContent className="p-12 text-center">
              <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-400">{t.noDiscussions}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

function DiscussionCard({ discussion, isPinned, language, locale, t, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
    >
      <Card className={`border-none shadow-lg hover:shadow-xl transition-all ${isPinned ? 'border-l-4 border-yellow-500' : ''}`}>
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold text-lg">
                {discussion.author_name?.[0]?.toUpperCase()}
              </span>
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    {isPinned && (
                      <Badge className="bg-yellow-500 text-white">
                        <Pin className="w-3 h-3 mr-1" />
                        {t.pinned}
                      </Badge>
                    )}
                    {discussion.is_locked && (
                      <Badge className="bg-gray-500 text-white">
                        <Lock className="w-3 h-3 mr-1" />
                        {t.locked}
                      </Badge>
                    )}
                  </div>
                  <h3 className="font-bold text-lg text-gray-900 mb-1">
                    {discussion.title}
                  </h3>
                  <p className="text-sm text-gray-600 mb-2">
                    {discussion.author_name} • {discussion.author_profession}
                  </p>
                </div>
                <Badge className={categoryColors[discussion.category]}>
                  {t.categories[discussion.category]}
                </Badge>
              </div>

              <p className="text-gray-700 mb-3 line-clamp-2">
                {discussion.content}
              </p>

              {discussion.tags && discussion.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {discussion.tags.map((tag, i) => (
                    <span key={i} className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <span className="flex items-center gap-1">
                    <MessageSquare className="w-4 h-4" />
                    {discussion.reply_count} {t.replies}
                  </span>
                  <span className="flex items-center gap-1">
                    <Eye className="w-4 h-4" />
                    {discussion.view_count} {t.views}
                  </span>
                  <span className="flex items-center gap-1">
                    <ThumbsUp className="w-4 h-4" />
                    {discussion.helpful_votes} {t.helpful}
                  </span>
                </div>
                
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-500">
                    {discussion.last_activity && formatDistanceToNow(new Date(discussion.last_activity), { locale, addSuffix: true })}
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => window.location.href = `/Collaboration?discussionId=${discussion.id}`}
                  >
                    {t.reply}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
