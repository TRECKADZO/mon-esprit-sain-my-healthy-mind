import React from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { HeartHandshake, ChevronRight } from "lucide-react";

export default function ConcernedForLovedOneCard({ language = "fr" }) {
  const copy = {
    fr: {
      title: "Je m'inquiète pour quelqu'un",
      subtitle: "Vous pouvez l'aider, même de loin"
    },
    en: {
      title: "I'm worried about someone",
      subtitle: "You can help, even from a distance"
    }
  }[language];

  return (
    <Link to="/ConcernedForLovedOne" className="block">
      <Card className="border-none shadow-xl bg-gradient-to-br from-rose-50 to-orange-50 hover:shadow-2xl transition-all active:scale-[0.99]">
        <CardContent className="p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-400 to-orange-400 flex items-center justify-center shadow-lg flex-shrink-0">
            <HeartHandshake className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-gray-900 text-base leading-tight">{copy.title}</p>
            <p className="text-sm text-gray-600 mt-0.5">{copy.subtitle}</p>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
        </CardContent>
      </Card>
    </Link>
  );
}