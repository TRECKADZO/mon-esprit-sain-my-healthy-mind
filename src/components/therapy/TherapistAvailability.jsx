import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, ChevronLeft, ChevronRight } from "lucide-react";
import { format, addDays, startOfWeek, isSameDay } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";

const translations = {
  fr: {
    availability: "Disponibilités cette semaine",
    today: "Aujourd'hui",
    selectSlot: "Sélectionner",
    noSlots: "Aucun créneau disponible",
    previousWeek: "Semaine précédente",
    nextWeek: "Semaine suivante"
  },
  en: {
    availability: "Availability This Week",
    today: "Today",
    selectSlot: "Select",
    noSlots: "No slots available",
    previousWeek: "Previous week",
    nextWeek: "Next week"
  }
};

export default function TherapistAvailability({ therapist, onSelectSlot, language }) {
  const [weekStart, setWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const getAvailabilityForDay = (date) => {
    const dayName = format(date, "EEEE", { locale: enUS }).toLowerCase();
    const availability = therapist.availability?.find(a => a.day.toLowerCase() === dayName);
    
    if (availability?.slots && availability.slots.length > 0) {
      return availability.slots;
    }
    
    // Default slots if no specific availability
    if (date.getDay() === 0 || date.getDay() === 6) return []; // Weekend
    
    const slots = [];
    for (let hour = 9; hour <= 17; hour++) {
      if (hour === 12 || hour === 13) continue; // Lunch break
      slots.push(`${hour.toString().padStart(2, '0')}:00`);
      if (hour < 17) {
        slots.push(`${hour.toString().padStart(2, '0')}:30`);
      }
    }
    return slots;
  };

  const handlePreviousWeek = () => {
    setWeekStart(addDays(weekStart, -7));
  };

  const handleNextWeek = () => {
    setWeekStart(addDays(weekStart, 7));
  };

  const isToday = (date) => isSameDay(date, new Date());
  const isPast = (date) => date < new Date() && !isToday(date);

  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-500" />
            {t.availability}
          </CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handlePreviousWeek}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={handleNextWeek}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-2">
          {weekDays.map((day, index) => {
            const slots = getAvailabilityForDay(day);
            const dayIsPast = isPast(day);
            const dayIsToday = isToday(day);

            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`p-3 rounded-xl border-2 ${
                  dayIsToday ? 'border-blue-500 bg-blue-50' : 
                  dayIsPast ? 'border-gray-200 bg-gray-50' : 
                  'border-gray-200 bg-white'
                }`}
              >
                <div className="text-center mb-2">
                  <div className="text-xs font-medium text-gray-500 uppercase">
                    {format(day, "EEE", { locale })}
                  </div>
                  <div className={`text-lg font-bold ${
                    dayIsToday ? 'text-blue-600' : 
                    dayIsPast ? 'text-gray-400' : 
                    'text-gray-900'
                  }`}>
                    {format(day, "d")}
                  </div>
                  {dayIsToday && (
                    <Badge className="text-xs mt-1 bg-blue-500 text-white">
                      {t.today}
                    </Badge>
                  )}
                </div>
                
                <div className="space-y-1">
                  {!dayIsPast && slots.length > 0 ? (
                    slots.slice(0, 3).map((slot, slotIndex) => (
                      <Button
                        key={slotIndex}
                        variant="outline"
                        size="sm"
                        className="w-full text-xs py-1 h-auto hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300"
                        onClick={() => onSelectSlot && onSelectSlot(day, slot)}
                      >
                        <Clock className="w-3 h-3 mr-1" />
                        {slot}
                      </Button>
                    ))
                  ) : (
                    <p className="text-xs text-gray-400 text-center py-2">
                      {dayIsPast ? '—' : t.noSlots}
                    </p>
                  )}
                  {!dayIsPast && slots.length > 3 && (
                    <p className="text-xs text-blue-500 text-center font-medium">
                      +{slots.length - 3}
                    </p>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}