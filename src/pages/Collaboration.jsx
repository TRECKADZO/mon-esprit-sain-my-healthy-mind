
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Users,
  FileText,
  MessageSquare,
  UserPlus,
  AlertCircle,
  Shield,
  Award
} from "lucide-react";
import CaseStudySharing from "../components/collaboration/CaseStudySharing";
import SpecialistForum from "../components/collaboration/SpecialistForum";
import ReferralSystem from "../components/collaboration/ReferralSystem";
import PeerReviewSystem from "../components/specialist/PeerReviewSystem";
import { motion } from "framer-motion";
import PageTransition from "@/components/animations/PageTransition"; // Assuming path for PageTransition component
import PullToRefresh from "@/components/ui/pull-to-refresh"; // Assuming path for PullToRefresh component
import ScaleIn from "@/components/animations/ScaleIn"; // Assuming path for ScaleIn component

const translations = {
  fr: {
    title: "Centre de Collaboration",
    subtitle: "Collaborez avec vos pairs pour offrir les meilleurs soins",
    caseStudies: "Cas Cliniques",
    forum: "Forum Pro",
    referrals: "Référencements",
    peerReview: "Révision par Pairs",
    accessDenied: "Accès Restreint",
    specialistsOnly: "Cette section est réservée aux professionnels de santé mentale vérifiés.",
    benefits: {
      title: "Avantages de la Collaboration",
      learning: "Apprentissage continu",
      expertise: "Partage d'expertise",
      support: "Soutien professionnel",
      quality: "Amélioration qualité soins"
    }
  },
  en: {
    title: "Collaboration Hub",
    subtitle: "Collaborate with peers to provide the best care",
    caseStudies: "Case Studies",
    forum: "Pro Forum",
    referrals: "Referrals",
    peerReview: "Peer Review",
    accessDenied: "Access Restricted",
    specialistsOnly: "This section is reserved for verified mental health professionals.",
    benefits: {
      title: "Benefits of Collaboration",
      learning: "Continuous learning",
      expertise: "Expertise sharing",
      support: "Professional support",
      quality: "Care quality improvement"
    }
  }
};

export default function Collaboration() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const t = translations[language];
  const queryClient = useQueryClient();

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

  const handleRefresh = async () => {
    await queryClient.invalidateQueries();
  };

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
    <PageTransition variant="fade">
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8 pb-24 safe-bottom">
        <PullToRefresh onRefresh={handleRefresh}>
          <div className="max-w-7xl mx-auto">
            <ScaleIn>
              <div className="mb-8">
                <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2 flex items-center gap-3">
                  <Users className="w-10 h-10 text-blue-500" />
                  {t.title}
                </h1>
                <p className="text-lg text-gray-600">{t.subtitle}</p>
              </div>
            </ScaleIn>

            {/* Benefits Section */}
            <ScaleIn delay={0.1}>
              <Card className="border-none shadow-xl mb-8 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-white overflow-hidden">
                <CardContent className="p-6">
                  <h3 className="font-bold text-lg mb-4">{t.benefits.title}</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <Award className="w-8 h-8 mx-auto mb-2" />
                      <p className="text-sm font-semibold">{t.benefits.learning}</p>
                    </div>
                    <div className="text-center">
                      <Users className="w-8 h-8 mx-auto mb-2" />
                      <p className="text-sm font-semibold">{t.benefits.expertise}</p>
                    </div>
                    <div className="text-center">
                      <MessageSquare className="w-8 h-8 mx-auto mb-2" />
                      <p className="text-sm font-semibold">{t.benefits.support}</p>
                    </div>
                    <div className="text-center">
                      <Shield className="w-8 h-8 mx-auto mb-2" />
                      <p className="text-sm font-semibold">{t.benefits.quality}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </ScaleIn>

            {/* Main Tabs */}
            <Tabs defaultValue="cases" className="space-y-6">
              <TabsList className="grid w-full grid-cols-4 bg-white shadow-lg rounded-xl">
                <TabsTrigger
                  value="cases"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-purple-500 data-[state=active]:text-white"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  {t.caseStudies}
                </TabsTrigger>
                <TabsTrigger
                  value="forum"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-500 data-[state=active]:text-white"
                >
                  <MessageSquare className="w-4 h-4 mr-2" />
                  {t.forum}
                </TabsTrigger>
                <TabsTrigger
                  value="referrals"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-emerald-500 data-[state=active]:text-white"
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  {t.referrals}
                </TabsTrigger>
                <TabsTrigger
                  value="peerReview"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-red-500 data-[state=active]:text-white"
                >
                  <Award className="w-4 h-4 mr-2" />
                  {t.peerReview}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="cases">
                <CaseStudySharing language={language} user={user} />
              </TabsContent>

              <TabsContent value="forum">
                <SpecialistForum language={language} user={user} />
              </TabsContent>

              <TabsContent value="referrals">
                <ReferralSystem language={language} user={user} />
              </TabsContent>

              <TabsContent value="peerReview">
                <PeerReviewSystem language={language} />
              </TabsContent>
            </Tabs>
          </div>
        </PullToRefresh>
      </div>
    </PageTransition>
  );
}
