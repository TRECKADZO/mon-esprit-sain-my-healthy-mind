import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trophy, Users, TrendingUp, Edit2, Trash2, Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";
import AIChallengeGenerator from "./AIChallengeGenerator";

const translations = {
  fr: {
    title: "Gestion des défis",
    createChallenge: "Créer un défi",
    editChallenge: "Modifier le défi",
    challengeName: "Nom du défi",
    challengeNamePlaceholder: "Ex: 10 000 pas par jour",
    description: "Description",
    descriptionPlaceholder: "Décrivez le défi...",
    category: "Catégorie",
    type: "Type",
    weekly: "Hebdomadaire",
    monthly: "Mensuel",
    ongoing: "Continu",
    pointsReward: "Points de récompense",
    targetValue: "Objectif",
    targetUnit: "Unité",
    startDate: "Date de début",
    endDate: "Date de fin",
    status: "Statut",
    active: "Actif",
    upcoming: "À venir",
    completed: "Terminé",
    archived: "Archivé",
    featured: "Mis en avant",
    save: "Enregistrer",
    cancel: "Annuler",
    delete: "Supprimer",
    edit: "Modifier",
    participants: "Participants",
    completions: "Complétés",
    activeChallenges: "Défis actifs",
    archivedChallenges: "Défis archivés",
    noChallenges: "Aucun défi créé",
    createFirst: "Créez votre premier défi pour engager vos employés",
    confirmDelete: "Êtes-vous sûr de vouloir supprimer ce défi ?",
    challengeCreated: "Défi créé avec succès",
    challengeUpdated: "Défi mis à jour",
    challengeDeleted: "Défi supprimé",
    physical: "Physique",
    mental: "Mental",
    nutrition: "Nutrition",
    sleep: "Sommeil",
    social: "Social",
    mindfulness: "Pleine conscience"
  },
  en: {
    title: "Challenge Management",
    createChallenge: "Create challenge",
    editChallenge: "Edit challenge",
    challengeName: "Challenge name",
    challengeNamePlaceholder: "Ex: 10,000 steps per day",
    description: "Description",
    descriptionPlaceholder: "Describe the challenge...",
    category: "Category",
    type: "Type",
    weekly: "Weekly",
    monthly: "Monthly",
    ongoing: "Ongoing",
    pointsReward: "Reward points",
    targetValue: "Target",
    targetUnit: "Unit",
    startDate: "Start date",
    endDate: "End date",
    status: "Status",
    active: "Active",
    upcoming: "Upcoming",
    completed: "Completed",
    archived: "Archived",
    featured: "Featured",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    edit: "Edit",
    participants: "Participants",
    completions: "Completed",
    activeChallenges: "Active challenges",
    archivedChallenges: "Archived challenges",
    noChallenges: "No challenges created",
    createFirst: "Create your first challenge to engage your employees",
    confirmDelete: "Are you sure you want to delete this challenge?",
    challengeCreated: "Challenge created successfully",
    challengeUpdated: "Challenge updated",
    challengeDeleted: "Challenge deleted",
    physical: "Physical",
    mental: "Mental",
    nutrition: "Nutrition",
    sleep: "Sleep",
    social: "Social",
    mindfulness: "Mindfulness"
  }
};

const categoryColors = {
  physical: "from-blue-500 to-cyan-500",
  mental: "from-purple-500 to-pink-500",
  nutrition: "from-green-500 to-emerald-500",
  sleep: "from-indigo-500 to-blue-500",
  social: "from-orange-500 to-red-500",
  mindfulness: "from-violet-500 to-purple-500"
};

