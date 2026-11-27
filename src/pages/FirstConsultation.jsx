import React, { useCallback, useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, CalendarPlus, CheckCircle2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import ConsultationGuide from "@/components/consultation/ConsultationGuide";
import ConsultationNotesForm from "@/components/consultation/ConsultationNotesForm";

const EMPTY_FORM = {
  motivation: "",
  main_problems: "",
  duration: "",
  desired_change: "",
  questions_to_ask: "",
  after_notes: ""
};

const T = {
  fr: {
    title: "Préparer ma première consultation",
    subtitle: "Arriver plus serein(ne) au premier rendez-vous",
    intro:
      "Beaucoup de personnes hésitent ou redoutent ce premier rendez-vous. Cette page vous explique comment ça se passe, vous aide à préparer vos questions et garde vos notes pour la prochaine fois.",
    saved: "Enregistré",
    saving: "Enregistrement…",
    dirty: "Modifications non enregistrées",
    auto: "Vos notes s'enregistrent automatiquement",
    save: "Enregistrer",
    findPro: "Trouver un professionnel",
    book: "Prendre rendez-vous",
    loading: "Chargement…"
  },
  en: {
    title: "Preparing my first consultation",
    subtitle: "Arrive calmer at your first appointment",
    intro:
      "Many people hesitate or dread this first appointment. This page explains how it works, helps you prepare your questions and keeps your notes for next time.",
    saved: "Saved",
    saving: "Saving…",
    dirty: "Unsaved changes",
    auto: "Your notes save automatically",
    save: "Save",
    findPro: "Find a professional",
    book: "Book an appointment",
    loading: "Loading…"
  }
};

export default function FirstConsultation() {
  const [user, setUser] = useState(null);
  const [language, setLanguage] = useState("fr");
  const [form, setForm] = useState(EMPTY_FORM);
  const [checklist, setChecklist] = useState([]);
  const [recordId, setRecordId] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const hydrated = useRef(false);
  const t = T[language] || T.fr;

  useEffect(() => {
    base44.auth.me().then(setUser).catch(console.error);
    base44.entities.UserSettings.list()
      .then((s) => { if (s?.[0]?.language) setLanguage(s[0].language); })
      .catch(console.error);
  }, []);

  const { data: record, isLoading, isFetched } = useQuery({
    queryKey: ["consultationPrep", user?.email],
    queryFn: async () => {
      const rows = await base44.entities.ConsultationPrep.filter({ user_email: user.email });
      return rows[0] || null;
    },
    enabled: !!user?.email
  });

  useEffect(() => {
    if (hydrated.current || !isFetched) return;
    hydrated.current = true;
    if (!record) return;
    setForm({
      motivation: record.motivation || "",
      main_problems: record.main_problems || "",
      duration: record.duration || "",
      desired_change: record.desired_change || "",
      questions_to_ask: record.questions_to_ask || "",
      after_notes: record.after_notes || ""
    });
    setChecklist(Array.isArray(record.checklist) ? record.checklist : []);
    setRecordId(record.id);
    setSavedAt(record.updated_date ? new Date(record.updated_date) : null);
  }, [isFetched, record]);

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  };

  const toggleCheck = (id) => {
    setChecklist((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    setDirty(true);
  };

  const save = useCallback(async () => {
    if (!user?.email || saving) return;
    setSaving(true);
    try {
      const payload = { user_email: user.email, ...form, checklist };
      if (recordId) {
        await base44.entities.ConsultationPrep.update(recordId, payload);
      } else {
        const created = await base44.entities.ConsultationPrep.create(payload);
        setRecordId(created.id);
      }
      setDirty(false);
      setSavedAt(new Date());
    } finally {
      setSaving(false);
    }
  }, [user?.email, form, checklist, recordId, saving]);

  // Enregistrement automatique 2 s après la dernière modification
  useEffect(() => {
    if (!dirty || !user?.email) return;
    const id = setTimeout(() => { save(); }, 2000);
    return () => clearTimeout(id);
  }, [dirty, form, checklist, save, user?.email]);

  const status = saving
    ? t.saving
    : dirty
      ? t.dirty
      : savedAt
        ? `${t.saved} · ${savedAt.toLocaleTimeString(language === "fr" ? "fr-FR" : "en-CA", { hour: "2-digit", minute: "2-digit" })}`
        : t.auto;

  if (!user || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-sky-50 to-indigo-50">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-sky-200 border-t-sky-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-gradient-to-br from-sky-50 via-indigo-50 to-violet-50">
      <div className="mx-auto w-full max-w-2xl px-4 py-5 pb-28">
        <Link to={createPageUrl("Dashboard")} className="mb-4 inline-flex items-center gap-1.5 text-sm text-gray-500">
          <ArrowLeft className="h-4 w-4" />
          {language === "fr" ? "Tableau de bord" : "Dashboard"}
        </Link>

        <div className="mb-5">
          <h1 className="text-2xl font-bold leading-tight text-gray-900">{t.title}</h1>
          <p className="mt-1 text-sm text-gray-600">{t.subtitle}</p>
          <p className="mt-3 rounded-2xl border border-indigo-100 bg-white/70 p-4 text-sm leading-relaxed text-gray-700">
            {t.intro}
          </p>
        </div>

        <ConsultationGuide language={language} />

        <div className="mt-4">
          <ConsultationNotesForm
            language={language}
            form={form}
            setField={setField}
            checklist={checklist}
            toggleCheck={toggleCheck}
          />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <Link
            to={createPageUrl("Therapy")}
            className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white px-4 text-sm font-semibold text-indigo-700"
          >
            {t.findPro}
          </Link>
          <Link
            to={createPageUrl("Appointments")}
            className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white px-4 text-sm font-semibold text-indigo-700"
          >
            <CalendarPlus className="h-4 w-4" />
            {t.book}
          </Link>
        </div>

        <div className="sticky bottom-[74px] z-20 mt-4 rounded-2xl border border-gray-200 bg-white/95 p-3 shadow-lg backdrop-blur md:bottom-0">
          <div className="flex items-center gap-3">
            <p className="flex flex-1 items-center gap-1.5 text-xs text-gray-500">
              {!dirty && savedAt && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
              {status}
            </p>
            <Button
              onClick={save}
              disabled={!dirty || saving}
              className="min-h-[46px] bg-indigo-600 text-white hover:bg-indigo-700"
            >
              <Save className="mr-2 h-4 w-4" />
              {t.save}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}