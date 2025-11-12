import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  MessageSquare, 
  Plus, 
  Search, 
  TrendingUp, 
  Clock,
  MessageCircle,
  Heart,
  Pin,
  Lock,
  Eye
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: {
    title: "Forums de Discussion",
    subtitle: "Discussions par thématiques",
    newTopic: "Nouveau sujet",
    search: "Rechercher...",
    all: "Tout",
    trending: "Tendances",
    recent: "Récents",
    noDiscussions: "Aucune discussion",
    startFirst: "Lancez la première discussion",
    replies: "réponses",
    views: "vues",
    lastActivity: "Dernière activité",
    createTopic: "Créer un sujet",
    topicTitle: "Titre du sujet",
    topicContent: "Contenu",
    category: "Catégorie",
    post: "Publier",
    cancel: "Annuler",
    categories: {
      anxiety: "Anxiété",
      depression: "Dépression",
      stress: "Gestion du stress",
      relationships: "Relations",
      work: "Travail",
      trauma: "Trauma",
      self_care: "Bien-être",
      success_stories: "Réussites",
      questions: "Questions",
      general: "Général"
    }
  },
  en: {
    title: "Discussion Boards",
    subtitle: "Topic-based discussions",
    newTopic: "New topic",
    search: "Search...",
    all: "All",
    trending: "Trending",
    recent: "Recent",
    noDiscussions: "No discussions",
    startFirst: "Start the first discussion",
    replies: "replies",
    views: "views",
    lastActivity: "Last activity",
    createTopic: "Create topic",
    topicTitle: "Topic title",
    topicContent: "Content",
    category: "Category",
    post: "Post",
    cancel: "Cancel",
    categories: {
      anxiety: "Anxiety",
      depression: "Depression",
      stress: "Stress management",
      relationships: "Relationships",
      work: "Work",
      trauma: "Trauma",
      self_care: "Self-care",
      success_stories: "Success stories",
      questions: "Questions",
      general: "General"
    }
  }
};

const categoryColors = {
  anxiety: "bg-blue-500",
  depression: "bg-purple-500",
  stress: "bg-red-500",
  relationships: "bg-pink-500",
  work: "bg-orange-500",
  trauma: "bg-indigo-500",
  self_care: "bg-green-500",
  success_stories: "bg-yellow-500",
  questions: "bg-cyan-500",
  general: "bg-gray-500"
};

