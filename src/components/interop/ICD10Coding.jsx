import React from "react";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { FileText } from "lucide-react";

const translations = {
  fr: {
    code: "Code ICD-10",
    description: "Classification internationale des maladies"
  },
  en: {
    code: "ICD-10 Code",
    description: "International Classification of Diseases"
  }
};

// ICD-10 codes for mental health conditions (F codes)
const ICD10_CODES = {
  // Depression (PHQ-9)
  depression: {
    minimal: null,
    mild: { code: "F32.0", name: "Mild depressive episode", nameFr: "Épisode dépressif léger" },
    moderate: { code: "F32.1", name: "Moderate depressive episode", nameFr: "Épisode dépressif moyen" },
    moderately_severe: { code: "F32.2", name: "Severe depressive episode without psychotic symptoms", nameFr: "Épisode dépressif sévère sans symptômes psychotiques" },
    severe: { code: "F32.3", name: "Severe depressive episode with psychotic symptoms", nameFr: "Épisode dépressif sévère avec symptômes psychotiques" }
  },
  
  // Anxiety (GAD-7)
  anxiety: {
    minimal: null,
    mild: { code: "F41.1", name: "Generalized anxiety disorder", nameFr: "Trouble anxieux généralisé" },
    moderate: { code: "F41.1", name: "Generalized anxiety disorder", nameFr: "Trouble anxieux généralisé" },
    moderately_severe: { code: "F41.1", name: "Generalized anxiety disorder", nameFr: "Trouble anxieux généralisé" },
    severe: { code: "F41.1", name: "Generalized anxiety disorder", nameFr: "Trouble anxieux généralisé" }
  },
  
  // Stress (PSS)
  stress: {
    minimal: null,
    mild: { code: "F43.0", name: "Acute stress reaction", nameFr: "Réaction aiguë au stress" },
    moderate: { code: "F43.1", name: "Post-traumatic stress disorder", nameFr: "État de stress post-traumatique" },
    moderately_severe: { code: "F43.1", name: "Post-traumatic stress disorder", nameFr: "État de stress post-traumatique" },
    severe: { code: "F43.1", name: "Post-traumatic stress disorder", nameFr: "État de stress post-traumatique" }
  },
  
  // Other conditions
  insomnia: { code: "F51.0", name: "Nonorganic insomnia", nameFr: "Insomnie non organique" },
  panic: { code: "F41.0", name: "Panic disorder", nameFr: "Trouble panique" },
  social_anxiety: { code: "F40.1", name: "Social phobias", nameFr: "Phobies sociales" },
  burnout: { code: "Z73.0", name: "Burn-out", nameFr: "Surmenage" }
};

export default function ICD10Coding({ 
  assessmentType, 
  severity, 
  condition,
  language = "fr",
  showBadge = true 
}) {
  const t = translations[language];

  const getICD10Code = () => {
    if (condition && ICD10_CODES[condition]) {
      return ICD10_CODES[condition];
    }

    const typeMap = {
      'PHQ-9': 'depression',
      'GAD-7': 'anxiety',
      'PSS': 'stress'
    };

    const category = typeMap[assessmentType];
    if (!category || !ICD10_CODES[category]) return null;

    const severityCode = ICD10_CODES[category][severity];
    return severityCode || null;
  };

  const icdData = getICD10Code();
  if (!icdData) return null;

  const displayName = language === 'fr' ? icdData.nameFr : icdData.name;

  if (!showBadge) {
    return (
      <span className="text-xs text-gray-600">
        {icdData.code} - {displayName}
      </span>
    );
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge 
            variant="outline" 
            className="gap-1 cursor-help bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
          >
            <FileText className="w-3 h-3" />
            {icdData.code}
          </Badge>
        </TooltipTrigger>
        <TooltipContent>
          <div className="text-xs">
            <p className="font-bold">{t.code}</p>
            <p className="text-gray-600">{displayName}</p>
            <p className="text-[10px] text-gray-500 mt-1">{t.description}</p>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

// Export utility function for other components
export const getICD10Code = (assessmentType, severity) => {
  const typeMap = {
    'PHQ-9': 'depression',
    'GAD-7': 'anxiety',
    'PSS': 'stress'
  };

  const category = typeMap[assessmentType];
  if (!category || !ICD10_CODES[category]) return null;

  return ICD10_CODES[category][severity]?.code || null;
};

// Export all codes for reference
export { ICD10_CODES };