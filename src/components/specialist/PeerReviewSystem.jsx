import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield, Plus, Eye, MessageSquare, Star, Award, ThumbsUp } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: {
    title: "Revue par les Pairs",
    subtitle: "Apprentissage collaboratif anonyme",
    submitCase: "Soumettre un cas",
    mySubmissions: "Mes soumissions",
    reviewCases: "Cas à réviser",
    featured: "Cas vedettes",
    caseTitle: "Titre du cas",
    caseSummary: "Résumé anonymisé",
    specialtyArea: "Domaine",
    reviewType: "Type de revue",
    specificQuestions: "Questions spécifiques (une par ligne)",
    submit: "Soumettre",
    cancel: "Annuler",
    pending: "En attente",
    underReview: "En révision",
    reviewed: "Révisé",
    reviewers: "Réviseurs",
    provideFeedback: "Donner feedback",
    viewFeedback: "Voir feedback",
    anonymous: "Anonyme",
    helpful: "Utile",
    rating: "Évaluation",
    feedbackType: "Type de feedback",
    yourFeedback: "Votre feedback",
    experienceLevel: "Niveau d'expérience",
    references: "Références (optionnel)",
    sendFeedback: "Envoyer feedback",
    noReviews: "Aucune révision disponible",
    reviewTypes: {
      diagnostic: "Diagnostic",
      treatment: "Traitement",
      ethical: "Éthique",
      general: "Général"
    },
    specialties: {
      psychology: "Psychologie",
      psychiatry: "Psychiatrie",
      therapy: "Thérapie",
      counseling: "Counseling",
      other: "Autre"
    },
    feedbackTypes: {
      diagnostic_opinion: "Opinion diagnostique",
      treatment_suggestion: "Suggestion de traitement",
      alternative_approach: "Approche alternative",
      support: "Soutien",
      question: "Question"
    },
    experienceLevels: {
      early_career: "Début de carrière",
      mid_career: "Milieu de carrière",
      senior: "Senior",
      expert: "Expert"
    }
  },
  en: {
    title: "Peer Review",
    subtitle: "Anonymous collaborative learning",
    submitCase: "Submit case",
    mySubmissions: "My submissions",
    reviewCases: "Cases to review",
    featured: "Featured cases",
    caseTitle: "Case title",
    caseSummary: "Anonymized summary",
    specialtyArea: "Specialty area",
    reviewType: "Review type",
    specificQuestions: "Specific questions (one per line)",
    submit: "Submit",
    cancel: "Cancel",
    pending: "Pending",
    underReview: "Under review",
    reviewed: "Reviewed",
    reviewers: "Reviewers",
    provideFeedback: "Provide feedback",
    viewFeedback: "View feedback",
    anonymous: "Anonymous",
    helpful: "Helpful",
    rating: "Rating",
    feedbackType: "Feedback type",
    yourFeedback: "Your feedback",
    experienceLevel: "Experience level",
    references: "References (optional)",
    sendFeedback: "Send feedback",
    noReviews: "No reviews available",
    reviewTypes: {
      diagnostic: "Diagnostic",
      treatment: "Treatment",
      ethical: "Ethical",
      general: "General"
    },
    specialties: {
      psychology: "Psychology",
      psychiatry: "Psychiatry",
      therapy: "Therapy",
      counseling: "Counseling",
      other: "Other"
    },
    feedbackTypes: {
      diagnostic_opinion: "Diagnostic opinion",
      treatment_suggestion: "Treatment suggestion",
      alternative_approach: "Alternative approach",
      support: "Support",
      question: "Question"
    },
    experienceLevels: {
      early_career: "Early career",
      mid_career: "Mid-career",
      senior: "Senior",
      expert: "Expert"
    }
  }
};

