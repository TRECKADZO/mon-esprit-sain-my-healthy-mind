import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { motion } from "framer-motion";

export default function QuickStatsWidget({ 
  icon: Icon, 
  label, 
  value, 
  subValue, 
  trend, 
  gradient,
  onClick 
}) {
  const TrendIcon = trend > 0 ? TrendingUp : trend < 0 ? TrendingDown : Minus;
  const trendColor = trend > 0 ? 'text-green-600' : trend < 0 ? 'text-red-600' : 'text-gray-600';

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -5 }}
      whileTap={{ scale: 0.98 }}
      className="cursor-pointer"
      onClick={onClick}
    >
      <Card className="border-none shadow-xl hover:shadow-2xl transition-all h-full">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-3">
            <div className={`w-14 h-14 bg-gradient-to-br ${gradient} rounded-2xl flex items-center justify-center shadow-lg`}>
              <Icon className="w-7 h-7 text-white" />
            </div>
            {trend !== undefined && (
              <div className="flex items-center gap-1">
                <TrendIcon className={`w-5 h-5 ${trendColor}`} />
                <span className={`text-sm font-bold ${trendColor}`}>
                  {Math.abs(trend)}%
                </span>
              </div>
            )}
          </div>
          <p className="text-4xl font-bold text-gray-900 mb-1">{value}</p>
          <p className="text-sm text-gray-600 font-medium">{label}</p>
          {subValue && (
            <p className="text-xs text-gray-500 mt-1">{subValue}</p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}