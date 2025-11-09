import React from "react";
import { Slider } from "@/components/ui/slider";

const colorClasses = {
  blue: "bg-blue-500",
  emerald: "bg-emerald-500",
  indigo: "bg-indigo-500",
  purple: "bg-purple-500"
};

export default function IntensitySlider({ label, value, onChange, max = 10, color = "blue" }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <label className="text-sm font-semibold text-gray-700">{label}</label>
        <span className={`text-2xl font-bold ${colorClasses[color].replace('bg-', 'text-')}`}>
          {value}{max === 10 ? '/10' : 'h'}
        </span>
      </div>
      <Slider
        value={[value]}
        onValueChange={(vals) => onChange(vals[0])}
        max={max}
        min={max === 10 ? 1 : 0}
        step={max === 10 ? 1 : 0.5}
        className="w-full"
      />
    </div>
  );
}