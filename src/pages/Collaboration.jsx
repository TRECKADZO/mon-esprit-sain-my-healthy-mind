import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle, Users, MessageSquare, BookOpen, Shield } from "lucide-react";
import SpecialistCollaboration from "../components/specialist/SpecialistCollaboration";
import PeerReviewSystem from "../components/specialist/PeerReviewSystem";

const translations = {
  fr: {
    accessDenied: "Accès restreint",
    specialistsOnly: "Cette section est réservée aux spécialistes.",
    collaboration: "Collaboration",
    peerReview: "Revue par Pairs"
  },
  en: {
    accessDenied: "Access Restricted",
    specialistsOnly: "This section is reserved for specialists.",
    collaboration: "Collaboration",
    peerReview: "Peer Review"
  }
};

export default function Collaboration() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
      } catch (error) {
        console.error("Error loading user:", error);
      }
    };
    loadUser();
  }, []);

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const t = translations[language];
  const isSpecialist = user?.profile_type === 'specialist';

  if (user && !isSpecialist) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 p-4 md:p-8">
        <div className="max-w-2xl mx-auto">
          <Card className="border-none shadow-2xl">
            <CardContent className="p-12 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-red-100 to-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="w-10 h-10 text-red-500" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">{t.accessDenied}</h2>
              <p className="text-gray-600 text-lg">{t.specialistsOnly}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <Tabs defaultValue="collab" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 bg-white shadow-lg max-w-md mx-auto">
            <TabsTrigger value="collab" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-500 data-[state=active]:to-purple-500 data-[state=active]:text-white">
              <Users className="w-4 h-4 mr-2" />
              {t.collaboration}
            </TabsTrigger>
            <TabsTrigger value="peer" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500 data-[state=active]:text-white">
              <Shield className="w-4 h-4 mr-2" />
              {t.peerReview}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="collab">
            <SpecialistCollaboration
              specialistEmail={user?.email}
              language={language}
            />
          </TabsContent>

          <TabsContent value="peer">
            <PeerReviewSystem
              specialistEmail={user?.email}
              language={language}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}