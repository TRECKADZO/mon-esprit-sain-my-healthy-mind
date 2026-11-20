import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  Trophy, TrendingUp, Calendar, Target, Share2, 
  CheckCircle2, Plus, Award, Users
} from "lucide-react";
import { format } from "date-fns";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import toast from "react-hot-toast";

const translations = {
  fr: {
    closeDialog: "Fermer",
    addProgress: "Ajouter progression",
    value: "Valeur",
    note: "Note (optionnel)",
    save: "Enregistrer",
    yourProgress: "Votre progression",
    target: "Objectif",
    dailyLog: "Journal quotidien",
    shareSuccess: "Partager mon succès",
    shareMessage: "Message de partage",
    share: "Partager",
    completed: "Défi complété !",
    congratulations: "Félicitations ! Vous avez gagné",
    points: "points et un badge",
    participants: "participants",
    completions: "complétés",
    progressSaved: "Progression enregistrée",
    challengeCompleted: "Défi complété !",
    successShared: "Succès partagé"
  },
  en: {
    closeDialog: "Close",
    addProgress: "Add progress",
    value: "Value",
    note: "Note (optional)",
    save: "Save",
    yourProgress: "Your progress",
    target: "Target",
    dailyLog: "Daily log",
    shareSuccess: "Share my success",
    shareMessage: "Share message",
    share: "Share",
    completed: "Challenge completed!",
    congratulations: "Congratulations! You earned",
    points: "points and a badge",
    participants: "participants",
    completions: "completed",
    progressSaved: "Progress saved",
    challengeCompleted: "Challenge completed!",
    successShared: "Success shared"
  }
};

