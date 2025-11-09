import React from "react";
import { base44 } from "@/api/base44Client";

// Liste de mots inappropriés à filtrer (exemple basique)
const inappropriateWords = {
  fr: [
    // Mots vulgaires/grossiers
    'con', 'connard', 'salope', 'pute', 'merde', 'chier',
    // Termes haineux
    'pd', 'enculé', 'tapette',
    // Violence
    'tuer', 'suicide', 'mourir',
  ],
  en: [
    // Vulgar words
    'fuck', 'shit', 'bitch', 'asshole', 'cunt',
    // Hate speech
    'fag', 'retard', 
    // Violence
    'kill', 'suicide', 'die',
  ]
};

// Patterns de comportements suspects
const suspiciousPatterns = [
  /\b\d{10,}\b/g, // Numéros de téléphone
  /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, // Emails
  /https?:\/\/[^\s]+/g, // URLs (potentiel spam)
];

/**
 * Analyse le contenu pour détecter du contenu inapproprié
 * @param {string} content - Le contenu à analyser
 * @param {string} language - La langue du contenu
 * @returns {Object} - Résultat de l'analyse
 */
export async function analyzeContent(content, language = 'fr') {
  if (!content) {
    return { isAppropriate: true, flags: [], severity: 'none' };
  }

  const flags = [];
  const contentLower = content.toLowerCase();
  
  // Vérification des mots inappropriés
  const wordsToCheck = [...inappropriateWords.fr, ...inappropriateWords.en];
  const foundWords = wordsToCheck.filter(word => {
    const regex = new RegExp(`\\b${word}\\b`, 'i');
    return regex.test(contentLower);
  });

  if (foundWords.length > 0) {
    flags.push({
      type: 'inappropriate_language',
      details: `Langage inapproprié détecté: ${foundWords.length} occurrence(s)`,
      severity: foundWords.length > 2 ? 'high' : 'medium'
    });
  }

  // Vérification des patterns suspects
  suspiciousPatterns.forEach((pattern, index) => {
    const matches = content.match(pattern);
    if (matches) {
      const types = ['phone_number', 'email', 'url'];
      flags.push({
        type: types[index],
        details: `${types[index]} détecté: ${matches.length} occurrence(s)`,
        severity: matches.length > 2 ? 'medium' : 'low'
      });
    }
  });

  // Détection de MAJUSCULES excessives (cris)
  const upperCaseRatio = (content.match(/[A-Z]/g) || []).length / content.length;
  if (upperCaseRatio > 0.5 && content.length > 20) {
    flags.push({
      type: 'excessive_caps',
      details: 'Utilisation excessive de majuscules',
      severity: 'low'
    });
  }

  // Analyse AI pour contenu plus complexe (si le contenu est long et a des flags)
  if (flags.length > 0 && content.length > 100) {
    try {
      const aiAnalysis = await base44.integrations.Core.InvokeLLM({
        prompt: `Analyse ce contenu pour détecter :
1. Harcèlement ou intimidation
2. Discours haineux
3. Violence ou menaces
4. Désinformation flagrante
5. Spam ou publicité

Contenu: "${content}"

Réponds uniquement par un JSON avec: { "hasIssues": boolean, "issues": [string], "severity": "low"|"medium"|"high" }`,
        response_json_schema: {
          type: "object",
          properties: {
            hasIssues: { type: "boolean" },
            issues: { type: "array", items: { type: "string" } },
            severity: { type: "string", enum: ["low", "medium", "high"] }
          }
        }
      });

      if (aiAnalysis.hasIssues) {
        aiAnalysis.issues.forEach(issue => {
          flags.push({
            type: 'ai_detected',
            details: issue,
            severity: aiAnalysis.severity
          });
        });
      }
    } catch (error) {
      console.error("Erreur lors de l'analyse AI:", error);
    }
  }

  // Déterminer la sévérité globale
  const highSeverityCount = flags.filter(f => f.severity === 'high').length;
  const mediumSeverityCount = flags.filter(f => f.severity === 'medium').length;
  
  let overallSeverity = 'none';
  if (highSeverityCount > 0 || mediumSeverityCount > 2) {
    overallSeverity = 'high';
  } else if (mediumSeverityCount > 0 || flags.length > 3) {
    overallSeverity = 'medium';
  } else if (flags.length > 0) {
    overallSeverity = 'low';
  }

  return {
    isAppropriate: overallSeverity === 'none',
    flags,
    severity: overallSeverity,
    requiresReview: overallSeverity === 'high' || overallSeverity === 'medium'
  };
}

/**
 * Filtre et nettoie le contenu
 * @param {string} content - Le contenu à filtrer
 * @returns {string} - Contenu filtré
 */
export function filterContent(content) {
  if (!content) return content;

  let filtered = content;

  // Masquer les numéros de téléphone
  filtered = filtered.replace(/\b\d{10,}\b/g, '[NUMÉRO MASQUÉ]');
  
  // Masquer les emails
  filtered = filtered.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[EMAIL MASQUÉ]');

  return filtered;
}

/**
 * Hook React pour utiliser le filtrage de contenu
 */
export function useContentFilter() {
  const [isAnalyzing, setIsAnalyzing] = React.useState(false);

  const checkContent = async (content, language = 'fr') => {
    setIsAnalyzing(true);
    try {
      const result = await analyzeContent(content, language);
      return result;
    } finally {
      setIsAnalyzing(false);
    }
  };

  return {
    checkContent,
    isAnalyzing,
    filterContent
  };
}