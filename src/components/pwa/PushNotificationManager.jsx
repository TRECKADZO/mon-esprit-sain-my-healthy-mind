import { useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import WebPushManager, { WebPushToggle, updateBadge, sendPushToUser } from "./WebPushManager";
import useUnreadConversations from "@/hooks/useUnreadConversations";

const APPOINTMENT_INTERVAL = 120000;

export function PushNotificationToggle({ language = "fr" }) {
  return <WebPushToggle language={language} />;
}

export default function PushNotificationManager({ user, language = "fr" }) {
  const lastUnreadRef = useRef({});
  const lastAptsRef = useRef([]);
  // Shared poll (45s) with Layout: one request for messages + badge for the whole app
  const { conversations } = useUnreadConversations(user);

  useEffect(() => {
    if (!user?.email) return;

    const isPatient = user.profile_type === "patient";
    let totalUnread = 0;

    for (const conv of conversations) {
      const unread = isPatient ? (conv.unread_count_patient || 0) : (conv.unread_count_specialist || 0);
      totalUnread += unread;
      const prev = lastUnreadRef.current[conv.id] ?? unread;

      if (unread > prev && conv.last_message) {
        const sender = isPatient ? conv.specialist_name : conv.patient_name;
        const title = language === "fr" ? "Nouveau message" : "New message";
        const message = `${sender}: ${conv.last_message}`;

        // Foreground notification (si permission accordée directement)
        if ("Notification" in window && Notification.permission === "granted") {
          try {
            new Notification(title, {
              body: message,
              icon: "/icon-192.png",
              tag: `msg-${conv.id}`,
              renotify: true
            });
          } catch (_) {}
        }
      }
      lastUnreadRef.current[conv.id] = unread;
    }

    updateBadge(totalUnread);
  }, [conversations, user?.email, user?.profile_type, language]);

  // Rappel RDV dans 1h
  useEffect(() => {
    if (!user?.email) return;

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
            const title = language === "fr" ? "RDV dans 1 heure" : "Appointment in 1 hour";
            const message = language === "fr"
              ? `Votre consultation avec ${other} commence bientôt`
              : `Your consultation with ${other} starts soon`;

            // Foreground
            if ("Notification" in window && Notification.permission === "granted") {
              try {
                new Notification(title, {
                  body: message,
                  icon: "/icon-192.png",
                  tag: `apt-${apt.id}`
                });
              } catch (_) {}
            }
          }
        }
      } catch (_) {}
    };

    checkAppointments();
    // Paused while the document is hidden (WebView background), resumed on visibilitychange
    const interval = setInterval(() => {
      if (document.hidden) return;
      checkAppointments();
    }, APPOINTMENT_INTERVAL);

    const onVisibility = () => {
      if (!document.hidden) checkAppointments();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [user?.email, user?.profile_type, language]);

  return <WebPushManager user={user} />;
}