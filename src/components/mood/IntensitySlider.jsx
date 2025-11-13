import React from "react";
import { Slider } from "@/components/ui/slider";

const translations = {
  fr: {
    intensity: "Intensité",
    energyLevel: "Niveau d'énergie",
    sleepHours: "Heures de sommeil"
  },
  en: {
    intensity: "Intensity",
    energyLevel: "Energy level",
    sleepHours: "Sleep hours"
  }
};

export default function IntensitySlider({ value, onChange, language = "fr", type = "intensity" }) {
  const t = translations[language];
  
  const config = {
    intensity: {
      label: t.intensity,
      max: 10,
      min: 1,
      step: 1,
      unit: "/10",
      color: "blue"
    },
    energy_level: {
      label: t.energyLevel,
      max: 10,
      min: 1,
      step: 1,
      unit: "/10",
      color: "emerald"
    },
    sleep_hours: {
      label: t.sleepHours,
      max: 12,
      min: 0,
      step: 0.5,
      unit: "h",
      color: "purple"
    }
  };

  const currentConfig = config[type] || config.intensity;

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <label className="text-sm font-semibold text-gray-700">{currentConfig.label}</label>
        <span className={`text-2xl font-bold text-${currentConfig.color}-500`}>
          {value}{currentConfig.unit}
        </span>
      </div>
      <Slider
        value={[value]}
        onValueChange={(vals) => onChange(vals[0])}
        max={currentConfig.max}
        min={currentConfig.min}
        step={currentConfig.step}
        className="w-full"
      />
    </div>
  );
}