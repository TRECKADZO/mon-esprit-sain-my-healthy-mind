import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Plus, MessageCircle, ThumbsUp, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: {
    newDiscussion: "Nouvelle discussion",
    title: "Titre",
    category: "Catégorie",
    caseSummary: "Résumé du cas (anonymisé)",
    question: "Question ou défi",
    tags: "Tags",
    submit: "Publier",
    cancel: "Annuler",
    noDiscussions: "Aucune discussion",
    comments: "Commentaires",
    resolved: "Résolu",
    addComment: "Ajouter un commentaire",
    categories: {
      diagnosis: "Diagnostic",
      treatment: "Traitement",
      ethics: "Éthique",
      referral: "Référencement",
      complex_case: "Cas complexe",
      research: "Recherche",
      general: "Général"
    }
  },
  en: {
    newDiscussion: "New discussion",
    title: "Title",
    category: "Category",
    caseSummary: "Case summary (anonymized)",
    question: "Question or challenge",
    tags: "Tags",
    submit: "Submit",
    cancel: "Cancel",
    noDiscussions: "No discussions",
    comments: "Comments",
    resolved: "Resolved",
    addComment: "Add comment",
    categories: {
      diagnosis: "Diagnosis",
      treatment: "Treatment",
      ethics: "Ethics",
      referral: "Referral",
      complex_case: "Complex case",
      research: "Research",
      general: "General"
    }
  }
};

