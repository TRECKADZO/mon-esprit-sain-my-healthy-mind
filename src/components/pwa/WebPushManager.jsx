import React, { useState, useEffect, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { Bell, BellOff, BellRing } from 'lucide-react';
import { Button } from '@/components/ui/button';

const VAPID_PUBLIC_KEY = 'BKVI2Ac4t2RD5olr-CYzk0jWm3wricOvtEHgeDbEXmC7QfPpP77o74pAviIlQFoQOCR6RhKLd-wf66hVmaVe4EU';
const FCM_SENDER_ID = '888572984701';

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

// Register Firebase SW and subscribe to push
async function subscribeToPush() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    throw new Error('Push non supporté sur ce navigateur');
  }

  // Register Firebase SW
  const reg = await navigator.serviceWorker.register('/sw.js');
  await navigator.serviceWorker.ready;

  // Request permission
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') throw new Error('Permission refusée');

  // Subscribe with Firebase VAPID key
  const subscription = await reg.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
  });

  // Save to backend
  await base44.functions.invoke('savePushSubscription', { subscription: subscription.toJSON() });

  return subscription;
}

// Update badge count
export function updateBadge(count) {
  // Via Badge API directly
  if ('setAppBadge' in navigator) {
    if (count > 0) {
      navigator.setAppBadge(count).catch(() => {});
    } else {
      navigator.clearAppBadge().catch(() => {});
    }
  }
  // Also update via SW for background
  if (navigator.serviceWorker?.controller) {
    navigator.serviceWorker.controller.postMessage({ type: 'UPDATE_BADGE', count });
  }
}

// Send push notification to a user
export async function sendPushToUser({ target_email, title, message, url, badge_count }) {
  try {
    await base44.functions.invoke('sendWebPush', { target_email, title, message, url, badge_count });
  } catch (e) {
    console.warn('Push failed:', e);
  }
}

// Hook to use push notifications
export function useWebPush() {
  const [status, setStatus] = useState('loading'); // loading | unsupported | denied | granted | subscribed
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkStatus();
  }, []);

  const checkStatus = async () => {
    if (!('Notification' in window) || !('serviceWorker' in navigator)) {
      setStatus('unsupported');
      return;
    }
    const perm = Notification.permission;
    if (perm === 'denied') { setStatus('denied'); return; }
    if (perm === 'granted') {
      // Check if actually subscribed
      try {
        const reg = await navigator.serviceWorker.getRegistration('/sw.js');
        if (reg) {
          const sub = await reg.pushManager.getSubscription();
          setStatus(sub ? 'subscribed' : 'granted');
        } else {
          setStatus('granted');
        }
      } catch {
        setStatus('granted');
      }
    } else {
      setStatus('default');
    }
  };

  const subscribe = useCallback(async () => {
    setLoading(true);
    try {
      await subscribeToPush();
      setStatus('subscribed');
    } catch (e) {
      console.error('Subscribe error:', e);
      if (Notification.permission === 'denied') setStatus('denied');
    }
    setLoading(false);
  }, []);

  const unsubscribe = useCallback(async () => {
    setLoading(true);
    try {
      const reg = await navigator.serviceWorker.getRegistration('/sw.js');
      if (reg) {
        const sub = await reg.pushManager.getSubscription();
        if (sub) await sub.unsubscribe();
      }
      setStatus('default');
    } catch (e) {
      console.error('Unsubscribe error:', e);
    }
    setLoading(false);
  }, []);

  return { status, loading, subscribe, unsubscribe };
}

// Toggle button component
export function WebPushToggle({ language = 'fr' }) {
  const { status, loading, subscribe, unsubscribe } = useWebPush();

  const labels = {
    fr: {
      subscribed: 'Notifs activées',
      default: 'Activer notifs',
      denied: 'Notifs bloquées',
      unsupported: 'Non supporté',
      loading: '...'
    },
    en: {
      subscribed: 'Notifications on',
      default: 'Enable notifs',
      denied: 'Notifs blocked',
      unsupported: 'Not supported',
      loading: '...'
    }
  };

  const t = labels[language] || labels.fr;

  if (status === 'unsupported') return null;

  const isSubscribed = status === 'subscribed';
  const isBlocked = status === 'denied';

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={isSubscribed ? unsubscribe : subscribe}
      disabled={loading || isBlocked}
      className={`w-full justify-start gap-2 text-sm ${isSubscribed ? 'border-green-300 text-green-700 bg-green-50' : ''} ${isBlocked ? 'opacity-50' : ''}`}
    >
      {isSubscribed ? (
        <BellRing className="w-4 h-4 text-green-600" />
      ) : isBlocked ? (
        <BellOff className="w-4 h-4 text-red-400" />
      ) : (
        <Bell className="w-4 h-4" />
      )}
      {loading ? t.loading : isSubscribed ? t.subscribed : isBlocked ? t.denied : t.default}
    </Button>
  );
}

// Background manager: auto-update badge on unread messages
export default function WebPushManager({ user }) {
  useEffect(() => {
    if (!user?.email) return;

    const updateBadgeFromMessages = async () => {
      try {
        const conversations = await base44.entities.Conversation.list();
        const isPatient = user.profile_type === 'patient';
        const total = conversations
          .filter(c => c.patient_email === user.email || c.specialist_email === user.email)
          .reduce((sum, c) => sum + (isPatient ? (c.unread_count_patient || 0) : (c.unread_count_specialist || 0)), 0);

        updateBadge(total);
      } catch (e) {
        // silent
      }
    };

    updateBadgeFromMessages();
    const interval = setInterval(updateBadgeFromMessages, 30000);
    return () => clearInterval(interval);
  }, [user?.email]);

  return null;
}