import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessageCircle, Users, Shield } from "lucide-react";
import SupportGroups from "../components/community/SupportGroups";

const translations = {
  fr: {
    title: "Centre Communautaire",
    subtitle: "Connectez, partagez et soutenez",
    forum: "Forum",
    groups: "Groupes de Soutien",
    moderation: "Modération"
  },
  en: {
    title: "Community Hub",
    subtitle: "Connect, share and support",
    forum: "Forum",
    groups: "Support Groups",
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <Users className="w-10 h-10 text-purple-500" />
            {t.title}
          </h1>
          <p className="text-lg text-gray-600">{t.subtitle}</p>
        </div>

        <Tabs defaultValue="groups" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="groups">
              <Users className="w-4 h-4 mr-2" />
              {t.groups}
            </TabsTrigger>
            <TabsTrigger value="forum">
              <MessageCircle className="w-4 h-4 mr-2" />
              {t.forum}
            </TabsTrigger>
            {user?.role === 'admin' && (
              <TabsTrigger value="moderation">
                <Shield className="w-4 h-4 mr-2" />
                {t.moderation}
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="groups">
            <SupportGroups language={language} user={user} />
          </TabsContent>

          <TabsContent value="forum">
            <div className="text-center py-12">
              <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">
                Accédez au forum via l'onglet Communauté dans le menu
              </p>
            </div>
          </TabsContent>

          {user?.role === 'admin' && (
            <TabsContent value="moderation">
              <div className="text-center py-12">
                <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">
                  Outils de modération disponibles dans le forum
                </p>
              </div>
            </TabsContent>
          )}
        </Tabs>
      </div>
    </div>
  );
}