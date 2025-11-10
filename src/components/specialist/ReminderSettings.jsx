import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Bell, Save, Clock } from "lucide-react";

const translations = {
  fr: {
    title: "Rappels Automatiques",
    subtitle: "Configurez les notifications automatiques pour vos patients",
    enableReminders: "Activer les rappels",
    reminderTiming: "Timing des rappels",
    hours24: "24 heures avant",
    hours2: "2 heures avant",
    hour1: "1 heure avant",
    emailReminders: "Rappels par email",
    smsReminders: "Rappels par SMS (bientôt)",
    save: "Enregistrer",
    saved: "Enregistré",
    description: "Les patients recevront automatiquement des rappels avant leurs rendez-vous."
  },
  en: {
    title: "Automated Reminders",
    subtitle: "Configure automatic notifications for your patients",
    enableReminders: "Enable reminders",
    reminderTiming: "Reminder timing",
    hours24: "24 hours before",
    hours2: "2 hours before",
    hour1: "1 hour before",
    emailReminders: "Email reminders",
    smsReminders: "SMS reminders (coming soon)",
    save: "Save",
    saved: "Saved",
    description: "Patients will automatically receive reminders before their appointments."
  }
};

export default function ReminderSettings({ therapistProfile, language }) {
  const [settings, setSettings] = useState({
    enabled: therapistProfile?.reminder_settings?.enabled || false,
    hours24: therapistProfile?.reminder_settings?.hours24 || true,
    hours2: therapistProfile?.reminder_settings?.hours2 || true,
    hour1: therapistProfile?.reminder_settings?.hour1 || false,
    email: therapistProfile?.reminder_settings?.email || true,
    sms: false
  });
  const queryClient = useQueryClient();
  const t = translations[language];

  const updateSettingsMutation = useMutation({
    mutationFn: (data) => base44.entities.Therapist.update(therapistProfile.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['therapistProfile'] });
    },
  });

  const handleSave = () => {
    updateSettingsMutation.mutate({
      reminder_settings: settings
    });
  };

  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <Bell className="w-6 h-6 text-blue-500" />
              {t.title}
            </CardTitle>
            <p className="text-sm text-gray-600 mt-1">{t.subtitle}</p>
          </div>
          <Button
            onClick={handleSave}
            disabled={updateSettingsMutation.isPending}
            className="bg-gradient-to-r from-green-500 to-emerald-500 hover:opacity-90 text-white"
          >
            <Save className="w-4 h-4 mr-2" />
            {updateSettingsMutation.isPending ? t.saved : t.save}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Enable/Disable */}
        <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl">
          <div className="flex items-center gap-3">
            <Bell className="w-6 h-6 text-blue-600" />
            <div>
              <p className="font-bold text-gray-900">{t.enableReminders}</p>
              <p className="text-sm text-gray-600">{t.description}</p>
            </div>
          </div>
          <Switch
            checked={settings.enabled}
            onCheckedChange={(checked) => setSettings({ ...settings, enabled: checked })}
          />
        </div>

        {settings.enabled && (
          <>
            {/* Timing Options */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-3">
                <Clock className="w-5 h-5 text-gray-600" />
                <p className="font-bold text-gray-900">{t.reminderTiming}</p>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <p className="text-gray-900">{t.hours24}</p>
                <Switch
                  checked={settings.hours24}
                  onCheckedChange={(checked) => setSettings({ ...settings, hours24: checked })}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <p className="text-gray-900">{t.hours2}</p>
                <Switch
                  checked={settings.hours2}
                  onCheckedChange={(checked) => setSettings({ ...settings, hours2: checked })}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <p className="text-gray-900">{t.hour1}</p>
                <Switch
                  checked={settings.hour1}
                  onCheckedChange={(checked) => setSettings({ ...settings, hour1: checked })}
                />
              </div>
            </div>

            {/* Notification Methods */}
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <p className="text-gray-900">{t.emailReminders}</p>
                <Switch
                  checked={settings.email}
                  onCheckedChange={(checked) => setSettings({ ...settings, email: checked })}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-100 rounded-xl opacity-50 cursor-not-allowed">
                <p className="text-gray-600">{t.smsReminders}</p>
                <Switch checked={false} disabled />
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}