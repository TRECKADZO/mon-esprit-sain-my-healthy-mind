import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  ArrowLeft, 
  Edit, 
  Target, 
  CheckCircle,
  Calendar,
  TrendingUp,
  BookOpen,
  ChevronRight
} from "lucide-react";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";

const translations = {
  fr: {
    back: "Retour",
    edit: "Modifier",
    progress: "Progression",
    smartCriteria: "Critères SMART",
    specific: "Spécifique",
    measurable: "Mesurable",
    achievable: "Atteignable",
    relevant: "Réaliste/Pertinent",
    timeBound: "Temporellement défini",
    measurement: "Mesure",
    targetType: "Type",
    targetValue: "Cible",
    currentValue: "Actuel",
    startDate: "Début",
    targetDate: "Échéance",
    subtasks: "Sous-tâches",
    linkedResources: "Ressources liées",
    viewResource: "Voir",
    noSubtasks: "Aucune sous-tâche",
    noResources: "Aucune ressource liée",
    progressChart: "Graphique de progression",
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
    }
  },
  en: {
    back: "Back",
    edit: "Edit",
    progress: "Progress",
    smartCriteria: "SMART Criteria",
    specific: "Specific",
    measurable: "Measurable",
    achievable: "Achievable",
    relevant: "Relevant",
    timeBound: "Time-bound",
    measurement: "Measurement",
    targetType: "Type",
    targetValue: "Target",
    currentValue: "Current",
    startDate: "Start",
    targetDate: "Due date",
    subtasks: "Sub-tasks",
    linkedResources: "Linked Resources",
    viewResource: "View",
    noSubtasks: "No sub-tasks",
    noResources: "No linked resources",
    progressChart: "Progress chart",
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
    }
  }
};

