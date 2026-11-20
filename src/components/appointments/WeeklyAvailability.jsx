import React, { useMemo, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  Calendar,
  Clock,
  Check,
  Video,
  MapPin,
  Trash2,
  Loader2,
  AlertCircle,
  Sparkles,
} from "lucide-react";

const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

const DAY_LABELS = {
  fr: { monday: "Lundi", tuesday: "Mardi", wednesday: "Mercredi", thursday: "Jeudi", friday: "Vendredi", saturday: "Samedi", sunday: "Dimanche" },
  en: { monday: "Monday", tuesday: "Tuesday", wednesday: "Wednesday", thursday: "Thursday", friday: "Friday", saturday: "Saturday", sunday: "Sunday" },
};

const DAY_SHORT = {
  fr: { monday: "Lun", tuesday: "Mar", wednesday: "Mer", thursday: "Jeu", friday: "Ven", saturday: "Sam", sunday: "Dim" },
  en: { monday: "Mon", tuesday: "Tue", wednesday: "Wed", thursday: "Thu", friday: "Fri", saturday: "Sat", sunday: "Sun" },
};

const DURATIONS = [30, 45, 60, 90];

const TYPES = [
  { value: "video", icon: Video, fr: "Visio", en: "Video" },
  { value: "in_person", icon: MapPin, fr: "Présentiel", en: "In person" },
];

const PRESETS = [
  { fr: "Matinée", en: "Morning", start: "08:00", end: "12:00" },
  { fr: "Après-midi", en: "Afternoon", start: "13:00", end: "17:00" },
  { fr: "Journée", en: "Full day", start: "09:00", end: "17:00" },
  { fr: "Soirée", en: "Evening", start: "18:00", end: "21:00" },
];

const copy = {
  fr: {
    title: "Ma semaine type",
    subtitle: "Trois choix, un clic. Vos créneaux sont créés automatiquement.",
    stepDays: "Vos jours",
    stepHours: "Vos heures",
    stepRhythm: "Durée et type",
    from: "De",
    to: "À",
    save: "Enregistrer ma semaine",
    saving: "Enregistrement...",
    preview: (n, d) => `≈ ${n} créneaux de ${d} min par semaine`,
    savedWeek: (n) => `${n} jour${n > 1 ? "s" : ""} mis à jour`,
    week: "Votre semaine",
    unavailable: "Indisponible",
    configure: "Configurer",
    errDay: "Sélectionnez au moins un jour",
    errHours: "L'heure de fin doit être après l'heure de début",
    errTypes: "Choisissez au moins un type de consultation",
    loading: "Chargement de vos disponibilités...",
    noProfileTitle: "Profil professionnel requis",
    noProfileText: "Complétez votre profil professionnel pour gérer vos disponibilités.",
    completeProfile: "Compléter mon profil",
    replaceNote: "Les jours sélectionnés remplacent les horaires existants.",
    pause: "En pause",
  },
  en: {
    title: "My weekly schedule",
    subtitle: "Three choices, one click. Your slots are created automatically.",
    stepDays: "Your days",
    stepHours: "Your hours",
    stepRhythm: "Length and type",
    from: "From",
    to: "To",
    save: "Save my week",
    saving: "Saving...",
    preview: (n, d) => `≈ ${n} slots of ${d} min per week`,
    savedWeek: (n) => `${n} day${n > 1 ? "s" : ""} updated`,
    week: "Your week",
    unavailable: "Unavailable",
    configure: "Set up",
    errDay: "Select at least one day",
    errHours: "End time must be after start time",
    errTypes: "Choose at least one consultation type",
    loading: "Loading your availability...",
    noProfileTitle: "Professional profile required",
    noProfileText: "Complete your professional profile to manage your availability.",
    completeProfile: "Complete my profile",
    replaceNote: "Selected days replace existing hours.",
    pause: "Paused",
  },
};

const toMinutes = (hhmm) => {
  const [h, m] = (hhmm || "00:00").split(":").map(Number);
  return h * 60 + (m || 0);
};

