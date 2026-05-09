import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  MessageCircle,
  Heart,
  Send,
  Flag,
  Sparkles,
  Pin,
  MoreVertical,
  Lock,
  Loader2
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import toast from "react-hot-toast";
import { analyzeContent, createAutoModerationReport, getContentStatus } from "./ContentAnalyzer";

const translations = {
  fr: {
    newPost: "Nouveau post",
    title: "Titre",
    content: "Partagez votre expérience, vos conseils ou vos questions...",
    category: "Catégorie",
    publish: "Publier",
    anonymous: "Publier anonymement",
    like: "J'aime",
    comment: "Commenter",
    report: "Signaler",
    comments: "commentaires",
    showComments: "Voir les commentaires",
    hideComments: "Masquer",
    addComment: "Ajouter un commentaire...",
    send: "Envoyer",
    pinned: "Épinglé",
    categories: {
      anxiety: "Anxiété",
      depression: "Dépression",
      stress: "Gestion du stress",
      relationships: "Relations",
      work: "Travail",
      trauma: "Trauma",
      self_care: "Bien-être",
      success_stories: "Témoignages",
      questions: "Questions",
      general: "Général"
    }
  },
  en: {
    newPost: "New post",
    title: "Title",
    content: "Share your experience, tips or questions...",
    category: "Category",
    publish: "Publish",
    anonymous: "Post anonymously",
    like: "Like",
    comment: "Comment",
    report: "Report",
    comments: "comments",
    showComments: "Show comments",
    hideComments: "Hide",
    addComment: "Add a comment...",
    send: "Send",
    pinned: "Pinned",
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

export default function CommunityFeed({ user, language = "fr" }) {
  const [showNewPost, setShowNewPost] = useState(false);
  const [newPost, setNewPost] = useState({
    title: "",
    content: "",
    category: "general",
    is_anonymous: true
  });
  const [expandedComments, setExpandedComments] = useState({});
  const [commentInputs, setCommentInputs] = useState({});

  const queryClient = useQueryClient();
  const t = translations[language];

  const { data: posts, isLoading } = useQuery({
    queryKey: ['forumPosts'],
    queryFn: () => base44.entities.ForumPost.list('-created_date', 50),
    initialData: []
  });

  const { data: comments } = useQuery({
    queryKey: ['forumComments'],
    queryFn: () => base44.entities.ForumComment.list('-created_date'),
    initialData: []
  });

  const createPostMutation = useMutation({
    mutationFn: async (data) => {
      const fullText = `${data.title} ${data.content}`;
      const analysis = await analyzeContent(fullText, language, "post");
      const status = getContentStatus(analysis);

      // Auto-reject if high severity
      if (analysis.recommendation === "rejected" && analysis.confidence > 0.8) {
        throw new Error(language === 'fr'
          ? 'Ce contenu viole nos règles communautaires et ne peut pas être publié.'
          : 'This content violates our community guidelines and cannot be published.');
      }

      const post = await base44.entities.ForumPost.create({
        ...data,
        author_display_name: data.is_anonymous
          ? `Anonyme${Math.floor(Math.random() * 10000)}`
          : user?.full_name || "Utilisateur",
        likes: 0,
        comment_count: 0,
        status
      });

      // Create auto-moderation report if flagged
      if (analysis.requiresReview) {
        await createAutoModerationReport(post.id, 'post', analysis, user?.email);
      }

      return post;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forumPosts'] });
      setNewPost({ title: "", content: "", category: "general", is_anonymous: true });
      setShowNewPost(false);
      toast.success(language === 'fr' ? 'Post publié !' : 'Post published!');
    },
    onError: (error) => {
      toast.error(error.message || (language === 'fr' ? 'Erreur lors de la publication' : 'Error publishing post'));
    }
  });

  const createCommentMutation = useMutation({
    mutationFn: async ({ postId, content }) => {
      const analysis = await analyzeContent(content, language, "comment");

      // Auto-reject if high severity
      if (analysis.recommendation === "rejected" && analysis.confidence > 0.8) {
        throw new Error(language === 'fr'
          ? 'Ce commentaire viole nos règles communautaires.'
          : 'This comment violates our community guidelines.');
      }

      const status = getContentStatus(analysis);
      const comment = await base44.entities.ForumComment.create({
        post_id: postId,
        content,
        author_display_name: user?.full_name || "Utilisateur",
        is_anonymous: true,
        likes: 0,
        status
      });

      // Create auto-moderation report if flagged
      if (analysis.requiresReview) {
        await createAutoModerationReport(comment.id, 'comment', analysis, user?.email);
      }

      return { comment, postId };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['forumComments'] });
      const post = posts.find(p => p.id === data.postId);
      if (post) {
        base44.entities.ForumPost.update(post.id, {
          comment_count: (post.comment_count || 0) + 1
        });
      }
      setCommentInputs(prev => ({ ...prev, [data.postId]: "" }));
      toast.success(language === 'fr' ? 'Commentaire ajouté' : 'Comment added');
    },
    onError: (error) => {
      toast.error(error.message || (language === 'fr' ? 'Erreur lors de l\'envoi' : 'Error sending comment'));
    }
  });

  const likePostMutation = useMutation({
    mutationFn: (postId) => {
      const post = posts.find(p => p.id === postId);
      return base44.entities.ForumPost.update(postId, {
        likes: (post.likes || 0) + 1
      });
    },
    onMutate: async (postId) => {
      await queryClient.cancelQueries({ queryKey: ['forumPosts'] });
      const previous = queryClient.getQueryData(['forumPosts']);
      queryClient.setQueryData(['forumPosts'], (old) =>
        (old || []).map(p => p.id === postId ? { ...p, likes: (p.likes || 0) + 1 } : p)
      );
      return { previous };
    },
    onError: (_err, _postId, context) => {
      if (context?.previous) queryClient.setQueryData(['forumPosts'], context.previous);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['forumPosts'] });
    }
  });

  const handlePublish = () => {
    if (!newPost.title || !newPost.content) {
      toast.error(language === 'fr' ? 'Titre et contenu requis' : 'Title and content required');
      return;
    }
    createPostMutation.mutate(newPost);
  };

  const handleComment = (postId) => {
    const content = commentInputs[postId];
    if (!content?.trim()) return;
    createCommentMutation.mutate({ postId, content });
  };

  const PostCard = ({ post }) => {
    const postComments = comments.filter(c => c.post_id === post.id);
    const showComments = expandedComments[post.id];

    return (
      <Card className="shadow-lg hover:shadow-xl transition-shadow">
        <CardHeader>
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <Avatar>
                <AvatarFallback className="bg-gradient-to-br from-blue-400 to-purple-500 text-white">
                  {post.author_display_name?.[0] || "?"}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-gray-900">{post.author_display_name}</p>
                <p className="text-xs text-gray-500">
                  {new Date(post.created_date).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US')}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {post.is_pinned && (
                <Pin className="w-4 h-4 text-orange-500" />
              )}
              <Badge className={`text-xs ${
                post.category === 'success_stories' ? 'bg-green-100 text-green-800' :
                post.category === 'questions' ? 'bg-blue-100 text-blue-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {t.categories[post.category]}
              </Badge>
            </div>
          </div>

          <h3 className="text-lg font-bold text-gray-900 mb-2">{post.title}</h3>
          <p className="text-gray-700 whitespace-pre-wrap">{post.content}</p>

          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {post.tags.map((tag, idx) => (
                <span key={idx} className="text-xs px-2 py-1 bg-blue-50 text-blue-700 rounded-full">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </CardHeader>

        <CardContent>
          <div className="flex items-center gap-4 mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => likePostMutation.mutate(post.id)}
              className="gap-2"
            >
              <Heart className={`w-4 h-4 ${post.likes > 0 ? 'fill-red-500 text-red-500' : ''}`} />
              <span className="text-sm">{post.likes || 0}</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setExpandedComments(prev => ({ ...prev, [post.id]: !prev[post.id] }))}
              className="gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span className="text-sm">{post.comment_count || 0} {t.comments}</span>
            </Button>
            <Button variant="ghost" size="sm" className="gap-2 ml-auto">
              <Flag className="w-4 h-4" />
              {t.report}
            </Button>
          </div>

          {showComments && (
            <div className="border-t pt-4 space-y-3">
              {postComments.filter(c => c.status !== "hidden" && c.status !== "under_review" && c.status !== "deleted").map((comment) => (
                <div key={comment.id} className="flex gap-3 bg-gray-50 p-3 rounded-lg">
                  <Avatar className="w-8 h-8">
                    <AvatarFallback className="bg-gradient-to-br from-purple-400 to-pink-500 text-white text-xs">
                      {comment.author_display_name?.[0] || "?"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-semibold text-sm text-gray-900">{comment.author_display_name}</p>
                    <p className="text-sm text-gray-700">{comment.content}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-xs text-gray-500">
                        {new Date(comment.created_date).toLocaleDateString()}
                      </span>
                      <Button variant="ghost" size="sm" className="h-6 text-xs">
                        <Heart className="w-3 h-3 mr-1" />
                        {comment.likes || 0}
                      </Button>
                    </div>
                  </div>
                </div>
              ))}

              <div className="flex gap-2">
                <Input
                  value={commentInputs[post.id] || ""}
                  onChange={(e) => setCommentInputs(prev => ({ ...prev, [post.id]: e.target.value }))}
                  placeholder={t.addComment}
                  className="flex-1"
                  onKeyPress={(e) => e.key === 'Enter' && handleComment(post.id)}
                />
                <Button onClick={() => handleComment(post.id)} size="sm">
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* New Post */}
      {!showNewPost ? (
        <Button
          onClick={() => setShowNewPost(true)}
          className="w-full bg-gradient-to-r from-blue-500 to-purple-500 h-14"
        >
          <Sparkles className="w-5 h-5 mr-2" />
          {t.newPost}
        </Button>
      ) : (
        <Card className="shadow-xl border-2 border-purple-200">
          <CardHeader>
            <h3 className="font-bold text-lg">{t.newPost}</h3>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              placeholder={t.title}
              value={newPost.title}
              onChange={(e) => setNewPost({...newPost, title: e.target.value})}
            />
            <Textarea
              placeholder={t.content}
              value={newPost.content}
              onChange={(e) => setNewPost({...newPost, content: e.target.value})}
              rows={4}
            />
            <Select value={newPost.category} onValueChange={(val) => setNewPost({...newPost, category: val})}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.keys(t.categories).map(cat => (
                  <SelectItem key={cat} value={cat}>{t.categories[cat]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={newPost.is_anonymous}
                onChange={(e) => setNewPost({...newPost, is_anonymous: e.target.checked})}
                className="rounded"
              />
              <label className="text-sm text-gray-700">{t.anonymous}</label>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => setShowNewPost(false)} variant="outline">
                {language === 'fr' ? 'Annuler' : 'Cancel'}
              </Button>
              <Button
                onClick={handlePublish}
                disabled={createPostMutation.isPending}
                className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500"
              >
                {createPostMutation.isPending ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" />{language === 'fr' ? 'Analyse IA...' : 'AI analyzing...'}</>
                ) : t.publish}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Posts Feed */}
      <div className="space-y-4">
        {isLoading ? (
          <p className="text-center text-gray-500">{language === 'fr' ? 'Chargement...' : 'Loading...'}</p>
        ) : posts.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">
                {language === 'fr' ? 'Soyez le premier à partager !' : 'Be the first to share!'}
              </p>
            </CardContent>
          </Card>
        ) : (
          posts.filter(post => post.status !== "under_review" && post.status !== "hidden" && post.status !== "deleted").map(post => <PostCard key={post.id} post={post} />)
        )}
      </div>
    </div>
  );
}