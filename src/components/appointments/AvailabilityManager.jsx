import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { 
  Clock, 
  Plus, 
  Trash2, 
  Calendar,
  Video,
  Phone,
  MessageCircle,
  MapPin,
  Save,
  X,
  CheckCircle,
  AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

const translations = {
  fr: {
    title: "Gestion des Disponibilités",
    subtitle: "Définissez vos créneaux horaires disponibles",
    addSlot: "Ajouter un créneau",
    day: "Jour",
    startTime: "Heure début",
    endTime: "Heure fin",
    duration: "Durée session (min)",
    sessionTypes: "Types de consultation",
    active: "Actif",
    save: "Enregistrer",
    cancel: "Annuler",
    delete: "Supprimer",
    noSlots: "Aucun créneau défini",
    addFirstSlot: "Ajoutez votre premier créneau de disponibilité",
    buffer: "Pause entre RDV (min)",
    days: {
      monday: "Lundi",
      tuesday: "Mardi",
      wednesday: "Mercredi",
      thursday: "Jeudi",
      friday: "Vendredi",
      saturday: "Samedi",
      sunday: "Dimanche"
    },
    sessionTypeLabels: {
      video: "Visio",
      phone: "Téléphone",
      chat: "Chat",
      in_person: "Présentiel"
    },
    saved: "Créneau(x) enregistré(s) avec succès !",
    error: "Erreur lors de l'enregistrement",
    selectAtLeastOne: "Sélectionnez au moins un type de consultation",
    errorDetails: "Détails de l'erreur",
    separateByType: "Créneaux séparés par type",
    separateByTypeDesc: "Créer un créneau distinct pour chaque type (mêmes horaires)",
    slotsToCreate: "créneaux seront créés",
    tipMultipleSlots: "Astuce :",
    tipMultipleSlotsDesc: "Pour avoir des horaires différents par type, créez plusieurs créneaux séparément."
  },
  en: {
    title: "Availability Management",
    subtitle: "Set your available time slots",
    addSlot: "Add slot",
    day: "Day",
    startTime: "Start time",
    endTime: "End time",
    duration: "Session duration (min)",
    sessionTypes: "Session types",
    active: "Active",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    noSlots: "No slots defined",
    addFirstSlot: "Add your first availability slot",
    buffer: "Buffer between appointments (min)",
    days: {
      monday: "Monday",
      tuesday: "Tuesday",
      wednesday: "Wednesday",
      thursday: "Thursday",
      friday: "Friday",
      saturday: "Saturday",
      sunday: "Sunday"
    },
    sessionTypeLabels: {
      video: "Video",
      phone: "Phone",
      chat: "Chat",
      in_person: "In-person"
    },
    saved: "Slot(s) saved successfully!",
    error: "Error saving",
    selectAtLeastOne: "Select at least one session type",
    errorDetails: "Error details",
    separateByType: "Separate slots by type",
    separateByTypeDesc: "Create a distinct slot for each type (same hours)",
    slotsToCreate: "slots will be created",
    tipMultipleSlots: "Tip:",
    tipMultipleSlotsDesc: "For different hours per type, create separate slots."
  }
};

const sessionTypeIcons = {
  video: Video,
  phone: Phone,
  chat: MessageCircle,
  in_person: MapPin
};

const dayOrder = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

export default function AvailabilityManager({ specialistEmail, language = "fr" }) {
  const [showForm, setShowForm] = useState(false);
  const [editingSlot, setEditingSlot] = useState(null);
  const [saveStatus, setSaveStatus] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [formData, setFormData] = useState({
    day_of_week: "monday",
    start_time: "09:00",
    end_time: "17:00",
    session_duration_minutes: 60,
    session_types_allowed: ["video"],
    buffer_time_minutes: 0,
    is_active: true
  });
  const [separateByType, setSeparateByType] = useState(false);
  const queryClient = useQueryClient();
  const t = translations[language];

  const { data: therapist } = useQuery({
    queryKey: ['therapist', specialistEmail],
    queryFn: async () => {
      if (!specialistEmail) return null;
      const therapists = await base44.entities.Therapist.filter({ user_email: specialistEmail });
      return therapists[0] || null;
    },
    enabled: !!specialistEmail,
  });

  const { data: availabilitySlots } = useQuery({
    queryKey: ['availability', specialistEmail],
    queryFn: async () => {
      console.log("🔍 Fetching availability for:", specialistEmail);
      const slots = await base44.entities.SpecialistAvailability.filter({ 
        specialist_email: specialistEmail 
      });
      console.log("📋 Availability slots found:", slots);
      return slots;
    },
    enabled: !!specialistEmail,
    initialData: [],
  });

  const createSlotMutation = useMutation({
    mutationFn: async ({ slotData, createSeparate }) => {
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log("💾 DÉBUT ENREGISTREMENT CRÉNEAU");
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log("📧 Email spécialiste:", specialistEmail);
      console.log("📋 Données du créneau:", JSON.stringify(slotData, null, 2));
      console.log("🔀 Créneaux séparés par type:", createSeparate);
      
      if (!specialistEmail) {
        const error = new Error("Email du spécialiste manquant");
        console.error("❌ ERREUR:", error.message);
        throw error;
      }
      
      try {
        if (editingSlot) {
          console.log("✏️ MODE: Mise à jour du créneau existant");
          console.log("🆔 ID du créneau:", editingSlot.id);
          const result = await base44.entities.SpecialistAvailability.update(editingSlot.id, slotData);
          console.log("✅ Mise à jour réussie:", result);
          return result;
        }
        
        // Si on veut créer des créneaux séparés par type
        if (createSeparate && slotData.session_types_allowed.length > 1) {
          console.log("🔀 MODE: Création de créneaux séparés par type");
          const results = [];
          for (const sessionType of slotData.session_types_allowed) {
            const dataToCreate = {
              ...slotData,
              session_types_allowed: [sessionType],
              specialist_email: specialistEmail
            };
            console.log(`➕ Création créneau pour ${sessionType}:`, JSON.stringify(dataToCreate, null, 2));
            const result = await base44.entities.SpecialistAvailability.create(dataToCreate);
            results.push(result);
            console.log(`✅ Créneau ${sessionType} créé`);
          }
          return results;
        }
        
        const dataToCreate = {
          ...slotData,
          specialist_email: specialistEmail
        };
        console.log("➕ MODE: Création d'un nouveau créneau");
        console.log("📦 Données complètes à créer:", JSON.stringify(dataToCreate, null, 2));
        
        const result = await base44.entities.SpecialistAvailability.create(dataToCreate);
        console.log("✅ Création réussie:", result);
        return result;
      } catch (error) {
        console.error("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        console.error("❌ ERREUR DÉTAILLÉE:");
        console.error("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        console.error("Type:", error.name);
        console.error("Message:", error.message);
        console.error("Détails:", error);
        console.error("Stack:", error.stack);
        console.error("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        throw error;
      }
    },
    onSuccess: (savedSlot) => {
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log("✅ SUCCÈS - Créneau enregistré");
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log("Résultat:", savedSlot);
      
      queryClient.invalidateQueries({ queryKey: ['availability'] });
      setSaveStatus('success');
      setErrorMessage("");
      
      setTimeout(() => {
        setShowForm(false);
        setEditingSlot(null);
        resetForm();
        setSaveStatus(null);
      }, 2000);
    },
    onError: (error) => {
      console.error("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.error("❌ ÉCHEC - Erreur lors de l'enregistrement");
      console.error("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.error("Erreur complète:", error);
      
      let errorMsg = error.message || "Erreur inconnue";
      
      // Analyser les erreurs courantes
      if (error.message?.includes("permission")) {
        errorMsg = "Erreur de permissions. Vérifiez que vous êtes bien connecté en tant que spécialiste.";
      } else if (error.message?.includes("validation")) {
        errorMsg = "Données invalides. Vérifiez tous les champs requis.";
      } else if (error.message?.includes("network")) {
        errorMsg = "Erreur réseau. Vérifiez votre connexion internet.";
      }
      
      setSaveStatus('error');
      setErrorMessage(errorMsg);
      
      setTimeout(() => {
        setSaveStatus(null);
      }, 5000);
    }
  });

  const deleteSlotMutation = useMutation({
    mutationFn: (slotId) => base44.entities.SpecialistAvailability.delete(slotId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['availability'] });
    },
  });

  const resetForm = () => {
    setFormData({
      day_of_week: "monday",
      start_time: "09:00",
      end_time: "17:00",
      session_duration_minutes: 60,
      session_types_allowed: ["video"],
      buffer_time_minutes: 0,
      is_active: true
    });
    setSeparateByType(false);
    setErrorMessage("");
  };

  const handleEdit = (slot) => {
    setEditingSlot(slot);
    setFormData({
      day_of_week: slot.day_of_week,
      start_time: slot.start_time,
      end_time: slot.end_time,
      session_duration_minutes: slot.session_duration_minutes,
      session_types_allowed: slot.session_types_allowed || ["video"],
      buffer_time_minutes: slot.buffer_time_minutes || 0,
      is_active: slot.is_active
    });
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("📝 Soumission du formulaire");
    console.log("📧 Email spécialiste disponible:", specialistEmail);
    console.log("🔀 Créneaux séparés:", separateByType);
    
    if (!specialistEmail) {
      console.error("❌ Email du spécialiste manquant!");
      alert("Erreur: Email du spécialiste non défini. Veuillez vous reconnecter.");
      return;
    }
    
    if (formData.session_types_allowed.length === 0) {
      console.warn("⚠️ Aucun type de consultation sélectionné");
      alert(t.selectAtLeastOne);
      return;
    }
    
    createSlotMutation.mutate({ slotData: formData, createSeparate: separateByType });
  };

  const toggleSessionType = (type) => {
    setFormData(prev => ({
      ...prev,
      session_types_allowed: prev.session_types_allowed.includes(type)
        ? prev.session_types_allowed.filter(t => t !== type)
        : [...prev.session_types_allowed, type]
    }));
  };

  // Group slots by day
  const slotsByDay = dayOrder.map(day => ({
    day,
    slots: availabilitySlots.filter(slot => slot.day_of_week === day).sort((a, b) => 
      a.start_time.localeCompare(b.start_time)
    )
  }));

  const canSave = formData.session_types_allowed.length > 0 && 
                  formData.start_time && 
                  formData.end_time &&
                  !!specialistEmail;

  // Debug info at component mount
  console.log("🔧 AvailabilityManager - Props:", { specialistEmail, language });

  return (
    <div className="space-y-6">
      {/* Save Status Notification */}
      <AnimatePresence>
        {saveStatus && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card className={`border-none ${saveStatus === 'success' ? 'bg-green-50 border-l-4 border-green-500' : 'bg-red-50 border-l-4 border-red-500'}`}>
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  {saveStatus === 'success' ? (
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <p className={`font-medium ${saveStatus === 'success' ? 'text-green-800' : 'text-red-800'}`}>
                      {saveStatus === 'success' ? t.saved : t.error}
                    </p>
                    {errorMessage && (
                      <p className="text-sm text-red-700 mt-1">
                        {errorMessage}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Warning if no email */}
      {!specialistEmail && (
        <Card className="border-none bg-yellow-50 border-l-4 border-yellow-500">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-yellow-800">
                  Attention: Email du spécialiste non défini
                </p>
                <p className="text-sm text-yellow-700 mt-1">
                  Vous devez être connecté en tant que spécialiste pour gérer vos disponibilités.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {!therapist ? (
        <Card className="border-none shadow-xl bg-gradient-to-r from-blue-50 to-purple-50">
          <CardContent className="p-8 text-center">
            <AlertCircle className="w-16 h-16 text-blue-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              {language === 'fr' ? 'Profil professionnel requis' : 'Professional profile required'}
            </h3>
            <p className="text-gray-600 mb-6">
              {language === 'fr' 
                ? 'Vous devez compléter votre profil professionnel avant de gérer vos disponibilités.'
                : 'You must complete your professional profile before managing availability.'}
            </p>
            <Link to={createPageUrl("SpecialistProfileSetup")}>
              <Button className="bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                {language === 'fr' ? 'Compléter mon profil' : 'Complete my profile'}
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t.title}</h2>
          <p className="text-gray-600">{t.subtitle}</p>
        </div>
        <Button
          onClick={() => {
            console.log("🆕 Ouverture du formulaire nouveau créneau");
            console.log("📧 Email actuel:", specialistEmail);
            setEditingSlot(null);
            resetForm();
            setShowForm(true);
          }}
          disabled={!specialistEmail}
          className="bg-gradient-to-r from-blue-500 to-purple-500 text-white disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus className="w-4 h-4 mr-2" />
          {t.addSlot}
        </Button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Card className="border-2 border-blue-500 shadow-xl">
              <CardContent className="p-6">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>{t.day} *</Label>
                      <select
                        value={formData.day_of_week}
                        onChange={(e) => setFormData({...formData, day_of_week: e.target.value})}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      >
                        {dayOrder.map(day => (
                          <option key={day} value={day}>
                            {t.days[day]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <Switch
                        checked={formData.is_active}
                        onCheckedChange={(checked) => setFormData({...formData, is_active: checked})}
                        id="active"
                      />
                      <Label htmlFor="active">{t.active}</Label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label>{t.startTime} *</Label>
                      <Input
                        type="time"
                        value={formData.start_time}
                        onChange={(e) => setFormData({...formData, start_time: e.target.value})}
                        required
                      />
                    </div>

                    <div>
                      <Label>{t.endTime} *</Label>
                      <Input
                        type="time"
                        value={formData.end_time}
                        onChange={(e) => setFormData({...formData, end_time: e.target.value})}
                        required
                      />
                    </div>

                    <div>
                      <Label>{t.duration} *</Label>
                      <select
                        value={formData.session_duration_minutes.toString()}
                        onChange={(e) => setFormData({...formData, session_duration_minutes: parseInt(e.target.value)})}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      >
                        <option value="30">30 min</option>
                        <option value="45">45 min</option>
                        <option value="60">60 min</option>
                        <option value="90">90 min</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <Label>{t.buffer}</Label>
                    <select
                      value={formData.buffer_time_minutes.toString()}
                      onChange={(e) => setFormData({...formData, buffer_time_minutes: parseInt(e.target.value)})}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <option value="0">0 min</option>
                      <option value="5">5 min</option>
                      <option value="10">10 min</option>
                      <option value="15">15 min</option>
                      <option value="30">30 min</option>
                    </select>
                  </div>

                  <div>
                    <Label className="mb-3 block">
                      {t.sessionTypes} *
                      {formData.session_types_allowed.length === 0 && (
                        <span className="text-red-500 text-sm ml-2">
                          ({t.selectAtLeastOne})
                        </span>
                      )}
                    </Label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {['video', 'phone', 'chat', 'in_person'].map(type => {
                        const Icon = sessionTypeIcons[type];
                        const isSelected = formData.session_types_allowed.includes(type);
                        return (
                          <Button
                            key={type}
                            type="button"
                            variant={isSelected ? "default" : "outline"}
                            onClick={() => {
                              console.log(`🔘 Toggle type: ${type}, currently ${isSelected ? 'selected' : 'not selected'}`);
                              toggleSessionType(type);
                            }}
                            className={`flex items-center gap-2 ${isSelected ? 'bg-blue-500 hover:bg-blue-600' : ''}`}
                          >
                            <Icon className="w-4 h-4" />
                            {t.sessionTypeLabels[type]}
                          </Button>
                        );
                      })}
                    </div>

                    {/* Option pour séparer par type - visible si plus d'un type sélectionné */}
                    {formData.session_types_allowed.length > 1 && !editingSlot && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200"
                      >
                        <div className="flex items-start gap-3">
                          <Switch
                            id="separate-by-type"
                            checked={separateByType}
                            onCheckedChange={setSeparateByType}
                          />
                          <div className="flex-1">
                            <Label htmlFor="separate-by-type" className="font-medium text-blue-900 cursor-pointer">
                              {t.separateByType}
                            </Label>
                            <p className="text-xs text-blue-700 mt-1">{t.separateByTypeDesc}</p>
                            {separateByType && (
                              <div className="mt-3 space-y-2">
                                <Badge className="bg-blue-500 text-white">
                                  {formData.session_types_allowed.length} {t.slotsToCreate}
                                </Badge>
                                <div className="flex flex-wrap gap-1.5">
                                  {formData.session_types_allowed.map(type => {
                                    const Icon = sessionTypeIcons[type];
                                    return (
                                      <div key={type} className="flex items-center gap-1 px-2 py-1 bg-white rounded-lg text-xs text-gray-700 border">
                                        <Icon className="w-3 h-3" />
                                        <span>{t.sessionTypeLabels[type]}</span>
                                        <span className="text-gray-400">→</span>
                                        <span className="font-medium">{formData.start_time}-{formData.end_time}</span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {/* Tip pour créer plusieurs créneaux */}
                    {formData.session_types_allowed.length === 1 && !editingSlot && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="mt-3 p-3 bg-amber-50 rounded-lg border border-amber-200"
                      >
                        <p className="text-xs text-amber-800">
                          💡 <strong>{t.tipMultipleSlots}</strong> {t.tipMultipleSlotsDesc}
                        </p>
                      </motion.div>
                    )}
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => {
                        console.log("❌ Annulation du formulaire");
                        setShowForm(false);
                        setEditingSlot(null);
                        resetForm();
                      }}
                      className="flex-1"
                    >
                      <X className="w-4 h-4 mr-2" />
                      {t.cancel}
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={!canSave || createSlotMutation.isPending}
                      className={`flex-1 ${
                        canSave 
                          ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white' 
                          : 'bg-gray-300 cursor-not-allowed'
                      }`}
                    >
                      <Save className="w-4 h-4 mr-2" />
                      {createSlotMutation.isPending ? 'Enregistrement...' : t.save}
                    </Button>
                  </div>

                  {!canSave && (
                    <p className="text-sm text-red-600 text-center">
                      {!specialistEmail && "⚠️ Email du spécialiste manquant"}
                      {specialistEmail && formData.session_types_allowed.length === 0 && "⚠️ Sélectionnez au moins un type"}
                    </p>
                  )}
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Availability Schedule Display */}
      <div className="grid grid-cols-1 gap-4">
        {slotsByDay.map(({ day, slots }) => (
          <Card key={day} className="border-none shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-500" />
                {t.days[day]}
                <Badge className="ml-auto">{slots.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {slots.length > 0 ? (
                <div className="space-y-3">
                  {slots.map((slot, idx) => (
                    <motion.div
                      key={slot.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className={`p-4 rounded-lg border-l-4 ${
                        slot.is_active 
                          ? 'border-green-500 bg-green-50' 
                          : 'border-gray-300 bg-gray-50'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <Badge variant={slot.is_active ? "default" : "secondary"}>
                              {slot.start_time} - {slot.end_time}
                            </Badge>
                            <Badge variant="outline">
                              <Clock className="w-3 h-3 mr-1" />
                              {slot.session_duration_minutes} min
                            </Badge>
                            {slot.buffer_time_minutes > 0 && (
                              <Badge variant="outline" className="text-xs">
                                +{slot.buffer_time_minutes}min pause
                              </Badge>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {slot.session_types_allowed?.map(type => {
                              const Icon = sessionTypeIcons[type];
                              return (
                                <Badge key={type} className="bg-blue-100 text-blue-800">
                                  <Icon className="w-3 h-3 mr-1" />
                                  {t.sessionTypeLabels[type]}
                                </Badge>
                              );
                            })}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleEdit(slot)}
                          >
                            <Clock className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => deleteSlotMutation.mutate(slot.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-gray-400">
                  <Clock className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                  <p className="text-sm">Aucun créneau ce jour</p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {availabilitySlots.length === 0 && (
        <Card className="border-none shadow-xl">
          <CardContent className="p-12 text-center">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-400 mb-2">{t.noSlots}</p>
            <p className="text-sm text-gray-500 mb-4">{t.addFirstSlot}</p>
            <Button
              onClick={() => setShowForm(true)}
              disabled={!specialistEmail}
              className="bg-gradient-to-r from-blue-500 to-purple-500 text-white disabled:opacity-50"
            >
              <Plus className="w-4 h-4 mr-2" />
              {t.addSlot}
            </Button>
          </CardContent>
        </Card>
      )}
        </>
      )}
    </div>
  );
}