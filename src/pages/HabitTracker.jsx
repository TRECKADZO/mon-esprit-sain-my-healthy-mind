import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import HabitCard from '@/components/habits/HabitCard';
import HabitForm from '@/components/habits/HabitForm';
import { Button } from '@/components/ui/button';
import { Flame, Plus, Loader2, X } from 'lucide-react';

function getWeekDates() {
  const dates = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dates.push(d.toISOString().slice(0, 10));
  }
  return dates;
}

export default function HabitTracker() {
  const [showForm, setShowForm] = useState(false);
  const queryClient = useQueryClient();
  const weekDates = getWeekDates();
  const today = weekDates[6];

  const { data: user } = useQuery({ queryKey: ['currentUser'], queryFn: () => base44.auth.me() });

  const { data: habits = [], isLoading } = useQuery({
    queryKey: ['habits', user?.email],
    queryFn: () => base44.entities.Habit.filter({ user_email: user.email, is_active: true }),
    enabled: !!user?.email,
  });

  const { data: checkIns = [] } = useQuery({
    queryKey: ['habitCheckIns', user?.email],
    queryFn: () => base44.entities.HabitCheckIn.filter({ user_email: user.email }),
    enabled: !!user?.email,
  });

  const isCheckedToday = (habitId) =>
    checkIns.some((c) => c.habit_id === habitId && c.date === today);

  const getWeekStatus = (habitId) => {
    const habitCheckIns = checkIns.filter((c) => c.habit_id === habitId);
    return weekDates.map((date) => habitCheckIns.some((c) => c.date === date));
  };

  const calcStreak = (habitId, includeToday) => {
    const habitCheckIns = checkIns.filter((c) => c.habit_id === habitId);
    let streak = 0;
    const d = new Date();
    if (!includeToday) d.setDate(d.getDate() - 1);
    while (true) {
      const dateStr = d.toISOString().slice(0, 10);
      if (habitCheckIns.some((c) => c.date === dateStr)) {
        streak++;
        d.setDate(d.getDate() - 1);
      } else break;
    }
    return streak;
  };

  const handleToggle = async (habit) => {
    const existing = checkIns.find((c) => c.habit_id === habit.id && c.date === today);

    // Optimistic UI: update the cache instantly before the API call
    await queryClient.cancelQueries({ queryKey: ['habitCheckIns', user?.email] });
    const previousCheckIns = queryClient.getQueryData(['habitCheckIns', user?.email]);

    queryClient.setQueryData(['habitCheckIns', user?.email], (old = []) => {
      if (existing) {
        return old.filter((c) => c.id !== existing.id);
      }
      return [...old, {
        id: `temp-${Date.now()}`,
        user_email: user.email,
        habit_id: habit.id,
        date: today,
        completed: true,
      }];
    });

    try {
      if (existing) {
        await base44.entities.HabitCheckIn.delete(existing.id);
        await base44.entities.Habit.update(habit.id, {
          streak_days: calcStreak(habit.id, false),
          last_check_in: null,
        });
      } else {
        await base44.entities.HabitCheckIn.create({
          user_email: user.email,
          habit_id: habit.id,
          date: today,
          completed: true,
        });
        await base44.entities.Habit.update(habit.id, {
          streak_days: calcStreak(habit.id, true),
          last_check_in: today,
        });
      }
      queryClient.invalidateQueries(['habits']);
      queryClient.invalidateQueries(['habitCheckIns']);
    } catch (error) {
      // Rollback on failure
      queryClient.setQueryData(['habitCheckIns', user?.email], previousCheckIns);
      throw error;
    }
  };

  const handleDelete = async (habit) => {
    await base44.entities.Habit.update(habit.id, { is_active: false });
    queryClient.invalidateQueries(['habits']);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6">
      <div className="max-w-2xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-gradient-to-br from-orange-500 to-teal-500 rounded-2xl flex items-center justify-center shadow-lg">
              <Flame className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Mes habitudes</h1>
              <p className="text-sm text-gray-500">Cochez chaque jour</p>
            </div>
          </div>
          <Button
            onClick={() => setShowForm(!showForm)}
            className="bg-gradient-to-r from-orange-500 to-teal-500"
          >
            {showForm ? <X className="w-4 h-4 mr-1" /> : <Plus className="w-4 h-4 mr-1" />}
            {showForm ? 'Fermer' : 'Ajouter'}
          </Button>
        </div>

        {showForm && (
          <div className="bg-white rounded-2xl shadow-lg p-5">
            <HabitForm
              user={user}
              onSaved={() => {
                setShowForm(false);
                queryClient.invalidateQueries(['habits']);
              }}
            />
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-orange-500" />
          </div>
        ) : habits.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <Flame className="w-10 h-10 mx-auto mb-2" />
            <p>Aucune habitude. Ajoutez-en une !</p>
          </div>
        ) : (
          <div className="space-y-3">
            {habits.map((h) => (
              <HabitCard
                key={h.id}
                habit={h}
                checkedToday={isCheckedToday(h.id)}
                weekStatus={getWeekStatus(h.id)}
                onToggle={() => handleToggle(h)}
                onDelete={() => handleDelete(h)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}