export default function ChallengeManager({ organization, language = "fr" }) {
  const [showDialog, setShowDialog] = useState(false);
  const [editingChallenge, setEditingChallenge] = useState(null);
  const [formData, setFormData] = useState({
    title_fr: "",
    title_en: "",
    description_fr: "",
    description_en: "",
    type: "weekly",
    category: "physical",
    difficulty: "medium",
    points_reward: 50,
    bonus_points: 0,
    target_value: 10000,
    target_unit: "steps",
    start_date: new Date().toISOString().split('T')[0],
    end_date: "",
    status: "active",
    is_featured: false,
    is_recurring: false,
    recurrence_frequency: "weekly",
    is_team_challenge: false,
    team_size: 4,
    leaderboard_enabled: true,
    public_recognition: true
  });

  const queryClient = useQueryClient();
  const t = translations[language];

  const { data: challenges, isLoading } = useQuery({
    queryKey: ['companyChallenges', organization.id],
    queryFn: () => base44.entities.CompanyChallenge.filter({ organization_id: organization.id }),
    initialData: []
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.CompanyChallenge.create({
      ...data,
      organization_id: organization.id,
      icon: "Trophy",
      color: categoryColors[data.category],
      participants_count: 0,
      completions_count: 0
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companyChallenges'] });
      toast.success(t.challengeCreated);
      handleClose();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.CompanyChallenge.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companyChallenges'] });
      toast.success(t.challengeUpdated);
      handleClose();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.CompanyChallenge.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companyChallenges'] });
      toast.success(t.challengeDeleted);
    }
  });

  const handleClose = () => {
    setShowDialog(false);
    setEditingChallenge(null);
    setFormData({
      title_fr: "",
      title_en: "",
      description_fr: "",
      description_en: "",
      type: "weekly",
      category: "physical",
      points_reward: 50,
      target_value: 10000,
      target_unit: "steps",
      start_date: new Date().toISOString().split('T')[0],
      end_date: "",
      status: "active",
      is_featured: false
    });
  };

  const handleEdit = (challenge) => {
    setEditingChallenge(challenge);
    setFormData({
      title_fr: challenge.title_fr,
      title_en: challenge.title_en,
      description_fr: challenge.description_fr || "",
      description_en: challenge.description_en || "",
      type: challenge.type,
      category: challenge.category,
      points_reward: challenge.points_reward,
      target_value: challenge.target_value,
      target_unit: challenge.target_unit,
      start_date: challenge.start_date,
      end_date: challenge.end_date,
      status: challenge.status,
      is_featured: challenge.is_featured || false
    });
    setShowDialog(true);
  };

  const handleSubmit = () => {
    if (editingChallenge) {
      updateMutation.mutate({ id: editingChallenge.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleAISuggestion = (suggestion) => {
    const today = new Date();
    const endDate = new Date(today);
    endDate.setDate(endDate.getDate() + suggestion.duration);

    setFormData({
      title_fr: suggestion.title_fr,
      title_en: suggestion.title_en,
      description_fr: suggestion.description_fr,
      description_en: suggestion.description_en,
      type: suggestion.type,
      category: suggestion.category,
      points_reward: suggestion.points_reward,
      target_value: suggestion.target_value,
      target_unit: suggestion.target_unit,
      start_date: today.toISOString().split('T')[0],
      end_date: endDate.toISOString().split('T')[0],
      status: "active",
      is_featured: false
    });
    setShowDialog(true);
  };

  const handleDelete = (challenge) => {
    if (confirm(t.confirmDelete)) {
      deleteMutation.mutate(challenge.id);
    }
  };

  const activeChallenges = challenges.filter(c => c.status === 'active');
  const archivedChallenges = challenges.filter(c => c.status !== 'active');

  return (
    <div className="space-y-6">
      {/* AI Generator */}
      <AIChallengeGenerator 
        organization={organization} 
        onSelectChallenge={handleAISuggestion}
        language={language}
      />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t.title}</h2>
          <p className="text-sm text-gray-600">
            {challenges.length} {language === 'fr' ? 'défis créés' : 'challenges created'}
          </p>
        </div>
        <Button
          onClick={() => setShowDialog(true)}
          className="bg-gradient-to-r from-blue-500 to-purple-500"
        >
          <Plus className="w-4 h-4 mr-2" />
          {t.createChallenge}
        </Button>
      </div>

      {/* Active Challenges */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{t.activeChallenges}</h3>
        {activeChallenges.length === 0 ? (
          <Card className="border-2 border-dashed">
            <CardContent className="text-center py-12">
              <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">{t.noChallenges}</h3>
              <p className="text-sm text-gray-500 mb-4">{t.createFirst}</p>
              <Button onClick={() => setShowDialog(true)} variant="outline">
                <Plus className="w-4 h-4 mr-2" />
                {t.createChallenge}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {activeChallenges.map((challenge) => (
              <Card key={challenge.id} className="border-none shadow-lg hover:shadow-xl transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 bg-gradient-to-br ${challenge.color} rounded-xl flex items-center justify-center shadow-md`}>
                        <Trophy className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-base">
                          {language === 'fr' ? challenge.title_fr : challenge.title_en}
                        </CardTitle>
                        <div className="flex flex-wrap gap-1 mt-1">
                          <Badge variant="outline" className="text-xs">
                            {t[challenge.category]}
                          </Badge>
                          {challenge.is_featured && (
                            <Badge className="bg-yellow-500 text-xs">★ Featured</Badge>
                          )}
                          {challenge.is_recurring && (
                            <Badge className="bg-purple-100 text-purple-800 text-xs">🔄</Badge>
                          )}
                          {challenge.is_team_challenge && (
                            <Badge className="bg-blue-100 text-blue-800 text-xs">👥</Badge>
                          )}
                          {challenge.difficulty && (
                            <Badge variant="outline" className="text-xs">
                              {challenge.difficulty === 'easy' ? '⭐' : challenge.difficulty === 'medium' ? '⭐⭐' : '⭐⭐⭐'}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    {language === 'fr' ? challenge.description_fr : challenge.description_en}
                  </p>
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="text-center">
                      <Users className="w-4 h-4 text-gray-400 mx-auto mb-1" />
                      <p className="text-lg font-bold text-gray-900">{challenge.participants_count || 0}</p>
                      <p className="text-xs text-gray-500">{t.participants}</p>
                    </div>
                    <div className="text-center">
                      <TrendingUp className="w-4 h-4 text-gray-400 mx-auto mb-1" />
                      <p className="text-lg font-bold text-gray-900">{challenge.completions_count || 0}</p>
                      <p className="text-xs text-gray-500">{t.completions}</p>
                    </div>
                    <div className="text-center">
                      <Trophy className="w-4 h-4 text-gray-400 mx-auto mb-1" />
                      <p className="text-lg font-bold text-gray-900">{challenge.points_reward}</p>
                      <p className="text-xs text-gray-500">points</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleEdit(challenge)}
                      variant="outline"
                      size="sm"
                      className="flex-1"
                    >
                      <Edit2 className="w-4 h-4 mr-1" />
                      {t.edit}
                    </Button>
                    <Button
                      onClick={() => handleDelete(challenge)}
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Archived Challenges */}
      {archivedChallenges.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">{t.archivedChallenges}</h3>
          <div className="grid md:grid-cols-2 gap-4">
            {archivedChallenges.map((challenge) => (
              <Card key={challenge.id} className="border-none shadow-md opacity-60">
                <CardHeader>
                  <CardTitle className="text-base">
                    {language === 'fr' ? challenge.title_fr : challenge.title_en}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center">
                    <Badge variant="outline">{t[challenge.status]}</Badge>
                    <div className="flex gap-2">
                      <Button onClick={() => handleEdit(challenge)} variant="outline" size="sm">
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        onClick={() => handleDelete(challenge)}
                        variant="outline"
                        size="sm"
                        className="text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={handleClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingChallenge ? t.editChallenge : t.createChallenge}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label>{t.challengeName} (FR)</Label>
                <Input
                  value={formData.title_fr}
                  onChange={(e) => setFormData({...formData, title_fr: e.target.value})}
                  placeholder={t.challengeNamePlaceholder}
                />
              </div>
              <div>
                <Label>{t.challengeName} (EN)</Label>
                <Input
                  value={formData.title_en}
                  onChange={(e) => setFormData({...formData, title_en: e.target.value})}
                  placeholder={t.challengeNamePlaceholder}
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label>{t.description} (FR)</Label>
                <Textarea
                  value={formData.description_fr}
                  onChange={(e) => setFormData({...formData, description_fr: e.target.value})}
                  placeholder={t.descriptionPlaceholder}
                  rows={3}
                />
              </div>
              <div>
                <Label>{t.description} (EN)</Label>
                <Textarea
                  value={formData.description_en}
                  onChange={(e) => setFormData({...formData, description_en: e.target.value})}
                  placeholder={t.descriptionPlaceholder}
                  rows={3}
                />
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <Label>{t.category}</Label>
                <Select value={formData.category} onValueChange={(val) => setFormData({...formData, category: val})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="physical">{t.physical}</SelectItem>
                    <SelectItem value="mental">{t.mental}</SelectItem>
                    <SelectItem value="nutrition">{t.nutrition}</SelectItem>
                    <SelectItem value="sleep">{t.sleep}</SelectItem>
                    <SelectItem value="social">{t.social}</SelectItem>
                    <SelectItem value="mindfulness">{t.mindfulness}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>{t.type}</Label>
                <Select value={formData.type} onValueChange={(val) => setFormData({...formData, type: val})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="weekly">{t.weekly}</SelectItem>
                    <SelectItem value="monthly">{t.monthly}</SelectItem>
                    <SelectItem value="ongoing">{t.ongoing}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>{t.status}</Label>
                <Select value={formData.status} onValueChange={(val) => setFormData({...formData, status: val})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">{t.active}</SelectItem>
                    <SelectItem value="upcoming">{t.upcoming}</SelectItem>
                    <SelectItem value="completed">{t.completed}</SelectItem>
                    <SelectItem value="archived">{t.archived}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <Label>{t.pointsReward}</Label>
                <Input
                  type="number"
                  value={formData.points_reward}
                  onChange={(e) => setFormData({...formData, points_reward: parseInt(e.target.value)})}
                />
              </div>
              <div>
                <Label>{t.targetValue}</Label>
                <Input
                  type="number"
                  value={formData.target_value}
                  onChange={(e) => setFormData({...formData, target_value: parseInt(e.target.value)})}
                />
              </div>
              <div>
                <Label>{t.targetUnit}</Label>
                <Input
                  value={formData.target_unit}
                  onChange={(e) => setFormData({...formData, target_unit: e.target.value})}
                  placeholder="steps, minutes, days..."
                />
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <Label>{language === 'fr' ? 'Difficulté' : 'Difficulty'}</Label>
                <Select value={formData.difficulty} onValueChange={(val) => setFormData({...formData, difficulty: val})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">{language === 'fr' ? '⭐ Facile' : '⭐ Easy'}</SelectItem>
                    <SelectItem value="medium">{language === 'fr' ? '⭐⭐ Moyen' : '⭐⭐ Medium'}</SelectItem>
                    <SelectItem value="hard">{language === 'fr' ? '⭐⭐⭐ Difficile' : '⭐⭐⭐ Hard'}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{t.startDate}</Label>
                <Input
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({...formData, start_date: e.target.value})}
                />
              </div>
              <div>
                <Label>{t.endDate}</Label>
                <Input
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({...formData, end_date: e.target.value})}
                />
              </div>
            </div>

            <div className="space-y-4 border-t pt-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label className="flex items-center gap-2 mb-2">
                    <input
                      type="checkbox"
                      checked={formData.is_recurring}
                      onChange={(e) => setFormData({...formData, is_recurring: e.target.checked})}
                      className="rounded"
                    />
                    🔄 {language === 'fr' ? 'Défi récurrent' : 'Recurring challenge'}
                  </Label>
                  {formData.is_recurring && (
                    <Select value={formData.recurrence_frequency} onValueChange={(val) => setFormData({...formData, recurrence_frequency: val})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="weekly">{language === 'fr' ? 'Hebdomadaire' : 'Weekly'}</SelectItem>
                        <SelectItem value="monthly">{language === 'fr' ? 'Mensuel' : 'Monthly'}</SelectItem>
                        <SelectItem value="quarterly">{language === 'fr' ? 'Trimestriel' : 'Quarterly'}</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                </div>

                <div>
                  <Label className="flex items-center gap-2 mb-2">
                    <input
                      type="checkbox"
                      checked={formData.is_team_challenge}
                      onChange={(e) => setFormData({...formData, is_team_challenge: e.target.checked})}
                      className="rounded"
                    />
                    👥 {language === 'fr' ? 'Défi par équipe' : 'Team challenge'}
                  </Label>
                  {formData.is_team_challenge && (
                    <Input
                      type="number"
                      value={formData.team_size}
                      onChange={(e) => setFormData({...formData, team_size: parseInt(e.target.value)})}
                      placeholder={language === 'fr' ? 'Taille des équipes' : 'Team size'}
                      min={2}
                      max={10}
                    />
                  )}
                </div>
              </div>

              <div>
                <Label>{language === 'fr' ? 'Points bonus (performances exceptionnelles)' : 'Bonus points (exceptional performance)'}</Label>
                <Input
                  type="number"
                  value={formData.bonus_points}
                  onChange={(e) => setFormData({...formData, bonus_points: parseInt(e.target.value)})}
                  min={0}
                />
              </div>

              <div className="flex gap-4">
                <Label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.leaderboard_enabled}
                    onChange={(e) => setFormData({...formData, leaderboard_enabled: e.target.checked})}
                    className="rounded"
                  />
                  📊 {language === 'fr' ? 'Classement activé' : 'Leaderboard enabled'}
                </Label>
                <Label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.public_recognition}
                    onChange={(e) => setFormData({...formData, public_recognition: e.target.checked})}
                    className="rounded"
                  />
                  🏆 {language === 'fr' ? 'Reconnaissance publique' : 'Public recognition'}
                </Label>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.is_featured}
                onChange={(e) => setFormData({...formData, is_featured: e.target.checked})}
                className="w-4 h-4"
              />
              <Label>{t.featured}</Label>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={handleClose}>
                {t.cancel}
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={!formData.title_fr || !formData.title_en || createMutation.isPending || updateMutation.isPending}
                className="bg-gradient-to-r from-blue-500 to-purple-500"
              >
                {t.save}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}