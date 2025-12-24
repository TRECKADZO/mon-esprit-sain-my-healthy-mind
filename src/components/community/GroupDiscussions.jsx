import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Target, Brain, Heart, Apple, Moon, Sparkles, Plus } from "lucide-react";

const translations = {
  fr: {
    discussions: "Discussions",
    wellness: "Bien-être général",
    challenges: "Défis",
    nutrition: "Nutrition",
    mentalHealth: "Santé mentale",
    sleep: "Sommeil",
    createTopic: "Créer un sujet",
    topics: "sujets",
    messages: "messages"
  },
  en: {
    discussions: "Discussions",
    wellness: "General wellness",
    challenges: "Challenges",
    nutrition: "Nutrition",
    mentalHealth: "Mental health",
    sleep: "Sleep",
    createTopic: "Create topic",
    topics: "topics",
    messages: "messages"
  }
};

const thematicCategories = [
  { id: "wellness", icon: Sparkles, color: "from-purple-500 to-pink-500" },
  { id: "challenges", icon: Target, color: "from-blue-500 to-cyan-500" },
  { id: "nutrition", icon: Apple, color: "from-green-500 to-emerald-500" },
  { id: "mentalHealth", icon: Brain, color: "from-indigo-500 to-purple-500" },
  { id: "sleep", icon: Moon, color: "from-violet-500 to-blue-500" }
];

export default function GroupDiscussions({ groupId, language = "fr", isMember, onJoinGroup }) {
  const [activeCategory, setActiveCategory] = useState("wellness");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTopic, setNewTopic] = useState({ title: "", content: "" });
  const queryClient = useQueryClient();
  const t = translations[language];

  const createTopicMutation = useMutation({
    mutationFn: async (topicData) => {
      return await base44.entities.GroupMessage.create({
        group_id: groupId,
        ...topicData,
        status: 'published',
        message_type: 'discussion',
        created_at: new Date().toISOString()
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groupMessages'] });
      setShowCreateForm(false);
      setNewTopic({ title: "", content: "" });
    }
  });

  const handleCreateTopic = () => {
    if (!isMember) {
      alert(language === 'fr' ? "Vous devez rejoindre le groupe pour créer un sujet" : "You must join the group to create a topic");
      return;
    }
    setShowCreateForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newTopic.title.trim() || !newTopic.content.trim()) return;
    
    createTopicMutation.mutate({
      subject: newTopic.title,
      content: newTopic.content,
      category: activeCategory
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">{t.discussions}</h2>
        <Button 
          onClick={handleCreateTopic}
          className="bg-gradient-to-r from-blue-500 to-purple-500 active:scale-95"
        >
          <Plus className="w-4 h-4 mr-2" />
          {t.createTopic}
        </Button>
      </div>

      {showCreateForm && (
        <Card className="border-2 border-blue-500">
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Input
                  type="text"
                  placeholder={language === 'fr' ? "Titre du sujet" : "Topic title"}
                  value={newTopic.title}
                  onChange={(e) => setNewTopic({...newTopic, title: e.target.value})}
                  className="text-lg font-semibold"
                />
              </div>
              <div>
                <textarea
                  placeholder={language === 'fr' ? "Décrivez votre sujet..." : "Describe your topic..."}
                  value={newTopic.content}
                  onChange={(e) => setNewTopic({...newTopic, content: e.target.value})}
                  className="w-full min-h-[120px] p-3 border rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowCreateForm(false)}
                >
                  {language === 'fr' ? 'Annuler' : 'Cancel'}
                </Button>
                <Button 
                  type="submit" 
                  disabled={createTopicMutation.isPending || !newTopic.title.trim() || !newTopic.content.trim()}
                  className="bg-gradient-to-r from-blue-500 to-purple-500"
                >
                  {createTopicMutation.isPending 
                    ? (language === 'fr' ? 'Création...' : 'Creating...') 
                    : (language === 'fr' ? 'Publier' : 'Post')
                  }
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}


      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {thematicCategories.map(cat => {
          const Icon = cat.icon;
          const isActive = activeCategory === cat.id;
          return (
            <Card
              key={cat.id}
              className={`cursor-pointer transition-all ${
                isActive ? 'ring-2 ring-purple-500 shadow-lg' : 'hover:shadow-md'
              }`}
              onClick={() => setActiveCategory(cat.id)}
            >
              <CardContent className="p-4 text-center">
                <div className={`w-12 h-12 bg-gradient-to-br ${cat.color} rounded-xl flex items-center justify-center mx-auto mb-2`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <p className="text-sm font-semibold text-gray-900">{t[cat.id]}</p>
                <p className="text-xs text-gray-500">12 {t.topics}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Discussion threads would go here */}
      <Card>
        <CardContent className="p-8 text-center text-gray-500">
          {language === 'fr' 
            ? 'Les discussions apparaîtront ici'
            : 'Discussions will appear here'}
        </CardContent>
      </Card>
    </div>
  );
}