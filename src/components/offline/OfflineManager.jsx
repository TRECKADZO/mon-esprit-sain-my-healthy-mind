/**
 * OfflineManager — composant racine unique qui gère :
 * - Détection online/offline
 * - Bannière de statut
 * - Sync automatique au retour de la connexion
 * - Toast de confirmation
 */
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { useNetworkStatus } from './useNetworkStatus';
import { dbManager, STORES } from './useIndexedDB';
import { motion, AnimatePresence } from 'framer-motion';
import { Wifi, WifiOff, RefreshCw, CheckCircle, AlertCircle, CloudOff } from 'lucide-react';

const T = {
  fr: {
    offline: 'Hors ligne — données mises en cache',
    syncing: 'Synchronisation en cours…',
    synced: 'Synchronisé !',
    syncError: 'Erreur de sync',
    pending: (n) => `${n} modification${n > 1 ? 's' : ''} en attente`,
    backOnline: 'Connexion rétablie',
  },
  en: {
    offline: 'Offline — data cached locally',
    syncing: 'Syncing…',
    synced: 'Synced!',
    syncError: 'Sync error',
    pending: (n) => `${n} pending change${n > 1 ? 's' : ''}`,
    backOnline: 'Back online',
  },
};

async function flushQueue() {
  const stores = [
    { store: STORES.moodEntries, entity: base44.entities.MoodEntry },
    { store: STORES.assessments, entity: base44.entities.WellnessAssessment },
    { store: STORES.goals, entity: base44.entities.MentalHealthGoal },
  ];

  let total = 0;
  for (const { store, entity } of stores) {
    const items = await dbManager.getUnsyncedItems(store).catch(() => []);
    for (const item of items) {
      const { id, synced, created_date, ...data } = item;
      await entity.create(data).catch(() => null);
      await dbManager.update(store, { ...item, synced: true }).catch(() => null);
      total++;
    }
  }
  return total;
}

async function getPendingCount() {
  const stores = [STORES.moodEntries, STORES.assessments, STORES.goals];
  let total = 0;
  for (const store of stores) {
    const items = await dbManager.getUnsyncedItems(store).catch(() => []);
    total += items.length;
  }
  return total;
}

export default function OfflineManager({ language = 'fr' }) {
  const { isOnline } = useNetworkStatus();
  const t = T[language] || T.fr;
  const [status, setStatus] = useState('idle'); // idle | syncing | synced | error
  const [pendingCount, setPendingCount] = useState(0);
  const wasOfflineRef = useRef(false);
  const isMounted = useRef(true);

  useEffect(() => () => { isMounted.current = false; }, []);

  // Poll pending count
  useEffect(() => {
    const tick = async () => {
      const n = await getPendingCount();
      if (isMounted.current) setPendingCount(n);
    };
    tick();
    const iv = setInterval(tick, 8000);
    return () => clearInterval(iv);
  }, []);

  // Sync automatique au retour de la connexion
  useEffect(() => {
    if (!isOnline) {
      wasOfflineRef.current = true;
      return;
    }

    if (wasOfflineRef.current) {
      wasOfflineRef.current = false;
      doSync();
    }
  }, [isOnline]);

  // Sync si items en attente au chargement
  useEffect(() => {
    if (isOnline && pendingCount > 0 && status === 'idle') {
      doSync();
    }
  }, [pendingCount]);

  const doSync = useCallback(async () => {
    if (status === 'syncing') return;
    setStatus('syncing');
    try {
      await flushQueue();
      const n = await getPendingCount();
      if (isMounted.current) {
        setPendingCount(n);
        setStatus('synced');
        setTimeout(() => isMounted.current && setStatus('idle'), 3000);
      }
    } catch (e) {
      if (isMounted.current) {
        setStatus('error');
        setTimeout(() => isMounted.current && setStatus('idle'), 4000);
      }
    }
  }, [status]);

  // Register SW background-sync listener
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    const handler = (event) => {
      if (event.data?.type === 'SYNC_REQUEST') doSync();
    };
    navigator.serviceWorker.addEventListener('message', handler);
    return () => navigator.serviceWorker.removeEventListener('message', handler);
  }, [doSync]);

  // ——— Rendu ———
  const showBanner =
    !isOnline ||
    status === 'syncing' ||
    status === 'synced' ||
    status === 'error' ||
    (isOnline && pendingCount > 0 && status === 'idle');

  if (!showBanner) return null;

  const bg =
    !isOnline ? 'bg-red-500' :
    status === 'syncing' ? 'bg-blue-500' :
    status === 'synced' ? 'bg-green-500' :
    status === 'error' ? 'bg-red-600' :
    'bg-orange-500';

  const Icon =
    !isOnline ? WifiOff :
    status === 'syncing' ? RefreshCw :
    status === 'synced' ? CheckCircle :
    status === 'error' ? AlertCircle :
    CloudOff;

  const label =
    !isOnline ? t.offline :
    status === 'syncing' ? t.syncing :
    status === 'synced' ? t.synced :
    status === 'error' ? t.syncError :
    t.pending(pendingCount);

  return (
    <AnimatePresence>
      <motion.div
        key="offline-banner"
        initial={{ opacity: 0, y: -40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -40 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className={`fixed top-0 left-0 right-0 z-[100] ${bg} text-white flex items-center justify-center gap-2 py-2 px-4 text-sm font-medium shadow-lg`}
      >
        <Icon className={`w-4 h-4 flex-shrink-0 ${status === 'syncing' ? 'animate-spin' : ''}`} />
        <span>{label}</span>
        {isOnline && pendingCount > 0 && status === 'idle' && (
          <button
            onClick={doSync}
            className="ml-2 underline text-white/90 hover:text-white text-xs"
          >
            {language === 'fr' ? 'Sync maintenant' : 'Sync now'}
          </button>
        )}
      </motion.div>
    </AnimatePresence>
  );
}