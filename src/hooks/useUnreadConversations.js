import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

/**
 * Single shared conversation poll used by both the navigation badge (Layout)
 * and the push notification manager. One request every 45s for the whole app,
 * instead of one request every 10s per component.
 */
const POLL_INTERVAL = 45000;

let cache = { conversations: [], fetchedAt: 0 };
const listeners = new Set();
let timer = null;
let inFlight = false;

async function fetchConversations() {
  if (inFlight) return;
  inFlight = true;
  try {
    const conversations = await base44.entities.Conversation.list();
    cache = { conversations: Array.isArray(conversations) ? conversations : [], fetchedAt: Date.now() };
    listeners.forEach((listener) => listener(cache));
  } catch {
    /* silent: polling must never break the UI */
  } finally {
    inFlight = false;
  }
}

let visibilityBound = false;

function handleVisibility() {
  if (document.hidden || !listeners.size) return;
  fetchConversations();
}

function ensureTimer() {
  if (!visibilityBound && typeof document !== "undefined") {
    document.addEventListener("visibilitychange", handleVisibility);
    visibilityBound = true;
  }
  if (timer) return;
  // Paused while the document is hidden, refreshed as soon as it is visible again
  timer = setInterval(() => {
    if (document.hidden) return;
    fetchConversations();
  }, POLL_INTERVAL);
}

function stopTimer() {
  if (!timer) return;
  clearInterval(timer);
  timer = null;
}

export default function useUnreadConversations(user) {
  const [snapshot, setSnapshot] = useState(cache);

  useEffect(() => {
    if (!user?.email) return;

    const listener = (next) => setSnapshot({ ...next });
    listeners.add(listener);

    if (cache.fetchedAt) {
      listener(cache);
    } else {
      fetchConversations();
    }
    ensureTimer();

    return () => {
      listeners.delete(listener);
      if (!listeners.size) stopTimer();
    };
  }, [user?.email]);

  const email = user?.email;
  const isPatient = user?.profile_type === "patient";

  const conversations = email
    ? (snapshot.conversations || []).filter(
        (c) => c.patient_email === email || c.specialist_email === email
      )
    : [];

  const totalUnread = conversations.reduce(
    (sum, conv) => sum + (isPatient ? conv.unread_count_patient || 0 : conv.unread_count_specialist || 0),
    0
  );

  return { conversations, totalUnread };
}