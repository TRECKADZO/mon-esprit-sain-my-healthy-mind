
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
  Filter,
  ArrowLeft // Added ArrowLeft
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";

// New imports for moderation and reporting
import ModerationTools from "../components/community/ModerationTools";
import ReportDialog from "../components/community/ReportDialog";
import ModerationQueue from "../components/community/ModerationQueue";
import { analyzeContent } from "../components/community/ContentFilter";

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
    startDiscussion: "Commencez une discussion",
    // New translations
    back: "Retour",
    writeComment: "Écrire un commentaire...",
    posting: "Publication...",
    postComment: "Commenter",
    analyzing: "Analyse...",
    commentsLocked: "Les commentaires sont verrouillés pour cette discussion."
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
    startDiscussion: "Start a discussion",
    // New translations
    back: "Back",
    writeComment: "Write a comment...",
    posting: "Posting...",
    postComment: "Comment",
    analyzing: "Analyzing...",
    commentsLocked: "Comments are locked for this discussion."
  }
};

const categoryColors = {
  anxiety: "bg-blue-600 text-white", // Updated for white text
  depression: "bg-purple-600 text-white", // Updated for white text
  stress: "bg-red-600 text-white", // Updated for white text
  relationships: "bg-pink-600 text-white", // Updated for white text
  work: "bg-orange-600 text-white", // Updated for white text
  trauma: "bg-indigo-600 text-white", // Updated for white text
  self_care: "bg-green-600 text-white", // Updated for white text
  success_stories: "bg-yellow-600 text-white", // Updated for white text
  questions: "bg-cyan-600 text-white", // Updated for white text
  general: "bg-gray-600 text-white" // Updated for white text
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
  const [user, setUser] = useState(null); // New state for user
  const [isAnalyzing, setIsAnalyzing] = useState(false); // New state for content analysis

  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  // New useEffect to load user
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
    mutationFn: async (data) => { // Made async
      setIsAnalyzing(true);
      const analysis = await analyzeContent(data.content, language);
      setIsAnalyzing(false);

      if (analysis.requiresReview) {
        data.status = "under_review";
      }

      return base44.entities.ForumPost.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forumPosts'] });
      setShowNewPost(false);
      setNewPost({ title: "", content: "", category: "general", tags: "", is_anonymous: true });
    },
  });

  const createCommentMutation = useMutation({
    mutationFn: async (data) => { // Made async
      setIsAnalyzing(true);
      const analysis = await analyzeContent(data.content, language);
      setIsAnalyzing(false);

      if (analysis.requiresReview) {
        data.status = "under_review";
      }

      return base44.entities.ForumComment.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forumComments', selectedPost?.id] });
      setCommentText("");
    },
  });

  // New mutation for updating posts (used for moderation)
  const updatePostMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      return base44.entities.ForumPost.update(id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forumPosts'] });
      // If selectedPost is being updated, invalidate its comments too
      queryClient.invalidateQueries({ queryKey: ['forumComments', selectedPost?.id] });
    },
  });

  // Updated likePostMutation to handle liked_by array
  const likePostMutation = useMutation({
    mutationFn: ({ id, data }) =>
      base44.entities.ForumPost.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forumPosts'] });
      queryClient.invalidateQueries({ queryKey: ['forumComments', selectedPost?.id] }); // Invalidate comments too for selectedPost view update
    },
  });

  const handleSubmitPost = (e) => {
    e.preventDefault();
    const tagsArray = newPost.tags.split(',').map(tag => tag.trim()).filter(tag => tag);

    createPostMutation.mutate({
      ...newPost,
      tags: tagsArray,
      author_display_name: newPost.is_anonymous ? "Anonyme" : user?.name || "User",
      status: "published" // Default status, can be changed by content analysis
    });
  };

  const handleSubmitComment = (e) => {
    e.preventDefault();
    if (!commentText.trim() || !selectedPost) return;

    createCommentMutation.mutate({
      post_id: selectedPost.id,
      content: commentText,
      author_display_name: `Anonyme${Math.floor(Math.random() * 1000)}`, // Outline specified this for comments
      is_anonymous: true,
      status: "published" // Default status, can be changed by content analysis
    });
  };

  const handleLikePost = (postId) => {
    if (!user) {
      alert("Veuillez vous connecter pour aimer les publications."); // Or redirect to login
      return;
    }

    const post = posts.find(p => p.id === postId);
    if (!post) return;

    const userEmail = user.email;
    let newLikedBy = [...(post.liked_by || [])];
    let newLikes = post.likes || 0;

    if (newLikedBy.includes(userEmail)) {
      // Unlike
      newLikedBy = newLikedBy.filter(email => email !== userEmail);
      newLikes = Math.max(0, newLikes - 1);
    } else {
      // Like
      newLikedBy.push(userEmail);
      newLikes += 1;
    }

    likePostMutation.mutate({
      id: postId,
      data: {
        likes: newLikes,
        liked_by: newLikedBy
      }
    });
  };

  // New function for moderation actions
  const handleModerationAction = (post, action, value) => {
    let updateData = {};

    switch (action) {
      case 'pin':
        updateData = { is_pinned: !post.is_pinned };
        break;
      case 'lock':
        updateData = { is_locked: !post.is_locked };
        break;
      case 'status':
        updateData = { status: value };
        break;
      case 'delete': // Soft delete
        updateData = { status: 'deleted' };
        break;
      default:
        return;
    }

    updatePostMutation.mutate({ id: post.id, data: updateData });
  };

  const filteredPosts = selectedCategory === "all"
    ? posts.filter(post => post.status === 'published' || user?.role === 'admin') // Show all for admin, else only published
    : posts.filter(post => post.category === selectedCategory && (post.status === 'published' || user?.role === 'admin'));


  if (selectedPost) {
    const postComments = comments.filter(c => c.post_id === selectedPost.id && (c.status === 'published' || user?.role === 'admin')); // Show all for admin, else only published comments

    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <Button
            variant="ghost"
            onClick={() => setSelectedPost(null)}
            className="mb-6 text-gray-700 hover:text-purple-600"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t.back}
          </Button>

          <Card className={`border-none shadow-2xl mb-6 ${selectedPost.is_pinned ? 'ring-2 ring-yellow-400' : ''}`}>
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className={`${categoryColors[selectedPost.category]} text-white`}>
                      {t.categories[selectedPost.category]}
                    </Badge>
                    {selectedPost.is_pinned && (
                      <Badge className="bg-yellow-100 text-yellow-800">
                        <Pin className="w-3 h-3 mr-1 fill-current" />
                        {t.pinned}
                      </Badge>
                    )}
                    {selectedPost.is_locked && (
                      <Badge className="bg-gray-100 text-gray-800">
                        <Lock className="w-3 h-3 mr-1" />
                        {t.locked}
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-3xl font-bold text-gray-900 mb-4">
                    {selectedPost.title}
                  </CardTitle>
                </div>
                {user?.role === 'admin' && (
                  <ModerationTools
                    post={selectedPost}
                    onPin={() => handleModerationAction(selectedPost, 'pin')}
                    onLock={() => handleModerationAction(selectedPost, 'lock')}
                    onChangeStatus={(status) => handleModerationAction(selectedPost, 'status', status)}
                    onDelete={() => handleModerationAction(selectedPost, 'delete')}
                    language={language}
                    userRole={user?.role}
                  />
                )}
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <span>{selectedPost.author_display_name}</span>
                <span>•</span>
                <span>{format(new Date(selectedPost.created_date), "dd MMM yyyy", { locale })}</span>
              </div>
            </CardHeader>

            <CardContent className="pt-0">
              <p className="text-gray-700 text-lg mb-6 whitespace-pre-wrap leading-relaxed">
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
                  onClick={() => handleLikePost(selectedPost.id)}
                  className={`flex items-center gap-2 ${selectedPost.liked_by?.includes(user?.email) ? "text-pink-500" : "text-gray-500"}`}
                >
                  <Heart className={`w-5 h-5 ${selectedPost.liked_by?.includes(user?.email) ? 'fill-current' : ''}`} />
                  {selectedPost.likes || 0}
                </Button>
                <div className="flex items-center gap-2 text-gray-500">
                  <MessageCircle className="w-5 h-5" />
                  {postComments.length} {t.comments}
                </div>
                <ReportDialog
                  postId={selectedPost.id}
                  language={language}
                  userRole={user?.role}
                />
              </div>
            </CardContent>
          </Card>

          {/* Comments Section */}
          <Card className="border-none shadow-xl mb-6">
            <CardHeader>
              <CardTitle>{t.comments} ({postComments.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {!selectedPost.is_locked && (
                <form onSubmit={handleSubmitComment} className="mb-6">
                  <Textarea
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder={t.writeComment}
                    className="min-h-[100px] mb-3"
                    disabled={createCommentMutation.isPending || isAnalyzing}
                  />
                  <Button
                    type="submit"
                    disabled={!commentText.trim() || createCommentMutation.isPending || isAnalyzing}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white"
                  >
                    {isAnalyzing ? t.analyzing : createCommentMutation.isPending ? t.posting : t.postComment}
                  </Button>
                </form>
              )}

              {selectedPost.is_locked && (
                <div className="mb-6 p-4 bg-gray-100 rounded-xl text-center">
                  <Lock className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-600">{t.commentsLocked}</p>
                </div>
              )}

              <div className="space-y-4">
                {postComments.map((comment, index) => (
                  <motion.div
                    key={comment.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="p-4 bg-gray-50 rounded-xl"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-sm font-bold">
                            {comment.author_display_name?.[0] || 'A'}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{comment.author_display_name || 'Anonyme'}</p>
                          <p className="text-xs text-gray-500">
                            {format(new Date(comment.created_date), "d MMM yyyy 'à' HH:mm", { locale })}
                          </p>
                        </div>
                      </div>
                      <ReportDialog
                        postId={selectedPost.id}
                        commentId={comment.id}
                        language={language}
                        userRole={user?.role}
                      />
                    </div>
                    <p className="text-gray-700 ml-10">{comment.content}</p>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6"> {/* Changed to lg:grid-cols-3 */}
          <div className="lg:col-span-2 space-y-6"> {/* Changed to lg:col-span-2 */}
            {user?.role === 'admin' && (
              <ModerationQueue language={language} userRole={user?.role} />
            )}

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
                    whileHover={{ y: -2 }} // Added whileHover
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card
                      className={`border-none shadow-xl hover:shadow-2xl transition-shadow cursor-pointer ${post.is_pinned ? 'ring-2 ring-yellow-400' : ''}`}
                      onClick={() => setSelectedPost(post)}
                    >
                      <CardHeader className="pb-3"> {/* Reduced padding-bottom */}
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <Badge className={`${categoryColors[post.category]}`}>
                                {t.categories[post.category]}
                              </Badge>
                              {post.is_pinned && (
                                <Badge className="bg-yellow-100 text-yellow-800">
                                  <Pin className="w-3 h-3 mr-1 fill-current" />
                                  {t.pinned}
                                </Badge>
                              )}
                              {post.is_locked && (
                                <Badge className="bg-gray-100 text-gray-800">
                                  <Lock className="w-3 h-3 mr-1" />
                                  {t.locked}
                                </Badge>
                              )}
                            </div>
                            <h3 className="font-bold text-xl text-gray-900">
                              {post.title}
                            </h3>
                          </div>
                          {user?.role === 'admin' && (
                            <div onClick={(e) => e.stopPropagation()}>
                              <ModerationTools
                                post={post}
                                onPin={() => handleModerationAction(post, 'pin')}
                                onLock={() => handleModerationAction(post, 'lock')}
                                onChangeStatus={(status) => handleModerationAction(post, 'status', status)}
                                onDelete={() => handleModerationAction(post, 'delete')}
                                language={language}
                                userRole={user?.role}
                              />
                            </div>
                          )}
                        </div>
                        <p className="text-gray-600 mb-3 line-clamp-2">
                          {post.content}
                        </p>
                      </CardHeader>

                      <CardContent className="pt-0"> {/* Reduced padding-top */}
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span>{post.author_display_name}</span>
                          <span>•</span>
                          <span>{format(new Date(post.created_date), "dd MMM", { locale })}</span>
                          <span>•</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation(); // Prevent card click from firing
                              handleLikePost(post.id);
                            }}
                            className={`flex items-center gap-1 hover:text-pink-500 transition-colors ${post.liked_by?.includes(user?.email) ? 'text-pink-500' : ''}`}
                          >
                            <Heart className={`w-4 h-4 ${post.liked_by?.includes(user?.email) ? 'fill-current' : ''}`} />
                            {post.likes || 0}
                          </button>
                          <div className="flex items-center gap-1">
                            <MessageSquare className="w-4 h-4" />
                            {post.comment_count || 0}
                          </div>
                          <div onClick={(e) => e.stopPropagation()}>
                            <ReportDialog
                              postId={post.id}
                              language={language}
                              userRole={user?.role}
                            />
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
                        disabled={isAnalyzing}
                      />
                    </div>
                    <div>
                      <Textarea
                        value={newPost.content}
                        onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                        placeholder={t.postContent}
                        className="min-h-[200px]"
                        required
                        disabled={isAnalyzing}
                      />
                    </div>
                    <div>
                      <select
                        value={newPost.category}
                        onChange={(e) => setNewPost({ ...newPost, category: e.target.value })}
                        className="w-full p-2 border border-gray-300 rounded-lg"
                        disabled={isAnalyzing}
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
                        disabled={isAnalyzing}
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={newPost.is_anonymous}
                        onChange={(e) => setNewPost({ ...newPost, is_anonymous: e.target.checked })}
                        id="anonymous"
                        disabled={isAnalyzing}
                      />
                      <label htmlFor="anonymous" className="text-sm text-gray-700">
                        {t.anonymous}
                      </label>
                    </div>
                    <div className="flex gap-3">
                      <Button type="button" variant="outline" onClick={() => setShowNewPost(false)} className="flex-1" disabled={isAnalyzing}>
                        {t.cancel}
                      </Button>
                      <Button
                        type="submit"
                        disabled={createPostMutation.isPending || isAnalyzing}
                        className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                      >
                        {isAnalyzing ? t.analyzing : createPostMutation.isPending ? t.posting : t.publish}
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
