import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Award, Flame, Calendar, CheckCircle } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function ProgressDashboard({ enrollment, sessionLogs, language = "fr" }) {
  if (!enrollment) return null;

  const completedSessions = sessionLogs?.filter(l => l.status === "completed") || [];
  // Une séance terminée = une seule ligne, même si elle a été rouverte plusieurs fois
  const done = new Set(completedSessions.map(l => l.session_number)).size;
  const streak = enrollment.streak_days || 0;
  const totalSessions = enrollment.total_sessions || 5;
  const isFinished = done >= totalSessions || enrollment.status === "completed";
  const pct = Math.max(enrollment.completion_percentage || 0, Math.round((done / totalSessions) * 100));

  // Mood trend data
  const moodData = completedSessions
    .filter(l => l.mood_before && l.mood_after)
    .map(l => ({
      name: `S${l.session_number}`,
      avant: l.mood_before,
      après: l.mood_after
    }));

  const lastLog = completedSessions[completedSessions.length - 1];
  const moodTrend = completedSessions.length >= 2
    ? completedSessions[completedSessions.length - 1]?.mood_after - completedSessions[0]?.mood_after
    : null;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <Card className="border-none bg-gradient-to-br from-violet-50 to-purple-50">
          <CardContent className="p-3 text-center">
            <CheckCircle className="w-5 h-5 text-purple-500 mx-auto mb-1" />
            <p className="text-xl font-black text-gray-900">{done}/{totalSessions}</p>
            <p className="text-xs text-gray-500">{language === "fr" ? "Sessions" : "Sessions"}</p>
          </CardContent>
        </Card>
        <Card className="border-none bg-gradient-to-br from-orange-50 to-red-50">
          <CardContent className="p-3 text-center">
            <Flame className="w-5 h-5 text-orange-500 mx-auto mb-1" />
            <p className="text-xl font-black text-gray-900">{streak}</p>
            <p className="text-xs text-gray-500">{language === "fr" ? "Jours" : "Days"}</p>
          </CardContent>
        </Card>
        <Card className="border-none bg-gradient-to-br from-green-50 to-emerald-50">
          <CardContent className="p-3 text-center">
            <TrendingUp className="w-5 h-5 text-green-500 mx-auto mb-1" />
            <p className="text-xl font-black text-gray-900">{pct}%</p>
            <p className="text-xs text-gray-500">{language === "fr" ? "Complété" : "Complete"}</p>
          </CardContent>
        </Card>
      </div>

      {/* Progress bar */}
      <div>
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>{language === "fr" ? "Progression" : "Progress"}</span>
          <span>
            {isFinished
              ? (language === "fr" ? "Terminé !" : "Done!")
              : `${language === "fr" ? "Séance" : "Session"} ${Math.min(done + 1, totalSessions)}`}
          </span>
        </div>
        <div className="flex gap-1.5">
          {Array.from({ length: totalSessions }, (_, i) => (
            <div
              key={i}
              className={`flex-1 h-3 rounded-full transition-all ${
                i < done ? "bg-gradient-to-r from-violet-500 to-purple-600"
                : i === done && !isFinished ? "bg-violet-300 animate-pulse"
                : "bg-gray-200"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Mood trend chart */}
      {moodData.length >= 2 && (
        <Card className="border-none shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-semibold text-gray-700">
                {language === "fr" ? "Évolution de l'humeur" : "Mood evolution"}
              </p>
              {moodTrend !== null && (
                <Badge className={moodTrend > 0 ? "bg-green-100 text-green-700" : moodTrend < 0 ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-700"}>
                  {moodTrend > 0 ? `+${moodTrend}` : moodTrend} {language === "fr" ? "pts" : "pts"}
                </Badge>
              )}
            </div>
            <ResponsiveContainer width="100%" height={100}>
              <LineChart data={moodData}>
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis domain={[1, 10]} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Line type="monotone" dataKey="avant" stroke="#a78bfa" strokeWidth={2} dot={false} name={language === "fr" ? "Avant" : "Before"} />
                <Line type="monotone" dataKey="après" stroke="#34d399" strokeWidth={2} dot={{ r: 4, fill: "#34d399" }} name={language === "fr" ? "Après" : "After"} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {isFinished && (
        <Card className="border-2 border-yellow-300 bg-yellow-50">
          <CardContent className="p-4 flex items-center gap-3">
            <Award className="w-8 h-8 text-yellow-500 flex-shrink-0" />
            <div>
              <p className="font-bold text-yellow-800">{language === "fr" ? "Programme terminé !" : "Programme completed!"}</p>
              <p className="text-sm text-yellow-700">
                {language === "fr" ? "Vous avez accompli quelque chose de remarquable." : "You accomplished something remarkable."}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}