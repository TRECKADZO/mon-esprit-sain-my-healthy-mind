import React, { useEffect } from "react";

/**
 * PWA Manager Component
 * Handles Service Worker registration and lifecycle
 */
export default function PWAManager() {
  useEffect(() => {
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      registerServiceWorker();
    }
  }, []);

  const registerServiceWorker = async () => {
    try {
      // Register service worker
      const registration = await navigator.serviceWorker.register('/service-worker.js', {
        scope: '/'
      });

      console.log('[PWA] Service Worker registered successfully:', registration.scope);

      // Check for updates on page load
      registration.update();

      // Check for updates periodically (every 1 hour)
      setInterval(() => {
        registration.update();
      }, 60 * 60 * 1000);

      // Listen for new service worker
      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        
        if (newWorker) {
          console.log('[PWA] New Service Worker found');
          
          newWorker.addEventListener('statechange', () => {
            console.log('[PWA] Service Worker state:', newWorker.state);
            
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              console.log('[PWA] New content available, please refresh');
              
              // Show update notification (handled by PWAUpdateNotification component)
            }
          });
        }
      });

    } catch (error) {
      console.error('[PWA] Service Worker registration failed:', error);
    }
  };

  // Request notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      // Don't auto-request, let user trigger it
      console.log('[PWA] Notification permission not requested yet');
    }
  }, []);

  // Handle online/offline events
  useEffect(() => {
    const handleOnline = () => {
      console.log('[PWA] Back online');
      // Could trigger background sync here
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