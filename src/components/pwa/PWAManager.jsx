import React, { useEffect } from "react";

/**
 * PWA Manager Component
 * Handles Service Worker registration and lifecycle
 */
export default function PWAManager() {
  useEffect(() => {
    // Only try to register service worker if available (don't require production mode)
    if ('serviceWorker' in navigator) {
      registerServiceWorker();
    } else {
      console.log('[PWA] Service Worker not supported in this browser');
    }
  }, []);

  const registerServiceWorker = async () => {
    try {
      // Check if service worker file exists first (also guards against transient 503s)
      const swCheck = await fetch('/service-worker.js', { method: 'HEAD' }).catch(() => null);

      if (!swCheck || !swCheck.ok) {
        console.log('[PWA] Service Worker file not available - PWA features disabled');
        return;
      }

      // Register service worker
      const registration = await navigator.serviceWorker.register('/service-worker.js', {
        scope: '/'
      });

      console.log('[PWA] Service Worker registered successfully:', registration.scope);

      // Check for updates on page load — wrapped to swallow transient 503s from the host
      registration.update().catch((e) => {
        console.log('[PWA] SW update check skipped:', e.message);
      });

      // Listen for new service worker
      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        
        if (newWorker) {
          console.log('[PWA] New Service Worker found');
          
          newWorker.addEventListener('statechange', () => {
            console.log('[PWA] Service Worker state:', newWorker.state);
            
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              console.log('[PWA] New content available, please refresh');
            }
          });
        }
      });

    } catch (error) {
      console.log('[PWA] Service Worker registration failed (this is normal if not deployed):', error.message);
    }
  };

  // Request notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      // Don't auto-request, let user trigger it
      console.log('[PWA] Notification permission not requested yet');
    }
  }, []);

  // Handle online/offline events + trigger background sync on reconnect
  useEffect(() => {
    const handleOnline = async () => {
      console.log('[PWA] Back online');
      if ('serviceWorker' in navigator && 'SyncManager' in window) {
        try {
          const reg = await navigator.serviceWorker.ready;
          await reg.sync.register('background-sync');
          console.log('[PWA] Background sync registered');
        } catch (e) {
          console.log('[PWA] Background sync registration failed:', e.message);
        }
      }
    };

    const handleOffline = () => {
      console.log('[PWA] Gone offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return null; // This component doesn't render anything
}