
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Plus, 
  Trash2, 
  Save, 
  Video, 
  Phone, 
  MessageCircle, 
  MapPin,
  AlertCircle,
  CheckCircle,
  Settings
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    title: "Mon Agenda",
    subtitle: "Gérez vos disponibilités et types de consultation",
    availability: "Disponibilités",
    sessionTypes: "Types de consultation",
    days: {
      monday: "Lundi",
      tuesday: "Mardi",
      wednesday: "Mercredi",
      thursday: "Jeudi",
      friday: "Vendredi",
      saturday: "Samedi",
      sunday: "Dimanche"
    },
    addSlot: "Ajouter un créneau",
    deleteSlot: "Supprimer",
    startTime: "Début",
    endTime: "Fin",
    saveChanges: "Enregistrer les modifications",
    saved: "Modifications enregistrées ✓",
    error: "Erreur lors de l'enregistrement",
    sessionTypeLabels: {
      video: "Consultation vidéo",
      phone: "Consultation téléphonique",
      chat: "Consultation par chat",
      in_person: "Consultation en personne"
    },
    noProfile: "Profil spécialiste requis",
    createProfile: "Veuillez créer votre profil spécialiste d'abord",
    goToProfile: "Aller au profil",
    accessDenied: "Accès restreint",
    specialistsOnly: "Cette page est réservée aux spécialistes.",
    instructions: "Définissez vos horaires de disponibilité pour chaque jour de la semaine. Les patients pourront voir ces créneaux lors de la prise de rendez-vous.",
    selectAtLeastOne: "Sélectionnez au moins un type de consultation"
  },
  en: {
    title: "My Schedule",
    subtitle: "Manage your availability and consultation types",
    availability: "Availability",
    sessionTypes: "Consultation Types",
    days: {
      monday: "Monday",
      tuesday: "Tuesday",
      wednesday: "Wednesday",
      thursday: "Thursday",
      friday: "Friday",
      saturday: "Saturday",
      sunday: "Sunday"
    },
    addSlot: "Add time slot",
    deleteSlot: "Delete",
    startTime: "Start",
    endTime: "End",
    saveChanges: "Save changes",
    saved: "Changes saved ✓",
    error: "Error saving",
    sessionTypeLabels: {
      video: "Video consultation",
      phone: "Phone consultation",
      chat: "Chat consultation",
      in_person: "In-person consultation"
    },
    noProfile: "Specialist profile required",
    createProfile: "Please create your specialist profile first",
    goToProfile: "Go to profile",
    accessDenied: "Access Restricted",
    specialistsOnly: "This page is for specialists only.",
    instructions: "Set your availability hours for each day of the week. Patients will see these time slots when booking appointments.",
    selectAtLeastOne: "Select at least one consultation type"
  }
};

const sessionTypeIcons = {
  video: Video,
  phone: Phone,
  chat: MessageCircle,
  in_person: MapPin
};

const sessionTypeColors = {
  video: "from-blue-500 to-cyan-500",
  phone: "from-green-500 to-emerald-500",
  chat: "from-purple-500 to-pink-500",
  in_person: "from-orange-500 to-red-500"
};

const daysOrder = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

