import React from "react";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Stethoscope } from "lucide-react";

const translations = {
  fr: {
    code: "Code SNOMED CT",
    description: "Terminologie clinique mondiale (Systematized Nomenclature of Medicine)"
  },
  en: {
    code: "SNOMED CT Code",
    description: "Worldwide clinical terminology (Systematized Nomenclature of Medicine)"
  }
};

// SNOMED CT codes for mental health conditions
const SNOMED_CODES = {
  depression: {
    minimal: null,
    mild: { code: "429839001", name: "Mild depression", nameFr: "Dépression légère" },
    moderate: { code: "281030002", name: "Moderate depression", nameFr: "Dépression modérée" },
    moderately_severe: { code: "310495005", name: "Severe depression", nameFr: "Dépression sévère" },
    severe: { code: "310495005", name: "Severe depression", nameFr: "Dépression sévère" }
  },
  anxiety: {
    minimal: null,
    mild: { code: "48694002", name: "Anxiety disorder", nameFr: "Trouble anxieux" },
    moderate: { code: "48694002", name: "Anxiety disorder", nameFr: "Trouble anxieux" },
    moderately_severe: { code: "48694002", name: "Anxiety disorder", nameFr: "Trouble anxieux" },
    severe: { code: "48694002", name: "Anxiety disorder", nameFr: "Trouble anxieux" }
  },
  stress: {
    minimal: null,
    mild: { code: "28163000", name: "Acute stress reaction", nameFr: "Réaction aiguë au stress" },
    moderate: { code: "47505003", name: "Post-traumatic stress disorder", nameFr: "État de stress post-traumatique" },
    moderately_severe: { code: "47505003", name: "Post-traumatic stress disorder", nameFr: "État de stress post-traumatique" },
    severe: { code: "47505003", name: "Post-traumatic stress disorder", nameFr: "État de stress post-traumatique" }
  },
  insomnia: { code: "193462001", name: "Insomnia", nameFr: "Insomnie" },
  panic: { code: "371631005", name: "Panic disorder", nameFr: "Trouble panique" },
  social_anxiety: { code: "25501003", name: "Social phobia", nameFr: "Phobie sociale" },
  burnout: { code: "405632001", name: "Burnout", nameFr: "Épuisement professionnel" }
};

export default function SnomedCTCoding({
  assessmentType,
  severity,
  condition,
  language = "fr",
  showBadge = true
}) {
  const t = translations[language];

  const getSnomedCode = () => {
    if (condition && SNOMED_CODES[condition] && SNOMED_CODES[condition].code) {
      return SNOMED_CODES[condition];
    }

    const typeMap = {
      'PHQ-9': 'depression',
      'GAD-7': 'anxiety',
      'PSS': 'stress'
    };

    const category = typeMap[assessmentType];
    if (!category || !SNOMED_CODES[category]) return null;

    const severityCode = SNOMED_CODES[category][severity];
    return severityCode || null;
  };

  const snomedData = getSnomedCode();
  if (!snomedData) return null;

  const displayName = language === 'fr' ? snomedData.nameFr : snomedData.name;

  if (!showBadge) {
    return (
      <span className="text-xs text-gray-600">
        SNOMED: {snomedData.code} - {displayName}
      </span>
    );
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge
            variant="outline"
            className="gap-1 cursor-help bg-teal-50 border-teal-200 text-teal-700 hover:bg-teal-100"
          >
            <Stethoscope className="w-3 h-3" />
            {snomedData.code}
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

// Utility function for other components (e.g., FHIR export)
export const getSnomedCTCode = (assessmentType, severity) => {
  const typeMap = {
    'PHQ-9': 'depression',
    'GAD-7': 'anxiety',
    'PSS': 'stress'
  };

  const category = typeMap[assessmentType];
  if (!category || !SNOMED_CODES[category]) return null;

  return SNOMED_CODES[category][severity]?.code || null;
};

export { SNOMED_CODES };