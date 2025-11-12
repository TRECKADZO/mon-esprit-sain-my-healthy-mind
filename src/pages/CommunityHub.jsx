import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessageCircle, Users, Shield, MessageSquare } from "lucide-react";
import SupportGroups from "../components/community/SupportGroups";
import DiscussionBoards from "../components/community/DiscussionBoards";
import ModerationDashboard from "../components/moderation/ModerationDashboard";

const translations = {
  fr: {
    title: "Centre Communautaire",
    subtitle: "Connectez, partagez et soutenez",
    forum: "Forum",
    groups: "Groupes de Soutien",
    discussions: "Discussions",
    moderation: "Modération"
  },
  en: {
    title: "Community Hub",
    subtitle: "Connect, share and support",
    forum: "Forum",
    groups: "Support Groups",
    discussions: "Discussions",
    moderation: "Moderation"
  }
};

export default function CommunityHub() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const t = translations[language];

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

  const isAdmin = user?.role === 'admin';

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      {/* Mobile-optimized header */}
      <div className="sticky top-0 z-10 bg-white/90 backdrop-blur-lg border-b px-4 py-3 md:px-8 md:py-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl md:text-4xl font-bold text-gray-900 flex items-center gap-2 md:gap-3 mb-1 md:mb-2">
            <Users className="w-6 h-6 md:w-10 md:h-10 text-purple-500" />
            {t.title}
          </h1>
          <p className="text-sm md:text-lg text-gray-600">{t.subtitle}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 md:p-8">
        <Tabs defaultValue="groups" className="space-y-4 md:space-y-6">
          <TabsList className={`grid w-full ${isAdmin ? 'grid-cols-4' : 'grid-cols-3'} bg-white shadow-lg rounded-xl h-auto p-1`}>
            <TabsTrigger value="groups" className="text-xs md:text-sm py-2 md:py-3 rounded-lg">
              <Users className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
              <span className="hidden md:inline">{t.groups}</span>
              <span className="md:hidden">Groupes</span>
            </TabsTrigger>
            <TabsTrigger value="discussions" className="text-xs md:text-sm py-2 md:py-3 rounded-lg">
              <MessageSquare className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
              <span className="hidden md:inline">{t.discussions}</span>
              <span className="md:hidden">Forums</span>
            </TabsTrigger>
            <TabsTrigger value="forum" className="text-xs md:text-sm py-2 md:py-3 rounded-lg">
              <MessageCircle className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
              <span className="hidden md:inline">{t.forum}</span>
              <span className="md:hidden">Posts</span>
            </TabsTrigger>
            {isAdmin && (
              <TabsTrigger value="moderation" className="text-xs md:text-sm py-2 md:py-3 rounded-lg">
                <Shield className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
                <span className="hidden md:inline">{t.moderation}</span>
                <span className="md:hidden">Mod</span>
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="groups">
            <SupportGroups language={language} user={user} />
          </TabsContent>

          <TabsContent value="discussions">
            <DiscussionBoards language={language} user={user} />
          </TabsContent>

          <TabsContent value="forum">
            <div className="text-center py-8 md:py-12">
              <MessageCircle className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-3 md:mb-4" />
              <p className="text-sm md:text-base text-gray-600 mb-4">
                Accédez au forum complet via l'onglet Communauté
              </p>
              <Button
                onClick={() => window.location.href = '/Community'}
                className="bg-gradient-to-r from-purple-500 to-pink-500 text-white"
              >
                Voir le forum
              </Button>
            </div>
          </TabsContent>

          {isAdmin && (
            <TabsContent value="moderation">
              <ModerationDashboard language={language} userRole={user?.role} />
            </TabsContent>
          )}
        </Tabs>
      </div>
    </div>
  );
}