export default function Agenda() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [availability, setAvailability] = useState({});
  const [sessionTypes, setSessionTypes] = useState([]);
  const [saveStatus, setSaveStatus] = useState(null);
  const queryClient = useQueryClient();
  const t = translations[language];

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
      } catch (error) {
        console.error("Error loading user:", error);
      }
    };
    loadUser();
  }, []);

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  const { data: therapist, isLoading } = useQuery({
    queryKey: ['therapist', user?.email],
    queryFn: async () => {
      if (!user?.email) return null;
      const therapists = await base44.entities.Therapist.filter({ created_by: user.email });
      return therapists[0] || null;
    },
    enabled: !!user?.email,
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  useEffect(() => {
    if (therapist) {
      // Initialize availability from therapist data
      const initialAvailability = {};
      if (therapist.availability && Array.isArray(therapist.availability)) {
        therapist.availability.forEach(dayAvail => {
          if (dayAvail.day && Array.isArray(dayAvail.slots)) {
            initialAvailability[dayAvail.day] = dayAvail.slots.map(slotStr => {
              const [start, end] = slotStr.split('-');
              return { start: start || "09:00", end: end || "10:00" };
            });
          }
        });
      }
      
      // Ensure all days have at least empty arrays
      daysOrder.forEach(day => {
        if (!initialAvailability[day]) {
          initialAvailability[day] = [];
        }
      });
      
      setAvailability(initialAvailability);
      setSessionTypes(therapist.session_types || []);
    } else {
      // Initialize with empty arrays for all days
      const emptyAvailability = {};
      daysOrder.forEach(day => {
        emptyAvailability[day] = [];
      });
      setAvailability(emptyAvailability);
      setSessionTypes([]);
    }
  }, [therapist]);

  const updateAvailabilityMutation = useMutation({
    mutationFn: async ({ availability, sessionTypes }) => {
      if (!therapist) {
        throw new Error(t.noProfile);
      }

      // Validate at least one session type
      if (sessionTypes.length === 0) {
        throw new Error(t.selectAtLeastOne);
      }

      // Transform availability to the format expected by the database
      const formattedAvailability = daysOrder.map(day => ({
        day,
        slots: (availability[day] || [])
          .filter(slot => slot.start && slot.end)
          .map(slot => `${slot.start}-${slot.end}`)
      })).filter(dayAvail => dayAvail.slots.length > 0);

      return await base44.entities.Therapist.update(therapist.id, {
        availability: formattedAvailability,
        session_types: sessionTypes
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['therapist'] });
      setSaveStatus('success');
      setTimeout(() => setSaveStatus(null), 3000);
    },
    onError: (error) => {
      console.error("Error saving availability:", error);
      let errorMessage = t.error;
      if (error.message === t.selectAtLeastOne) {
        errorMessage = t.selectAtLeastOne;
      }
      setSaveStatus({ type: 'error', message: errorMessage });
      setTimeout(() => setSaveStatus(null), 5000);
    }
  });

  const addTimeSlot = (day) => {
    setAvailability(prev => ({
      ...prev,
      [day]: [...(prev[day] || []), { start: "09:00", end: "10:00" }]
    }));
  };

  const removeTimeSlot = (day, index) => {
    setAvailability(prev => ({
      ...prev,
      [day]: prev[day].filter((_, i) => i !== index)
    }));
  };

  const updateTimeSlot = (day, index, field, value) => {
    setAvailability(prev => ({
      ...prev,
      [day]: prev[day].map((slot, i) => 
        i === index ? { ...slot, [field]: value } : slot
      )
    }));
  };

  const toggleSessionType = (type) => {
    setSessionTypes(prev => 
      prev.includes(type) 
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const handleSave = () => {
    if (sessionTypes.length === 0) {
      setSaveStatus({ type: 'error', message: t.selectAtLeastOne });
      setTimeout(() => setSaveStatus(null), 3000);
      return;
    }
    updateAvailabilityMutation.mutate({ availability, sessionTypes });
  };

  // Check if user is a specialist
  const isSpecialist = user?.profile_type === 'specialist';

  if (user && !isSpecialist) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 p-4 md:p-8">
        <div className="max-w-2xl mx-auto">
          <Card className="border-none shadow-2xl">
            <CardContent className="p-12 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-red-100 to-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="w-10 h-10 text-red-500" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">{t.accessDenied}</h2>
              <p className="text-gray-600 text-lg">{t.specialistsOnly}</p>
              <Button 
                onClick={() => window.location.href = '/Dashboard'}
                className="mt-6 bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white"
              >
                Retour au tableau de bord
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
        <Card className="border-none shadow-xl p-8">
          <div className="text-center">
            <Settings className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Chargement...</p>
          </div>
        </Card>
      </div>
    );
  }

  // If no therapist profile, show message to create one first
  if (!therapist) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8">
        <div className="max-w-2xl mx-auto">
          <Card className="border-none shadow-2xl">
            <CardContent className="p-12 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="w-10 h-10 text-blue-500" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">{t.noProfile}</h2>
              <p className="text-gray-600 text-lg mb-6">{t.createProfile}</p>
              <Button 
                onClick={() => window.location.href = '/PracticeManagement'}
                className="bg-gradient-to-r from-blue-500 to-purple-500 hover:opacity-90 text-white"
              >
                <Settings className="w-5 h-5 mr-2" />
                {t.goToProfile}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <CalendarIcon className="w-10 h-10 text-blue-500" />
            {t.title}
          </h1>
          <p className="text-lg text-gray-600">{t.subtitle}</p>
        </div>

        {/* Save Status */}
        <AnimatePresence>
          {saveStatus && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-6"
            >
              <Card className={`border-none ${saveStatus.type === 'success' ? 'bg-green-50 border-l-4 border-green-500' : 'bg-red-50 border-l-4 border-red-500'}`}>
                <CardContent className="p-4 flex items-center gap-3">
                  {saveStatus.type === 'success' ? (
                    <>
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <p className="text-green-800 font-medium">{t.saved}</p>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-5 h-5 text-red-600" />
                      <div>
                        <p className="text-red-800 font-medium">{t.error}</p>
                        {saveStatus.message === t.selectAtLeastOne && (
                          <p className="text-red-700 text-sm mt-1">{t.selectAtLeastOne}</p>
                        )}
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Instructions */}
        <Card className="border-none shadow-lg mb-6 bg-gradient-to-r from-blue-50 to-purple-50">
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <Settings className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
              <p className="text-gray-700">{t.instructions}</p>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Availability Calendar */}
          <div className="lg:col-span-2">
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-500" />
                  {t.availability}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {daysOrder.map((day) => (
                  <motion.div
                    key={day}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="border-b border-gray-100 pb-4 last:border-b-0"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-bold text-gray-900 text-lg">
                        {t.days[day]}
                      </h3>
                      <Button
                        size="sm"
                        onClick={() => addTimeSlot(day)}
                        className="bg-gradient-to-r from-blue-500 to-purple-500 hover:opacity-90 text-white"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        {t.addSlot}
                      </Button>
                    </div>

                    <div className="space-y-3">
                      {(availability[day] || []).map((slot, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg"
                        >
                          <div className="flex-1 grid grid-cols-2 gap-3">
                            <div>
                              <label className="text-xs text-gray-500 mb-1 block">
                                {t.startTime}
                              </label>
                              <Input
                                type="time"
                                value={slot.start}
                                onChange={(e) => updateTimeSlot(day, index, 'start', e.target.value)}
                                className="w-full"
                              />
                            </div>
                            <div>
                              <label className="text-xs text-gray-500 mb-1 block">
                                {t.endTime}
                              </label>
                              <Input
                                type="time"
                                value={slot.end}
                                onChange={(e) => updateTimeSlot(day, index, 'end', e.target.value)}
                                className="w-full"
                              />
                            </div>
                          </div>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => removeTimeSlot(day, index)}
                            className="text-red-500 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </motion.div>
                      ))}

                      {(!availability[day] || availability[day].length === 0) && (
                        <p className="text-gray-400 text-sm italic">
                          Aucun créneau défini
                        </p>
                      )}
                    </div>
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Session Types */}
          <div>
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Video className="w-5 h-5 text-purple-500" />
                  {t.sessionTypes}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.keys(sessionTypeIcons).map((type) => {
                  const Icon = sessionTypeIcons[type];
                  const isSelected = sessionTypes.includes(type);

                  return (
                    <motion.div
                      key={type}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Card
                        className={`border-2 cursor-pointer transition-all ${
                          isSelected
                            ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-purple-50 shadow-md'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => toggleSessionType(type)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-12 h-12 bg-gradient-to-br ${sessionTypeColors[type]} rounded-xl flex items-center justify-center shadow-lg`}>
                              <Icon className="w-6 h-6 text-white" />
                            </div>
                            <div className="flex-1">
                              <p className="font-semibold text-gray-900">
                                {t.sessionTypeLabels[type]}
                              </p>
                              <Checkbox
                                checked={isSelected}
                                className="mt-1"
                              />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}

                {sessionTypes.length === 0 && (
                  <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                    <p className="text-orange-800 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4" />
                      {t.selectAtLeastOne}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Save Button */}
            <Button
              onClick={handleSave}
              disabled={updateAvailabilityMutation.isPending || sessionTypes.length === 0}
              className="w-full mt-6 bg-gradient-to-r from-green-500 to-emerald-500 hover:opacity-90 text-white h-12 text-lg shadow-xl disabled:opacity-50"
            >
              {updateAvailabilityMutation.isPending ? (
                <Settings className="w-5 h-5 animate-spin mr-2" />
              ) : (
                <Save className="w-5 h-5 mr-2" />
              )}
              {t.saveChanges}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
