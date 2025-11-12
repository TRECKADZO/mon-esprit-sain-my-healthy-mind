import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Target, Edit, Eye, CheckCircle, Pause, Calendar, TrendingUp } from "lucide-react";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";

const translations = {
  fr: {
    view: "Voir détails",
    edit: "Modifier",
    markComplete: "Marquer comme terminé",
    pause: "Mettre en pause",
    resume: "Reprendre",
    subtasks: "sous-tâches",
    resources: "ressources",
    targetDate: "Échéance",
    categories: {
      anxiety: "Anxiété",
      depression: "Dépression",
      stress: "Stress",
      sleep: "Sommeil",
      therapy: "Thérapie",
      meditation: "Méditation",
      exercise: "Exercice",
      social: "Social",
      other: "Autre"
    },
    statuses: {
      active: "Actif",
      completed: "Complété",
      paused: "En pause",
      cancelled: "Annulé"
    }
  },
  en: {
    view: "View details",
    edit: "Edit",
    markComplete: "Mark as complete",
    pause: "Pause",
    resume: "Resume",
    subtasks: "subtasks",
    resources: "resources",
    targetDate: "Due date",
    categories: {
      anxiety: "Anxiety",
      depression: "Depression",
      stress: "Stress",
      sleep: "Sleep",
      therapy: "Therapy",
      meditation: "Meditation",
      exercise: "Exercise",
      social: "Social",
      other: "Other"
    },
    statuses: {
      active: "Active",
      completed: "Completed",
      paused: "Paused",
      cancelled: "Cancelled"
    }
  }
};

const categoryColors = {
  anxiety: "from-purple-400 to-purple-500",
  depression: "from-blue-400 to-blue-500",
  stress: "from-orange-400 to-orange-500",
  sleep: "from-indigo-400 to-indigo-500",
  therapy: "from-pink-400 to-pink-500",
  meditation: "from-green-400 to-green-500",
  exercise: "from-red-400 to-red-500",
  social: "from-cyan-400 to-cyan-500",
  other: "from-gray-400 to-gray-500"
};

const statusColors = {
  active: "bg-green-100 text-green-800",
  completed: "bg-blue-100 text-blue-800",
  paused: "bg-yellow-100 text-yellow-800",
  cancelled: "bg-red-100 text-red-800"
};

export default function GoalCard({ goal, onView, onEdit, onStatusChange, index, language = "fr" }) {
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;
  const categoryColor = categoryColors[goal.category] || categoryColors.other;

  const completedSubtasks = goal.subtasks?.filter(st => st.completed).length || 0;
  const totalSubtasks = goal.subtasks?.length || 0;
  const linkedResources = goal.linked_resources?.length || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className="border-none shadow-lg hover:shadow-2xl transition-all h-full flex flex-col">
        <CardHeader>
          <div className="flex items-start justify-between mb-3">
            <div className={`w-12 h-12 bg-gradient-to-br ${categoryColor} rounded-xl flex items-center justify-center shadow-lg`}>
              <Target className="w-6 h-6 text-white" />
            </div>
            <Badge className={statusColors[goal.status]}>
              {t.statuses[goal.status]}
            </Badge>
          </div>
          
          <CardTitle className="text-xl font-bold text-gray-900 line-clamp-2 mb-2">
            {goal.title}
          </CardTitle>

          <div className="flex flex-wrap gap-2">
            <Badge variant="outline">{t.categories[goal.category]}</Badge>
            {totalSubtasks > 0 && (
              <Badge variant="secondary">
                {completedSubtasks}/{totalSubtasks} {t.subtasks}
              </Badge>
            )}
            {linkedResources > 0 && (
              <Badge variant="secondary">
                {linkedResources} {t.resources}
              </Badge>
            )}
          </div>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col justify-between">
          <div className="mb-4">
            {goal.description && (
              <p className="text-gray-600 text-sm line-clamp-2 mb-4">{goal.description}</p>
            )}

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Progression</span>
                <span className="font-bold text-gray-900">{goal.progress_percentage || 0}%</span>
              </div>
              <Progress value={goal.progress_percentage || 0} className="h-2" />
            </div>

            {/* Target Date */}
            {goal.target_date && (
              <div className="flex items-center gap-2 text-sm text-gray-600 mt-3">
                <Calendar className="w-4 h-4" />
                <span>
                  {t.targetDate}: {format(new Date(goal.target_date), 'dd MMM yyyy', { locale })}
                </span>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-4 border-t">
            <Button
              onClick={() => onView(goal)}
              variant="outline"
              className="flex-1"
              size="sm"
            >
              <Eye className="w-4 h-4 mr-2" />
              {t.view}
            </Button>
            <Button
              onClick={() => onEdit(goal)}
              variant="outline"
              className="flex-1"
              size="sm"
            >
              <Edit className="w-4 h-4 mr-2" />
              {t.edit}
            </Button>
          </div>

          {goal.status === 'active' && (
            <div className="flex gap-2 mt-2">
              <Button
                onClick={() => onStatusChange(goal.id, 'completed')}
                size="sm"
                className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                {t.markComplete}
              </Button>
              <Button
                onClick={() => onStatusChange(goal.id, 'paused')}
                size="sm"
                variant="outline"
                className="flex-1"
              >
                <Pause className="w-4 h-4 mr-2" />
                {t.pause}
              </Button>
            </div>
          )}

          {goal.status === 'paused' && (
            <Button
              onClick={() => onStatusChange(goal.id, 'active')}
              size="sm"
              className="w-full mt-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white"
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              {t.resume}
            </Button>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}