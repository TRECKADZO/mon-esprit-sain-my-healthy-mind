import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Plus, X, Save, Video, Phone, MessageCircle, MapPin } from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Gérer mes disponibilités",
    addSlot: "Ajouter un créneau",
    save: "Enregistrer",
    saved: "Enregistré",
    selectDay: "Sélectionner un jour",
    selectTime: "Heure de début",
    selectEndTime: "Heure de fin",
    selectType: "Type de consultation",
    noAvailability: "Aucune disponibilité configurée",
    setupAvailability: "Configurer vos horaires",
    days: {
      monday: "Lundi",
      tuesday: "Mardi",
      wednesday: "Mercredi",
      thursday: "Jeudi",
      friday: "Vendredi",
      saturday: "Samedi",
      sunday: "Dimanche"
    },
    sessionTypes: {
      video: "Visioconférence",
      phone: "Téléphone",
      chat: "Chat/Messages",
      in_person: "Présentiel"
    }
  },
  en: {
    title: "Manage my availability",
    addSlot: "Add slot",
    save: "Save",
    saved: "Saved",
    selectDay: "Select a day",
    selectTime: "Start time",
    selectEndTime: "End time",
    selectType: "Session type",
    noAvailability: "No availability configured",
    setupAvailability: "Set up your schedule",
    days: {
      monday: "Monday",
      tuesday: "Tuesday",
      wednesday: "Wednesday",
      thursday: "Thursday",
      friday: "Friday",
      saturday: "Saturday",
      sunday: "Sunday"
    },
    sessionTypes: {
      video: "Video call",
      phone: "Phone",
      chat: "Chat/Messages",
      in_person: "In-person"
    }
  }
};

const sessionTypeIcons = {
  video: Video,
  phone: Phone,
  chat: MessageCircle,
  in_person: MapPin
};

const sessionTypeColors = {
  video: "bg-blue-100 text-blue-700 border-blue-300",
  phone: "bg-green-100 text-green-700 border-green-300",
  chat: "bg-purple-100 text-purple-700 border-purple-300",
  in_person: "bg-orange-100 text-orange-700 border-orange-300"
};

const generateTimeOptions = () => {
  const times = [];
  for (let hour = 6; hour < 22; hour++) {
    for (let minute of [0, 30]) {
      const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
      times.push(time);
    }
  }
  return times;
};

