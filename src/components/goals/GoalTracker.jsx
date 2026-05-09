import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Target, Plus, TrendingUp, Calendar, CheckCircle, Pause, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import GoalForm from "./GoalForm";
import GoalCard from "./GoalCard";
import GoalDetail from "./GoalDetail";

const translations = {
  fr: {
    title: "Mes Objectifs",
    subtitle: "Définissez et suivez vos objectifs de bien-être",
    newGoal: "Nouvel Objectif",
    active: "Actifs",
    completed: "Complétés",
    all: "Tous",
    noGoals: "Aucun objectif",
    createFirst: "Créez votre premier objectif SMART",
    stats: {
      total: "Total",
      active: "Actifs",
      completed: "Complétés",
      avgProgress: "Progression moyenne"
    }
  },
  en: {
    title: "My Goals",
    subtitle: "Set and track your wellness goals",
    newGoal: "New Goal",
    active: "Active",
    completed: "Completed",
    all: "All",
    noGoals: "No goals",
    createFirst: "Create your first SMART goal",
    stats: {
      total: "Total",
      active: "Active",
      completed: "Completed",
      avgProgress: "Average progress"
    }
  }
};

export default function GoalTracker({ language = "fr" }) {
  const [showForm, setShowForm] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [editingGoal, setEditingGoal] = useState(null);
  const [filterStatus, setFilterStatus] = useState("active");
  const queryClient = useQueryClient();
  const t = translations[language];

  const { data: goals } = useQuery({
    queryKey: ['goals'],
    queryFn: () => base44.entities.MentalHealthGoal.list('-created_date'),
    initialData: [],
  });

  const { data: resources } = useQuery({
    queryKey: ['resources'],
    queryFn: () => base44.entities.Resource.list(),
    initialData: [],
  });

  const createGoalMutation = useMutation({
    mutationFn: (goalData) => base44.entities.MentalHealthGoal.create(goalData),
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      
      // Award badges after goal creation
      try {
        await base44.functions.invoke('awardBadges', {});
        queryClient.invalidateQueries({ queryKey: ['userProgress'] });
      } catch (error) {
        console.error('Error awarding badges:', error);
      }
      
      setShowForm(false);
      setEditingGoal(null);
    },
  });

  const updateGoalMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.MentalHealthGoal.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      setShowForm(false);
      setEditingGoal(null);
      if (selectedGoal) {
        const updatedGoal = goals.find(g => g.id === selectedGoal.id);
        setSelectedGoal(updatedGoal);
      }
    },
  });

  const handleCreateGoal = (goalData) => {
    if (editingGoal) {
      updateGoalMutation.mutate({ id: editingGoal.id, data: goalData });
    } else {
      createGoalMutation.mutate(goalData);
    }
  };

  const handleEdit = (goal) => {
    setEditingGoal(goal);
    setShowForm(true);
    setSelectedGoal(null);
  };

  const handleStatusChange = (goalId, newStatus) => {
    // Optimistic update
    queryClient.setQueryData(['goals'], (old) =>
      (old || []).map(g => g.id === goalId ? { ...g, status: newStatus } : g)
    );
    updateGoalMutation.mutate(
      { id: goalId, data: { status: newStatus } },
      {
        onError: () => {
          // Rollback on error
          queryClient.invalidateQueries({ queryKey: ['goals'] });
        }
      }
    );
  };

  const filteredGoals = goals.filter(goal => {
    if (filterStatus === "all") return true;
    return goal.status === filterStatus;
  });

  const activeGoals = goals.filter(g => g.status === 'active');
  const completedGoals = goals.filter(g => g.status === 'completed');
  const avgProgress = activeGoals.length > 0
    ? Math.round(activeGoals.reduce((sum, g) => sum + (g.progress_percentage || 0), 0) / activeGoals.length)
    : 0;

  if (selectedGoal) {
    return (
      <GoalDetail
        goal={selectedGoal}
        onBack={() => setSelectedGoal(null)}
        onEdit={handleEdit}
        onUpdate={(id, data) => updateGoalMutation.mutate({ id, data })}
        resources={resources}
        language={language}
      />
    );
  }

  if (showForm) {
    return (
      <GoalForm
        goal={editingGoal}
        onSubmit={handleCreateGoal}
        onCancel={() => {
          setShowForm(false);
          setEditingGoal(null);
        }}
        resources={resources}
        language={language}
      />
    );
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <Target className="w-10 h-10 text-blue-500" />
            {t.title}
          </h1>
          <p className="text-lg text-gray-600">{t.subtitle}</p>
        </div>
        <Button
          onClick={() => setShowForm(true)}
          className="bg-gradient-to-r from-blue-500 to-purple-500 hover:opacity-90 text-white"
        >
          <Plus className="w-5 h-5 mr-2" />
          {t.newGoal}
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Card className="border-none shadow-lg bg-gradient-to-br from-blue-50 to-cyan-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">{t.stats.total}</p>
                <p className="text-3xl font-bold text-gray-900">{goals.length}</p>
              </div>
              <Target className="w-10 h-10 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg bg-gradient-to-br from-green-50 to-emerald-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">{t.stats.active}</p>
                <p className="text-3xl font-bold text-gray-900">{activeGoals.length}</p>
              </div>
              <TrendingUp className="w-10 h-10 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg bg-gradient-to-br from-purple-50 to-pink-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">{t.stats.completed}</p>
                <p className="text-3xl font-bold text-gray-900">{completedGoals.length}</p>
              </div>
              <CheckCircle className="w-10 h-10 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg bg-gradient-to-br from-orange-50 to-red-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">{t.stats.avgProgress}</p>
                <p className="text-3xl font-bold text-gray-900">{avgProgress}%</p>
              </div>
              <Calendar className="w-10 h-10 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tabs */}
      <Tabs value={filterStatus} onValueChange={setFilterStatus} className="mb-6">
        <TabsList className="bg-white shadow-lg">
          <TabsTrigger value="active">{t.active}</TabsTrigger>
          <TabsTrigger value="completed">{t.completed}</TabsTrigger>
          <TabsTrigger value="all">{t.all}</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Goals Grid */}
      {filteredGoals.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {filteredGoals.map((goal, index) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                onView={() => setSelectedGoal(goal)}
                onEdit={() => handleEdit(goal)}
                onStatusChange={handleStatusChange}
                index={index}
                language={language}
              />
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <Card className="border-none shadow-xl">
          <CardContent className="p-12 text-center">
            <Target className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">{t.noGoals}</h3>
            <p className="text-gray-600 mb-6">{t.createFirst}</p>
            <Button
              onClick={() => setShowForm(true)}
              className="bg-gradient-to-r from-blue-500 to-purple-500 hover:opacity-90 text-white"
            >
              <Plus className="w-5 h-5 mr-2" />
              {t.newGoal}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}