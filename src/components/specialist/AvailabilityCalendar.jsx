import React, { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Plus, Edit, Trash2, Clock } from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Gérer mes disponibilités",
    noProfile: "Profil thérapeute non trouvé",
    currentAvailability: "Disponibilités actuelles",
    noAvailability: "Aucune disponibilité définie",
    addSlots: "Ajouter des créneaux",
    edit: "Modifier",
    monday: "Lundi",
    tuesday: "Mardi",
    wednesday: "Mercredi",
    thursday: "Jeudi",
    friday: "Vendredi",
    saturday: "Samedi",
    sunday: "Dimanche"
  },
  en: {
    title: "Manage Availability",
    noProfile: "Therapist profile not found",
    currentAvailability: "Current Availability",
    noAvailability: "No availability defined",
    addSlots: "Add Time Slots",
    edit: "Edit",
    monday: "Monday",
    tuesday: "Tuesday",
    wednesday: "Wednesday",
    thursday: "Thursday",
    friday: "Friday",
    saturday: "Saturday",
    sunday: "Sunday"
  }
};

export default function AvailabilityCalendar({ therapistProfile, language }) {
  const t = translations[language];
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);

  const updateAvailabilityMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Therapist.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['therapistProfile'] });
      setIsEditing(false);
    }
  });

  if (!therapistProfile) {
    return (
      <Card className="border-none shadow-xl">
        <CardHeader>
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <Calendar className="w-5 h-5 text-green-600" />
            {t.title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-400">{t.noProfile}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const availability = therapistProfile.availability || [];
  const dayTranslations = {
    monday: t.monday,
    tuesday: t.tuesday,
    wednesday: t.wednesday,
    thursday: t.thursday,
    friday: t.friday,
    saturday: t.saturday,
    sunday: t.sunday
  };

  const daysOrder = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  const sortedAvailability = availability.sort((a, b) => 
    daysOrder.indexOf(a.day) - daysOrder.indexOf(b.day)
  );

  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <Calendar className="w-5 h-5 text-green-600" />
            {t.title}
          </CardTitle>
          <Button
            onClick={() => setIsEditing(!isEditing)}
            variant="outline"
            size="sm"
          >
            <Edit className="w-4 h-4 mr-2" />
            {t.edit}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {sortedAvailability.length === 0 ? (
          <div className="text-center py-8">
            <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-400 mb-4">{t.noAvailability}</p>
            <Button
              onClick={() => setIsEditing(true)}
              className="bg-gradient-to-r from-green-500 to-emerald-500 hover:opacity-90 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              {t.addSlots}
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {sortedAvailability.map((dayAvailability, index) => (
              <motion.div
                key={dayAvailability.day}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="bg-green-50">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900 mb-2">
                          {dayTranslations[dayAvailability.day]}
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {dayAvailability.slots?.map((slot, idx) => (
                            <Badge key={idx} variant="outline" className="bg-white">
                              <Clock className="w-3 h-3 mr-1" />
                              {slot}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {isEditing && (
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-gray-700">
              Pour modifier vos disponibilités, utilisez le panneau de configuration de votre profil thérapeute.
            </p>
            <Button
              onClick={() => setIsEditing(false)}
              variant="outline"
              size="sm"
              className="mt-3"
            >
              Fermer
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}