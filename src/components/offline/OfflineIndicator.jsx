import React from 'react';
import { useNetworkStatus } from './useNetworkStatus';
import { motion, AnimatePresence } from 'framer-motion';
import { Wifi, WifiOff, Signal } from 'lucide-react';

const translations = {
  fr: {
    online: "En ligne",
    offline: "Mode hors ligne",
    slow: "Connexion lente",
    fast: "Connexion rapide",
    offlineMessage: "Vos modifications seront synchronisées au retour de la connexion"
  },
  en: {
    online: "Online",
    offline: "Offline mode",
    slow: "Slow connection",
    fast: "Fast connection",
    offlineMessage: "Your changes will be synced when connection returns"
  }
};

export default function OfflineIndicator({ language = 'fr', showAlways = false }) {
  const { isOnline, effectiveType, isSlowConnection } = useNetworkStatus();
  const t = translations[language];

  if (isOnline && !showAlways && !isSlowConnection) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="fixed bottom-20 md:bottom-6 right-4 z-40"
      >
        <div className={`px-3 py-2 rounded-lg shadow-lg flex items-center gap-2 ${
          !isOnline ? 'bg-red-500 text-white' :
          isSlowConnection ? 'bg-yellow-500 text-white' :
          'bg-green-500 text-white'
        }`}>
          {!isOnline ? (
            <>
              <WifiOff className="w-4 h-4" />
              <div className="flex flex-col">
                <span className="text-xs font-bold">{t.offline}</span>
                <span className="text-[10px] opacity-90">{t.offlineMessage}</span>
              </div>
            </>
          ) : isSlowConnection ? (
            <>
              <Signal className="w-4 h-4" />
              <span className="text-xs font-bold">{t.slow}</span>
            </>
          ) : (
            <>
              <Wifi className="w-4 h-4" />
              <span className="text-xs font-bold">{t.online}</span>
            </>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}