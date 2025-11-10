import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock } from "lucide-react";
import { format, addDays, startOfWeek } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: {
    title: "Créneaux disponibles",
    quickBooking: "Réservation rapide",
    noSlots: "Aucun créneau disponible",
    days: {
      monday: "Lun",
      tuesday: "Mar",
      wednesday: "Mer",
      thursday: "Jeu",
      friday: "Ven",
      saturday: "Sam",
      sunday: "Dim"
    }
  },
  en: {
    title: "Available slots",
    quickBooking: "Quick booking",
    noSlots: "No slots available",
    days: {
      monday: "Mon",
      tuesday: "Tue",
      wednesday: "Wed",
      thursday: "Thu",
      friday: "Fri",
      saturday: "Sat",
      sunday: "Sun"
    }
  }
};

const daysMap = {
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
  sunday: 0
};

export default function TherapistAvailability({ therapist, onSelectSlot, language }) {
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;
  
  if (!therapist?.availability || therapist.availability.length === 0) {
    return (
      <Card className="border-none shadow-lg">
        <CardContent className="p-6 text-center">
          <Clock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-400">{t.noSlots}</p>
        </CardContent>
      </Card>
    );
  }

  // Get next 7 days
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const nextWeek = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  // Map availability to actual dates
  const availabilityByDate = nextWeek.map(date => {
    const dayName = format(date, 'EEEE', { locale: enUS }).toLowerCase();
    const dayAvailability = therapist.availability.find(a => a.day === dayName);
    
    return {
      date,
      dayName,
      slots: dayAvailability?.slots || []
    };
  }).filter(day => day.slots.length > 0);

  return (
    <Card className="border-none shadow-lg">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Calendar className="w-5 h-5 text-blue-500" />
          {t.title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {availabilityByDate.slice(0, 3).map((day, index) => (
            <div key={index} className="p-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <p className="font-bold text-gray-900">
                  {format(day.date, "EEEE d MMM", { locale })}
                </p>
                <Badge variant="outline">{day.slots.length} créneaux</Badge>
              </div>
              <div className="flex flex-wrap gap-2">
                {day.slots.slice(0, 4).map((slot, idx) => (
                  <Button
                    key={idx}
                    size="sm"
                    variant="outline"
                    onClick={() => onSelectSlot(day.date, slot.split('-')[0])}
                    className="text-xs hover:bg-blue-100"
                  >
                    <Clock className="w-3 h-3 mr-1" />
                    {slot.split('-')[0]}
                  </Button>
                ))}
                {day.slots.length > 4 && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onSelectSlot(day.date, day.slots[0].split('-')[0])}
                    className="text-xs text-blue-600"
                  >
                    +{day.slots.length - 4} autres
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}