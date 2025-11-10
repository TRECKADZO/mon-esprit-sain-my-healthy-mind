import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, MessageSquare, BookOpen, Sparkles } from "lucide-react";
import SpecialistMessaging from "./SpecialistMessaging";
import CaseDiscussionForum from "./CaseDiscussionForum";
import AICaseAnalysis from "./AICaseAnalysis";

const translations = {
  fr: {
    title: "Collaboration Professionnelle",
    subtitle: "Échangez avec vos confrères",
    messaging: "Messagerie",
    caseDiscussions: "Cas Cliniques",
    aiAnalysis: "Analyse IA"
  },
  en: {
    title: "Professional Collaboration",
    subtitle: "Connect with colleagues",
    messaging: "Messaging",
    caseDiscussions: "Case Discussions",
    aiAnalysis: "AI Analysis"
  }
};

export default function SpecialistCollaboration({ specialistEmail, language }) {
  const t = translations[language];

  return (
    <div className="space-y-6">
      <Card className="border-none shadow-xl bg-gradient-to-r from-indigo-50 to-purple-50">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-2xl flex items-center justify-center shadow-lg">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-2xl">{t.title}</CardTitle>
              <p className="text-sm text-gray-600">{t.subtitle}</p>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Tabs defaultValue="messaging" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 bg-white shadow-lg">
          <TabsTrigger value="messaging" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500 data-[state=active]:text-white">
            <MessageSquare className="w-4 h-4 mr-2" />
            {t.messaging}
          </TabsTrigger>
          <TabsTrigger value="discussions" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-500 data-[state=active]:text-white">
            <BookOpen className="w-4 h-4 mr-2" />
            {t.caseDiscussions}
          </TabsTrigger>
          <TabsTrigger value="ai" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-emerald-500 data-[state=active]:text-white">
            <Sparkles className="w-4 h-4 mr-2" />
            {t.aiAnalysis}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="messaging">
          <SpecialistMessaging specialistEmail={specialistEmail} language={language} />
        </TabsContent>

        <TabsContent value="discussions">
          <CaseDiscussionForum specialistEmail={specialistEmail} language={language} />
        </TabsContent>

        <TabsContent value="ai">
          <AICaseAnalysis specialistEmail={specialistEmail} language={language} />
        </TabsContent>
      </Tabs>
    </div>
  );
}