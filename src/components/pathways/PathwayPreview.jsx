import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, BookOpen, Clock, Play, CheckCircle, Dumbbell } from "lucide-react";
import PathwayContentSections from "./PathwayContentSections.jsx";
import { countPathwayExercises } from "@/lib/therapeuticPathways";

const typeLabel = {
  exercise: "exercise",
  education: "education",
  checkin: "checkin",
  reflection: "reflection",
  practice: "practice",
  assessment: "assessment",
};

export default function PathwayPreview({ pathway, language, labels, starting, onStart, onBack }) {
  const Icon = pathway.icon;
  const isFr = language !== "en";
  const exerciseCount = countPathwayExercises(pathway);

  return (
    <div className="max-w-3xl mx-auto">
      <Button variant="ghost" onClick={onBack} className="mb-6">
        <ArrowLeft className="w-4 h-4 mr-2" />
        {labels.back}
      </Button>

      <Card className="border-none shadow-2xl overflow-hidden">
        <div className={`bg-gradient-to-r ${pathway.gradient} p-8 text-white`}>
          <div className="flex items-start gap-4 mb-4">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm flex-shrink-0">
              <Icon className="w-8 h-8 text-white" />
            </div>
            <div className="flex-1">
              <h1 className="text-2xl md:text-3xl font-bold mb-2">
                {isFr ? pathway.title_fr : pathway.title_en}
              </h1>
              <p className="text-white/90 text-lg">
                {isFr ? pathway.tagline_fr : pathway.tagline_en}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Badge className="bg-white/20 text-white border-white/30">
              <Clock className="w-3 h-3 mr-1" />
              {pathway.duration_weeks} {labels.weeks}
            </Badge>
            <Badge className="bg-white/20 text-white border-white/30">
              <BookOpen className="w-3 h-3 mr-1" />
              {pathway.steps.length} {labels.steps}
            </Badge>
            <Badge className="bg-white/20 text-white border-white/30">
              <Dumbbell className="w-3 h-3 mr-1" />
              {exerciseCount} {labels.exercises}
            </Badge>
            <Badge className="bg-white/20 text-white border-white/30">
              {labels.difficulty[pathway.difficulty]}
            </Badge>
          </div>
        </div>

        <CardContent className="p-6 md:p-8 space-y-8">
          <PathwayContentSections pathway={pathway} language={language} />

          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">{labels.program}</h2>
            <div className="space-y-3">
              {pathway.steps.map((step, idx) => (
                <div key={idx} className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                  <div className="w-9 h-9 bg-gradient-to-br from-purple-400 to-pink-500 rounded-lg flex items-center justify-center text-white font-bold flex-shrink-0">
                    {idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900">
                      {isFr ? step.title_fr : step.title_en}
                    </h3>
                    <p className="text-sm text-gray-600 mt-0.5">
                      {isFr ? step.description_fr : step.description_en}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-1.5">
                      <Badge variant="outline" className="text-xs">
                        {labels.types[typeLabel[step.type]] || step.type}
                      </Badge>
                      <span className="text-xs text-gray-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {step.duration} min
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Button
            onClick={onStart}
            disabled={starting}
            className={`w-full bg-gradient-to-r ${pathway.gradient} text-white text-lg py-6`}
          >
            {starting ? <CheckCircle className="w-5 h-5 mr-2 animate-pulse" /> : <Play className="w-5 h-5 mr-2" />}
            {starting ? labels.starting : labels.start}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}