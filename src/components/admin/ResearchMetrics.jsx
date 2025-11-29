import React, { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area,
  ScatterChart, Scatter, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from "recharts";
import { 
  Brain, TrendingUp, Clock, Activity, Zap, Moon, Sun, 
  Target, Users, Sparkles, AlertTriangle, CheckCircle, BarChart3
} from "lucide-react";
import { format, differenceInDays, parseISO } from "date-fns";

const COLORS = ['#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e', '#10b981', '#06b6d4'];

export default function ResearchMetrics({ 
  moodEntries, 
  assessments, 
  appointments, 
  therapists,
  language = 'fr' 
}) {
  const t = {
    fr: {
      title: "Données pour la Recherche",
      subtitle: "Biomarqueurs comportementaux & insights cliniques",
      behavioralBiomarkers: "Biomarqueurs Comportementaux",
      sleepMoodCorrelation: "Corrélation Sommeil-Humeur",
      energyPatterns: "Patterns d'Énergie",
      activityImpact: "Impact des Activités",
      therapyResponse: "Réponse aux Thérapies",
      responseByType: "Réponse par type de thérapie",
      remissionTimeline: "Délai avant Rémission",
      avgDaysToImprovement: "Jours moy. avant amélioration",
      relapsePredictors: "Facteurs Prédictifs de Rechute",
      triggerAnalysis: "Analyse des Déclencheurs",
      circadianRhythm: "Rythme Circadien",
      weekdayVsWeekend: "Semaine vs Weekend",
      morningMood: "Humeur Matinale",
      eveningMood: "Humeur Vespérale",
      cognitivePatterns: "Patterns Cognitifs",
      emotionalVolatility: "Volatilité Émotionnelle",
      recoveryTrajectory: "Trajectoire de Rémission",
      responders: "Répondeurs",
      nonResponders: "Non-Répondeurs",
      partialResponders: "Répondeurs Partiels",
      treatmentDuration: "Durée de Traitement",
      sessionFrequency: "Fréquence des Sessions",
      optimalDosage: "Dosage Optimal",
      longTermOutcomes: "Résultats Long Terme",
      sustainedRemission: "Rémission Soutenue",
      functionalImprovement: "Amélioration Fonctionnelle"
    },
    en: {
      title: "Research Data",
      subtitle: "Behavioral biomarkers & clinical insights",
      behavioralBiomarkers: "Behavioral Biomarkers",
      sleepMoodCorrelation: "Sleep-Mood Correlation",
      energyPatterns: "Energy Patterns",
      activityImpact: "Activity Impact",
      therapyResponse: "Therapy Response",
      responseByType: "Response by therapy type",
      remissionTimeline: "Time to Remission",
      avgDaysToImprovement: "Avg days to improvement",
      relapsePredictors: "Relapse Predictors",
      triggerAnalysis: "Trigger Analysis",
      circadianRhythm: "Circadian Rhythm",
      weekdayVsWeekend: "Weekday vs Weekend",
      morningMood: "Morning Mood",
      eveningMood: "Evening Mood",
      cognitivePatterns: "Cognitive Patterns",
      emotionalVolatility: "Emotional Volatility",
      recoveryTrajectory: "Recovery Trajectory",
      responders: "Responders",
      nonResponders: "Non-Responders",
      partialResponders: "Partial Responders",
      treatmentDuration: "Treatment Duration",
      sessionFrequency: "Session Frequency",
      optimalDosage: "Optimal Dosage",
      longTermOutcomes: "Long-Term Outcomes",
      sustainedRemission: "Sustained Remission",
      functionalImprovement: "Functional Improvement"
    }
  }[language];

  // ============ BEHAVIORAL BIOMARKERS ============
  
  // Sleep-Mood Correlation
  const sleepMoodData = useMemo(() => {
    const dataPoints = moodEntries
      .filter(e => e.sleep_hours && e.primary_mood)
      .map(e => ({
        sleep: e.sleep_hours,
        mood: ['joyful', 'happy', 'calm'].includes(e.primary_mood) ? 3 : 
              e.primary_mood === 'neutral' ? 2 : 1,
        sleepQuality: e.sleep_quality || 5
      }));

    // Group by sleep hours
    const grouped = {};
    dataPoints.forEach(d => {
      const hour = Math.round(d.sleep);
      if (!grouped[hour]) grouped[hour] = { total: 0, count: 0 };
      grouped[hour].total += d.mood;
      grouped[hour].count++;
    });

    return Object.entries(grouped).map(([hours, data]) => ({
      hours: `${hours}h`,
      avgMood: (data.total / data.count).toFixed(2),
      count: data.count
    })).sort((a, b) => parseInt(a.hours) - parseInt(b.hours));
  }, [moodEntries]);

  // Energy Patterns by Time of Day
  const energyPatterns = useMemo(() => {
    const byHour = {};
    moodEntries.forEach(e => {
      if (e.energy_level && e.created_date) {
        const hour = new Date(e.created_date).getHours();
        const period = hour < 6 ? 'night' : hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
        if (!byHour[period]) byHour[period] = { total: 0, count: 0 };
        byHour[period].total += e.energy_level;
        byHour[period].count++;
      }
    });

    return [
      { period: language === 'fr' ? 'Nuit' : 'Night', energy: byHour.night ? (byHour.night.total / byHour.night.count).toFixed(1) : 0 },
      { period: language === 'fr' ? 'Matin' : 'Morning', energy: byHour.morning ? (byHour.morning.total / byHour.morning.count).toFixed(1) : 0 },
      { period: language === 'fr' ? 'Après-midi' : 'Afternoon', energy: byHour.afternoon ? (byHour.afternoon.total / byHour.afternoon.count).toFixed(1) : 0 },
      { period: language === 'fr' ? 'Soir' : 'Evening', energy: byHour.evening ? (byHour.evening.total / byHour.evening.count).toFixed(1) : 0 }
    ];
  }, [moodEntries, language]);

  // Activity Impact Analysis
  const activityImpact = useMemo(() => {
    const activityMoods = {};
    moodEntries.forEach(e => {
      if (e.activities && e.primary_mood) {
        const moodScore = ['joyful', 'happy', 'calm'].includes(e.primary_mood) ? 3 : 
                         e.primary_mood === 'neutral' ? 2 : 1;
        e.activities.forEach(activity => {
          if (!activityMoods[activity]) activityMoods[activity] = { total: 0, count: 0 };
          activityMoods[activity].total += moodScore;
          activityMoods[activity].count++;
        });
      }
    });

    return Object.entries(activityMoods)
      .map(([activity, data]) => ({
        activity,
        impact: ((data.total / data.count - 2) * 50).toFixed(0), // -50 to +50 scale
        count: data.count
      }))
      .filter(a => a.count >= 3)
      .sort((a, b) => b.impact - a.impact)
      .slice(0, 10);
  }, [moodEntries]);

  // ============ THERAPY RESPONSE ============
  
  // Response by Therapy Type
  const therapyResponse = useMemo(() => {
    const byType = {};
    appointments.forEach(apt => {
      if (apt.session_type && apt.status === 'completed') {
        if (!byType[apt.session_type]) byType[apt.session_type] = { completed: 0, total: 0 };
        byType[apt.session_type].completed++;
        byType[apt.session_type].total++;
      }
    });

    return Object.entries(byType).map(([type, data]) => ({
      type: type === 'video' ? 'Vidéo' : type === 'phone' ? 'Téléphone' : type === 'chat' ? 'Chat' : 'Présentiel',
      sessions: data.completed,
      completion: data.total > 0 ? ((data.completed / data.total) * 100).toFixed(0) : 0
    }));
  }, [appointments]);

  // Time to Improvement (days from first assessment to first improvement)
  const remissionTimeline = useMemo(() => {
    const userJourneys = {};
    assessments.forEach(a => {
      const user = a.created_by || 'anon';
      if (!userJourneys[user]) userJourneys[user] = [];
      userJourneys[user].push({ date: a.date, score: a.total_score, severity: a.severity_level });
    });

    const timesToImprovement = [];
    Object.values(userJourneys).forEach(journey => {
      if (journey.length < 2) return;
      const sorted = journey.sort((a, b) => new Date(a.date) - new Date(b.date));
      const firstScore = sorted[0].score;
      
      for (let i = 1; i < sorted.length; i++) {
        if (sorted[i].score < firstScore * 0.7) { // 30% improvement
          const days = differenceInDays(new Date(sorted[i].date), new Date(sorted[0].date));
          timesToImprovement.push(days);
          break;
        }
      }
    });

    const avgDays = timesToImprovement.length > 0 
      ? Math.round(timesToImprovement.reduce((a, b) => a + b, 0) / timesToImprovement.length)
      : 0;

    // Distribution
    const distribution = [
      { range: '0-14', count: timesToImprovement.filter(d => d <= 14).length },
      { range: '15-30', count: timesToImprovement.filter(d => d > 14 && d <= 30).length },
      { range: '31-60', count: timesToImprovement.filter(d => d > 30 && d <= 60).length },
      { range: '60+', count: timesToImprovement.filter(d => d > 60).length }
    ];

    return { avgDays, distribution, total: timesToImprovement.length };
  }, [assessments]);

  // ============ RELAPSE PREDICTORS ============
  
  // Trigger Analysis
  const triggerAnalysis = useMemo(() => {
    const triggers = {};
    moodEntries.forEach(e => {
      if (e.triggers && ['anxious', 'sad', 'stressed', 'angry'].includes(e.primary_mood)) {
        e.triggers.forEach(trigger => {
          triggers[trigger] = (triggers[trigger] || 0) + 1;
        });
      }
    });

    return Object.entries(triggers)
      .map(([trigger, count]) => ({ trigger, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [moodEntries]);

  // Emotional Volatility (standard deviation of mood scores)
  const emotionalVolatility = useMemo(() => {
    const userMoods = {};
    moodEntries.forEach(e => {
      const user = e.created_by || 'anon';
      if (!userMoods[user]) userMoods[user] = [];
      const score = ['joyful', 'happy'].includes(e.primary_mood) ? 5 :
                   e.primary_mood === 'calm' ? 4 :
                   e.primary_mood === 'neutral' ? 3 :
                   ['anxious', 'stressed'].includes(e.primary_mood) ? 2 : 1;
      userMoods[user].push(score);
    });

    const volatilities = Object.values(userMoods)
      .filter(moods => moods.length >= 5)
      .map(moods => {
        const avg = moods.reduce((a, b) => a + b, 0) / moods.length;
        const variance = moods.reduce((sum, m) => sum + Math.pow(m - avg, 2), 0) / moods.length;
        return Math.sqrt(variance);
      });

    const avgVolatility = volatilities.length > 0
      ? (volatilities.reduce((a, b) => a + b, 0) / volatilities.length).toFixed(2)
      : 0;

    return {
      average: avgVolatility,
      high: volatilities.filter(v => v > 1.5).length,
      moderate: volatilities.filter(v => v > 0.8 && v <= 1.5).length,
      low: volatilities.filter(v => v <= 0.8).length
    };
  }, [moodEntries]);

  // Weekday vs Weekend patterns
  const weekdayWeekend = useMemo(() => {
    const patterns = { weekday: { positive: 0, negative: 0 }, weekend: { positive: 0, negative: 0 } };
    
    moodEntries.forEach(e => {
      if (e.date) {
        const day = new Date(e.date).getDay();
        const isWeekend = day === 0 || day === 6;
        const isPositive = ['joyful', 'happy', 'calm'].includes(e.primary_mood);
        
        if (isWeekend) {
          isPositive ? patterns.weekend.positive++ : patterns.weekend.negative++;
        } else {
          isPositive ? patterns.weekday.positive++ : patterns.weekday.negative++;
        }
      }
    });

    return [
      { 
        period: language === 'fr' ? 'Semaine' : 'Weekday', 
        positive: patterns.weekday.positive, 
        negative: patterns.weekday.negative 
      },
      { 
        period: language === 'fr' ? 'Weekend' : 'Weekend', 
        positive: patterns.weekend.positive, 
        negative: patterns.weekend.negative 
      }
    ];
  }, [moodEntries, language]);

  // Responder Classification
  const responderClassification = useMemo(() => {
    const userJourneys = {};
    assessments.forEach(a => {
      const user = a.created_by || 'anon';
      if (!userJourneys[user]) userJourneys[user] = [];
      userJourneys[user].push({ score: a.total_score });
    });

    let responders = 0, nonResponders = 0, partial = 0;
    
    Object.values(userJourneys).forEach(journey => {
      if (journey.length < 2) return;
      const first = journey[0].score;
      const last = journey[journey.length - 1].score;
      const improvement = ((first - last) / first) * 100;
      
      if (improvement >= 50) responders++;
      else if (improvement >= 25) partial++;
      else nonResponders++;
    });

    return [
      { name: t.responders, value: responders, color: '#10b981' },
      { name: t.partialResponders, value: partial, color: '#f59e0b' },
      { name: t.nonResponders, value: nonResponders, color: '#ef4444' }
    ];
  }, [assessments, t]);

  const StatCard = ({ icon: Icon, title, value, subtitle, color = "purple" }) => (
    <Card className="border-none shadow-lg">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-gray-500 mb-1">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
          </div>
          <div className={`w-10 h-10 bg-${color}-100 rounded-xl flex items-center justify-center`}>
            <Icon className={`w-5 h-5 text-${color}-600`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-none shadow-lg bg-gradient-to-r from-purple-50 to-indigo-50">
        <CardContent className="p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
            <Brain className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <p className="font-bold text-purple-800">{t.title}</p>
            <p className="text-sm text-purple-600">{t.subtitle}</p>
          </div>
          <Badge className="ml-auto bg-purple-100 text-purple-700">
            {language === 'fr' ? 'Laboratoires & Recherche' : 'Labs & Research'}
          </Badge>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard 
          icon={Clock} 
          title={t.avgDaysToImprovement} 
          value={`${remissionTimeline.avgDays}j`}
          subtitle={`${remissionTimeline.total} ${language === 'fr' ? 'patients' : 'patients'}`}
          color="blue"
        />
        <StatCard 
          icon={Activity} 
          title={t.emotionalVolatility} 
          value={emotionalVolatility.average}
          subtitle={`${emotionalVolatility.high} ${language === 'fr' ? 'volatilité élevée' : 'high volatility'}`}
          color="orange"
        />
        <StatCard 
          icon={CheckCircle} 
          title={t.responders} 
          value={responderClassification[0]?.value || 0}
          color="green"
        />
        <StatCard 
          icon={AlertTriangle} 
          title={t.nonResponders} 
          value={responderClassification[2]?.value || 0}
          color="red"
        />
      </div>

      {/* Behavioral Biomarkers Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Sleep-Mood Correlation */}
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Moon className="w-5 h-5 text-indigo-500" />
              {t.sleepMoodCorrelation}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={sleepMoodData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hours" />
                <YAxis domain={[0, 3]} />
                <Tooltip />
                <Bar dataKey="avgMood" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Energy Patterns */}
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-500" />
              {t.energyPatterns}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <RadarChart data={energyPatterns}>
                <PolarGrid />
                <PolarAngleAxis dataKey="period" />
                <PolarRadiusAxis domain={[0, 10]} />
                <Radar name="Energy" dataKey="energy" stroke="#f59e0b" fill="#fcd34d" fillOpacity={0.6} />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Activity Impact */}
      <Card className="border-none shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5 text-green-500" />
            {t.activityImpact}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={activityImpact} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" domain={[-50, 50]} />
              <YAxis dataKey="activity" type="category" width={100} />
              <Tooltip />
              <Bar dataKey="impact" radius={[0, 4, 4, 0]}>
                {activityImpact.map((entry, index) => (
                  <Cell key={index} fill={entry.impact >= 0 ? '#10b981' : '#ef4444'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Therapy Response & Responder Classification */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-purple-500" />
              {t.responseByType}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={therapyResponse}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="type" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="sessions" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-500" />
              {t.recoveryTrajectory}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={responderClassification}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {responderClassification.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Trigger Analysis & Weekday/Weekend */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              {t.triggerAnalysis}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {triggerAnalysis.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                  <span className="text-sm">{item.trigger}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-red-500 rounded-full"
                        style={{ width: `${Math.min(100, (item.count / (triggerAnalysis[0]?.count || 1)) * 100)}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium w-8 text-right">{item.count}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sun className="w-5 h-5 text-orange-500" />
              {t.weekdayVsWeekend}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={weekdayWeekend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="period" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="positive" fill="#10b981" name={language === 'fr' ? 'Positif' : 'Positive'} />
                <Bar dataKey="negative" fill="#ef4444" name={language === 'fr' ? 'Négatif' : 'Negative'} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Remission Timeline */}
      <Card className="border-none shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-500" />
            {t.remissionTimeline}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={remissionTimeline.distribution}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="range" label={{ value: language === 'fr' ? 'Jours' : 'Days', position: 'bottom' }} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}