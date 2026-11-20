import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { CheckCircle, Clock, TrendingUp, TrendingDown, Minus, Heart, ClipboardList, Quote, Sparkles } from "lucide-react";

const fmtDate = (value, language) => {
  if (!value) return "";
  return new Date(value).toLocaleDateString(language === "fr" ? "fr-FR" : "en-CA", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
};

export default function ProgramResults({ enrollment, sessionLogs = [], program, language = "fr" }) {
  const bySession = new Map();
  sessionLogs
    .filter((l) => l.status === "completed")
    .forEach((l) => {
      if (!bySession.has(l.session_number)) bySession.set(l.session_number, l);
    });
  const logs = [...bySession.values()].sort((a, b) => a.session_number - b.session_number);

  if (logs.length === 0) {
    return (
      <Card className="border-2 border-dashed border-purple-200 bg-white/70">
        <CardContent className="p-6 text-center space-y-2">
          <Sparkles className="w-8 h-8 text-purple-300 mx-auto" />
          <p className="font-semibold text-gray-700">
            {language === "fr" ? "Pas encore de résultats" : "No results yet"}
          </p>
          <p className="text-sm text-gray-500">
            {language === "fr"
              ? "Terminez votre première séance pour voir apparaître vos résultats ici."
              : "Complete your first session to see your results here."}
          </p>
        </CardContent>
      </Card>
    );
  }

  const withMood = logs.filter((l) => l.mood_before && l.mood_after);
  const avgGain = withMood.length
    ? withMood.reduce((sum, l) => sum + (l.mood_after - l.mood_before), 0) / withMood.length
    : null;
  const globalGain =
    withMood.length >= 2 ? withMood[withMood.length - 1].mood_after - withMood[0].mood_after : null;

  const phq2Logs = logs.filter((l) => typeof l.phq2_score === "number");
  const phq2First = phq2Logs[0]?.phq2_score;
  const phq2Last = phq2Logs[phq2Logs.length - 1]?.phq2_score;

  const totalMinutes = logs.reduce((sum, l) => sum + (l.duration_minutes || 0), 0);

  const chartData = logs.map((l) => ({
    name: `S${l.session_number}`,
    avant: l.mood_before ?? null,
    apres: l.mood_after ?? null
  }));

  const gainColor = (v) =>
    v > 0 ? "text-green-600" : v < 0 ? "text-red-500" : "text-gray-500";

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="border-none bg-white shadow-sm">
          <CardContent className="p-3 text-center">
            <CheckCircle className="w-5 h-5 text-green-500 mx-auto mb-1" />
            <p className="text-xl font-black text-gray-900">{logs.length}</p>
            <p className="text-xs text-gray-500">
              {language === "fr" ? "Séances faites" : "Sessions done"}
            </p>
          </CardContent>
        </Card>
        <Card className="border-none bg-white shadow-sm">
          <CardContent className="p-3 text-center">
            <Clock className="w-5 h-5 text-blue-500 mx-auto mb-1" />
            <p className="text-xl font-black text-gray-900">{totalMinutes}</p>
            <p className="text-xs text-gray-500">{language === "fr" ? "Minutes" : "Minutes"}</p>
          </CardContent>
        </Card>
        <Card className="border-none bg-white shadow-sm">
          <CardContent className="p-3 text-center">
            {globalGain === null || globalGain === 0 ? (
              <Minus className="w-5 h-5 text-gray-400 mx-auto mb-1" />
            ) : globalGain > 0 ? (
              <TrendingUp className="w-5 h-5 text-green-500 mx-auto mb-1" />
            ) : (
              <TrendingDown className="w-5 h-5 text-red-500 mx-auto mb-1" />
            )}
            <p className={`text-xl font-black ${globalGain === null ? "text-gray-400" : gainColor(globalGain)}`}>
              {globalGain === null ? "—" : globalGain > 0 ? `+${globalGain}` : globalGain}
            </p>
            <p className="text-xs text-gray-500">
              {language === "fr" ? "Humeur" : "Mood"} ({language === "fr" ? "1re→dern." : "1st→last"})
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Mood chart */}
      {chartData.length >= 2 && (
        <Card className="border-none shadow-sm">
          <CardContent className="p-4">
            <p className="text-sm font-semibold text-gray-700 mb-1">
              {language === "fr" ? "Humeur avant / après chaque séance" : "Mood before / after each session"}
            </p>
            {avgGain !== null && (
              <p className="text-xs text-gray-500 mb-3">
                {language === "fr" ? "Gain moyen par séance : " : "Average gain per session: "}
                <span className={`font-bold ${gainColor(avgGain)}`}>
                  {avgGain > 0 ? "+" : ""}
                  {avgGain.toFixed(1)} {language === "fr" ? "pts" : "pts"}
                </span>
              </p>
            )}
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={chartData} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis domain={[1, 10]} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="avant"
                  stroke="#a78bfa"
                  strokeWidth={2}
                  dot={false}
                  name={language === "fr" ? "Avant" : "Before"}
                />
                <Line
                  type="monotone"
                  dataKey="apres"
                  stroke="#34d399"
                  strokeWidth={2}
                  dot={{ r: 4, fill: "#34d399" }}
                  name={language === "fr" ? "Après" : "After"}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* PHQ-2 evolution */}
      {phq2Logs.length > 0 && (
        <Card className="border-none bg-violet-50 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-violet-900">
                {language === "fr" ? "Évolution PHQ-2" : "PHQ-2 evolution"}
              </p>
              <p className="text-xs text-violet-600 mt-0.5">
                {language === "fr"
                  ? "Un score qui baisse indique un mieux-être."
                  : "A lower score means better well-being."}
              </p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-lg font-black text-violet-700">{phq2First}/6</span>
              {phq2Logs.length > 1 && (
                <>
                  <span className="text-violet-400">→</span>
                  <span className={`text-lg font-black ${phq2Last < phq2First ? "text-green-600" : phq2Last > phq2First ? "text-red-500" : "text-violet-700"}`}>
                    {phq2Last}/6
                  </span>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Session by session */}
      <div className="space-y-3">
        <h2 className="font-bold text-gray-800">
          {language === "fr" ? "Détail séance par séance" : "Session by session"}
        </h2>

        {logs.map((log) => {
          const delta =
            log.mood_before && log.mood_after ? log.mood_after - log.mood_before : null;
          const exercises = log.exercises_completed?.length || 0;

          return (
            <Card key={log.id} className="border-none shadow-sm">
              <CardContent className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-800 text-sm truncate">
                      S{log.session_number} ·{" "}
                      {log.session_title ||
                        program?.sessions?.find((s) => s.number === log.session_number)?.[`title_${language}`] ||
                        ""}
                    </p>
                    <p className="text-xs text-gray-500">
                      {fmtDate(log.completed_at, language)}
                      {log.duration_minutes ? ` · ${log.duration_minutes} min` : ""}
                    </p>
                  </div>
                  {delta !== null && (
                    <Badge
                      className={
                        delta > 0
                          ? "bg-green-100 text-green-700"
                          : delta < 0
                          ? "bg-red-100 text-red-700"
                          : "bg-gray-100 text-gray-600"
                      }
                    >
                      {delta > 0 ? `+${delta}` : delta} {language === "fr" ? "pts" : "pts"}
                    </Badge>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {log.mood_before && log.mood_after && (
                    <span className="inline-flex items-center gap-1 text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
                      <Heart className="w-3 h-3 text-pink-500" />
                      {language === "fr" ? "Humeur" : "Mood"} {log.mood_before} → {log.mood_after}/10
                    </span>
                  )}
                  {typeof log.phq2_score === "number" && (
                    <span className="inline-flex items-center gap-1 text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
                      PHQ-2 {log.phq2_score}/6
                    </span>
                  )}
                  {exercises > 0 && (
                    <span className="inline-flex items-center gap-1 text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
                      <ClipboardList className="w-3 h-3 text-violet-500" />
                      {exercises} {language === "fr" ? "exercice(s)" : "exercise(s)"}
                    </span>
                  )}
                </div>

                {log.reflection_text && (
                  <div className="flex gap-2 bg-gray-50 rounded-lg p-3">
                    <Quote className="w-3.5 h-3.5 text-gray-400 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-gray-600 italic leading-relaxed">{log.reflection_text}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}