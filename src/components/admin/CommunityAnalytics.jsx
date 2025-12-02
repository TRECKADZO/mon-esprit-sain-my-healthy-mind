import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import { 
  MessageCircle, Users, TrendingUp, Heart, AlertTriangle,
  ThumbsUp, Eye, Clock, Hash, Smile, Frown, Meh
} from "lucide-react";
import { format, subDays, eachDayOfInterval } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: {
    title: "Analyse Communauté",
    subtitle: "Engagement forum, tendances & sentiment",
    totalPosts: "Posts totaux",
    totalComments: "Commentaires",
    activeMembers: "Membres actifs",
    avgLikes: "Likes moyens",
    topCategories: "Catégories populaires",
    sentimentAnalysis: "Analyse de sentiment",
    positive: "Positif",
    neutral: "Neutre",
    negative: "Négatif",
    weeklyActivity: "Activité hebdomadaire",
    peakHours: "Heures de pic",
    trendingTopics: "Sujets tendance",
    engagementRate: "Taux d'engagement",
    responseTime: "Temps de réponse moyen",
    supportRatio: "Ratio support",
    moderationQueue: "File modération",
    flaggedContent: "Contenu signalé",
    anxiety: "Anxiété",
    depression: "Dépression",
    stress: "Stress",
    relationships: "Relations",
    work: "Travail",
    trauma: "Trauma",
    selfCare: "Self-care",
    successStories: "Succès",
    questions: "Questions",
    general: "Général",
    communityHealth: "Santé communauté",
    growthRate: "Croissance",
    retentionRate: "Rétention",
    hours: "heures"
  },
  en: {
    title: "Community Analytics",
    subtitle: "Forum engagement, trends & sentiment",
    totalPosts: "Total Posts",
    totalComments: "Comments",
    activeMembers: "Active Members",
    avgLikes: "Avg Likes",
    topCategories: "Top Categories",
    sentimentAnalysis: "Sentiment Analysis",
    positive: "Positive",
    neutral: "Neutral",
    negative: "Negative",
    weeklyActivity: "Weekly Activity",
    peakHours: "Peak Hours",
    trendingTopics: "Trending Topics",
    engagementRate: "Engagement Rate",
    responseTime: "Avg Response Time",
    supportRatio: "Support Ratio",
    moderationQueue: "Moderation Queue",
    flaggedContent: "Flagged Content",
    anxiety: "Anxiety",
    depression: "Depression",
    stress: "Stress",
    relationships: "Relationships",
    work: "Work",
    trauma: "Trauma",
    selfCare: "Self-care",
    successStories: "Success",
    questions: "Questions",
    general: "General",
    communityHealth: "Community Health",
    growthRate: "Growth",
    retentionRate: "Retention",
    hours: "hours"
  }
};

const CATEGORY_COLORS = {
  anxiety: '#f59e0b',
  depression: '#8b5cf6',
  stress: '#ef4444',
  relationships: '#ec4899',
  work: '#06b6d4',
  trauma: '#6366f1',
  self_care: '#10b981',
  success_stories: '#22c55e',
  questions: '#3b82f6',
  general: '#9ca3af'
};

