/**
 * OfflineManager
 * - Bannière visuelle quand offline / reconnexion
 * - Sync automatique des données IndexedDB au retour de la connexion
 * - Refetch automatique de React Query au retour en ligne
 */
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { useNetworkStatus } from './useNetworkStatus';
import { dbManager, STORES } from './useIndexedDB';
import { useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { WifiOff, RefreshCw, CheckCircle, AlertCircle, Wifi } from 'lucide-react';

const T = {
  fr: {
    offline: 'Hors ligne — consultation en mode cache',
    syncing: 'Synchronisation en cours…',
    synced: 'Synchronisé avec succès !',
    syncError: 'Erreur de synchronisation',
    backOnline: 'Connexion rétablie',
    pending: (n) => `${n} donnée${n > 1 ? 's' : ''} en attente de sync`,
    syncNow: 'Sync maintenant',
  },
  en: {
    offline: 'Offline — browsing cached data',
    syncing: 'Syncing…',
    synced: 'Synced successfully!',
    syncError: 'Sync error',
    backOnline: 'Back online',
    pending: (n) => `${n} item${n > 1 ? 's' : ''} pending sync`,
    syncNow: 'Sync now',
  },
};

async function flushPendingData() {
  const jobs = [
    { store: STORES.moodEntries, entity: base44.entities.MoodEntry },
    { store: STORES.assessments, entity: base44.entities.WellnessAssessment },
    { store: STORES.goals, entity: base44.entities.MentalHealthGoal },
  ];

  let synced = 0;
  for (const { store, entity } of jobs) {
    const items = await dbManager.getUnsyncedItems(store).catch(() => []);
    for (const item of items) {
      try {
        const { id, synced: _s, created_date, ...data } = item;
        await entity.create(data);
        await dbManager.update(store, { ...item, synced: true });
        synced++;
      } catch (_) {}
    }
  }
  return synced;
}

async function countPending() {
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
  const queryClient = useQueryClient();
  const t = T[language] || T.fr;

  const [status, setStatus] = useState('idle'); // idle | syncing | synced | error | back_online
  const [pending, setPending] = useState(0);
  const prevOnlineRef = useRef(isOnline);
  const isMounted = useRef(true);
  const syncingRef = useRef(false);

  useEffect(() => () => { isMounted.current = false; }, []);

  // Compter les items en attente
  useEffect(() => {
    const tick = async () => {
      const n = await countPending();
      if (isMounted.current) setPending(n);
    };
    tick();
    const iv = setInterval(tick, 10000);
    return () => clearInterval(iv);
  }, []);

  const doSync = useCallback(async () => {
    if (syncingRef.current || !navigator.onLine) return;
    syncingRef.current = true;
    if (isMounted.current) setStatus('syncing');

    try {
      await flushPendingData();
      // Invalider tous les caches React Query pour refetch les données fraîches
      await queryClient.invalidateQueries();
      const n = await countPending();
      if (isMounted.current) {
        setPending(n);
        setStatus('synced');
        setTimeout(() => isMounted.current && setStatus('idle'), 3000);
      }
    } catch (_) {
      if (isMounted.current) {
        setStatus('error');
        setTimeout(() => isMounted.current && setStatus('idle'), 4000);
      }
    } finally {
      syncingRef.current = false;
    }
  }, [queryClient]);

  // Réagir aux changements online/offline
  useEffect(() => {
    const wasOnline = prevOnlineRef.current;
    prevOnlineRef.current = isOnline;

    if (isOnline && !wasOnline) {
      // Vient de se reconnecter
      setStatus('back_online');
      setTimeout(() => {
        if (isMounted.current) doSync();
      }, 800);
    } else if (!isOnline) {
      setStatus('idle');
    }
  }, [isOnline, doSync]);

  // Sync au chargement si des données sont en attente
  useEffect(() => {
    if (isOnline && pending > 0 && status === 'idle') {
      doSync();
    }
  }, [pending]);

  // ——— Calcul du rendu ———
  const visible =
    !isOnline ||
    status === 'back_online' ||
    status === 'syncing' ||
    status === 'synced' ||
    status === 'error' ||
    (isOnline && pending > 0 && status === 'idle');

  if (!visible) return null;

  const config = !isOnline
    ? { bg: 'bg-red-500', Icon: WifiOff, label: t.offline, spin: false }
    : status === 'back_online'
    ? { bg: 'bg-blue-500', Icon: Wifi, label: t.backOnline, spin: false }
    : status === 'syncing'
    ? { bg: 'bg-blue-500', Icon: RefreshCw, label: t.syncing, spin: true }
    : status === 'synced'
    ? { bg: 'bg-green-500', Icon: CheckCircle, label: t.synced, spin: false }
    : status === 'error'
    ? { bg: 'bg-red-600', Icon: AlertCircle, label: t.syncError, spin: false }
    : { bg: 'bg-orange-500', Icon: RefreshCw, label: t.pending(pending), spin: false };

  return (
    <AnimatePresence>
      <motion.div
        key="offline-banner"
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -50, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 400, damping: 35 }}
        className={`fixed top-0 left-0 right-0 z-[200] ${config.bg} text-white flex items-center justify-center gap-2 py-2 px-4 text-sm font-semibold shadow-md`}
      >
        <config.Icon className={`w-4 h-4 flex-shrink-0 ${config.spin ? 'animate-spin' : ''}`} />
        <span>{config.label}</span>
        {isOnline && pending > 0 && status === 'idle' && (
          <button
            onClick={doSync}
            className="ml-2 bg-white/20 hover:bg-white/30 px-2 py-0.5 rounded text-xs transition-colors"
          >
            {t.syncNow}
          </button>
        )}
      </motion.div>
    </AnimatePresence>
  );
}