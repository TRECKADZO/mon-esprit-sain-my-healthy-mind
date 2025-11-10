import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Plus, X, Edit2, Save } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    title: "Mes Disponibilités",
    subtitle: "Gérez vos créneaux horaires",
    addSlots: "Ajouter des créneaux",
    edit: "Modifier",
    save: "Enregistrer",
    cancel: "Annuler",
    delete: "Supprimer",
    noAvailability: "Aucune disponibilité configurée",
    setupNow: "Configurer maintenant",
    days: {
      monday: "Lundi",
      tuesday: "Mardi",
      wednesday: "Mercredi",
      thursday: "Jeudi",
      friday: "Vendredi",
      saturday: "Samedi",
      sunday: "Dimanche"
    },
    timeSlots: "Créneaux horaires",
    selectDay: "Sélectionner un jour",
    startTime: "Heure de début",
    endTime: "Heure de fin",
    add: "Ajouter"
  },
  en: {
    title: "My Availability",
    subtitle: "Manage your time slots",
    addSlots: "Add slots",
    edit: "Edit",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    noAvailability: "No availability configured",
    setupNow: "Set up now",
    days: {
      monday: "Monday",
      tuesday: "Tuesday",
      wednesday: "Wednesday",
      thursday: "Thursday",
      friday: "Friday",
      saturday: "Saturday",
      sunday: "Sunday"
    },
    timeSlots: "Time slots",
    selectDay: "Select a day",
    startTime: "Start time",
    endTime: "End time",
    add: "Add"
  }
};

const daysOrder = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

const generateTimeOptions = () => {
  const times = [];
  for (let hour = 6; hour < 22; hour++) {
    for (let minute of [0, 30]) {
      const timeStr = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
      times.push(timeStr);
    }
  }
  return times;
};

export default function AvailabilityCalendar({ therapistProfile, language }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedAvailability, setEditedAvailability] = useState([]);
  const [selectedDay, setSelectedDay] = useState('monday');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const queryClient = useQueryClient();
  const t = translations[language];

  const updateAvailabilityMutation = useMutation({
    mutationFn: (data) => base44.entities.Therapist.update(therapistProfile.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['therapistProfile'] });
      setIsEditing(false);
    },
  });

  const handleStartEdit = () => {
    setEditedAvailability(therapistProfile?.availability || []);
    setIsEditing(true);
  };

  const handleAddSlot = () => {
    const dayData = editedAvailability.find(d => d.day === selectedDay);
    
    if (dayData) {
      // Add to existing day
      const updatedAvailability = editedAvailability.map(d => 
        d.day === selectedDay 
          ? { ...d, slots: [...d.slots, `${startTime}-${endTime}`] }
          : d
      );
      setEditedAvailability(updatedAvailability);
    } else {
      // Create new day entry
      setEditedAvailability([
        ...editedAvailability,
        { day: selectedDay, slots: [`${startTime}-${endTime}`] }
      ]);
    }
  };

  const handleRemoveSlot = (day, slotIndex) => {
    const updatedAvailability = editedAvailability.map(d => {
      if (d.day === day) {
        const newSlots = d.slots.filter((_, idx) => idx !== slotIndex);
        return { ...d, slots: newSlots };
      }
      return d;
    }).filter(d => d.slots.length > 0); // Remove days with no slots
    
    setEditedAvailability(updatedAvailability);
  };

  const handleSave = () => {
    updateAvailabilityMutation.mutate({
      availability: editedAvailability
    });
  };

  const currentAvailability = isEditing ? editedAvailability : (therapistProfile?.availability || []);
  const hasAvailability = currentAvailability.length > 0;

  if (!therapistProfile) {
    return (
      <Card className="border-none shadow-xl">
        <CardContent className="p-12 text-center">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-400">{t.noAvailability}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <Calendar className="w-6 h-6 text-blue-500" />
              {t.title}
            </CardTitle>
            <p className="text-sm text-gray-600 mt-1">{t.subtitle}</p>
          </div>
          <div className="flex gap-2">
            {!isEditing ? (
              <Button
                onClick={handleStartEdit}
                variant="outline"
                className="flex items-center gap-2"
              >
                <Edit2 className="w-4 h-4" />
                {t.edit}
              </Button>
            ) : (
              <>
                <Button
                  onClick={() => setIsEditing(false)}
                  variant="outline"
                >
                  {t.cancel}
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={updateAvailabilityMutation.isPending}
                  className="bg-gradient-to-r from-green-500 to-emerald-500 hover:opacity-90 text-white"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {t.save}
                </Button>
              </>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {!hasAvailability && !isEditing ? (
          <div className="text-center py-12">
            <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-400 mb-4">{t.noAvailability}</p>
            <Button
              onClick={handleStartEdit}
              className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white"
            >
              <Plus className="w-5 h-5 mr-2" />
              {t.setupNow}
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Add New Slot Form */}
            {isEditing && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl"
              >
                <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Plus className="w-5 h-5 text-blue-600" />
                  {t.addSlots}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div>
                    <label className="text-xs font-medium text-gray-700 mb-1 block">
                      {t.selectDay}
                    </label>
                    <select
                      value={selectedDay}
                      onChange={(e) => setSelectedDay(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      {daysOrder.map(day => (
                        <option key={day} value={day}>
                          {t.days[day]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-700 mb-1 block">
                      {t.startTime}
                    </label>
                    <select
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      {generateTimeOptions().map(time => (
                        <option key={time} value={time}>{time}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-700 mb-1 block">
                      {t.endTime}
                    </label>
                    <select
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      {generateTimeOptions().map(time => (
                        <option key={time} value={time}>{time}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-end">
                    <Button
                      onClick={handleAddSlot}
                      className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      {t.add}
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Display Current Availability */}
            <div className="space-y-4">
              {daysOrder.map((day) => {
                const dayData = currentAvailability.find(d => d.day === day);
                if (!dayData || dayData.slots.length === 0) return null;

                return (
                  <motion.div
                    key={day}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-4 bg-gray-50 rounded-xl"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-bold text-gray-900">{t.days[day]}</h4>
                      <Badge variant="outline" className="text-xs">
                        {dayData.slots.length} {t.timeSlots.toLowerCase()}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {dayData.slots.map((slot, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-2 px-3 py-2 bg-white rounded-lg border border-gray-200"
                        >
                          <Clock className="w-4 h-4 text-blue-600" />
                          <span className="text-sm font-medium text-gray-900">{slot}</span>
                          {isEditing && (
                            <button
                              onClick={() => handleRemoveSlot(day, index)}
                              className="ml-2 text-red-500 hover:text-red-700"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}