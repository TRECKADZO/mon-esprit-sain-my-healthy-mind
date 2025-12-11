import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Award, Sparkles, Trophy, Target, Flame, Star } from "lucide-react";
import { format } from "date-fns";

const translations = {
  fr: {
    myBadges: "Mes badges",
    noBadges: "Commencez à relever des défis pour gagner des badges !",
    earnedOn: "Obtenu le",
    points: "pts",
    common: "Commun",
    rare: "Rare",
    epic: "Épique",
    legendary: "Légendaire"
  },
  en: {
    myBadges: "My badges",
    noBadges: "Start completing challenges to earn badges!",
    earnedOn: "Earned on",
    points: "pts",
    common: "Common",
    rare: "Rare",
    epic: "Epic",
    legendary: "Legendary"
  }
};

const rarityColors = {
  common: "from-gray-400 to-gray-500",
  rare: "from-blue-400 to-blue-600",
  epic: "from-purple-400 to-purple-600",
  legendary: "from-yellow-400 to-orange-500"
};

const rarityIcons = {
  common: Star,
  rare: Award,
  epic: Trophy,
  legendary: Flame
};

export default function BadgeShowcase({ badges = [], language = "fr" }) {
  const t = translations[language];

  return (
    <Card className="border-none shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Award className="w-5 h-5 text-yellow-600" />
          {t.myBadges}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {badges.length === 0 ? (
          <div className="text-center py-8">
            <Sparkles className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-sm text-gray-500">{t.noBadges}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {badges.map((badge) => {
              const RarityIcon = rarityIcons[badge.rarity] || Star;
              const badgeName = language === 'fr' ? badge.badge_name_fr : badge.badge_name_en;
              const description = language === 'fr' ? badge.badge_description_fr : badge.badge_description_en;
              
              return (
                <div
                  key={badge.id}
                  className="group relative bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 hover:shadow-lg transition-all cursor-pointer"
                >
                  <div className={`w-16 h-16 mx-auto mb-3 bg-gradient-to-br ${
                    rarityColors[badge.rarity]
                  } rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                    <RarityIcon className="w-8 h-8 text-white" />
                  </div>
                  
                  <h4 className="text-sm font-bold text-center text-gray-900 mb-1 line-clamp-2">
                    {badgeName}
                  </h4>
                  
                  <div className="text-center space-y-1">
                    <Badge 
                      variant="outline" 
                      className={`text-xs bg-gradient-to-r ${rarityColors[badge.rarity]} text-white border-none`}
                    >
                      {t[badge.rarity]}
                    </Badge>
                    
                    {badge.points_value && (
                      <p className="text-xs text-gray-600">
                        <span className="font-bold text-yellow-600">{badge.points_value}</span> {t.points}
                      </p>
                    )}
                    
                    <p className="text-xs text-gray-400">
                      {t.earnedOn} {format(new Date(badge.earned_date), 'dd/MM/yy')}
                    </p>
                  </div>

                  {/* Tooltip on hover */}
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                    <div className="bg-gray-900 text-white text-xs rounded-lg py-2 px-3 max-w-xs">
                      {description}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}