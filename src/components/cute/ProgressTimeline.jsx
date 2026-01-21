import React from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { CheckCircle2, Circle, Star } from "lucide-react";

export default function ProgressTimeline({ milestones = [], language = "fr" }) {
  const translations = {
    fr: { completed: "Complété", inProgress: "En cours", upcoming: "À venir" },
    en: { completed: "Completed", inProgress: "In Progress", upcoming: "Upcoming" }
  };
  const t = translations[language];

  return (
    <div className="relative">
      {/* Vertical line */}
      <div className="absolute left-8 top-0 bottom-0 w-1 bg-gradient-to-b from-purple-200 via-pink-200 to-blue-200" />

      <div className="space-y-6">
        {milestones.map((milestone, index) => {
          const isCompleted = milestone.status === "completed";
          const isInProgress = milestone.status === "in_progress";
          const Icon = isCompleted ? CheckCircle2 : Circle;

          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="relative flex gap-4"
            >
              {/* Icon */}
              <motion.div
                className={`
                  relative z-10 w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg
                  ${isCompleted 
                    ? 'bg-gradient-to-br from-green-400 to-emerald-500' 
                    : isInProgress
                    ? 'bg-gradient-to-br from-purple-400 to-pink-500'
                    : 'bg-gradient-to-br from-gray-300 to-gray-400'
                  }
                `}
                whileHover={{ scale: 1.1, rotate: 5 }}
                animate={isInProgress ? {
                  scale: [1, 1.1, 1],
                  rotate: [0, 5, -5, 0]
                } : {}}
                transition={{
                  duration: 2,
                  repeat: isInProgress ? Infinity : 0
                }}
              >
                <Icon className="w-8 h-8 text-white" />
                
                {/* Completion star */}
                {isCompleted && (
                  <motion.div
                    className="absolute -top-2 -right-2"
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", delay: 0.3 }}
                  >
                    <Star className="w-6 h-6 text-yellow-400 fill-yellow-400" />
                  </motion.div>
                )}
              </motion.div>

              {/* Content */}
              <motion.div
                className="flex-1"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 + 0.2 }}
              >
                <Card className={`
                  p-4 glass-card
                  ${isCompleted ? 'border-2 border-green-300' : ''}
                  ${isInProgress ? 'border-2 border-purple-300' : ''}
                `}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 mb-1">
                        {milestone.title}
                      </h4>
                      <p className="text-sm text-gray-600 mb-2">
                        {milestone.description}
                      </p>
                      {milestone.illustration && (
                        <div className="text-4xl mb-2">
                          {milestone.illustration}
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <span className={`
                          text-xs font-medium px-2 py-1 rounded-full
                          ${isCompleted 
                            ? 'bg-green-100 text-green-700' 
                            : isInProgress
                            ? 'bg-purple-100 text-purple-700'
                            : 'bg-gray-100 text-gray-600'
                          }
                        `}>
                          {isCompleted ? t.completed : isInProgress ? t.inProgress : t.upcoming}
                        </span>
                        {milestone.date && (
                          <span className="text-xs text-gray-500">
                            {milestone.date}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Progress indicator */}
                    {milestone.progress !== undefined && (
                      <div className="ml-4">
                        <div className="relative w-16 h-16">
                          <svg className="transform -rotate-90" viewBox="0 0 64 64">
                            <circle
                              cx="32"
                              cy="32"
                              r="28"
                              fill="none"
                              stroke="#E5E7EB"
                              strokeWidth="6"
                            />
                            <motion.circle
                              cx="32"
                              cy="32"
                              r="28"
                              fill="none"
                              stroke="url(#gradient)"
                              strokeWidth="6"
                              strokeLinecap="round"
                              initial={{ strokeDasharray: "0 176" }}
                              animate={{ 
                                strokeDasharray: `${milestone.progress * 1.76} 176` 
                              }}
                              transition={{ duration: 1, delay: index * 0.1 }}
                            />
                            <defs>
                              <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#A78BFA" />
                                <stop offset="100%" stopColor="#EC4899" />
                              </linearGradient>
                            </defs>
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-sm font-bold text-gray-700">
                              {milestone.progress}%
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </Card>
              </motion.div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}