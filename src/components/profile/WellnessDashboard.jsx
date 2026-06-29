import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import { format, subDays, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import { TrendingUp, Heart, ClipboardCheck, Smile } from "lucide-react";

const MOOD_LABELS = { 1: "😢", 2: "😕", 3: "😐", 4: "🙂", 5: "😄" };

const RANGE_OPTIONS_FR = ["7j", "30j", "90j"];
const RANGE_OPTIONS_EN = ["7d", "30d", "90d"];
const RANGE_DAYS = { "7j": 7, "30j": 30, "90j": 90, "7d": 7, "30d": 30, "90d": 90 };

const moodColor = "#818cf8";
const assessColor = "#34d399";

const CustomMoodTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-lg px-3 py-2 text-sm">
      <p className="text-gray-500 mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }} className="font-semibold">
          {p.name}: {p.value} {p.name === "Humeur" || p.name === "Mood" ? MOOD_LABELS[Math.round(p.value)] ?? "" : ""}
        </p>
      ))}
    </div>
  );
};

export default function WellnessDashboard({ language = "fr", user }) {
  const [range, setRange] = useState(language === "fr" ? "30j" : "30d");

  const days = RANGE_DAYS[range] ?? 30;
  const cutoff = subDays(new Date(), days);
  const dateFmtShort = (d) =>
    format(typeof d === "string" ? parseISO(d) : d, "dd/MM", { locale: language === "fr" ? fr : undefined });

  // Mood entries
  const { data: moodEntries = [] } = useQuery({
    queryKey: ["moodEntries", user?.email],
    queryFn: () => base44.entities.MoodEntry.list("-date", 200),
    enabled: !!user?.email,
  });

  // Assessments
  const { data: assessments = [] } = useQuery({
    queryKey: ["assessmentHistory", user?.email],
    queryFn: () => base44.entities.WellnessAssessment.list("-date", 100),
    enabled: !!user?.email,
  });

  // Filter by range
  const filteredMoods = moodEntries
    .filter((e) => e.date && new Date(e.date) >= cutoff)
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const filteredAssessments = assessments
    .filter((a) => a.date && new Date(a.date) >= cutoff)
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  // Mood chart data
  const moodData = filteredMoods.map((e) => ({
    date: dateFmtShort(e.date),
    [language === "fr" ? "Humeur" : "Mood"]: e.mood_score ?? e.mood ?? null,
    [language === "fr" ? "Sommeil" : "Sleep"]: e.sleep_quality ?? null,
  }));

  // Assessment score chart data — group by type, pick total_score or score
  const assessmentData = filteredAssessments.map((a) => ({
    date: dateFmtShort(a.date),
    [language === "fr" ? "Score" : "Score"]: a.total_score ?? a.score ?? null,
    type: a.assessment_type ?? a.type ?? "",
  }));

  // Mood distribution bar data
  const moodDist = [1, 2, 3, 4, 5].map((v) => ({
    label: MOOD_LABELS[v],
    count: filteredMoods.filter((e) => Math.round(e.mood_score ?? e.mood) === v).length,
  }));

  // Summary stats
  const avgMood =
    filteredMoods.length > 0
      ? (filteredMoods.reduce((s, e) => s + (e.mood_score ?? e.mood ?? 0), 0) / filteredMoods.length).toFixed(1)
      : null;
  const lastAssessScore =
    filteredAssessments.length > 0
      ? filteredAssessments[filteredAssessments.length - 1].total_score ?? filteredAssessments[filteredAssessments.length - 1].score
      : null;

  const rangeOptions = language === "fr" ? RANGE_OPTIONS_FR : RANGE_OPTIONS_EN;

  const noMoodData = moodData.length === 0;
  const noAssessData = assessmentData.length === 0;

  return (
    <div className="space-y-4">
      {/* Header + range picker */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-violet-500" />
          <h2 className="font-bold text-gray-900 text-lg">
            {language === "fr" ? "Mon évolution" : "My Progress"}
          </h2>
        </div>
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
          {rangeOptions.map((opt) => (
            <button
              key={opt}
              onClick={() => setRange(opt)}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-all ${
                range === opt
                  ? "bg-white shadow text-violet-700"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="border-none shadow-md bg-gradient-to-br from-indigo-50 to-purple-50">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
              <Smile className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">{language === "fr" ? "Humeur moy." : "Avg mood"}</p>
              <p className="text-xl font-bold text-indigo-700">
                {avgMood ? `${avgMood} ${MOOD_LABELS[Math.round(avgMood)] ?? ""}` : "—"}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-md bg-gradient-to-br from-emerald-50 to-teal-50">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
              <ClipboardCheck className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">{language === "fr" ? "Dernier score" : "Last score"}</p>
              <p className="text-xl font-bold text-emerald-700">
                {lastAssessScore !== null ? lastAssessScore : "—"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Mood chart */}
      <Card className="border-none shadow-md">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <Heart className="w-4 h-4 text-pink-500" />
            {language === "fr" ? "Journal d'humeur" : "Mood Journal"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {noMoodData ? (
            <div className="h-32 flex items-center justify-center text-gray-400 text-sm">
              {language === "fr" ? "Aucune entrée sur cette période" : "No entries for this period"}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={moodData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="moodGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={moodColor} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={moodColor} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomMoodTooltip />} />
                <Area
                  type="monotone"
                  dataKey={language === "fr" ? "Humeur" : "Mood"}
                  stroke={moodColor}
                  strokeWidth={2.5}
                  fill="url(#moodGrad)"
                  dot={{ r: 3, fill: moodColor }}
                  activeDot={{ r: 5 }}
                  connectNulls
                />
                {filteredMoods.some((e) => e.sleep_quality) && (
                  <Line
                    type="monotone"
                    dataKey={language === "fr" ? "Sommeil" : "Sleep"}
                    stroke="#f97316"
                    strokeWidth={1.5}
                    strokeDasharray="4 2"
                    dot={false}
                    connectNulls
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Mood distribution */}
      {!noMoodData && (
        <Card className="border-none shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-gray-700">
              {language === "fr" ? "Répartition des humeurs" : "Mood Distribution"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={120}>
              <BarChart data={moodDist} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="label" tick={{ fontSize: 16 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(v) => [v, language === "fr" ? "entrées" : "entries"]}
                  labelFormatter={(l) => l}
                />
                <Bar dataKey="count" fill={moodColor} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Assessment scores chart */}
      <Card className="border-none shadow-md">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <ClipboardCheck className="w-4 h-4 text-emerald-500" />
            {language === "fr" ? "Scores d'auto-évaluation" : "Self-assessment Scores"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {noAssessData ? (
            <div className="h-32 flex items-center justify-center text-gray-400 text-sm">
              {language === "fr" ? "Aucune évaluation sur cette période" : "No assessments for this period"}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={assessmentData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomMoodTooltip />} />
                <Line
                  type="monotone"
                  dataKey={language === "fr" ? "Score" : "Score"}
                  stroke={assessColor}
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: assessColor }}
                  activeDot={{ r: 6 }}
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}