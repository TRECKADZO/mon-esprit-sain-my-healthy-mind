import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Star, MessageSquare, ThumbsUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    title: "Avis des patients",
    writeReview: "Écrire un avis",
    yourRating: "Votre note",
    yourComment: "Votre commentaire",
    submit: "Publier",
    cancel: "Annuler",
    verified: "Vérifié",
    wouldRecommend: "Recommande ce thérapeute",
    helpful: "Utile",
    noReviews: "Aucun avis pour le moment"
  },
  en: {
    title: "Patient Reviews",
    writeReview: "Write a Review",
    yourRating: "Your Rating",
    yourComment: "Your Comment",
    submit: "Submit",
    cancel: "Cancel",
    verified: "Verified",
    wouldRecommend: "Would recommend",
    helpful: "Helpful",
    noReviews: "No reviews yet"
  }
};

export default function ReviewSection({ therapistId, therapistEmail, language = "fr" }) {
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const queryClient = useQueryClient();
  const t = translations[language];

  const { data: reviews = [] } = useQuery({
    queryKey: ['reviews', therapistId],
    queryFn: async () => {
      const allReviews = await base44.entities.TherapistReview.list('-created_date');
      return allReviews.filter(r => r.therapist_id === therapistId && r.status === 'approved');
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (data) => {
      const user = await base44.auth.me();
      const settings = await base44.entities.UserSettings.list();
      const displayName = settings[0]?.display_name || user.full_name || "Anonyme";

      return await base44.entities.TherapistReview.create({
        therapist_id: therapistId,
        therapist_email: therapistEmail,
        patient_email: user.email,
        patient_display_name: displayName,
        rating: data.rating,
        comment: data.comment,
        would_recommend: data.rating >= 4,
        status: 'pending'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', therapistId] });
      setShowForm(false);
      setComment("");
      setRating(5);
    }
  });

  const handleSubmit = () => {
    submitMutation.mutate({ rating, comment });
  };

  return (
    <div className="space-y-4">
      <Card className="border-none shadow-lg">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-blue-600" />
            {t.title}
          </CardTitle>
          {!showForm && (
            <Button onClick={() => setShowForm(true)} size="sm">
              {t.writeReview}
            </Button>
          )}
        </CardHeader>
        <CardContent>
          <AnimatePresence>
            {showForm && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-6 p-4 bg-blue-50 rounded-xl"
              >
                <div className="mb-4">
                  <p className="text-sm font-medium mb-2">{t.yourRating}</p>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button
                        key={star}
                        onClick={() => setRating(star)}
                        className="transition-transform hover:scale-110"
                      >
                        <Star
                          className={`w-8 h-8 ${
                            star <= rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-sm font-medium mb-2">{t.yourComment}</p>
                  <Textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={4}
                    placeholder="Partagez votre expérience..."
                  />
                </div>

                <div className="flex gap-2">
                  <Button onClick={handleSubmit} disabled={submitMutation.isPending}>
                    {t.submit}
                  </Button>
                  <Button variant="outline" onClick={() => setShowForm(false)}>
                    {t.cancel}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {reviews.length === 0 ? (
            <p className="text-center text-gray-500 py-8">{t.noReviews}</p>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <div key={review.id} className="p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-medium text-gray-900">{review.patient_display_name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex">
                          {[1, 2, 3, 4, 5].map(star => (
                            <Star
                              key={star}
                              className={`w-4 h-4 ${
                                star <= review.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                        {review.is_verified && (
                          <Badge variant="secondary" className="text-xs">{t.verified}</Badge>
                        )}
                      </div>
                    </div>
                    <span className="text-xs text-gray-500">
                      {new Date(review.created_date).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <p className="text-gray-700 mb-2">{review.comment}</p>
                  
                  {review.would_recommend && (
                    <div className="flex items-center gap-1 text-sm text-green-600">
                      <ThumbsUp className="w-4 h-4" />
                      <span>{t.wouldRecommend}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}