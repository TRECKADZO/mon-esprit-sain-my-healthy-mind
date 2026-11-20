import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  MessageCircle,
  Send,
  Heart,
  Plus,
  ArrowLeft,
  Pin,
  Lock,
  Shield,
  AlertTriangle,
  CheckCircle,
  Loader2,
  Mic
} from "lucide-react";
import VoiceCommentRecorder from "../components/community/VoiceCommentRecorder";
import VoiceCommentPlayer from "../components/community/VoiceCommentPlayer";
import VoicePostRecorder from "../components/community/VoicePostRecorder";
import VoiceMessagePlayer from "../components/community/VoiceMessagePlayer";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import ModerationTools from "../components/community/ModerationTools";
import ReportDialog from "../components/community/ReportDialog";
import { analyzeContent, createAutoModerationReport, getContentStatus } from "../components/community/ContentAnalyzer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageTransition, ScaleIn, ListItemTransition, PressableCard, SlideInBottom } from "../components/ui/page-transition";
import { PullToRefresh } from "../components/ui/pull-to-refresh";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const translations = {
  fr: {
    title: "Forum Communautaire",
    subtitle: "Partagez et soutenez-vous mutuellement",
    newDiscussion: "Nouvelle discussion",
    search: "Rechercher...",
    all: "Tout",
    myPosts: "Mes posts",
    title_placeholder: "Titre de votre discussion",
    content_placeholder: "Partagez votre expérience...",
    category: "Catégorie",
    tags: "Tags (optionnel)",
    anonymous: "Publier anonymement",
    post: "Publier",
    cancel: "Annuler",
    like: "J'aime",
    comment: "Commenter",
    comments: "Commentaires",
    writeComment: "Écrire un commentaire...",
    noDiscussions: "Aucune discussion",
    startFirst: "Lancez la première discussion",
    report: "Signaler",
    moderate: "Modérer",
    analyzing: "Analyse en cours...",
    contentFlagged: "Contenu signalé par IA",
    categories: {
      anxiety: "Anxiété",
      depression: "Dépression",
      stress: "Gestion du stress",
      relationships: "Relations",
      work: "Travail & Carrière",
      trauma: "Trauma & PTSD",
      self_care: "Bien-être & Self-care",
      success_stories: "Histoires de réussite",
      questions: "Questions & Conseils",
      general: "Général"
    }
  },
  en: {
    title: "Community Forum",
    subtitle: "Share and support each other",
    newDiscussion: "New discussion",
    search: "Search...",
    all: "All",
    myPosts: "My posts",
    title_placeholder: "Discussion title",
    content_placeholder: "Share your experience...",
    category: "Category",
    tags: "Tags (optional)",
    anonymous: "Post anonymously",
    post: "Post",
    cancel: "Cancel",
    like: "Like",
    comment: "Comment",
    comments: "Comments",
    writeComment: "Write a comment...",
    noDiscussions: "No discussions",
    startFirst: "Start the first discussion",
    report: "Report",
    moderate: "Moderate",
    analyzing: "Analyzing...",
    contentFlagged: "Content flagged by AI",
    categories: {
      anxiety: "Anxiety",
      depression: "Depression",
      stress: "Stress management",
      relationships: "Relationships",
      work: "Work & Career",
      trauma: "Trauma & PTSD",
      self_care: "Wellness & Self-care",
      success_stories: "Success stories",
      questions: "Questions & Advice",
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

export default function Community() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [showNewPost, setShowNewPost] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const [newComment, setNewComment] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [newPost, setNewPost] = useState({
    title: "",
    content: "",
    category: "general",
    tags: [],
    is_anonymous: true,
    has_audio: false,
    audio_url: null,
    audio_duration: 0,
    audio_transcription: null,
  });

  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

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

  const { data: posts = [], isLoading: loadingPosts } = useQuery({
    queryKey: ['forumPosts'],
    queryFn: () => base44.entities.ForumPost.list('-created_date'),
  });

  const postId = searchParams.get("post");
  const selectedPost = postId ? posts.find(p => p.id === postId) : null;

  const { data: comments } = useQuery({
    queryKey: ['forumComments', selectedPost?.id],
    queryFn: () => selectedPost ? base44.entities.ForumComment.filter({ post_id: selectedPost.id, status: 'published' }) : [],
    enabled: !!selectedPost,
    initialData: [],
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const createPostMutation = useMutation({
    mutationFn: async (postData) => {
      setIsAnalyzing(true);
      const fullContent = postData.audio_transcription || `${postData.title}\n\n${postData.content}`;
      const analysis = await analyzeContent(fullContent, language, 'post');
      
      const status = getContentStatus(analysis);
      
      const post = await base44.entities.ForumPost.create({
        ...postData,
        status,
        ai_analysis: analysis,
        author_display_name: postData.is_anonymous 
          ? `Anonyme${Math.floor(Math.random() * 10000)}`
          : user?.full_name || "Utilisateur"
      });

      if (analysis.requiresReview) {
        await createAutoModerationReport(post.id, 'post', analysis, user?.email);
      }

      setIsAnalyzing(false);
      return { post, analysis };
    },
    onSuccess: ({ post, analysis }) => {
      queryClient.invalidateQueries({ queryKey: ['forumPosts'] });
      setShowNewPost(false);
      setNewPost({ title: "", content: "", category: "general", tags: [], is_anonymous: true, has_audio: false, audio_url: null, audio_duration: 0, audio_transcription: null });
      
      if (analysis.requiresReview) {
        alert(analysis.severity === 'high' 
          ? `⚠️ Votre publication a été signalée pour révision. Elle sera examinée par un modérateur.\n\nRaison: ${analysis.reasoning}`
          : `✓ Publication créée! Note: Le contenu sera vérifié par nos modérateurs.`
        );
      }
    },
  });

  const uploadAudioMutation = useMutation({
    mutationFn: async (audioFile) => {
      const response = await base44.integrations.Core.UploadFile({ file: audioFile });
      return response.file_url;
    },
  });

  const createCommentMutation = useMutation({
    mutationFn: async (commentData) => {
      setIsAnalyzing(true);
      const analysis = await analyzeContent(commentData.audio_transcription || commentData.content, language, 'comment');
      
      const status = getContentStatus(analysis);
      
      const comment = await base44.entities.ForumComment.create({
        ...commentData,
        status,
        ai_analysis: analysis,
        author_display_name: `Membre${Math.floor(Math.random() * 10000)}`
      });

      if (analysis.requiresReview) {
        await createAutoModerationReport(comment.id, 'comment', analysis, user?.email);
      }

      await base44.entities.ForumPost.update(selectedPost.id, {
        comment_count: (selectedPost.comment_count || 0) + 1
      });

      setIsAnalyzing(false);
      return { comment, analysis };
    },
    onSuccess: ({ comment, analysis }) => {
      queryClient.invalidateQueries({ queryKey: ['forumComments'] });
      queryClient.invalidateQueries({ queryKey: ['forumPosts'] });
      setNewComment("");
      
      if (analysis.severity === 'high') {
        alert(`⚠️ Votre commentaire a été signalé pour révision.\n\nRaison: ${analysis.reasoning}`);
      }
    },
  });

  const likePostMutation = useMutation({
    mutationFn: async (postId) => {
      const post = posts.find(p => p.id === postId);
      await base44.entities.ForumPost.update(postId, {
        likes: (post.likes || 0) + 1
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forumPosts'] });
    },
  });

  const moderatePostMutation = useMutation({
    mutationFn: async ({ postId, action, data }) => {
      await base44.entities.ForumPost.update(postId, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forumPosts'] });
    },
  });

  const handleTextPostSubmit = (e) => {
    e.preventDefault();
    if (!newPost.title.trim() || !newPost.content.trim()) return;
    createPostMutation.mutate(newPost);
  };

  const handleVoicePostSubmit = (voicePostData) => {
    createPostMutation.mutate({
      title: voicePostData.title,
      content: voicePostData.transcription,
      category: newPost.category,
      tags: [],
      is_anonymous: newPost.is_anonymous,
      has_audio: true,
      audio_url: voicePostData.audioUrl,
      audio_duration: voicePostData.duration,
      audio_transcription: voicePostData.transcription,
    });
  };

  const handleCreateComment = async (transcription, audioUrl = null, audioDuration = 0) => {
    if (!transcription.trim() && !audioUrl) return;

    createCommentMutation.mutate({
      post_id: selectedPost.id,
      content: transcription,
      audio_url: audioUrl,
      audio_duration: audioDuration,
      audio_transcription: audioUrl ? transcription : null,
      has_audio: !!audioUrl
    });
  };

  const handleTextCommentSubmit = (e) => {
    e.preventDefault();
    handleCreateComment(newComment);
  };

  const filteredPosts = posts.filter(post => {
    const matchesCategory = selectedCategory === "all" || post.category === selectedCategory;
    const isVisible = post.status === 'published' || user?.role === 'admin';
    return matchesCategory && isVisible;
  });

  if (selectedPost) {
    return (
      <PageTransition variant="slideLeft">
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-4 md:p-8 safe-bottom">
          <PullToRefresh onRefresh={async () => {
            await queryClient.invalidateQueries({ queryKey: ['forumComments'] });
          }}>
            <div className="max-w-4xl mx-auto">
              <Button
                variant="ghost"
                onClick={() => setSearchParams({})}
                className="mb-6 active:scale-95"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t.cancel}
              </Button>

              <Card className="border-none shadow-xl mb-6 overflow-hidden">
                <CardHeader>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-3 flex-wrap">
                        <Badge className={`${categoryColors[selectedPost.category]} text-white`}>
                          {t.categories[selectedPost.category]}
                        </Badge>
                        {selectedPost.is_pinned && (
                          <Badge className="bg-yellow-100 text-yellow-800">
                            <Pin className="w-3 h-3 mr-1" />
                            Épinglé
                          </Badge>
                        )}
                        {selectedPost.has_audio && (
                          <Badge className="bg-purple-100 text-purple-800">
                            <Mic className="w-3 h-3 mr-1" />
                            Vocal
                          </Badge>
                        )}
                        {selectedPost.status === 'under_review' && (
                          <Badge className="bg-orange-100 text-orange-800">
                            <AlertTriangle className="w-3 h-3 mr-1" />
                            {t.contentFlagged}
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="text-2xl md:text-3xl mb-2">{selectedPost.title}</CardTitle>
                      <p className="text-sm text-gray-500">
                        {selectedPost.author_display_name} • {format(new Date(selectedPost.created_date), "d MMMM yyyy 'à' HH:mm", { locale })}
                      </p>
                    </div>
                    {user?.role === 'admin' && (
                      <ModerationTools 
                        post={selectedPost} 
                        onModerate={(action, data) => moderatePostMutation.mutate({ postId: selectedPost.id, action, data })}
                        language={language}
                      />
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  {selectedPost.has_audio && selectedPost.audio_url && (
                    <div className="mb-6">
                      <VoiceMessagePlayer
                        audioUrl={selectedPost.audio_url}
                        duration={selectedPost.audio_duration || 0}
                        transcription={selectedPost.audio_transcription || selectedPost.content}
                        language={language}
                      />
                    </div>
                  )}
                  
                  {(!selectedPost.has_audio || selectedPost.audio_transcription) && (
                    <p className="text-gray-700 whitespace-pre-wrap mb-6" style={{ userSelect: 'auto', WebkitUserSelect: 'auto' }}>{selectedPost.content}</p>
                  )}
                  
                  <div className="flex items-center gap-4 pt-4 border-t">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => likePostMutation.mutate(selectedPost.id)}
                      className="flex items-center gap-2"
                    >
                      <Heart className={`w-4 h-4 ${selectedPost.likes > 0 ? 'fill-red-500 text-red-500' : ''}`} />
                      <span>{selectedPost.likes || 0}</span>
                    </Button>
                    <span className="text-gray-400">•</span>
                    <span className="text-sm text-gray-500">
                      {selectedPost.comment_count || 0} {t.comments}
                    </span>
                    <ReportDialog
                      contentType="post"
                      contentId={selectedPost.id}
                      language={language}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-none shadow-xl overflow-hidden">
                <CardHeader>
                  <CardTitle>{t.comments}</CardTitle>
                </CardHeader>
                <CardContent>
                  {!selectedPost.is_locked ? (
                    <div className="mb-6 space-y-4">
                      <form onSubmit={handleTextCommentSubmit}>
                        <div className="flex gap-3">
                          <Input
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            placeholder={t.writeComment}
                            disabled={isAnalyzing || uploadAudioMutation.isPending || createCommentMutation.isPending}
                            className="flex-1"
                          />
                          <Button 
                            type="submit" 
                            disabled={!newComment.trim() || isAnalyzing || createCommentMutation.isPending}
                            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white active:scale-95"
                          >
                            {isAnalyzing ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                {t.analyzing}
                              </>
                            ) : (
                              <Send className="w-4 h-4" />
                            )}
                          </Button>
                        </div>
                      </form>
                      
                      <VoiceCommentRecorder
                        onSend={handleCreateComment}
                        language={language}
                        disabled={isAnalyzing || createCommentMutation.isPending}
                      />
                    </div>
                  ) : (
                    <div className="mb-6 p-4 bg-gray-100 rounded-lg flex items-center gap-2 text-gray-600">
                      <Lock className="w-4 h-4" />
                      Les commentaires sont verrouillés
                    </div>
                  )}

                  <div className="space-y-4">
                    {comments.map((comment, idx) => (
                      <motion.div
                        key={comment.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="p-4 bg-gray-50 rounded-xl"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-gray-900">{comment.author_display_name}</p>
                            {comment.has_audio && (
                              <Badge className="bg-purple-100 text-purple-800 text-xs">
                                <Mic className="w-3 h-3 mr-1" />
                                Vocal
                              </Badge>
                            )}
                            {comment.status === 'under_review' && (
                              <Badge className="bg-orange-100 text-orange-800 text-xs">
                                <AlertTriangle className="w-2 h-2 mr-1" />
                                Révision
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-gray-500">
                            {format(new Date(comment.created_date), "HH:mm", { locale })}
                          </p>
                        </div>
                        
                        {comment.has_audio && comment.audio_url ? (
                          <div className="mb-3">
                            <VoiceCommentPlayer 
                              audioUrl={comment.audio_url}
                              duration={comment.audio_duration || 0}
                              compact={true}
                            />
                          </div>
                        ) : null}
                        
                        <p className="text-gray-700" style={{ userSelect: 'auto', WebkitUserSelect: 'auto' }}>{comment.content}</p>
                        {user?.role === 'admin' && (
                          <div className="mt-2 pt-2 border-t flex gap-2">
                            <ReportDialog
                              contentType="comment"
                              contentId={comment.id}
                              language={language}
                              asButton
                            />
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </PullToRefresh>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition variant="fade">
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-4 md:p-8 pb-24 safe-bottom">
        <PullToRefresh onRefresh={async () => {
          await queryClient.invalidateQueries({ queryKey: ['forumPosts'] });
        }}>
          <div className="max-w-7xl mx-auto">
            <ScaleIn>
              <div className="mb-8 flex items-center justify-between">
                <div>
                  <h1 className="text-4xl md:text-5xl font-bold text-gray-900 flex items-center gap-3">
                    <MessageCircle className="w-10 h-10 text-purple-500" />
                    {t.title}
                  </h1>
                  <p className="text-lg text-gray-600">{t.subtitle}</p>
                </div>
                <Button
                  onClick={() => setShowNewPost(true)}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white active:scale-95"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  {t.newDiscussion}
                </Button>
              </div>
            </ScaleIn>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <ScaleIn delay={0.1}>
                  <Card className="border-none shadow-lg overflow-hidden">
                    <CardContent className="p-4">
                      <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                        <Button
                          variant={selectedCategory === "all" ? "default" : "outline"}
                          size="sm"
                          onClick={() => setSelectedCategory("all")}
                          className="active:scale-95 flex-shrink-0"
                        >
                          {t.all}
                        </Button>
                        {Object.keys(t.categories).map((cat) => (
                          <Button
                            key={cat}
                            variant={selectedCategory === cat ? "default" : "outline"}
                            size="sm"
                            onClick={() => setSelectedCategory(cat)}
                            className="whitespace-nowrap active:scale-95 flex-shrink-0"
                          >
                            {t.categories[cat]}
                          </Button>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </ScaleIn>

                {loadingPosts ? (
                  <div className="space-y-3">
                    {[0, 1, 2].map((i) => (
                      <Card key={i} className="border-none shadow-lg">
                        <CardContent className="p-6">
                          <div className="h-4 w-1/3 bg-gray-200 rounded animate-pulse mb-3" />
                          <div className="h-3 w-2/3 bg-gray-100 rounded animate-pulse" />
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : filteredPosts.length === 0 ? (
                  <ScaleIn delay={0.2}>
                    <Card className="border-none shadow-xl overflow-hidden">
                      <CardContent className="p-12 text-center empty-state">
                        <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-400 text-lg mb-4">{t.noDiscussions}</p>
                        <Button
                          onClick={() => setShowNewPost(true)}
                          className="bg-gradient-to-r from-purple-500 to-pink-500 text-white active:scale-95"
                        >
                          {t.startFirst}
                        </Button>
                      </CardContent>
                    </Card>
                  </ScaleIn>
                ) : (
                  <div className="space-y-4 momentum-scroll">
                    {filteredPosts.map((post, idx) => (
                      <ListItemTransition key={post.id} index={idx}>
                        <PressableCard onPress={() => setSearchParams({ post: post.id })}>
                          <Card className="border-none shadow-lg hover:shadow-xl transition-all card-pressable overflow-hidden">
                            <CardContent className="p-6">
                              <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <Badge className={`${categoryColors[post.category]} text-white`}>
                                    {t.categories[post.category]}
                                  </Badge>
                                  {post.is_pinned && (
                                    <Badge className="bg-yellow-100 text-yellow-800">
                                      <Pin className="w-3 h-3 mr-1" />
                                    </Badge>
                                  )}
                                  {post.has_audio && (
                                    <Badge className="bg-purple-100 text-purple-800">
                                      <Mic className="w-3 h-3 mr-1" />
                                    </Badge>
                                  )}
                                  {post.is_locked && (
                                    <Badge className="bg-gray-100 text-gray-800">
                                      <Lock className="w-3 h-3 mr-1" />
                                    </Badge>
                                  )}
                                  {post.status === 'under_review' && (
                                    <Badge className="bg-orange-100 text-orange-800">
                                      <AlertTriangle className="w-3 h-3 mr-1" />
                                      IA
                                    </Badge>
                                  )}
                                </div>
                                {user?.role === 'admin' && (
                                  <div onClick={(e) => e.stopPropagation()}>
                                    <ModerationTools 
                                      post={post}
                                      onModerate={(action, data) => moderatePostMutation.mutate({ postId: post.id, action, data })}
                                      language={language}
                                    />
                                  </div>
                                )}
                              </div>
                              <h3 className="font-bold text-xl text-gray-900 mb-2">{post.title}</h3>
                              <p className="text-gray-600 line-clamp-2 mb-4">{post.content}</p>
                              <div className="flex items-center gap-4 text-sm text-gray-500">
                                <span>{post.author_display_name}</span>
                                <span>•</span>
                                <span>{format(new Date(post.created_date), "d MMM", { locale })}</span>
                                <span>•</span>
                                <div className="flex items-center gap-1">
                                  <Heart className="w-4 h-4" />
                                  {post.likes || 0}
                                </div>
                                <div className="flex items-center gap-1">
                                  <MessageCircle className="w-4 h-4" />
                                  {post.comment_count || 0}
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </PressableCard>
                      </ListItemTransition>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-6">
                <SlideInBottom delay={0.3}>
                  <Card className="border-none shadow-lg overflow-hidden">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Shield className="w-5 h-5 text-blue-500" />
                        Règles de la communauté
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-3 text-sm text-gray-700">
                        <li className="flex items-start gap-2">
                          <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                          <span>Soyez respectueux et bienveillant</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                          <span>Protégez votre vie privée</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                          <span>Pas de conseils médicaux</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                          <span>Signalez les contenus inappropriés</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Shield className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                          <span><strong>🤖 Modération IA:</strong> Tous les posts sont analysés automatiquement</span>
                        </li>
                      </ul>
                    </CardContent>
                  </Card>
                </SlideInBottom>
              </div>
            </div>
          </div>
        </PullToRefresh>
      </div>

      {showNewPost && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <Card className="border-none shadow-2xl">
              <CardHeader>
                <CardTitle>{t.newDiscussion}</CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="text" className="space-y-6">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="text">✍️ Texte</TabsTrigger>
                    <TabsTrigger value="voice">🎤 Vocal</TabsTrigger>
                  </TabsList>

                  <TabsContent value="text">
                    <form onSubmit={handleTextPostSubmit} className="space-y-4">
                      <Input
                        value={newPost.title}
                        onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                        placeholder={t.title_placeholder}
                        required
                        disabled={isAnalyzing || createPostMutation.isPending}
                      />
                      <Textarea
                        value={newPost.content}
                        onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                        placeholder={t.content_placeholder}
                        className="min-h-[200px]"
                        required
                        disabled={isAnalyzing || createPostMutation.isPending}
                      />
                      <Select
                        value={newPost.category}
                        onValueChange={(val) => setNewPost({ ...newPost, category: val })}
                        disabled={isAnalyzing || createPostMutation.isPending}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder={t.category} />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(t.categories).map(([key, value]) => (
                            <SelectItem key={key} value={key}>{value}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="anonymous"
                          checked={newPost.is_anonymous}
                          onChange={(e) => setNewPost({ ...newPost, is_anonymous: e.target.checked })}
                          disabled={isAnalyzing || createPostMutation.isPending}
                        />
                        <label htmlFor="anonymous" className="text-sm text-gray-700">
                          {t.anonymous}
                        </label>
                      </div>
                      {isAnalyzing && (
                        <div className="flex items-center gap-2 text-blue-600 bg-blue-50 p-3 rounded-lg">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span className="text-sm">🤖 Analyse du contenu en cours...</span>
                        </div>
                      )}
                      <div className="flex gap-3">
                        <Button 
                          type="button" 
                          variant="outline" 
                          onClick={() => setShowNewPost(false)}
                          className="flex-1 active:scale-95"
                          disabled={isAnalyzing || createPostMutation.isPending}
                        >
                          {t.cancel}
                        </Button>
                        <Button
                          type="submit"
                          disabled={createPostMutation.isPending || isAnalyzing}
                          className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white active:scale-95"
                        >
                          {isAnalyzing ? t.analyzing : t.post}
                        </Button>
                      </div>
                    </form>
                  </TabsContent>

                  <TabsContent value="voice">
                    <div className="space-y-4">
                      <div className="p-4 bg-blue-50 rounded-lg">
                        <p className="text-sm text-blue-800">
                          💡 <strong>Enregistrement vocal intelligent:</strong>
                        </p>
                        <ul className="text-sm text-blue-700 mt-2 space-y-1 list-disc list-inside">
                          <li>Transcription automatique de votre message</li>
                          <li>Génération automatique du titre par IA</li>
                          <li>Édition possible avant publication</li>
                        </ul>
                      </div>

                      <Select
                        value={newPost.category}
                        onValueChange={(val) => setNewPost({ ...newPost, category: val })}
                        disabled={isAnalyzing || createPostMutation.isPending}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder={t.category} />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(t.categories).map(([key, value]) => (
                            <SelectItem key={key} value={key}>{value}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <div className="flex items-center gap-2 mb-4">
                        <input
                          type="checkbox"
                          id="anonymous-voice"
                          checked={newPost.is_anonymous}
                          onChange={(e) => setNewPost({ ...newPost, is_anonymous: e.target.checked })}
                          disabled={isAnalyzing || createPostMutation.isPending}
                        />
                        <label htmlFor="anonymous-voice" className="text-sm text-gray-700">
                          {t.anonymous}
                        </label>
                      </div>

                      <VoicePostRecorder
                        onSubmit={handleVoicePostSubmit}
                        language={language}
                        category={newPost.category}
                        disabled={isAnalyzing || createPostMutation.isPending}
                      />

                      {isAnalyzing && (
                        <div className="flex items-center gap-2 text-blue-600 bg-blue-50 p-3 rounded-lg">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span className="text-sm">🤖 Analyse du contenu en cours...</span>
                        </div>
                      )}

                      <Button
                        variant="outline"
                        onClick={() => setShowNewPost(false)}
                        className="w-full active:scale-95"
                        disabled={isAnalyzing || createPostMutation.isPending}
                      >
                        {t.cancel}
                      </Button>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      )}
    </PageTransition>
  );
}