export default function PeerReviewSystem({ specialistEmail, language }) {
  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [selectedReview, setSelectedReview] = useState(null);
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [newCase, setNewCase] = useState({
    case_title: "",
    case_summary: "",
    specialty_area: "psychology",
    review_type: "diagnostic",
    specific_questions: ""
  });
  const [newFeedback, setNewFeedback] = useState({
    feedback_type: "diagnostic_opinion",
    content: "",
    rating: 5,
    experience_level: "mid_career",
    references: ""
  });
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const { data: peerReviews } = useQuery({
    queryKey: ['peerReviews'],
    queryFn: () => base44.entities.PeerReview.list('-created_date'),
    initialData: [],
  });

  const { data: feedbacks } = useQuery({
    queryKey: ['peerReviewFeedbacks', selectedReview?.id],
    queryFn: () => base44.entities.PeerReviewFeedback.filter({ review_id: selectedReview.id }),
    enabled: !!selectedReview,
    initialData: [],
  });

  const mySubmissions = peerReviews.filter(r => r.created_by === specialistEmail);
  const othersReviews = peerReviews.filter(r => r.created_by !== specialistEmail && r.status !== 'archived');
  const featuredReviews = peerReviews.filter(r => r.is_featured);

  const submitCaseMutation = useMutation({
    mutationFn: async (caseData) => {
      const anonymousId = `spec_${Math.random().toString(36).substr(2, 9)}`;
      const questionsArray = caseData.specific_questions.split('\n').filter(q => q.trim());
      
      return await base44.entities.PeerReview.create({
        ...caseData,
        anonymous_id: anonymousId,
        specific_questions: questionsArray,
        status: 'pending',
        reviewer_count: 0
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['peerReviews'] });
      setShowSubmitForm(false);
      setNewCase({ case_title: "", case_summary: "", specialty_area: "psychology", review_type: "diagnostic", specific_questions: "" });
    },
  });

  const submitFeedbackMutation = useMutation({
    mutationFn: async (feedbackData) => {
      const anonymousReviewerId = `reviewer_${Math.random().toString(36).substr(2, 9)}`;
      const referencesArray = feedbackData.references ? feedbackData.references.split('\n').filter(r => r.trim()) : [];
      
      const feedback = await base44.entities.PeerReviewFeedback.create({
        review_id: selectedReview.id,
        anonymous_reviewer_id: anonymousReviewerId,
        ...feedbackData,
        references: referencesArray
      });

      const currentReviewerCount = selectedReview.reviewer_count || 0;
      const currentAvgRating = selectedReview.average_rating || 0;
      const newAvgRating = ((currentAvgRating * currentReviewerCount) + feedbackData.rating) / (currentReviewerCount + 1);

      await base44.entities.PeerReview.update(selectedReview.id, {
        reviewer_count: currentReviewerCount + 1,
        average_rating: newAvgRating,
        status: 'under_review'
      });

      return feedback;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['peerReviews'] });
      queryClient.invalidateQueries({ queryKey: ['peerReviewFeedbacks'] });
      setShowFeedbackForm(false);
      setNewFeedback({ feedback_type: "diagnostic_opinion", content: "", rating: 5, experience_level: "mid_career", references: "" });
    },
  });

  if (showSubmitForm) {
    return (
      <Card className="border-none shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-blue-500" />
            {t.submitCase}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            placeholder={t.caseTitle}
            value={newCase.case_title}
            onChange={(e) => setNewCase({ ...newCase, case_title: e.target.value })}
          />
          <Textarea
            placeholder={t.caseSummary}
            value={newCase.case_summary}
            onChange={(e) => setNewCase({ ...newCase, case_summary: e.target.value })}
            className="min-h-[150px]"
          />
          <select
            value={newCase.specialty_area}
            onChange={(e) => setNewCase({ ...newCase, specialty_area: e.target.value })}
            className="w-full p-2 border border-gray-300 rounded-lg"
          >
            {Object.entries(t.specialties).map(([key, value]) => (
              <option key={key} value={key}>{value}</option>
            ))}
          </select>
          <select
            value={newCase.review_type}
            onChange={(e) => setNewCase({ ...newCase, review_type: e.target.value })}
            className="w-full p-2 border border-gray-300 rounded-lg"
          >
            {Object.entries(t.reviewTypes).map(([key, value]) => (
              <option key={key} value={key}>{value}</option>
            ))}
          </select>
          <Textarea
            placeholder={t.specificQuestions}
            value={newCase.specific_questions}
            onChange={(e) => setNewCase({ ...newCase, specific_questions: e.target.value })}
            className="min-h-[100px]"
          />
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setShowSubmitForm(false)} className="flex-1">
              {t.cancel}
            </Button>
            <Button
              onClick={() => submitCaseMutation.mutate(newCase)}
              disabled={!newCase.case_title || !newCase.case_summary}
              className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 text-white"
            >
              {t.submit}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (selectedReview) {
    return (
      <Card className="border-none shadow-xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <CardTitle className="text-xl mb-2">{selectedReview.case_title}</CardTitle>
              <div className="flex flex-wrap gap-2">
                <Badge className="bg-blue-500 text-white">{t.specialties[selectedReview.specialty_area]}</Badge>
                <Badge className="bg-purple-500 text-white">{t.reviewTypes[selectedReview.review_type]}</Badge>
                <Badge variant="outline">{selectedReview.anonymous_id}</Badge>
                {selectedReview.average_rating && (
                  <Badge className="bg-yellow-100 text-yellow-800">
                    <Star className="w-3 h-3 mr-1 fill-current" />
                    {selectedReview.average_rating.toFixed(1)}
                  </Badge>
                )}
              </div>
            </div>
            <Button variant="outline" onClick={() => setSelectedReview(null)}>
              {t.cancel}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="p-4 bg-gray-50 rounded-xl">
            <h4 className="font-bold mb-2">{t.caseSummary}</h4>
            <p className="text-gray-700 whitespace-pre-wrap">{selectedReview.case_summary}</p>
          </div>

          {selectedReview.specific_questions && selectedReview.specific_questions.length > 0 && (
            <div className="p-4 bg-blue-50 rounded-xl">
              <h4 className="font-bold mb-2">{t.specificQuestions}</h4>
              <ul className="space-y-2">
                {selectedReview.specific_questions.map((q, idx) => (
                  <li key={idx} className="text-gray-700 flex items-start gap-2">
                    <span className="text-blue-600 mt-1">•</span>
                    <span>{q}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="border-t pt-4">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-bold text-lg">Feedback ({feedbacks.length})</h4>
              {selectedReview.created_by !== specialistEmail && !showFeedbackForm && (
                <Button
                  onClick={() => setShowFeedbackForm(true)}
                  className="bg-gradient-to-r from-green-500 to-emerald-500 text-white"
                >
                  <MessageSquare className="w-4 h-4 mr-2" />
                  {t.provideFeedback}
                </Button>
              )}
            </div>

            {showFeedbackForm && (
              <Card className="mb-4 bg-green-50">
                <CardContent className="p-4 space-y-3">
                  <select
                    value={newFeedback.feedback_type}
                    onChange={(e) => setNewFeedback({ ...newFeedback, feedback_type: e.target.value })}
                    className="w-full p-2 border border-gray-300 rounded-lg"
                  >
                    {Object.entries(t.feedbackTypes).map(([key, value]) => (
                      <option key={key} value={key}>{value}</option>
                    ))}
                  </select>
                  <Textarea
                    placeholder={t.yourFeedback}
                    value={newFeedback.content}
                    onChange={(e) => setNewFeedback({ ...newFeedback, content: e.target.value })}
                    className="min-h-[100px]"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium mb-1">{t.rating}</label>
                      <select
                        value={newFeedback.rating}
                        onChange={(e) => setNewFeedback({ ...newFeedback, rating: parseInt(e.target.value) })}
                        className="w-full p-2 border border-gray-300 rounded-lg"
                      >
                        {[5, 4, 3, 2, 1].map(r => (
                          <option key={r} value={r}>{r} ⭐</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">{t.experienceLevel}</label>
                      <select
                        value={newFeedback.experience_level}
                        onChange={(e) => setNewFeedback({ ...newFeedback, experience_level: e.target.value })}
                        className="w-full p-2 border border-gray-300 rounded-lg"
                      >
                        {Object.entries(t.experienceLevels).map(([key, value]) => (
                          <option key={key} value={key}>{value}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <Textarea
                    placeholder={t.references}
                    value={newFeedback.references}
                    onChange={(e) => setNewFeedback({ ...newFeedback, references: e.target.value })}
                    className="min-h-[60px]"
                  />
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setShowFeedbackForm(false)} className="flex-1">
                      {t.cancel}
                    </Button>
                    <Button
                      onClick={() => submitFeedbackMutation.mutate(newFeedback)}
                      disabled={!newFeedback.content}
                      className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white"
                    >
                      {t.sendFeedback}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="space-y-3">
              {feedbacks.map((feedback, index) => (
                <motion.div
                  key={feedback.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-4 bg-gray-50 rounded-xl"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{feedback.anonymous_reviewer_id}</Badge>
                      <Badge className="bg-purple-100 text-purple-700">{t.feedbackTypes[feedback.feedback_type]}</Badge>
                      <Badge className="bg-blue-100 text-blue-700">{t.experienceLevels[feedback.experience_level]}</Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      {[...Array(feedback.rating)].map((_, i) => (
                        <Star key={i} className="w-3 h-3 text-yellow-500 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="text-gray-700 mb-2">{feedback.content}</p>
                  {feedback.references && feedback.references.length > 0 && (
                    <div className="text-xs text-gray-500 mt-2">
                      <p className="font-semibold mb-1">Références:</p>
                      <ul className="list-disc list-inside">
                        {feedback.references.map((ref, idx) => (
                          <li key={idx}>{ref}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
                    <ThumbsUp className="w-3 h-3" />
                    <span>{feedback.is_helpful} {t.helpful}</span>
                  </div>
                </motion.div>
              ))}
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
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-xl">{t.title}</CardTitle>
              <p className="text-sm text-gray-600">{t.subtitle}</p>
            </div>
          </div>
          <Button
            onClick={() => setShowSubmitForm(true)}
            className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            {t.submitCase}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="review">
          <TabsList className="grid w-full grid-cols-3 mb-4">
            <TabsTrigger value="review">{t.reviewCases}</TabsTrigger>
            <TabsTrigger value="my">{t.mySubmissions}</TabsTrigger>
            <TabsTrigger value="featured">{t.featured}</TabsTrigger>
          </TabsList>

          <TabsContent value="review">
            {othersReviews.length === 0 ? (
              <div className="text-center py-12">
                <Eye className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-400">{t.noReviews}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {othersReviews.map((review, index) => (
                  <motion.div
                    key={review.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => setSelectedReview(review)}
                    className="p-4 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <p className="font-bold text-gray-900 mb-1">{review.case_title}</p>
                        <div className="flex flex-wrap gap-2">
                          <Badge className="bg-blue-500 text-white text-xs">{t.specialties[review.specialty_area]}</Badge>
                          <Badge className="bg-purple-500 text-white text-xs">{t.reviewTypes[review.review_type]}</Badge>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        {review.average_rating && (
                          <Badge className="bg-yellow-100 text-yellow-800">
                            <Star className="w-3 h-3 mr-1 fill-current" />
                            {review.average_rating.toFixed(1)}
                          </Badge>
                        )}
                        <Badge variant="outline" className="text-xs">
                          {review.reviewer_count} {t.reviewers}
                        </Badge>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2">{review.case_summary}</p>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="my">
            {mySubmissions.length === 0 ? (
              <div className="text-center py-12">
                <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-400">{t.noReviews}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {mySubmissions.map((review, index) => (
                  <motion.div
                    key={review.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => setSelectedReview(review)}
                    className="p-4 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <p className="font-bold text-gray-900 mb-1">{review.case_title}</p>
                        <div className="flex flex-wrap gap-2">
                          <Badge className="bg-blue-500 text-white text-xs">{t.specialties[review.specialty_area]}</Badge>
                          <Badge className="bg-gray-500 text-white text-xs">{t[review.status]}</Badge>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {review.reviewer_count} {t.reviewers}
                      </Badge>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="featured">
            {featuredReviews.length === 0 ? (
              <div className="text-center py-12">
                <Award className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-400">{t.noReviews}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {featuredReviews.map((review, index) => (
                  <motion.div
                    key={review.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => setSelectedReview(review)}
                    className="p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl cursor-pointer hover:shadow-lg border-2 border-yellow-300"
                  >
                    <div className="flex items-start gap-3">
                      <Award className="w-8 h-8 text-yellow-600 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="font-bold text-gray-900 mb-1">{review.case_title}</p>
                        <div className="flex flex-wrap gap-2 mb-2">
                          <Badge className="bg-blue-500 text-white text-xs">{t.specialties[review.specialty_area]}</Badge>
                          <Badge className="bg-yellow-500 text-white text-xs">{t.featured}</Badge>
                        </div>
                        <p className="text-sm text-gray-600 line-clamp-2">{review.case_summary}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}