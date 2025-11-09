import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { 
  MessageCircle, 
  Plus, 
  Heart, 
  MessageSquare, 
  Pin, 
  Lock,
  ThumbsUp,
  Send,
  Filter
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: {
    title: "Forum Communautaire",
    subtitle: "Partagez, soutenez, apprenez ensemble",
    newPost: "Nouvelle discussion",
    filter: "Filtrer",
    all: "Tout",
    postTitle: "Titre",
    postContent: "Contenu",
    category: "Catégorie",
    tags: "Tags (séparés par des virgules)",
    anonymous: "Publier anonymement",
    publish: "Publier",
    cancel: "Annuler",
    likes: "J'aime",
    comments: "Commentaires",
    reply: "Répondre",
    addComment: "Ajouter un commentaire",
    pinned: "Épinglé",
    locked: "Verrouillé",
    categories: {
      anxiety: "Anxiété",
      depression: "Dépression",
      stress: "Stress",
      relationships: "Relations",
      work: "Travail",
      trauma: "Trauma",
      self_care: "Bien-être",
      success_stories: "Réussites",
      questions: "Questions",
      general: "Général"
    },
    noPosts: "Aucune discussion pour le moment",
    startDiscussion: "Commencez une discussion"
  },
  en: {
    title: "Community Forum",
    subtitle: "Share, support, learn together",
    newPost: "New Discussion",
    filter: "Filter",
    all: "All",
    postTitle: "Title",
    postContent: "Content",
    category: "Category",
    tags: "Tags (comma separated)",
    anonymous: "Post anonymously",
    publish: "Publish",
    cancel: "Cancel",
    likes: "Likes",
    comments: "Comments",
    reply: "Reply",
    addComment: "Add a comment",
    pinned: "Pinned",
    locked: "Locked",
    categories: {
      anxiety: "Anxiety",
      depression: "Depression",
      stress: "Stress",
      relationships: "Relationships",
      work: "Work",
      trauma: "Trauma",
      self_care: "Self Care",
      success_stories: "Success Stories",
      questions: "Questions",
      general: "General"
    },
    noPosts: "No discussions yet",
    startDiscussion: "Start a discussion"
  }
};

const categoryColors = {
  anxiety: "bg-blue-100 text-blue-800",
  depression: "bg-purple-100 text-purple-800",
  stress: "bg-red-100 text-red-800",
  relationships: "bg-pink-100 text-pink-800",
  work: "bg-orange-100 text-orange-800",
  trauma: "bg-indigo-100 text-indigo-800",
  self_care: "bg-green-100 text-green-800",
  success_stories: "bg-yellow-100 text-yellow-800",
  questions: "bg-cyan-100 text-cyan-800",
  general: "bg-gray-100 text-gray-800"
};

