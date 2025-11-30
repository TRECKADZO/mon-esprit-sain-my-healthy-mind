import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Clock, ChevronRight } from "lucide-react";

export default function AssessmentCard({ test, onSelect }) {
  const Icon = test.icon;

  return (
    <button
      onClick={onSelect}
      className="w-full text-left active:scale-[0.98] transition-transform"
    >
      <Card className="border-none shadow-md hover:shadow-lg transition-shadow bg-white overflow-hidden">
        <CardContent className="p-3 md:p-4">
          <div className="flex items-center gap-3">
            {/* Icon compact */}
            <div className={`p-2.5 md:p-3 rounded-xl bg-gradient-to-br ${test.gradient} flex-shrink-0`}>
              <Icon className="w-5 h-5 md:w-6 md:h-6 text-white" />
            </div>
            
            {/* Content */}
            <div className="flex-1 min-w-0">
              <h3 className="text-sm md:text-base font-semibold text-gray-900 truncate">{test.title}</h3>
              <p className="text-xs md:text-sm text-gray-500 line-clamp-1">{test.description}</p>
              <div className="flex items-center gap-1.5 mt-1 text-xs text-gray-400">
                <Clock className="w-3 h-3" />
                <span>{test.duration}</span>
              </div>
            </div>
            
            {/* Arrow */}
            <div className={`p-2 rounded-full bg-gradient-to-br ${test.gradient} bg-opacity-10 flex-shrink-0`}>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </div>
          </div>
        </CardContent>
      </Card>
    </button>
  );
}