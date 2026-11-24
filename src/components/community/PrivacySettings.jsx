import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MobileSelect } from "@/components/ui/mobile-select";
import { Badge } from "@/components/ui/badge";
import { 
  Shield, 
  Save, 
  MessageCircle,
  Eye,
  EyeOff,
  Users,
  Lock
} from "lucide-react";

const translations = {
  fr: {
    title: "Paramètres de confidentialité",
    subtitle: "Contrôlez qui peut vous contacter",
    displayName: "Nom d'affichage dans la communauté",
    bio: "Bio (optionnel)",
    bioPlaceholder: "Présentez-vous en quelques mots...",
    allowMessages: "Autoriser les messages directs",
    messagesFrom: "Recevoir les messages de",
    everyone: "Tout le monde",
    groupMembersOnly: "Membres de mes groupes uniquement",
    nobody: "Personne",
    showOnline: "Afficher mon statut en ligne",
    save: "Enregistrer",
    saved: "Enregistré!"
  },
  en: {
    title: "Privacy Settings",
    subtitle: "Control who can contact you",
    displayName: "Community display name",
    bio: "Bio (optional)",
    bioPlaceholder: "Introduce yourself in a few words...",
    allowMessages: "Allow direct messages",
    messagesFrom: "Receive messages from",
    everyone: "Everyone",
    groupMembersOnly: "Group members only",
    nobody: "Nobody",
    showOnline: "Show my online status",
    save: "Save",
    saved: "Saved!"
  }
};

export default function PrivacySettings({ language = "fr", user }) {
  const [settings, setSettings] = useState({
    display_name: "",
    bio: "",
    allow_direct_messages: true,
    allow_messages_from: "group_members_only",
    show_online_status: false,
    blocked_users: []
  });
  const [saved, setSaved] = useState(false);

  const queryClient = useQueryClient();
  const t = translations[language];

  const { data: existingSettings } = useQuery({
    queryKey: ['myPrivacySettings', user?.email],
    queryFn: async () => {
      const list = await base44.entities.MemberPrivacySettings.list();
      return list[0] || null;
    },
    enabled: !!user?.email,
  });

  useEffect(() => {
    if (existingSettings) {
      setSettings({
        display_name: existingSettings.display_name || user?.full_name || "",
        bio: existingSettings.bio || "",
        allow_direct_messages: existingSettings.allow_direct_messages ?? true,
        allow_messages_from: existingSettings.allow_messages_from || "group_members_only",
        show_online_status: existingSettings.show_online_status ?? false,
        blocked_users: existingSettings.blocked_users || []
      });
    } else if (user) {
      setSettings(prev => ({
        ...prev,
        display_name: user.full_name || ""
      }));
    }
  }, [existingSettings, user]);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (existingSettings?.id) {
        return base44.entities.MemberPrivacySettings.update(existingSettings.id, data);
      } else {
        return base44.entities.MemberPrivacySettings.create(data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myPrivacySettings'] });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    },
  });

  const handleSave = (e) => {
    e.preventDefault();
    saveMutation.mutate(settings);
  };

  return (
    <Card className="border-none shadow-xl overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-blue-500 to-purple-500 text-white">
        <CardTitle className="flex items-center gap-2">
          <Shield className="w-5 h-5" />
          {t.title}
        </CardTitle>
        <p className="text-sm text-white/80">{t.subtitle}</p>
      </CardHeader>
      <CardContent className="p-6">
        <form onSubmit={handleSave} className="space-y-6">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              {t.displayName}
            </label>
            <Input
              value={settings.display_name}
              onChange={(e) => setSettings({ ...settings, display_name: e.target.value })}
              placeholder="Votre pseudo..."
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              {t.bio}
            </label>
            <Textarea
              value={settings.bio}
              onChange={(e) => setSettings({ ...settings, bio: e.target.value })}
              placeholder={t.bioPlaceholder}
              className="min-h-[80px]"
            />
          </div>

          <div className="space-y-4 p-4 bg-gray-50 rounded-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-gray-500" />
                <span className="text-sm font-medium">{t.allowMessages}</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.allow_direct_messages}
                  onChange={(e) => setSettings({ ...settings, allow_direct_messages: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>

            {settings.allow_direct_messages && (
              <div>
                <label className="text-sm text-gray-600 mb-2 block flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  {t.messagesFrom}
                </label>
                <MobileSelect
                  value={settings.allow_messages_from}
                  onValueChange={(value) => setSettings({ ...settings, allow_messages_from: value })}
                  options={[
                    { value: "everyone", label: t.everyone },
                    { value: "group_members_only", label: t.groupMembersOnly },
                    { value: "nobody", label: t.nobody },
                  ]}
                  className="w-full"
                />
              </div>
            )}

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {settings.show_online_status ? (
                  <Eye className="w-4 h-4 text-gray-500" />
                ) : (
                  <EyeOff className="w-4 h-4 text-gray-500" />
                )}
                <span className="text-sm font-medium">{t.showOnline}</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.show_online_status}
                  onChange={(e) => setSettings({ ...settings, show_online_status: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>
          </div>

          <Button
            type="submit"
            disabled={saveMutation.isPending}
            className={`w-full ${saved ? 'bg-green-500 hover:bg-green-600' : 'bg-gradient-to-r from-purple-500 to-pink-500'} text-white`}
          >
            {saved ? (
              <>✓ {t.saved}</>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                {t.save}
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}