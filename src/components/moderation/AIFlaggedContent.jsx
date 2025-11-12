import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Bot, Eye, CheckCircle, XCircle } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: {
    title: "🤖 Contenu Signalé par IA",
    subtitle: "Révision automatisée en attente",
    noFlagged: "Aucun contenu signalé",
    severity: "Sévérité",
    confidence: "Confiance",
    violations: "Violations",
    reasoning: "Analyse",
    review: "Examiner",
    approve: "Approuver",
    hide: "Masquer",
    severityLevels: {
      high: "Élevée",
      medium: "Modérée",
      low: "Faible",
      none: "Aucune"
    }
  },
  en: {
    title: "🤖 AI-Flagged Content",
    subtitle: "Automated review pending",
    noFlagged: "No flagged content",
    severity: "Severity",
    confidence: "Confidence",
    violations: "Violations",
    reasoning: "Analysis",
    review: "Review",
    approve: "Approve",
    hide: "Hide",
    severityLevels: {
      high: "High",
      medium: "Medium",
      low: "Low",
      none: "None"
    }
  }
};

const severityColors = {
  high: "bg-red-100 text-red-800 border-red-500",
  medium: "bg-orange-100 text-orange-800 border-orange-500",
  low: "bg-yellow-100 text-yellow-800 border-yellow-500",
  none: "bg-green-100 text-green-800 border-green-500"
};

export default function AIFlaggedContent({ language = "fr", onActionTaken }) {
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  // Fetch AI-generated reports
  const { data: aiReports } = useQuery({
    queryKey: ['aiReports'],
    queryFn: async () => {
      const reports = await base44.entities.ForumReport.filter({ 
        created_by: "system_ai_moderator",
        status: "pending"
      });
      return reports.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
    },
    initialData: [],
    refetchInterval: 10000, // Refresh every 10 seconds
  });

  // Also fetch posts/comments that are "under_review"
  const { data: flaggedPosts } = useQuery({
    queryKey: ['flaggedPosts'],
    queryFn: async () => {
      const posts = await base44.entities.ForumPost.filter({ status: "under_review" });
      return posts.filter(p => p.ai_analysis);
    },
    initialData: [],
    refetchInterval: 10000,
  });

  const { data: flaggedComments } = useQuery({
    queryKey: ['flaggedComments'],
    queryFn: async () => {
      const comments = await base44.entities.ForumComment.filter({ status: "under_review" });
      return comments.filter(c => c.ai_analysis);
    },
    initialData: [],
    refetchInterval: 10000,
  });

  const { data: flaggedMessages } = useQuery({
    queryKey: ['flaggedMessages'],
    queryFn: async () => {
      const messages = await base44.entities.GroupMessage.filter({ status: "under_review" });
      return messages.filter(m => m.ai_analysis);
    },
    initialData: [],
    refetchInterval: 10000,
  });

  const totalFlagged = aiReports.length + flaggedPosts.length + flaggedComments.length + flaggedMessages.length;

  if (totalFlagged === 0) {
    return (
      <Card className="border-none shadow-lg">
        <CardContent className="p-8 md:p-12 text-center">
          <Bot className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-sm md:text-base text-gray-400">{t.noFlagged}</p>
          <p className="text-xs text-gray-500 mt-2">L'IA surveille activement le contenu</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg md:text-xl flex items-center gap-2">
            <Bot className="w-5 h-5 md:w-6 md:h-6 text-blue-500" />
            {t.title}
          </CardTitle>
          <Badge className="bg-blue-500 text-white text-sm md:text-base">
            {totalFlagged} signalement{totalFlagged > 1 ? 's' : ''}
          </Badge>
        </div>
        <p className="text-xs md:text-sm text-gray-600 mt-1">{t.subtitle}</p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Flagged Posts */}
          {flaggedPosts.map((post, idx) => (
            <FlaggedContentCard
              key={`post-${post.id}`}
              type="post"
              content={post}
              analysis={post.ai_analysis}
              index={idx}
              t={t}
              locale={locale}
              onActionTaken={onActionTaken}
            />
          ))}

          {/* Flagged Comments */}
          {flaggedComments.map((comment, idx) => (
            <FlaggedContentCard
              key={`comment-${comment.id}`}
              type="comment"
              content={comment}
              analysis={comment.ai_analysis}
              index={idx + flaggedPosts.length}
              t={t}
              locale={locale}
              onActionTaken={onActionTaken}
            />
          ))}

          {/* Flagged Group Messages */}
          {flaggedMessages.map((message, idx) => (
            <FlaggedContentCard
              key={`message-${message.id}`}
              type="message"
              content={message}
              analysis={message.ai_analysis}
              index={idx + flaggedPosts.length + flaggedComments.length}
              t={t}
              locale={locale}
              onActionTaken={onActionTaken}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function FlaggedContentCard({ type, content, analysis, index, t, locale, onActionTaken }) {
  if (!analysis) return null;

  const severityColor = severityColors[analysis.severity] || severityColors.medium;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`p-4 border-l-4 ${severityColor} rounded-xl bg-white`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <Badge className={severityColor}>
              <AlertTriangle className="w-3 h-3 mr-1" />
              {t.severityLevels[analysis.severity]}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {type === 'post' ? '📝 Post' : type === 'comment' ? '💬 Commentaire' : '💭 Message'}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {t.confidence}: {(analysis.confidence * 100).toFixed(0)}%
            </Badge>
          </div>
          <p className="text-sm font-semibold text-gray-900 mb-1">
            {content.title || content.content?.substring(0, 50) + '...'}
          </p>
          <p className="text-xs text-gray-500 mb-2">
            {format(new Date(content.created_date), "d MMM yyyy 'à' HH:mm", { locale })}
          </p>
        </div>
      </div>

      {/* AI Analysis */}
      <div className="space-y-2 mb-3">
        {analysis.violations && analysis.violations.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-gray-700 mb-1">{t.violations}:</p>
            <div className="flex flex-wrap gap-1">
              {analysis.violations.map((v, idx) => (
                <Badge key={idx} variant="outline" className="text-xs">
                  {v}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {analysis.reasoning && (
          <div>
            <p className="text-xs font-semibold text-gray-700 mb-1">{t.reasoning}:</p>
            <p className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
              {analysis.reasoning}
            </p>
          </div>
        )}

        {analysis.specificIssues && analysis.specificIssues.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-gray-700 mb-1">Citations:</p>
            <ul className="text-xs text-gray-600 space-y-1">
              {analysis.specificIssues.map((issue, idx) => (
                <li key={idx} className="bg-red-50 p-2 rounded border-l-2 border-red-300">
                  "{issue}"
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Content Preview */}
      <div className="mb-3 p-3 bg-gray-50 rounded-lg">
        <p className="text-sm text-gray-700 line-clamp-3">
          {content.content}
        </p>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() => window.open(type === 'post' ? '/Community' : '/CommunityHub', '_blank')}
          className="flex-1 text-xs"
        >
          <Eye className="w-3 h-3 mr-1" />
          {t.review}
        </Button>
        <Button
          size="sm"
          onClick={() => onActionTaken && onActionTaken('approve', content.id, type)}
          className="flex-1 bg-green-500 text-white text-xs"
        >
          <CheckCircle className="w-3 h-3 mr-1" />
          {t.approve}
        </Button>
        <Button
          size="sm"
          variant="destructive"
          onClick={() => onActionTaken && onActionTaken('hide', content.id, type)}
          className="flex-1 text-xs"
        >
          <XCircle className="w-3 h-3 mr-1" />
          {t.hide}
        </Button>
      </div>
    </motion.div>
  );
}