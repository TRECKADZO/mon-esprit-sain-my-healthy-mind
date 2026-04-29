import { base44 } from "@/api/base44Client";

/**
 * AI-powered content analyzer for proactive moderation
 * Analyzes text content for policy violations before posting
 */

const POLICY_RULES = {
  fr: {
    hate_speech: "Discours haineux, discrimination basée sur la race, religion, genre, orientation sexuelle, handicap",
    harassment: "Harcèlement, intimidation, menaces, cyberbullying",
    violence: "Incitation à la violence, menaces de violence, contenu violent explicite",
    spam: "Spam, publicité non sollicitée, contenu répétitif sans valeur",
    misinformation: "Désinformation médicale dangereuse, fausses informations sur la santé mentale",
    inappropriate_content: "Contenu sexuel explicite, nudité, contenu choquant",
    personal_info: "Partage d'informations personnelles sensibles (emails, téléphones, adresses)",
    medical_advice: "Conseils médicaux non qualifiés présentés comme professionnels"
  },
  en: {
    hate_speech: "Hate speech, discrimination based on race, religion, gender, sexual orientation, disability",
    harassment: "Harassment, bullying, threats, cyberbullying",
    violence: "Incitement to violence, violent threats, explicit violent content",
    spam: "Spam, unsolicited advertising, repetitive content without value",
    misinformation: "Dangerous medical misinformation, false mental health information",
    inappropriate_content: "Explicit sexual content, nudity, shocking content",
    personal_info: "Sharing sensitive personal information (emails, phones, addresses)",
    medical_advice: "Unqualified medical advice presented as professional"
  }
};

const SEVERITY_THRESHOLDS = {
  high: 0.8,    // Auto-hide, immediate review
  medium: 0.6,  // Flag for review
  low: 0.4      // Log only
};

/**
 * Analyze content using AI
 * @param {string} content - The text content to analyze
 * @param {string} language - Language code (fr/en)
 * @param {string} contentType - Type of content (post/comment/message)
 * @returns {Promise<Object>} Analysis results
 */
export async function analyzeContent(content, language = "fr", contentType = "post") {
  try {
    // Skip analysis for very short content
    if (content.length < 10) {
      return {
        requiresReview: false,
        severity: "none",
        violations: [],
        confidence: 1.0,
        recommendation: "approved",
        reasoning: "Content too short for meaningful analysis"
      };
    }

    const policies = POLICY_RULES[language] || POLICY_RULES.fr;
    
    const analysisPrompt = `Tu es un modérateur IA spécialisé dans la santé mentale et le bien-être. 
    
Analyse le contenu suivant pour détecter les violations potentielles de nos règles communautaires:

CONTENU À ANALYSER:
"${content}"

RÈGLES DE LA COMMUNAUTÉ:
${Object.entries(policies).map(([key, desc]) => `- ${key}: ${desc}`).join('\n')}

IMPORTANT - CONTEXTE SANTÉ MENTALE:
- Les utilisateurs partagent des expériences personnelles difficiles (dépression, anxiété, trauma)
- Distinguer entre expression légitime de détresse et contenu dangereux
- Être tolérant avec les expressions émotionnelles fortes si non menaçantes
- Permettre les discussions sur des sujets sensibles si constructives
- Identifier les VRAIS dangers: incitation violence, harcèlement direct, désinformation médicale grave

Analyse le contenu et retourne UNIQUEMENT un JSON valide (sans markdown, sans backticks) avec cette structure exacte:
{
  "violations": ["liste des types de violations détectées"],
  "severity": "none|low|medium|high",
  "confidence": 0.0-1.0,
  "reasoning": "explication concise de l'analyse",
  "recommendation": "approved|flagged|rejected",
  "specific_issues": ["citations spécifiques problématiques si détectées"],
  "context_sensitive": true/false
}

Critères de sévérité:
- none: Aucun problème
- low: Potentiellement limite, surveiller
- medium: Violation claire mais non urgente
- high: Violation grave nécessitant action immédiate

RÉPONDS UNIQUEMENT AVEC LE JSON, RIEN D'AUTRE.`;

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: analysisPrompt,
      response_json_schema: {
        type: "object",
        properties: {
          violations: {
            type: "array",
            items: { type: "string" }
          },
          severity: {
            type: "string",
            enum: ["none", "low", "medium", "high"]
          },
          confidence: {
            type: "number"
          },
          reasoning: {
            type: "string"
          },
          recommendation: {
            type: "string",
            enum: ["approved", "flagged", "rejected"]
          },
          specific_issues: {
            type: "array",
            items: { type: "string" }
          },
          context_sensitive: {
            type: "boolean"
          }
        },
        required: ["violations", "severity", "confidence", "reasoning", "recommendation"]
      }
    });

    // Determine if content requires review
    const requiresReview = 
      result.severity === "high" || 
      (result.severity === "medium" && result.confidence > SEVERITY_THRESHOLDS.medium) ||
      result.recommendation === "rejected";

    return {
      requiresReview,
      severity: result.severity,
      violations: result.violations || [],
      confidence: result.confidence,
      recommendation: result.recommendation,
      reasoning: result.reasoning,
      specificIssues: result.specific_issues || [],
      contextSensitive: result.context_sensitive || false,
      analyzedAt: new Date().toISOString(),
      contentType
    };

  } catch (error) {
    console.error("Content analysis error:", error);
    
    // Fallback: basic keyword detection
    const dangerousKeywords = {
      fr: ['suicide', 'tuer', 'mourir', 'déteste', 'haine', 'violence'],
      en: ['suicide', 'kill', 'die', 'hate', 'violence']
    };
    
    const keywords = dangerousKeywords[language] || dangerousKeywords.fr;
    const hasKeywords = keywords.some(keyword => 
      content.toLowerCase().includes(keyword)
    );

    if (hasKeywords) {
      return {
        requiresReview: true,
        severity: "medium",
        violations: ["potential_risk"],
        confidence: 0.5,
        recommendation: "flagged",
        reasoning: "Fallback keyword detection - requires manual review",
        specificIssues: [],
        contextSensitive: true,
        analyzedAt: new Date().toISOString(),
        contentType,
        error: "AI analysis failed, using fallback"
      };
    }

    // If analysis fails and no keywords, allow posting
    return {
      requiresReview: false,
      severity: "none",
      violations: [],
      confidence: 0.0,
      recommendation: "approved",
      reasoning: "Analysis unavailable - content allowed",
      specificIssues: [],
      contextSensitive: false,
      analyzedAt: new Date().toISOString(),
      contentType,
      error: error.message
    };
  }
}

