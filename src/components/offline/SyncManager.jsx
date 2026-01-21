import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { dbManager, STORES } from './useIndexedDB';
import { useNetworkStatus } from './useNetworkStatus';
import { motion, AnimatePresence } from 'framer-motion';
import { Cloud, CloudOff, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

const translations = {
  fr: {
    syncing: "Synchronisation...",
    syncComplete: "Synchronisé",
    offline: "Hors ligne",
    online: "En ligne",
    pendingChanges: "modifications en attente",
    syncNow: "Synchroniser",
    syncError: "Erreur de synchronisation",
    slowConnection: "Connexion lente"
  },
  en: {
    syncing: "Syncing...",
    syncComplete: "Synced",
    offline: "Offline",
    online: "Online",
    pendingChanges: "pending changes",
    syncNow: "Sync now",
    syncError: "Sync error",
    slowConnection: "Slow connection"
  }
};

export default function SyncManager({ language = 'fr' }) {
  const { isOnline, isSlowConnection } = useNetworkStatus();
  const [isSyncing, setIsSyncing] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [lastSyncTime, setLastSyncTime] = useState(null);
  const [syncError, setSyncError] = useState(null);
  const t = translations[language];

  useEffect(() => {
    updatePendingCount();
    const interval = setInterval(updatePendingCount, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (isOnline && pendingCount > 0 && !isSyncing) {
      syncData();
    }
  }, [isOnline, pendingCount]);

  const updatePendingCount = async () => {
    try {
      const moodEntries = await dbManager.getUnsyncedItems(STORES.moodEntries);
      const assessments = await dbManager.getUnsyncedItems(STORES.assessments);
      const goals = await dbManager.getUnsyncedItems(STORES.goals);
      const notes = await dbManager.getUnsyncedItems(STORES.notes);
      
      setPendingCount(
        moodEntries.length + 
        assessments.length + 
        goals.length + 
        notes.length
      );
    } catch (error) {
      console.error('Error counting pending items:', error);
      setPendingCount(0);
    }
  };

  const syncData = async () => {
    if (isSyncing || !isOnline) return;

    setIsSyncing(true);
    setSyncError(null);

    try {
      // Vérifier si dbManager est disponible
      if (!dbManager || typeof dbManager.getUnsyncedItems !== 'function') {
        console.warn('IndexedDB not available, skipping sync');
        setPendingCount(0);
        setIsSyncing(false);
        return;
      }
      // Sync Mood Entries
      const moodEntries = await dbManager.getUnsyncedItems(STORES.moodEntries);
      for (const entry of moodEntries) {
        try {
          const { id, synced, created_date, ...data } = entry;
          await base44.entities.MoodEntry.create(data);
          await dbManager.update(STORES.moodEntries, { ...entry, synced: true });
        } catch (error) {
          console.error('Error syncing mood entry:', error);
        }
      }

      // Sync Assessments
      const assessments = await dbManager.getUnsyncedItems(STORES.assessments);
      for (const assessment of assessments) {
        try {
          const { id, synced, created_date, ...data } = assessment;
          await base44.entities.WellnessAssessment.create(data);
          await dbManager.update(STORES.assessments, { ...assessment, synced: true });
        } catch (error) {
          console.error('Error syncing assessment:', error);
        }
      }

      // Sync Goals
      const goals = await dbManager.getUnsyncedItems(STORES.goals);
      for (const goal of goals) {
        try {
          const { id, synced, created_date, ...data } = goal;
          await base44.entities.MentalHealthGoal.create(data);
          await dbManager.update(STORES.goals, { ...goal, synced: true });
        } catch (error) {
          console.error('Error syncing goal:', error);
        }
      }

      setLastSyncTime(new Date());
      await updatePendingCount();
    } catch (error) {
      console.error('Sync error:', error);
      setSyncError(error.message);
    } finally {
      setIsSyncing(false);
    }
  };

  if (!isOnline && pendingCount === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="fixed top-16 left-1/2 transform -translate-x-1/2 z-50 bg-orange-500 text-white px-4 py-2 rounded-full shadow-lg flex items-center gap-2"
      >
        <CloudOff className="w-4 h-4" />
        <span className="text-sm font-medium">{t.offline}</span>
      </motion.div>
    );
  }

  if (isSlowConnection && isOnline) {
    return (
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="fixed top-16 left-1/2 transform -translate-x-1/2 z-50 bg-yellow-500 text-white px-4 py-2 rounded-full shadow-lg flex items-center gap-2"
      >
        <AlertCircle className="w-4 h-4" />
        <span className="text-sm font-medium">{t.slowConnection}</span>
      </motion.div>
    );
  }

  if (pendingCount === 0 && !isSyncing) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="fixed top-16 left-1/2 transform -translate-x-1/2 z-50"
      >
        <div className={`px-4 py-2 rounded-full shadow-lg flex items-center gap-2 ${
          syncError ? 'bg-red-500' :
          isSyncing ? 'bg-blue-500' : 
          'bg-green-500'
        } text-white`}>
          {syncError ? (
            <>
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm font-medium">{t.syncError}</span>
              <Button
                size="sm"
                variant="ghost"
                onClick={syncData}
                className="h-6 px-2 text-white hover:bg-white/20"
              >
                <RefreshCw className="w-3 h-3" />
              </Button>
            </>
          ) : isSyncing ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span className="text-sm font-medium">{t.syncing}</span>
            </>
          ) : (
            <>
              <Cloud className="w-4 h-4" />
              <span className="text-sm font-medium">
                {pendingCount} {t.pendingChanges}
              </span>
              {isOnline && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={syncData}
                  className="h-6 px-2 text-white hover:bg-white/20"
                >
                  {t.syncNow}
                </Button>
              )}
            </>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}