export default function ChallengeDetail({ challenge, participation, open, onClose, language = "fr" }) {
  const [progressValue, setProgressValue] = useState("");
  const [progressNote, setProgressNote] = useState("");
  const [shareMessage, setShareMessage] = useState("");
  const [showShare, setShowShare] = useState(false);
  const t = translations[language];
  const queryClient = useQueryClient();

  const updateProgressMutation = useMutation({
    mutationFn: async ({ value, note }) => {
      const newProgress = participation.current_progress + parseFloat(value);
      const isCompleting = newProgress >= participation.target_value;

      const dailyLogs = [...(participation.daily_logs || []), {
        date: new Date().toISOString().split('T')[0],
        value: parseFloat(value),
        note: note || ''
      }];

      const updateData = {
        current_progress: newProgress,
        daily_logs: dailyLogs
      };

      if (isCompleting && !participation.is_completed) {
        updateData.is_completed = true;
        updateData.completed_date = new Date().toISOString();
        updateData.points_earned = challenge.points_reward;
        updateData.badge_earned = challenge.badge_icon;

        // Award badge
        await base44.entities.EmployeeBadge.create({
          organization_id: participation.organization_id,
          user_email: participation.user_email,
          badge_id: `challenge_${challenge.id}`,
          badge_name_fr: `Défi: ${challenge.title_fr}`,
          badge_name_en: `Challenge: ${challenge.title_en}`,
          badge_description_fr: challenge.description_fr,
          badge_description_en: challenge.description_en,
          icon: challenge.badge_icon || 'Trophy',
          color: challenge.color || 'from-yellow-500 to-orange-500',
          earned_date: new Date().toISOString(),
          points_value: challenge.points_reward,
          rarity: 'rare',
          challenge_id: challenge.id
        });

        // Update challenge stats
        await base44.entities.CompanyChallenge.update(challenge.id, {
          completions_count: (challenge.completions_count || 0) + 1
        });

        // Update member stats
        const members = await base44.entities.OrganizationMember.filter({
          user_email: participation.user_email,
          organization_id: participation.organization_id
        });
        if (members[0]) {
          await base44.entities.OrganizationMember.update(members[0].id, {
            assessments_completed: (members[0].assessments_completed || 0) + 1
          });
        }
      }

      return await base44.entities.ChallengeParticipation.update(participation.id, updateData);
    },
    // Optimistic UI: progress moves instantly, rolled back if the save fails
    onMutate: async ({ value, note }) => {
      await queryClient.cancelQueries({ queryKey: ['challengeParticipations'] });
      const previous = queryClient.getQueryData(['challengeParticipations']);
      const delta = parseFloat(value) || 0;
      queryClient.setQueryData(['challengeParticipations'], (old) =>
        Array.isArray(old)
          ? old.map((p) =>
              p.id === participation.id
                ? {
                    ...p,
                    current_progress: (p.current_progress || 0) + delta,
                    daily_logs: [
                      ...(p.daily_logs || []),
                      { date: new Date().toISOString().split('T')[0], value: delta, note: note || '' }
                    ]
                  }
                : p
            )
          : old
      );
      return { previous };
    },
    onError: (_error, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(['challengeParticipations'], context.previous);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['challengeParticipations'] });
      queryClient.invalidateQueries({ queryKey: ['companyChallenges'] });
      setProgressValue("");
      setProgressNote("");
      
      if (data.is_completed) {
        toast.success(t.challengeCompleted);
        setShowShare(true);
      } else {
        toast.success(t.progressSaved);
      }
    }
  });

  const shareMutation = useMutation({
    mutationFn: async () => {
      await base44.entities.ChallengeParticipation.update(participation.id, {
        shared_publicly: true,
        shared_message: shareMessage
      });
    },
    onSuccess: () => {
      toast.success(t.successShared);
      setShowShare(false);
      onClose();
    }
  });

  if (!challenge || !participation) return null;

  const title = language === 'fr' ? challenge.title_fr : challenge.title_en;
  const progress = Math.min((participation.current_progress / participation.target_value) * 100, 100);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className={`w-12 h-12 bg-gradient-to-br ${challenge.color} rounded-xl flex items-center justify-center`}>
              <Trophy className="w-6 h-6 text-white" />
            </div>
            {title}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Completion celebration */}
          {participation.is_completed && !showShare && (
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 rounded-xl p-6 text-center">
              <Award className="w-16 h-16 text-green-600 mx-auto mb-3" />
              <h3 className="text-xl font-bold text-green-900 mb-2">{t.completed}</h3>
              <p className="text-green-700">
                {t.congratulations} <span className="font-bold">{challenge.points_reward}</span> {t.points}
              </p>
              <Button
                onClick={() => setShowShare(true)}
                className="mt-4 bg-gradient-to-r from-blue-500 to-purple-500"
              >
                <Share2 className="w-4 h-4 mr-2" />
                {t.shareSuccess}
              </Button>
            </div>
          )}

          {/* Share form */}
          {showShare && (
            <div className="bg-blue-50 rounded-xl p-4 space-y-3">
              <h4 className="font-semibold text-blue-900">{t.shareSuccess}</h4>
              <Textarea
                placeholder={t.shareMessage}
                value={shareMessage}
                onChange={(e) => setShareMessage(e.target.value)}
                className="bg-white"
              />
              <Button
                onClick={() => shareMutation.mutate()}
                disabled={shareMutation.isPending}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500"
              >
                <Share2 className="w-4 h-4 mr-2" />
                {t.share}
              </Button>
            </div>
          )}

          {/* Progress */}
          {!participation.is_completed && (
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="font-semibold">{t.yourProgress}</span>
                <span className="font-bold text-blue-600">
                  {participation.current_progress} / {participation.target_value} {challenge.target_unit}
                </span>
              </div>
              <Progress value={progress} className="h-3" />
            </div>
          )}

          {/* Add progress form */}
          {!participation.is_completed && (
            <div className="bg-gray-50 rounded-xl p-4 space-y-3">
              <h4 className="font-semibold text-gray-900">{t.addProgress}</h4>
              <div>
                <label className="text-sm text-gray-600">{t.value}</label>
                <Input
                  type="number"
                  placeholder={challenge.target_unit}
                  value={progressValue}
                  onChange={(e) => setProgressValue(e.target.value)}
                />
              </div>
              <div>
                <label className="text-sm text-gray-600">{t.note}</label>
                <Input
                  placeholder={t.note}
                  value={progressNote}
                  onChange={(e) => setProgressNote(e.target.value)}
                />
              </div>
              <Button
                onClick={() => updateProgressMutation.mutate({ value: progressValue, note: progressNote })}
                disabled={!progressValue || updateProgressMutation.isPending}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-500"
              >
                <Plus className="w-4 h-4 mr-2" />
                {t.save}
              </Button>
            </div>
          )}

          {/* Daily logs */}
          {participation.daily_logs && participation.daily_logs.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">{t.dailyLog}</h4>
              <div className="space-y-2">
                {[...participation.daily_logs].reverse().slice(0, 5).map((log, index) => (
                  <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium">{format(new Date(log.date), 'dd MMM yyyy')}</p>
                        {log.note && <p className="text-xs text-gray-500">{log.note}</p>}
                      </div>
                    </div>
                    <Badge className="bg-blue-500">+{log.value} {challenge.target_unit}</Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-purple-50 p-4 rounded-xl text-center">
              <Users className="w-6 h-6 text-purple-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-purple-900">{challenge.participants_count}</p>
              <p className="text-xs text-purple-600">{t.participants}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-xl text-center">
              <CheckCircle2 className="w-6 h-6 text-green-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-green-900">{challenge.completions_count || 0}</p>
              <p className="text-xs text-green-600">{t.completions}</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}