export default function WeeklyAvailability({ specialistEmail, language = "fr" }) {
  const t = copy[language] || copy.fr;
  const dayLabels = DAY_LABELS[language] || DAY_LABELS.fr;
  const dayShort = DAY_SHORT[language] || DAY_SHORT.fr;
  const queryClient = useQueryClient();

  const [selectedDays, setSelectedDays] = useState(["monday", "tuesday", "wednesday", "thursday", "friday"]);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("17:00");
  const [duration, setDuration] = useState(60);
  const [types, setTypes] = useState(["video"]);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);
  const formRef = useRef(null);

  const { data: therapist } = useQuery({
    queryKey: ["therapist", specialistEmail],
    queryFn: async () => {
      if (!specialistEmail) return null;
      const therapists = await base44.entities.Therapist.filter({ user_email: specialistEmail });
      return therapists[0] || null;
    },
    enabled: !!specialistEmail,
  });

  const { data: slots = [], isLoading } = useQuery({
    queryKey: ["availability", specialistEmail],
    queryFn: () => base44.entities.SpecialistAvailability.filter({ specialist_email: specialistEmail }),
    enabled: !!specialistEmail,
  });

  const perDay = Math.max(0, Math.floor((toMinutes(endTime) - toMinutes(startTime)) / duration));

  const grouped = useMemo(
    () =>
      DAYS.map((day) => ({
        day,
        blocks: slots
          .filter((s) => s.day_of_week === day)
          .sort((a, b) => a.start_time.localeCompare(b.start_time)),
      })),
    [slots]
  );

  const toggleDay = (day) =>
    setSelectedDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]));

  const toggleType = (value) =>
    setTypes((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]));

  const flash = (type, message) => {
    setStatus({ type, message });
    setTimeout(() => setStatus(null), 3500);
  };

  const handleSave = async () => {
    if (selectedDays.length === 0) return flash("error", t.errDay);
    if (toMinutes(endTime) <= toMinutes(startTime)) return flash("error", t.errHours);
    if (types.length === 0) return flash("error", t.errTypes);

    setSaving(true);
    try {
      const toReplace = slots.filter((s) => selectedDays.includes(s.day_of_week));
      await Promise.all(toReplace.map((s) => base44.entities.SpecialistAvailability.delete(s.id)));
      await base44.entities.SpecialistAvailability.bulkCreate(
        selectedDays.map((day) => ({
          specialist_email: specialistEmail,
          day_of_week: day,
          start_time: startTime,
          end_time: endTime,
          session_duration_minutes: duration,
          session_types_allowed: types,
          buffer_time_minutes: 0,
          is_active: true,
        }))
      );
      await queryClient.invalidateQueries({ queryKey: ["availability"] });
      flash("success", t.savedWeek(selectedDays.length));
    } catch (error) {
      flash("error", error.message || "Erreur");
    } finally {
      setSaving(false);
    }
  };

  const updateSlot = async (slot, data) => {
    await base44.entities.SpecialistAvailability.update(slot.id, data);
    queryClient.invalidateQueries({ queryKey: ["availability"] });
  };

  const removeSlot = async (slot) => {
    await base44.entities.SpecialistAvailability.delete(slot.id);
    queryClient.invalidateQueries({ queryKey: ["availability"] });
  };

  const configureDay = (day) => {
    setSelectedDays([day]);
    const existing = slots.find((s) => s.day_of_week === day);
    if (existing) {
      setStartTime(existing.start_time);
      setEndTime(existing.end_time);
      setDuration(existing.session_duration_minutes || 60);
      setTypes(existing.session_types_allowed || ["video"]);
    }
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (!therapist) {
    return (
      <Card className="border-none shadow-xl rounded-3xl bg-gradient-to-br from-blue-50 to-teal-50">
        <CardContent className="p-10 text-center">
          <AlertCircle className="w-14 h-14 text-blue-500 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">{t.noProfileTitle}</h3>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">{t.noProfileText}</p>
          <Link to={createPageUrl("SpecialistProfileSetup")}>
            <Button className="bg-gradient-to-r from-blue-500 to-teal-500 text-white rounded-full px-6">
              {t.completeProfile}
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div ref={formRef} className="scroll-mt-4">
        <h2 className="text-2xl font-bold text-gray-900">{t.title}</h2>
        <p className="text-gray-500">{t.subtitle}</p>
      </div>

      <Card className="border-none shadow-xl rounded-3xl overflow-hidden">
        <CardContent className="p-5 sm:p-7 space-y-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">{t.stepDays}</p>
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {DAYS.map((day) => {
                const active = selectedDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`relative flex flex-col items-center justify-center gap-1 rounded-2xl py-3 transition-all ${
                      active
                        ? "bg-gradient-to-br from-blue-500 to-teal-500 text-white shadow-lg shadow-blue-500/25"
                        : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                    }`}
                  >
                    <span className="text-sm font-semibold">{dayShort[day]}</span>
                    {active ? <Check className="w-3.5 h-3.5" /> : <span className="h-3.5" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">{t.stepHours}</p>
            <div className="flex flex-wrap gap-2 mb-3">
              {PRESETS.map((preset) => {
                const active = preset.start === startTime && preset.end === endTime;
                return (
                  <button
                    key={preset.en}
                    type="button"
                    onClick={() => {
                      setStartTime(preset.start);
                      setEndTime(preset.end);
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors ${
                      active ? "bg-blue-600 text-white" : "bg-blue-50 text-blue-700 hover:bg-blue-100"
                    }`}
                  >
                    {preset[language] || preset.fr}
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-gray-50 border border-gray-100 p-3">
                <label className="text-xs font-medium text-gray-500">{t.from}</label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full bg-transparent text-2xl font-bold text-gray-900 outline-none"
                />
              </div>
              <div className="rounded-2xl bg-gray-50 border border-gray-100 p-3">
                <label className="text-xs font-medium text-gray-500">{t.to}</label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full bg-transparent text-2xl font-bold text-gray-900 outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">{t.stepRhythm}</p>
            <div className="flex flex-wrap gap-2">
              {DURATIONS.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setDuration(value)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                    duration === value ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {value} min
                </button>
              ))}
              <span className="w-px bg-gray-200 mx-1" />
              {TYPES.map(({ value, icon: Icon, fr, en }) => {
                const active = types.includes(value);
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => toggleType(value)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                      active ? "bg-teal-600 text-white" : "bg-teal-50 text-teal-700 hover:bg-teal-100"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {language === "en" ? en : fr}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
            <div className="flex items-center gap-2 text-sm text-gray-500 flex-1">
              <Sparkles className="w-4 h-4 text-blue-500" />
              <span>{t.preview(perDay * selectedDays.length, duration)}</span>
            </div>
            <Button
              onClick={handleSave}
              disabled={saving}
              className="rounded-full h-12 px-7 text-base font-semibold bg-gradient-to-r from-blue-600 to-teal-500 text-white shadow-lg shadow-blue-500/25"
            >
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Check className="w-4 h-4 mr-2" />}
              {saving ? t.saving : t.save}
            </Button>
          </div>

          <p className="text-xs text-gray-400 -mt-3">{t.replaceNote}</p>

          {status && (
            <div
              className={`flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium ${
                status.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
              }`}
            >
              {status.type === "success" ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
              {status.message}
            </div>
          )}
        </CardContent>
      </Card>

      <div>
        <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-blue-500" />
          {t.week}
        </h3>

        {isLoading ? (
          <Card className="border-none shadow-sm rounded-2xl">
            <CardContent className="p-8 text-center text-gray-500 text-sm flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              {t.loading}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {grouped.map(({ day, blocks }) => (
              <div
                key={day}
                className={`rounded-2xl bg-white px-4 py-3 shadow-sm border ${
                  blocks.length ? "border-gray-100" : "border-dashed border-gray-200"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className={`font-semibold ${blocks.length ? "text-gray-900" : "text-gray-400"}`}>
                    {dayLabels[day]}
                  </span>
                  {blocks.length === 0 && (
                    <button
                      type="button"
                      onClick={() => configureDay(day)}
                      className="text-sm font-medium text-blue-600 hover:text-blue-700"
                    >
                      {t.configure}
                    </button>
                  )}
                </div>

                {blocks.map((slot) => (
                  <div key={slot.id} className="flex items-center justify-between gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => configureDay(day)}
                      className="flex flex-wrap items-center gap-2 text-left"
                    >
                      <Badge className="bg-blue-50 text-blue-700 hover:bg-blue-50 rounded-full px-3 py-1 font-semibold">
                        <Clock className="w-3 h-3 mr-1" />
                        {slot.start_time} – {slot.end_time}
                      </Badge>
                      <span className="text-xs text-gray-500">{slot.session_duration_minutes} min</span>
                      {(slot.session_types_allowed || []).map((type) => {
                        const meta = TYPES.find((x) => x.value === type);
                        if (!meta) return null;
                        const Icon = meta.icon;
                        return <Icon key={type} className="w-3.5 h-3.5 text-gray-400" />;
                      })}
                      {!slot.is_active && <span className="text-xs text-gray-400">· {t.pause}</span>}
                    </button>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={slot.is_active}
                        onCheckedChange={(checked) => updateSlot(slot, { is_active: checked })}
                      />
                      <button
                        type="button"
                        onClick={() => removeSlot(slot)}
                        className="p-1.5 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}