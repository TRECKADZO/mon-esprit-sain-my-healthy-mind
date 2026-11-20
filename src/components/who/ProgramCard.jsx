import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Clock, ArrowRight, Award, Lock } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function ProgramCard({ program, enrollment, language = "fr", completedCount = 0 }) {
  const title = program[`title_${language}`];
  const subtitle = program[`subtitle_${language}`];
  const description = program[`description_${language}`];

  const isEnrolled = !!enrollment;
  const isCompleted = enrollment?.status === "completed";
  const currentSession = enrollment?.current_session || 1;
  const pct = enrollment?.completion_percentage || 0;

  return (
    <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
      <Card className="border-none shadow-lg overflow-hidden">
        <div className={`bg-gradient-to-r ${program.color} p-5 text-white`}>
          <div className="flex items-start justify-between">
            <div>
              <span className="text-3xl">{program.icon}</span>
              <h3 className="text-xl font-bold mt-2">{title}</h3>
              <p className="text-white/80 text-sm">{subtitle}</p>
            </div>
            {program.who_validated && (
              <Badge className="bg-white/20 text-white border-white/30 text-xs">
                OMS ✓
              </Badge>
            )}
          </div>
          {isEnrolled && (
            <div className="mt-3">
              <div className="flex justify-between text-xs text-white/80 mb-1">
                <span>
                  {completedCount}/{program.total_sessions} {language === "fr" ? "séances faites" : "sessions done"}
                </span>
                <span>{pct}%</span>
              </div>
              <div className="w-full bg-white/30 rounded-full h-2">
                <div className={`bg-white h-2 rounded-full transition-all`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          )}
        </div>
        <CardContent className="p-5 space-y-4">
          <p className="text-sm text-gray-600 leading-relaxed">{description}</p>
          <div className="flex gap-4 text-sm text-gray-500">
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{program.total_sessions} {language === "fr" ? "sessions" : "sessions"}</span>
            </div>
            <div className="flex items-center gap-1">
              <span>📅</span>
              <span>{program.duration_weeks} {language === "fr" ? "semaines" : "weeks"}</span>
            </div>
          </div>

          {isCompleted ? (
            <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg">
              <Award className="w-5 h-5 text-green-500" />
              <span className="text-sm font-semibold text-green-700">
                {language === "fr" ? "Programme complété !" : "Programme completed!"}
              </span>
            </div>
          ) : (
            <Link to={`${createPageUrl("WHOPrograms")}?program=${program.key}${isEnrolled ? `&session=${currentSession}` : ""}`}>
              <Button className={`w-full bg-gradient-to-r ${program.color} text-white hover:opacity-90`}>
                {isEnrolled
                  ? (language === "fr" ? `Continuer — Session ${currentSession}` : `Continue — Session ${currentSession}`)
                  : (language === "fr" ? "Commencer le programme" : "Start programme")}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}