export default function GoalDetail({ goal, onBack, onEdit, onUpdate, resources, language = "fr" }) {
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const toggleSubtask = (index) => {
    const updatedSubtasks = [...goal.subtasks];
    updatedSubtasks[index] = {
      ...updatedSubtasks[index],
      completed: !updatedSubtasks[index].completed,
      completed_date: !updatedSubtasks[index].completed ? new Date().toISOString() : null
    };

    const completedCount = updatedSubtasks.filter(st => st.completed).length;
    const newProgress = Math.round((completedCount / updatedSubtasks.length) * 100);

    onUpdate(goal.id, {
      subtasks: updatedSubtasks,
      current_value: completedCount,
      progress_percentage: newProgress
    });
  };

  // Mock progress data for chart
  const progressData = [
    { date: format(new Date(goal.start_date || Date.now()), 'dd MMM', { locale }), value: 0 },
    { date: format(new Date(), 'dd MMM', { locale }), value: goal.progress_percentage || 0 }
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          {t.back}
        </Button>
        <Button onClick={() => onEdit(goal)} variant="outline">
          <Edit className="w-4 h-4 mr-2" />
          {t.edit}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header Card */}
          <Card className="border-none shadow-xl">
            <CardHeader>
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-3">
                    <Badge className="bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                      {t.categories[goal.category]}
                    </Badge>
                  </div>
                  <CardTitle className="text-3xl font-bold text-gray-900 mb-3">
                    {goal.title}
                  </CardTitle>
                  {goal.description && (
                    <p className="text-gray-600 text-lg">{goal.description}</p>
                  )}
                </div>
                <Target className="w-16 h-16 text-blue-500 opacity-20" />
              </div>

              {/* Progress */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">{t.progress}</span>
                  <span className="text-2xl font-bold text-gray-900">{goal.progress_percentage || 0}%</span>
                </div>
                <Progress value={goal.progress_percentage || 0} className="h-3" />
              </div>
            </CardHeader>
          </Card>

          {/* Progress Chart */}
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-500" />
                {t.progressChart}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={progressData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Line 
                    type="monotone" 
                    dataKey="value" 
                    stroke="#8b5cf6" 
                    strokeWidth={3}
                    dot={{ fill: '#8b5cf6', r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* SMART Criteria */}
          {goal.specific && (
            <Card className="border-none shadow-xl bg-gradient-to-br from-blue-50 to-purple-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-purple-500" />
                  {t.smartCriteria}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {goal.specific && (
                  <div>
                    <h4 className="font-bold text-gray-900 mb-1">S - {t.specific}</h4>
                    <p className="text-gray-700">{goal.specific}</p>
                  </div>
                )}
                {goal.measurable && (
                  <div>
                    <h4 className="font-bold text-gray-900 mb-1">M - {t.measurable}</h4>
                    <p className="text-gray-700">{goal.measurable}</p>
                  </div>
                )}
                {goal.achievable && (
                  <div>
                    <h4 className="font-bold text-gray-900 mb-1">A - {t.achievable}</h4>
                    <p className="text-gray-700">{goal.achievable}</p>
                  </div>
                )}
                {goal.relevant && (
                  <div>
                    <h4 className="font-bold text-gray-900 mb-1">R - {t.relevant}</h4>
                    <p className="text-gray-700">{goal.relevant}</p>
                  </div>
                )}
                {goal.time_bound && (
                  <div>
                    <h4 className="font-bold text-gray-900 mb-1">T - {t.timeBound}</h4>
                    <p className="text-gray-700">{goal.time_bound}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Subtasks */}
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-orange-500" />
                {t.subtasks}
                {goal.subtasks && goal.subtasks.length > 0 && (
                  <Badge className="ml-auto">
                    {goal.subtasks.filter(st => st.completed).length}/{goal.subtasks.length}
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {goal.subtasks && goal.subtasks.length > 0 ? (
                <div className="space-y-3">
                  {goal.subtasks.map((subtask, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        subtask.completed 
                          ? 'bg-green-50 border-green-200' 
                          : 'bg-white border-gray-200'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <Checkbox
                          checked={subtask.completed}
                          onCheckedChange={() => toggleSubtask(index)}
                          className="mt-1"
                        />
                        <div className="flex-1">
                          <h4 className={`font-bold ${
                            subtask.completed ? 'line-through text-gray-500' : 'text-gray-900'
                          }`}>
                            {subtask.title}
                          </h4>
                          {subtask.description && (
                            <p className="text-sm text-gray-600 mt-1">{subtask.description}</p>
                          )}
                          {subtask.completed && subtask.completed_date && (
                            <p className="text-xs text-green-600 mt-1">
                              ✓ Complété le {format(new Date(subtask.completed_date), 'dd MMM yyyy', { locale })}
                            </p>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-400 py-8">{t.noSubtasks}</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Measurement Info */}
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-500" />
                {t.measurement}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 mb-1">{t.targetValue}</p>
                <p className="text-2xl font-bold text-gray-900">{goal.target_value}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">{t.currentValue}</p>
                <p className="text-2xl font-bold text-blue-600">{goal.current_value || 0}</p>
              </div>
              {goal.start_date && (
                <div>
                  <p className="text-sm text-gray-600 mb-1">{t.startDate}</p>
                  <p className="font-bold text-gray-900">
                    {format(new Date(goal.start_date), 'dd MMMM yyyy', { locale })}
                  </p>
                </div>
              )}
              {goal.target_date && (
                <div>
                  <p className="text-sm text-gray-600 mb-1">{t.targetDate}</p>
                  <p className="font-bold text-gray-900">
                    {format(new Date(goal.target_date), 'dd MMMM yyyy', { locale })}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Linked Resources */}
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-cyan-500" />
                {t.linkedResources}
                {goal.linked_resources && goal.linked_resources.length > 0 && (
                  <Badge className="ml-auto">{goal.linked_resources.length}</Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {goal.linked_resources && goal.linked_resources.length > 0 ? (
                <div className="space-y-3">
                  {goal.linked_resources.map((resource, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="p-3 bg-gradient-to-r from-cyan-50 to-blue-50 rounded-lg"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <h4 className="font-bold text-sm text-gray-900">{resource.resource_title}</h4>
                          {resource.notes && (
                            <p className="text-xs text-gray-600 mt-1">{resource.notes}</p>
                          )}
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => window.location.href = `/ResourceDetail?id=${resource.resource_id}`}
                        >
                          <ChevronRight className="w-4 h-4" />
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-400 py-8 text-sm">{t.noResources}</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}