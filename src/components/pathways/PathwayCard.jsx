import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, BookOpen, ChevronRight, Dumbbell } from "lucide-react";
import { countPathwayExercises } from "@/lib/therapeuticPathways";

const difficultyColor = {
  beginner: "bg-green-100 text-green-700",
  intermediate: "bg-yellow-100 text-yellow-700",
  advanced: "bg-red-100 text-red-700",
};

export default function PathwayCard({ pathway, language, labels, alreadyActive, onOpen }) {
  const Icon = pathway.icon;
  return (
    <Card className="border-none shadow-lg hover:shadow-xl transition-all overflow-hidden h-full flex flex-col">
      <div className={`h-2 bg-gradient-to-r ${pathway.gradient}`} />
      <CardContent className="p-6 flex flex-col flex-1">
        <div className="flex items-start gap-4 mb-4">
          <div className={`w-12 h-12 bg-gradient-to-br ${pathway.gradient} rounded-xl flex items-center justify-center shadow-lg flex-shrink-0`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-lg text-gray-900 mb-1">
              {language === "en" ? pathway.title_en : pathway.title_fr}
            </h3>
            <Badge className={difficultyColor[pathway.difficulty] || "bg-gray-100 text-gray-700"}>
              {labels.difficulty[pathway.difficulty]}
            </Badge>
          </div>
        </div>

        <p className="text-xs font-semibold uppercase tracking-wide text-purple-600 mb-1">
          {language === "en" ? pathway.tagline_en : pathway.tagline_fr}
        </p>

        <p className="text-sm text-gray-600 mb-4 line-clamp-3 flex-1">
          {language === "en" ? pathway.description_en : pathway.description_fr}
        </p>

        <div className="flex flex-wrap gap-2 mb-4">
          <Badge variant="outline" className="text-xs">
            <Clock className="w-3 h-3 mr-1" />
            {pathway.duration_weeks} {labels.weeks}
          </Badge>
          <Badge variant="outline" className="text-xs">
            <BookOpen className="w-3 h-3 mr-1" />
            {pathway.steps.length} {labels.steps}
          </Badge>
          <Badge variant="outline" className="text-xs">
            <Dumbbell className="w-3 h-3 mr-1" />
            {countPathwayExercises(pathway)} {labels.exercises}
          </Badge>
        </div>

        <Button
          onClick={onOpen}
          className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white"
        >
          {alreadyActive ? labels.continueLabel : labels.viewDetails}
          <ChevronRight className="w-4 h-4 ml-2" />
        </Button>
      </CardContent>
    </Card>
  );
}