import { useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Bell, BellOff } from "lucide-react";
import { Button } from "@/components/ui/button";

const NOTIFICATION_INTERVAL = 30000; // 30 secondes

export function usePushNotifications() {
  const [permission, setPermission] = useState(
    "Notification" in window ? Notification.permission : "denied"
  );

  const requestPermission = async () => {
    if (!("Notification" in window)) return "denied";
    const result = await Notification.requestPermission();
    setPermission(result);
    return result;
  };

  const sendNotification = (title, body, options = {}) => {
    if (permission !== "granted") return;
    try {
      const notif = new Notification(title, {
        body,
        icon: "/icon-192.png",
        badge: "/icon-192.png",
        tag: options.tag || "mes-notification",
        renotify: true,
        ...options,
      });
      notif.onclick = () => {
        window.focus();
        if (options.url) window.location.href = options.url;
        notif.close();
      };
    } catch (e) {
      console.log("[Push] Notification failed:", e.message);
    }
  };

  return { permission, requestPermission, sendNotification };
}

export function PushNotificationToggle({ language = "fr" }) {
  const { permission, requestPermission } = usePushNotifications();
  const [loading, setLoading] = useState(false);

  const handleToggle = async () => {
    if (permission === "granted") return; // pas de révocation via API
    setLoading(true);
    await requestPermission();
    setLoading(false);
  };

  if (permission === "denied") return null;

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleToggle}
      disabled={loading || permission === "granted"}
      className="w-full justify-start gap-2 text-sm"
    >
      {permission === "granted" ? (
        <>
          <Bell className="w-4 h-4 text-green-500" />
          {language === "fr" ? "Notifications activées" : "Notifications on"}
        </>
      ) : (
        <>
          <BellOff className="w-4 h-4" />
          {language === "fr" ? "Activer les notifications" : "Enable notifications"}
        </>
      )}
    </Button>
  );
}

/**
 * Composant invisible qui tourne en fond et envoie des notifications push
 * quand de nouveaux messages ou RDV arrivent.
 */
export default function PushNotificationManager({ user, language = "fr" }) {
  const { permission, requestPermission, sendNotification } = usePushNotifications();
  const lastUnreadRef = useRef({});
  const lastAptsRef = useRef([]);
  const askedRef = useRef(false);

  // Demander la permission une fois, 5s après le chargement
  useEffect(() => {
    if (!user || askedRef.current) return;
    if (!("Notification" in window)) return;
    if (Notification.permission !== "default") return;

    askedRef.current = true;
    const timer = setTimeout(() => {
      requestPermission();
    }, 5000);
    return () => clearTimeout(timer);
  }, [user]);

  // Polling pour les messages non lus
  useEffect(() => {
    if (!user?.email || permission !== "granted") return;

    const checkMessages = async () => {
      try {
        const convs = await base44.entities.Conversation.list();
        const isPatient = user.profile_type === "patient";
        const userConvs = convs.filter(
          (c) => c.patient_email === user.email || c.specialist_email === user.email
        );

        for (const conv of userConvs) {
          const unread = isPatient ? conv.unread_count_patient : conv.unread_count_specialist;
          const prev = lastUnreadRef.current[conv.id] ?? 0;

          if (unread > prev && conv.last_message) {
            const sender = isPatient ? conv.specialist_name : conv.patient_name;
            sendNotification(
              language === "fr" ? "Nouveau message" : "New message",
              `${sender}: ${conv.last_message}`,
              { tag: `msg-${conv.id}`, url: "/#/Messages" }
            );
          }
          lastUnreadRef.current[conv.id] = unread;
        }
      } catch (_) {}
    };

    checkMessages();
    const interval = setInterval(checkMessages, NOTIFICATION_INTERVAL);
    return () => clearInterval(interval);
  }, [user, permission, language]);

  // Rappel RDV dans 1h
  useEffect(() => {
    if (!user?.email || permission !== "granted") return;

    const checkAppointments = async () => {
      try {
        const apts = await base44.entities.Appointment.list();
        const now = new Date();
        const inOneHour = new Date(now.getTime() + 60 * 60 * 1000);
        const in55Min = new Date(now.getTime() + 55 * 60 * 1000);

        const upcoming = apts.filter((a) => {
          if (a.status !== "confirmed") return false;
          if (a.patient_email !== user.email && a.specialist_email !== user.email) return false;
          const d = new Date(a.appointment_date);
          return d > in55Min && d <= inOneHour;
        });

        for (const apt of upcoming) {
          if (!lastAptsRef.current.includes(apt.id)) {
            lastAptsRef.current.push(apt.id);
            const other = user.profile_type === "patient" ? apt.specialist_name : apt.patient_name;
            sendNotification(
              language === "fr" ? "RDV dans 1 heure" : "Appointment in 1 hour",
              language === "fr"
                ? `Votre consultation avec ${other} commence bientôt`
                : `Your consultation with ${other} starts soon`,
              { tag: `apt-${apt.id}`, url: "/#/Appointments" }
            );
          }
        }
      } catch (_) {}
    };

    checkAppointments();
    const interval = setInterval(checkAppointments, 60000); // toutes les minutes
    return () => clearInterval(interval);
  }, [user, permission, language]);

  return null;
}