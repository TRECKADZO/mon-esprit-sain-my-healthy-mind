import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function AssessmentCard({ test, onSelect }) {
  const Icon = test.icon;

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="border-none shadow-xl hover:shadow-2xl transition-shadow cursor-pointer overflow-hidden">
        <div className={`h-2 bg-gradient-to-r ${test.gradient}`} />
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className={`p-4 rounded-2xl bg-gradient-to-br ${test.gradient}`}>
              <Icon className="w-8 h-8 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-900 mb-2">{test.title}</h3>
              <p className="text-gray-600 mb-4">{test.description}</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Clock className="w-4 h-4" />
                  <span>{test.duration}</span>
                </div>
                <Button
                  onClick={onSelect}
                  className={`bg-gradient-to-r ${test.gradient} hover:opacity-90 text-white`}
                >
                  Commencer
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}