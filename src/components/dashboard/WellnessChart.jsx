import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: { title: "Évolution de votre humeur", noData: "Aucune donnée disponible" },
  en: { title: "Your Mood Evolution", noData: "No data available" }
};

export default function WellnessChart({ moodEntries, language }) {
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const chartData = moodEntries
    .slice(0, 14)
    .reverse()
    .map(entry => ({
      date: format(new Date(entry.date), "dd MMM", { locale }),
      intensity: entry.intensity,
      energy: entry.energy_level || 5
    }));

  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-gray-900">{t.title}</CardTitle>
      </CardHeader>
      <CardContent>
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis 
                dataKey="date" 
                stroke="#64748B"
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                stroke="#64748B"
                domain={[0, 10]}
                style={{ fontSize: '12px' }}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="intensity" 
                stroke="#6B9BD1" 
                strokeWidth={3}
                dot={{ fill: '#6B9BD1', r: 5 }}
                activeDot={{ r: 7 }}
              />
              <Line 
                type="monotone" 
                dataKey="energy" 
                stroke="#7DD3C0" 
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={{ fill: '#7DD3C0', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[300px] flex items-center justify-center text-gray-400">
            {t.noData}
          </div>
        )}
      </CardContent>
    </Card>
  );
}