export default function Community() {
  const [language, setLanguage] = useState("fr");
  const [showNewPost, setShowNewPost] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedPost, setSelectedPost] = useState(null);
  const [newPost, setNewPost] = useState({
    title: "",
    content: "",
    category: "general",
    tags: "",
    is_anonymous: true
  });
  const [commentText, setCommentText] = useState("");

  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  const { data: posts } = useQuery({
    queryKey: ['forumPosts'],
    queryFn: () => base44.entities.ForumPost.list('-created_date'),
    initialData: [],
  });

  const { data: comments } = useQuery({
    queryKey: ['forumComments', selectedPost?.id],
    queryFn: () => selectedPost ? base44.entities.ForumComment.filter({ post_id: selectedPost.id }) : [],
    enabled: !!selectedPost,
    initialData: [],
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const createPostMutation = useMutation({
    mutationFn: (data) => base44.entities.ForumPost.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forumPosts'] });
      setShowNewPost(false);
      setNewPost({ title: "", content: "", category: "general", tags: "", is_anonymous: true });
    },
  });

  const createCommentMutation = useMutation({
    mutationFn: (data) => base44.entities.ForumComment.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forumComments'] });
      setCommentText("");
    },
  });

  const likePostMutation = useMutation({
    mutationFn: ({ id, currentLikes }) => 
      base44.entities.ForumPost.update(id, { likes: currentLikes + 1 }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forumPosts'] });
    },
  });

  const handleSubmitPost = (e) => {
    e.preventDefault();
    const tagsArray = newPost.tags.split(',').map(tag => tag.trim()).filter(tag => tag);
    
    createPostMutation.mutate({
      ...newPost,
      tags: tagsArray,
      author_display_name: newPost.is_anonymous ? "Anonyme" : "User",
      status: "published"
    });
  };

  const handleSubmitComment = (e) => {
    e.preventDefault();
    if (!commentText.trim() || !selectedPost) return;

    createCommentMutation.mutate({
      post_id: selectedPost.id,
      content: commentText,
      author_display_name: "Anonyme",
      is_anonymous: true,
      status: "published"
    });
  };

  const filteredPosts = selectedCategory === "all" 
    ? posts 
    : posts.filter(post => post.category === selectedCategory);

  if (selectedPost) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-indigo-50 p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <Button
            variant="ghost"
            onClick={() => setSelectedPost(null)}
            className="mb-6"
          >
            ← Retour
          </Button>

          <Card className="border-none shadow-xl mb-6">
            <CardContent className="p-8">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-3">
                    <Badge className={categoryColors[selectedPost.category]}>
                      {t.categories[selectedPost.category]}
                    </Badge>
                    {selectedPost.is_pinned && (
                      <Badge variant="outline" className="flex items-center gap-1">
                        <Pin className="w-3 h-3" />
                        {t.pinned}
                      </Badge>
                    )}
                  </div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    {selectedPost.title}
                  </h1>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <span>{selectedPost.author_display_name}</span>
                    <span>•</span>
                    <span>{format(new Date(selectedPost.created_date), "dd MMM yyyy", { locale })}</span>
                  </div>
                </div>
              </div>

              <p className="text-gray-700 leading-relaxed whitespace-pre-line mb-6">
                {selectedPost.content}
              </p>

              {selectedPost.tags && selectedPost.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {selectedPost.tags.map((tag, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      #{tag}
                    </Badge>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-4 pt-4 border-t">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => likePostMutation.mutate({ 
                    id: selectedPost.id, 
                    currentLikes: selectedPost.likes 
                  })}
                  className="flex items-center gap-2"
                >
                  <Heart className="w-4 h-4" />
                  {selectedPost.likes}
                </Button>
                <div className="flex items-center gap-2 text-gray-600">
                  <MessageSquare className="w-4 h-4" />
                  {comments.length} {t.comments}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl mb-6">
            <CardHeader>
              <CardTitle>{t.addComment}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitComment} className="space-y-4">
                <Textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Partagez votre pensée..."
                  className="min-h-[100px]"
                  disabled={selectedPost.is_locked}
                />
                <Button
                  type="submit"
                  disabled={!commentText.trim() || selectedPost.is_locked}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                >
                  <Send className="w-4 h-4 mr-2" />
                  {t.reply}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-4">
            {comments.map((comment, index) => (
              <motion.div
                key={comment.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="border-none shadow-md">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center text-white font-semibold flex-shrink-0">
                        {comment.author_display_name.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-semibold text-gray-900">
                            {comment.author_display_name}
                          </span>
                          <span className="text-sm text-gray-500">
                            {format(new Date(comment.created_date), "dd MMM yyyy", { locale })}
                          </span>
                        </div>
                        <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                          {comment.content}
                        </p>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="mt-2 text-gray-600"
                        >
                          <ThumbsUp className="w-3 h-3 mr-1" />
                          {comment.likes || 0}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-indigo-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <MessageCircle className="w-10 h-10 text-purple-500" />
            {t.title}
          </h1>
          <p className="text-lg text-gray-600">{t.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3 space-y-6">
            <Card className="border-none shadow-xl">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex gap-2 flex-wrap">
                    <Button
                      variant={selectedCategory === "all" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedCategory("all")}
                    >
                      {t.all}
                    </Button>
                    {Object.keys(t.categories).map((cat) => (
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
                  <Button
                    onClick={() => setShowNewPost(true)}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    {t.newPost}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <AnimatePresence>
              {filteredPosts.length > 0 ? (
                filteredPosts.map((post, index) => (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card 
                      className="border-none shadow-xl hover:shadow-2xl transition-shadow cursor-pointer"
                      onClick={() => setSelectedPost(post)}
                    >
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                            {post.author_display_name.charAt(0)}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <Badge className={categoryColors[post.category]}>
                                    {t.categories[post.category]}
                                  </Badge>
                                  {post.is_pinned && (
                                    <Badge variant="outline" className="flex items-center gap-1">
                                      <Pin className="w-3 h-3" />
                                    </Badge>
                                  )}
                                </div>
                                <h3 className="font-bold text-lg text-gray-900">
                                  {post.title}
                                </h3>
                              </div>
                            </div>
                            <p className="text-gray-600 mb-3 line-clamp-2">
                              {post.content}
                            </p>
                            <div className="flex items-center gap-4 text-sm text-gray-600">
                              <span>{post.author_display_name}</span>
                              <span>•</span>
                              <span>{format(new Date(post.created_date), "dd MMM", { locale })}</span>
                              <span>•</span>
                              <div className="flex items-center gap-1">
                                <Heart className="w-4 h-4" />
                                {post.likes}
                              </div>
                              <div className="flex items-center gap-1">
                                <MessageSquare className="w-4 h-4" />
                                {post.comment_count}
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              ) : (
                <Card className="border-none shadow-xl">
                  <CardContent className="p-12 text-center">
                    <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-400 text-lg mb-4">{t.noPosts}</p>
                    <Button
                      onClick={() => setShowNewPost(true)}
                      className="bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                    >
                      {t.startDiscussion}
                    </Button>
                  </CardContent>
                </Card>
              )}
            </AnimatePresence>
          </div>

          <div>
            <Card className="border-none shadow-xl sticky top-8">
              <CardHeader>
                <CardTitle className="text-lg">Règles de la communauté</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-gray-600">
                <p>• Soyez respectueux et bienveillant</p>
                <p>• Gardez les discussions constructives</p>
                <p>• Protégez votre anonymat</p>
                <p>• Signalez tout contenu inapproprié</p>
                <p>• Soutenez-vous mutuellement</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {showNewPost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="max-w-2xl w-full"
            >
              <Card className="border-none shadow-2xl">
                <CardHeader>
                  <CardTitle>{t.newPost}</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmitPost} className="space-y-4">
                    <div>
                      <Input
                        value={newPost.title}
                        onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                        placeholder={t.postTitle}
                        required
                      />
                    </div>
                    <div>
                      <Textarea
                        value={newPost.content}
                        onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                        placeholder={t.postContent}
                        className="min-h-[200px]"
                        required
                      />
                    </div>
                    <div>
                      <select
                        value={newPost.category}
                        onChange={(e) => setNewPost({ ...newPost, category: e.target.value })}
                        className="w-full p-2 border border-gray-300 rounded-lg"
                      >
                        {Object.entries(t.categories).map(([key, value]) => (
                          <option key={key} value={key}>{value}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <Input
                        value={newPost.tags}
                        onChange={(e) => setNewPost({ ...newPost, tags: e.target.value })}
                        placeholder={t.tags}
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={newPost.is_anonymous}
                        onChange={(e) => setNewPost({ ...newPost, is_anonymous: e.target.checked })}
                        id="anonymous"
                      />
                      <label htmlFor="anonymous" className="text-sm text-gray-700">
                        {t.anonymous}
                      </label>
                    </div>
                    <div className="flex gap-3">
                      <Button type="button" variant="outline" onClick={() => setShowNewPost(false)} className="flex-1">
                        {t.cancel}
                      </Button>
                      <Button
                        type="submit"
                        disabled={createPostMutation.isPending}
                        className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                      >
                        {t.publish}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
}