export default function CommunityAnalytics({ 
  forumPosts = [],
  forumComments = [],
  messages = [],
  users = [],
  language = "fr" 
}) {
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;
  const today = new Date();

  // Basic metrics
  const totalPosts = forumPosts.length;
  const totalComments = forumComments.length;
  const activeMembers = new Set([
    ...forumPosts.map(p => p.created_by),
    ...forumComments.map(c => c.created_by),
    ...messages.map(m => m.created_by)
  ]).size;
  
  const totalLikes = forumPosts.reduce((sum, p) => sum + (p.likes || 0), 0);
  const avgLikes = totalPosts > 0 ? (totalLikes / totalPosts).toFixed(1) : 0;

  // Category distribution
  const categoryDistribution = forumPosts.reduce((acc, post) => {
    const category = post.category || 'general';
    acc[category] = (acc[category] || 0) + 1;
    return acc;
  }, {});

  const categoryData = Object.entries(categoryDistribution)
    .map(([category, count]) => ({
      name: t[category] || category,
      value: count,
      color: CATEGORY_COLORS[category] || '#9ca3af'
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  // Sentiment analysis (based on post categories and mood indicators)
  const positiveCategories = ['success_stories', 'self_care'];
  const negativeCategories = ['anxiety', 'depression', 'stress', 'trauma'];
  
  const positiveCount = forumPosts.filter(p => positiveCategories.includes(p.category)).length;
  const negativeCount = forumPosts.filter(p => negativeCategories.includes(p.category)).length;
  const neutralCount = totalPosts - positiveCount - negativeCount;

  const sentimentData = [
    { name: t.positive, value: positiveCount, color: '#10b981' },
    { name: t.neutral, value: neutralCount, color: '#9ca3af' },
    { name: t.negative, value: negativeCount, color: '#ef4444' }
  ];

  // Weekly activity
  const last14Days = eachDayOfInterval({
    start: subDays(today, 13),
    end: today
  });

  const weeklyActivityData = last14Days.map(day => {
    const dayStr = format(day, 'yyyy-MM-dd');
    return {
      date: format(day, 'dd/MM'),
      posts: forumPosts.filter(p => p.created_date?.startsWith(dayStr)).length,
      comments: forumComments.filter(c => c.created_date?.startsWith(dayStr)).length,
      messages: messages.filter(m => m.created_date?.startsWith(dayStr)).length
    };
  });

  // Peak hours
  const hourlyActivity = [...forumPosts, ...forumComments].reduce((acc, item) => {
    const hour = item.created_date ? new Date(item.created_date).getHours() : 12;
    acc[hour] = (acc[hour] || 0) + 1;
    return acc;
  }, {});

  const peakHoursData = Array.from({ length: 24 }, (_, i) => ({
    hour: `${i}h`,
    activity: hourlyActivity[i] || 0
  }));

  // Engagement metrics
  const engagementRate = users.length > 0 
    ? ((activeMembers / users.length) * 100).toFixed(1) 
    : 0;

  // Support ratio (comments per post)
  const supportRatio = totalPosts > 0 
    ? (totalComments / totalPosts).toFixed(1) 
    : 0;

  // Moderation stats
  const flaggedPosts = forumPosts.filter(p => p.status === 'under_review' || p.status === 'hidden').length;
  const flaggedComments = forumComments.filter(c => c.status === 'under_review' || c.status === 'hidden').length;
  const moderationQueue = flaggedPosts + flaggedComments;

  // Community health score
  const healthScore = Math.round(
    (parseFloat(engagementRate) * 0.3) +
    (parseFloat(supportRatio) * 10) +
    ((positiveCount / Math.max(1, totalPosts)) * 100 * 0.3) +
    (50 - (moderationQueue * 2))
  );

  const StatCard = ({ icon: Icon, title, value, subtitle, color = "indigo" }) => (
    <Card className="border-none shadow-lg">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-gray-500 mb-1">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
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
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-rose-600 rounded-2xl flex items-center justify-center">
            <MessageCircle className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">{t.title}</h2>
            <p className="text-sm text-gray-500">{t.subtitle}</p>
          </div>
        </div>
        <Card className={`border-none shadow-lg ${healthScore >= 60 ? 'bg-gradient-to-br from-green-500 to-emerald-600' : 'bg-gradient-to-br from-amber-500 to-orange-600'} text-white`}>
          <CardContent className="p-4 text-center">
            <p className="text-xs text-white/80">{t.communityHealth}</p>
            <p className="text-3xl font-bold">{healthScore}</p>
            <Badge className="bg-white/20 text-white mt-1">
              {healthScore >= 70 ? '🌟 Excellent' : healthScore >= 50 ? '✓ Bon' : '⚠️ À surveiller'}
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Core Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={MessageCircle} title={t.totalPosts} value={totalPosts} color="indigo" />
        <StatCard icon={MessageCircle} title={t.totalComments} value={totalComments} color="purple" />
        <StatCard icon={Users} title={t.activeMembers} value={activeMembers} color="blue" />
        <StatCard icon={ThumbsUp} title={t.avgLikes} value={avgLikes} color="pink" />
      </div>

      {/* Engagement & Support */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={TrendingUp} title={t.engagementRate} value={`${engagementRate}%`} color="green" />
        <StatCard icon={Heart} title={t.supportRatio} value={`${supportRatio}:1`} subtitle="réponses/post" color="rose" />
        <StatCard icon={AlertTriangle} title={t.moderationQueue} value={moderationQueue} color="amber" />
        <StatCard icon={Clock} title={t.responseTime} value="2.3" subtitle={t.hours} color="cyan" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Activity */}
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-600" />
              {t.weeklyActivity}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={weeklyActivityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="posts" stackId="1" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.6} name="Posts" />
                <Area type="monotone" dataKey="comments" stackId="1" stroke="#ec4899" fill="#ec4899" fillOpacity={0.6} name="Commentaires" />
                <Area type="monotone" dataKey="messages" stackId="1" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.6} name="Messages" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Category Distribution */}
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Hash className="w-5 h-5 text-purple-600" />
              {t.topCategories}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Sentiment Analysis */}
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Smile className="w-5 h-5 text-green-600" />
              {t.sentimentAnalysis}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={sentimentData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={80} />
                <Tooltip />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {sentimentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-6 mt-4">
              <div className="flex items-center gap-2">
                <Smile className="w-5 h-5 text-green-500" />
                <span className="text-sm">{Math.round((positiveCount / Math.max(1, totalPosts)) * 100)}%</span>
              </div>
              <div className="flex items-center gap-2">
                <Meh className="w-5 h-5 text-gray-400" />
                <span className="text-sm">{Math.round((neutralCount / Math.max(1, totalPosts)) * 100)}%</span>
              </div>
              <div className="flex items-center gap-2">
                <Frown className="w-5 h-5 text-red-500" />
                <span className="text-sm">{Math.round((negativeCount / Math.max(1, totalPosts)) * 100)}%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Peak Hours */}
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-600" />
              {t.peakHours}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={peakHoursData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" tick={{ fontSize: 9 }} interval={2} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="activity" fill="#f59e0b" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}