export default function CaseDiscussionForum({ specialistEmail, language }) {
  const [showNewDiscussion, setShowNewDiscussion] = useState(false);
  const [selectedDiscussion, setSelectedDiscussion] = useState(null);
  const [newDiscussionData, setNewDiscussionData] = useState({
    title: "",
    category: "general",
    case_summary: "",
    question_or_challenge: "",
    tags: ""
  });
  const [newComment, setNewComment] = useState("");
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const { data: discussions } = useQuery({
    queryKey: ['caseDiscussions'],
    queryFn: () => base44.entities.CaseDiscussion.list('-created_date'),
    initialData: [],
  });

  const { data: comments } = useQuery({
    queryKey: ['discussionComments', selectedDiscussion?.id],
    queryFn: () => base44.entities.CaseDiscussionComment.filter({ discussion_id: selectedDiscussion.id }),
    enabled: !!selectedDiscussion,
    initialData: [],
  });

  const createDiscussionMutation = useMutation({
    mutationFn: async (data) => {
      const tagsArray = data.tags.split(',').map(t => t.trim()).filter(t => t);
      return await base44.entities.CaseDiscussion.create({
        ...data,
        tags: tagsArray,
        author_name: "Dr. " + specialistEmail.split('@')[0]
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['caseDiscussions'] });
      setShowNewDiscussion(false);
      setNewDiscussionData({ title: "", category: "general", case_summary: "", question_or_challenge: "", tags: "" });
    },
  });

  const addCommentMutation = useMutation({
    mutationFn: async (data) => {
      const comment = await base44.entities.CaseDiscussionComment.create(data);
      await base44.entities.CaseDiscussion.update(selectedDiscussion.id, {
        comment_count: (selectedDiscussion.comment_count || 0) + 1
      });
      return comment;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['discussionComments'] });
      queryClient.invalidateQueries({ queryKey: ['caseDiscussions'] });
      setNewComment("");
    },
  });

  if (showNewDiscussion) {
    return (
      <Card className="border-none shadow-xl">
        <CardHeader>
          <CardTitle>{t.newDiscussion}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            placeholder={t.title}
            value={newDiscussionData.title}
            onChange={(e) => setNewDiscussionData({ ...newDiscussionData, title: e.target.value })}
          />
          <select
            value={newDiscussionData.category}
            onChange={(e) => setNewDiscussionData({ ...newDiscussionData, category: e.target.value })}
            className="w-full p-2 border border-gray-300 rounded-lg"
          >
            {Object.entries(t.categories).map(([key, value]) => (
              <option key={key} value={key}>{value}</option>
            ))}
          </select>
          <Textarea
            placeholder={t.caseSummary}
            value={newDiscussionData.case_summary}
            onChange={(e) => setNewDiscussionData({ ...newDiscussionData, case_summary: e.target.value })}
            className="min-h-[100px]"
          />
          <Textarea
            placeholder={t.question}
            value={newDiscussionData.question_or_challenge}
            onChange={(e) => setNewDiscussionData({ ...newDiscussionData, question_or_challenge: e.target.value })}
            className="min-h-[100px]"
          />
          <Input
            placeholder={t.tags}
            value={newDiscussionData.tags}
            onChange={(e) => setNewDiscussionData({ ...newDiscussionData, tags: e.target.value })}
          />
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setShowNewDiscussion(false)} className="flex-1">
              {t.cancel}
            </Button>
            <Button
              onClick={() => createDiscussionMutation.mutate(newDiscussionData)}
              disabled={!newDiscussionData.title || !newDiscussionData.case_summary}
              className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white"
            >
              {t.submit}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (selectedDiscussion) {
    return (
      <Card className="border-none shadow-xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <CardTitle className="text-xl mb-2">{selectedDiscussion.title}</CardTitle>
              <div className="flex flex-wrap gap-2 mb-2">
                <Badge className="bg-purple-500 text-white">{t.categories[selectedDiscussion.category]}</Badge>
                {selectedDiscussion.is_resolved && (
                  <Badge className="bg-green-500 text-white">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    {t.resolved}
                  </Badge>
                )}
              </div>
            </div>
            <Button variant="outline" onClick={() => setSelectedDiscussion(null)}>
              Retour
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="p-4 bg-gray-50 rounded-xl">
            <h4 className="font-bold mb-2">Résumé du cas</h4>
            <p className="text-gray-700">{selectedDiscussion.case_summary}</p>
          </div>
          <div className="p-4 bg-blue-50 rounded-xl">
            <h4 className="font-bold mb-2">Question</h4>
            <p className="text-gray-700">{selectedDiscussion.question_or_challenge}</p>
          </div>
          
          <div className="border-t pt-4">
            <h4 className="font-bold mb-4">{t.comments} ({comments.length})</h4>
            <div className="space-y-3 mb-4">
              {comments.map((comment, index) => (
                <motion.div
                  key={comment.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-4 bg-gray-50 rounded-xl"
                >
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-bold text-gray-900">{comment.author_name}</p>
                    <span className="text-xs text-gray-500">
                      {format(new Date(comment.created_date), 'dd MMM HH:mm', { locale })}
                    </span>
                  </div>
                  <p className="text-gray-700">{comment.content}</p>
                </motion.div>
              ))}
            </div>
            <div className="flex gap-2">
              <Textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder={t.addComment}
                className="flex-1"
              />
              <Button
                onClick={() => addCommentMutation.mutate({
                  discussion_id: selectedDiscussion.id,
                  content: newComment,
                  author_name: "Dr. " + specialistEmail.split('@')[0]
                })}
                disabled={!newComment.trim()}
                className="bg-gradient-to-r from-purple-500 to-pink-500 text-white"
              >
                <MessageCircle className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Discussions de Cas</CardTitle>
          <Button onClick={() => setShowNewDiscussion(true)} className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
            <Plus className="w-4 h-4 mr-2" />
            {t.newDiscussion}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {discussions.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-400">{t.noDiscussions}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {discussions.map((disc, index) => (
              <motion.div
                key={disc.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => setSelectedDiscussion(disc)}
                className="p-4 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <p className="font-bold text-gray-900 mb-1">{disc.title}</p>
                    <div className="flex gap-2 mb-2">
                      <Badge className="bg-purple-500 text-white text-xs">{t.categories[disc.category]}</Badge>
                      {disc.is_resolved && <Badge className="bg-green-500 text-white text-xs">{t.resolved}</Badge>}
                    </div>
                  </div>
                </div>
                <p className="text-sm text-gray-600 line-clamp-2 mb-2">{disc.case_summary}</p>
                <div className="flex items-center gap-4 text-xs text-gray-500">
                  <span className="flex items-center gap-1">
                    <MessageCircle className="w-3 h-3" />
                    {disc.comment_count || 0}
                  </span>
                  <span className="flex items-center gap-1">
                    <ThumbsUp className="w-3 h-3" />
                    {disc.upvotes || 0}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}