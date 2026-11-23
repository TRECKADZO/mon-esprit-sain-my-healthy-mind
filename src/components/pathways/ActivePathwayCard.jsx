import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, TrendingUp, Clock, Lock, Play } from "lucide-react";

const statusStyle = {
  completed: "bg-green-100 text-green-700",
  in_progress: "bg-blue-100 text-blue-700",
  paused: "bg-yellow-100 text-yellow-700",
  not_started: "bg-gray-100 text-gray-700",
};

const statusIcon = {
  completed: CheckCircle,
  in_progress: TrendingUp,
  paused: Clock,
  not_started: Lock,
};

export default function ActivePathwayCard({ pathway, labels, onOpen }) {
  const StatusIcon = statusIcon[pathway.status] || Lock;
  const done = pathway.status === "completed";
  const percentage = pathway.completion_percentage || 0;

  return (
    <Card className="border-none shadow-lg">
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-3 mb-4">
          <h3 className="font-bold text-lg text-gray-900">{pathway.title}</h3>
          <Badge className={statusStyle[pathway.status] || statusStyle.not_started}>
            <StatusIcon className="w-3 h-3 mr-1" />
            {labels.status[pathway.status] || pathway.status}
          </Badge>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>
              {pathway.current_step || 0}/{pathway.total_steps || 0} {labels.steps}
            </span>
            <span>{percentage}%</span>
          </div>
          <Progress value={percentage} className="h-2" />
        </div>

        <Button
          onClick={onOpen}
          className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white"
        >
          <Play className="w-4 h-4 mr-2" />
          {done ? labels.review : labels.continueLabel}
        </Button>
      </CardContent>
    </Card>
  );
}