export default function DiscussionBoards({ language = "fr", user }) {
  const [showNewTopic, setShowNewTopic] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [newTopic, setNewTopic] = useState({
    title: "",
    content: "",
    category: "general"
  });

  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const { data: posts } = useQuery({
    queryKey: ['forumPosts'],
    queryFn: () => base44.entities.ForumPost.list('-created_date'),
    initialData: [],
  });

  const createPostMutation = useMutation({
    mutationFn: (data) => base44.entities.ForumPost.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forumPosts'] });
      setShowNewTopic(false);
      setNewTopic({ title: "", content: "", category: "general" });
    },
  });

  const handleCreateTopic = (e) => {
    e.preventDefault();
    createPostMutation.mutate({
      ...newTopic,
      author_display_name: user?.full_name || "Anonyme",
      is_anonymous: false,
      status: "published"
    });
  };

  const filteredPosts = posts.filter(post => {
    const matchesCategory = selectedCategory === "all" || post.category === selectedCategory;
    const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         post.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch && post.status === 'published';
  });

  const trendingPosts = [...filteredPosts].sort((a, b) => 
    (b.likes + b.comment_count * 2) - (a.likes + a.comment_count * 2)
  ).slice(0, 5);

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900">{t.title}</h2>
          <p className="text-sm md:text-base text-gray-600">{t.subtitle}</p>
        </div>
        <Button
          onClick={() => setShowNewTopic(true)}
          className="bg-gradient-to-r from-purple-500 to-pink-500 text-white w-full md:w-auto"
        >
          <Plus className="w-4 h-4 mr-2" />
          {t.newTopic}
        </Button>
      </div>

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
                {t.all}
              </Button>
              {Object.keys(t.categories).map((cat) => (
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

      {/* Discussion List */}
      <div className="space-y-3">
        {filteredPosts.length > 0 ? (
          filteredPosts.map((post, idx) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Card 
                className="border-none shadow-lg hover:shadow-xl transition-shadow cursor-pointer active:scale-[0.99]"
                onClick={() => window.location.href = '/Community'}
              >
                <CardContent className="p-4 md:p-6">
                  <div className="flex gap-3 md:gap-4">
                    <div className={`w-1 md:w-2 ${categoryColors[post.category]} rounded-full flex-shrink-0`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <Badge className={`${categoryColors[post.category]} text-white text-xs`}>
                              {t.categories[post.category]}
                            </Badge>
                            {post.is_pinned && (
                              <Badge className="bg-yellow-100 text-yellow-800 text-xs">
                                <Pin className="w-2 h-2 md:w-3 md:h-3 mr-1" />
                              </Badge>
                            )}
                            {post.is_locked && (
                              <Badge className="bg-gray-100 text-gray-800 text-xs">
                                <Lock className="w-2 h-2 md:w-3 md:h-3 mr-1" />
                              </Badge>
                            )}
                          </div>
                          <h3 className="font-bold text-base md:text-lg text-gray-900 truncate md:line-clamp-2">
                            {post.title}
                          </h3>
                        </div>
                      </div>
                      <p className="text-xs md:text-sm text-gray-600 line-clamp-2 mb-3">
                        {post.content}
                      </p>
                      <div className="flex items-center gap-3 md:gap-4 text-xs md:text-sm text-gray-500">
                        <span className="truncate">{post.author_display_name}</span>
                        <span>•</span>
                        <span>{format(new Date(post.created_date), "d MMM", { locale })}</span>
                        <span>•</span>
                        <div className="flex items-center gap-1">
                          <Heart className="w-3 h-3 md:w-4 md:h-4" />
                          {post.likes || 0}
                        </div>
                        <div className="flex items-center gap-1">
                          <MessageCircle className="w-3 h-3 md:w-4 md:h-4" />
                          {post.comment_count || 0}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        ) : (
          <Card className="border-none shadow-lg">
            <CardContent className="p-8 md:p-12 text-center">
              <MessageSquare className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-3 md:mb-4" />
              <p className="text-sm md:text-base text-gray-400 mb-4">{t.noDiscussions}</p>
              <Button
                onClick={() => setShowNewTopic(true)}
                className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm"
              >
                {t.startFirst}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* New Topic Modal */}
      {showNewTopic && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setShowNewTopic(false)}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            className="max-w-2xl w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <Card className="border-none shadow-2xl">
              <CardHeader>
                <CardTitle className="text-lg md:text-xl">{t.createTopic}</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateTopic} className="space-y-4">
                  <Input
                    value={newTopic.title}
                    onChange={(e) => setNewTopic({ ...newTopic, title: e.target.value })}
                    placeholder={t.topicTitle}
                    required
                    className="text-sm md:text-base"
                  />
                  <Textarea
                    value={newTopic.content}
                    onChange={(e) => setNewTopic({ ...newTopic, content: e.target.value })}
                    placeholder={t.topicContent}
                    className="min-h-[150px] md:min-h-[200px] text-sm md:text-base"
                    required
                  />
                  <select
                    value={newTopic.category}
                    onChange={(e) => setNewTopic({ ...newTopic, category: e.target.value })}
                    className="w-full p-2 border rounded-lg text-sm md:text-base"
                  >
                    {Object.entries(t.categories).map(([key, value]) => (
                      <option key={key} value={key}>{value}</option>
                    ))}
                  </select>
                  <div className="flex gap-3">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setShowNewTopic(false)} 
                      className="flex-1"
                    >
                      {t.cancel}
                    </Button>
                    <Button
                      type="submit"
                      disabled={createPostMutation.isPending}
                      className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                    >
                      {t.post}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}