/**
 * Create automatic moderation report for flagged content
 */
export async function createAutoModerationReport(contentId, contentType, analysis, userEmail) {
  try {
    const reportData = {
      [contentType === 'post' ? 'post_id' : 'comment_id']: contentId,
      report_type: analysis.violations[0] || "other",
      description: `🤖 SIGNALEMENT AUTOMATIQUE IA\n\nSévérité: ${analysis.severity}\nConfiance: ${(analysis.confidence * 100).toFixed(0)}%\n\nAnalyse: ${analysis.reasoning}\n\nProblèmes détectés:\n${analysis.violations.map(v => `- ${v}`).join('\n')}\n\n${analysis.specificIssues.length > 0 ? `Citations problématiques:\n${analysis.specificIssues.map(i => `"${i}"`).join('\n')}` : ''}`,
      status: "pending",
      created_by: "system_ai_moderator"
    };

    await base44.entities.ForumReport.create(reportData);
    
    return true;
  } catch (error) {
    console.error("Failed to create auto-moderation report:", error);
    return false;
  }
}

/**
 * Get status for content based on analysis
 */
export function getContentStatus(analysis) {
  // High severity with high confidence → auto-hide immediately
  if (analysis.severity === "high" && analysis.confidence > SEVERITY_THRESHOLDS.high) {
    return "hidden";
  }

  // Rejected by AI → put under review (visible to mods only)
  if (analysis.recommendation === "rejected") {
    return "under_review";
  }

  // Medium severity flagged → publish but queue for review
  if (analysis.requiresReview) {
    return "published";
  }

  return "published";
}

/**
 * Format analysis for display
 */
export function formatAnalysisForDisplay(analysis, language = "fr") {
  const translations = {
    fr: {
      severity: {
        none: "Aucun problème",
        low: "Risque faible",
        medium: "Risque modéré",
        high: "Risque élevé"
      },
      recommendation: {
        approved: "Approuvé",
        flagged: "Signalé",
        rejected: "Rejeté"
      }
    },
    en: {
      severity: {
        none: "No issues",
        low: "Low risk",
        medium: "Moderate risk",
        high: "High risk"
      },
      recommendation: {
        approved: "Approved",
        flagged: "Flagged",
        rejected: "Rejected"
      }
    }
  };

  const t = translations[language] || translations.fr;

  return {
    severityLabel: t.severity[analysis.severity] || analysis.severity,
    recommendationLabel: t.recommendation[analysis.recommendation] || analysis.recommendation,
    confidencePercent: `${(analysis.confidence * 100).toFixed(0)}%`,
    violationsText: analysis.violations.join(", "),
    color: {
      none: "text-green-600",
      low: "text-blue-600",
      medium: "text-yellow-600",
      high: "text-red-600"
    }[analysis.severity] || "text-gray-600"
  };
}

export default {
  analyzeContent,
  createAutoModerationReport,
  getContentStatus,
  formatAnalysisForDisplay
};