export default function AvailabilityCalendar({ therapistProfile, language }) {
  const [availability, setAvailability] = useState(therapistProfile?.availability || []);
  const [isEditing, setIsEditing] = useState(!therapistProfile?.availability || therapistProfile.availability.length === 0);
  const [newSlot, setNewSlot] = useState({
    day: "monday",
    startTime: "09:00",
    endTime: "10:00",
    type: "video"
  });
  
  const queryClient = useQueryClient();
  const t = translations[language];
  const timeOptions = generateTimeOptions();

  const updateAvailabilityMutation = useMutation({
    mutationFn: (data) => base44.entities.Therapist.update(therapistProfile.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['therapistProfile'] });
      setIsEditing(false);
    },
  });

  const handleAddSlot = () => {
    const dayAvailability = availability.find(a => a.day === newSlot.day);
    const slotString = `${newSlot.startTime}-${newSlot.endTime}`;
    const slotWithType = {
      time: slotString,
      type: newSlot.type
    };

    if (dayAvailability) {
      setAvailability(availability.map(a =>
        a.day === newSlot.day
          ? { ...a, slots: [...(a.slots || []), slotWithType] }
          : a
      ));
    } else {
      setAvailability([...availability, {
        day: newSlot.day,
        slots: [slotWithType]
      }]);
    }
  };

  const handleRemoveSlot = (day, slotIndex) => {
    setAvailability(availability.map(a =>
      a.day === day
        ? { ...a, slots: a.slots.filter((_, i) => i !== slotIndex) }
        : a
    ).filter(a => a.slots.length > 0));
  };

  const handleSave = () => {
    updateAvailabilityMutation.mutate({
      availability
    });
  };

  const daysOrder = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  const sortedAvailability = daysOrder.map(day => 
    availability.find(a => a.day === day) || { day, slots: [] }
  ).filter(a => a.slots && a.slots.length > 0);

  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <Calendar className="w-6 h-6 text-purple-500" />
            {t.title}
          </CardTitle>
          <div className="flex gap-2">
            {!isEditing && (
              <Button
                onClick={() => setIsEditing(true)}
                variant="outline"
              >
                Modifier
              </Button>
            )}
            {isEditing && (
              <Button
                onClick={handleSave}
                disabled={updateAvailabilityMutation.isPending}
                className="bg-gradient-to-r from-green-500 to-emerald-500 hover:opacity-90 text-white"
              >
                <Save className="w-4 h-4 mr-2" />
                {updateAvailabilityMutation.isPending ? t.saved : t.save}
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isEditing && (
          <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Select value={newSlot.day} onValueChange={(value) => setNewSlot({ ...newSlot, day: value })}>
                <SelectTrigger>
                  <SelectValue placeholder={t.selectDay} />
                </SelectTrigger>
                <SelectContent>
                  {daysOrder.map(day => (
                    <SelectItem key={day} value={day}>{t.days[day]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={newSlot.type} onValueChange={(value) => setNewSlot({ ...newSlot, type: value })}>
                <SelectTrigger>
                  <SelectValue placeholder={t.selectType} />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(t.sessionTypes).map(type => {
                    const Icon = sessionTypeIcons[type];
                    return (
                      <SelectItem key={type} value={type}>
                        <div className="flex items-center gap-2">
                          <Icon className="w-4 h-4" />
                          {t.sessionTypes[type]}
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>

              <Select value={newSlot.startTime} onValueChange={(value) => setNewSlot({ ...newSlot, startTime: value })}>
                <SelectTrigger>
                  <SelectValue placeholder={t.selectTime} />
                </SelectTrigger>
                <SelectContent>
                  {timeOptions.map(time => (
                    <SelectItem key={time} value={time}>{time}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={newSlot.endTime} onValueChange={(value) => setNewSlot({ ...newSlot, endTime: value })}>
                <SelectTrigger>
                  <SelectValue placeholder={t.selectEndTime} />
                </SelectTrigger>
                <SelectContent>
                  {timeOptions.map(time => (
                    <SelectItem key={time} value={time}>{time}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={handleAddSlot}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              {t.addSlot}
            </Button>
          </div>
        )}

        {sortedAvailability.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-400 mb-4">{t.noAvailability}</p>
            {!isEditing && (
              <Button
                onClick={() => setIsEditing(true)}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white"
              >
                {t.setupAvailability}
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {sortedAvailability.map((dayAvail, index) => (
              <motion.div
                key={dayAvail.day}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-4 bg-gray-50 rounded-xl"
              >
                <div className="flex items-center justify-between mb-3">
                  <p className="font-bold text-gray-900">{t.days[dayAvail.day]}</p>
                  <Badge variant="outline">{dayAvail.slots.length} créneaux</Badge>
                </div>
                <div className="flex flex-wrap gap-2">
                  {dayAvail.slots.map((slot, slotIndex) => {
                    const slotTime = typeof slot === 'string' ? slot : slot.time;
                    const slotType = typeof slot === 'string' ? 'video' : (slot.type || 'video');
                    const Icon = sessionTypeIcons[slotType];
                    
                    return (
                      <Badge
                        key={slotIndex}
                        className={`${sessionTypeColors[slotType]} border flex items-center gap-2 pr-1`}
                      >
                        <Icon className="w-3 h-3" />
                        {slotTime}
                        {isEditing && (
                          <button
                            onClick={() => handleRemoveSlot(dayAvail.day, slotIndex)}
                            className="ml-1 hover:bg-red-200 rounded-full p-0.5"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </Badge>
                    );
                  })}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}