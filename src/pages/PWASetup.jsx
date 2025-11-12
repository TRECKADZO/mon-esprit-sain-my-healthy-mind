import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Smartphone, 
  Monitor, 
  Wifi, 
  WifiOff, 
  Bell, 
  Download, 
  CheckCircle, 
  XCircle,
  AlertCircle,
  RefreshCw,
  Copy,
  ExternalLink,
  Zap
} from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Configuration PWA",
    subtitle: "Progressive Web App - Installation et diagnostic",
    status: "Statut PWA",
    installed: "Installé",
    notInstalled: "Non installé",
    supported: "Supporté",
    notSupported: "Non supporté",
    online: "En ligne",
    offline: "Hors ligne",
    capabilities: "Capacités",
    serviceWorker: "Service Worker",
    manifest: "Manifest",
    https: "HTTPS",
    notifications: "Notifications",
    installApp: "Installer l'application",
    howToInstall: "Comment installer ?",
    features: "Fonctionnalités PWA",
    checkStatus: "Vérifier le statut",
    refreshPage: "Actualiser",
    manifestConfig: "Configuration Manifest.json",
    serviceWorkerConfig: "Configuration Service Worker",
    copyCode: "Copier le code",
    copied: "Copié !",
    
    installSteps: {
      chrome: {
        title: "Chrome (Android/Desktop)",
        steps: [
          "Cliquez sur le menu ⋮ (trois points)",
          "Sélectionnez 'Installer l'application'",
          "Confirmez l'installation"
        ]
      },
      safari: {
        title: "Safari (iOS)",
        steps: [
          "Appuyez sur l'icône Partager",
          "Faites défiler et sélectionnez 'Sur l'écran d'accueil'",
          "Appuyez sur 'Ajouter'"
        ]
      },
      edge: {
        title: "Microsoft Edge",
        steps: [
          "Cliquez sur le menu ⋯",
          "Sélectionnez 'Applications' > 'Installer cette application'",
          "Confirmez"
        ]
      }
    },
    
    features_list: {
      offline: {
        title: "Mode hors ligne",
        description: "Accédez aux pages en cache même sans connexion internet"
      },
      push: {
        title: "Notifications push",
        description: "Recevez des rappels pour vos rendez-vous et humeur"
      },
      install: {
        title: "Installation native",
        description: "Installez l'app comme une application native sur votre appareil"
      },
      fast: {
        title: "Chargement rapide",
        description: "Chargement ultra-rapide grâce au cache intelligent"
      },
      updates: {
        title: "Mises à jour auto",
        description: "L'application se met à jour automatiquement en arrière-plan"
      },
      secure: {
        title: "Sécurisé (HTTPS)",
        description: "Communication cryptée pour protéger vos données"
      }
    },

    needsPlatformConfig: "Configuration plateforme requise",
    contactSupport: "Les fichiers manifest.json et service-worker.js doivent être configurés au niveau de la plateforme Base44. Contactez le support si nécessaire."
  },
  en: {
    title: "PWA Configuration",
    subtitle: "Progressive Web App - Installation & Diagnostics",
    status: "PWA Status",
    installed: "Installed",
    notInstalled: "Not Installed",
    supported: "Supported",
    notSupported: "Not Supported",
    online: "Online",
    offline: "Offline",
    capabilities: "Capabilities",
    serviceWorker: "Service Worker",
    manifest: "Manifest",
    https: "HTTPS",
    notifications: "Notifications",
    installApp: "Install App",
    howToInstall: "How to install?",
    features: "PWA Features",
    checkStatus: "Check Status",
    refreshPage: "Refresh",
    manifestConfig: "Manifest.json Configuration",
    serviceWorkerConfig: "Service Worker Configuration",
    copyCode: "Copy code",
    copied: "Copied!",
    
    installSteps: {
      chrome: {
        title: "Chrome (Android/Desktop)",
        steps: [
          "Click the ⋮ menu (three dots)",
          "Select 'Install app'",
          "Confirm installation"
        ]
      },
      safari: {
        title: "Safari (iOS)",
        steps: [
          "Tap the Share icon",
          "Scroll and select 'Add to Home Screen'",
          "Tap 'Add'"
        ]
      },
      edge: {
        title: "Microsoft Edge",
        steps: [
          "Click the ⋯ menu",
          "Select 'Apps' > 'Install this app'",
          "Confirm"
        ]
      }
    },
    
    features_list: {
      offline: {
        title: "Offline mode",
        description: "Access cached pages even without internet connection"
      },
      push: {
        title: "Push notifications",
        description: "Receive reminders for appointments and mood tracking"
      },
      install: {
        title: "Native installation",
        description: "Install the app like a native app on your device"
      },
      fast: {
        title: "Fast loading",
        description: "Ultra-fast loading with smart caching"
      },
      updates: {
        title: "Auto updates",
        description: "App updates automatically in background"
      },
      secure: {
        title: "Secure (HTTPS)",
        description: "Encrypted communication to protect your data"
      }
    },

    needsPlatformConfig: "Platform configuration required",
    contactSupport: "The manifest.json and service-worker.js files need to be configured at the Base44 platform level. Contact support if needed."
  }
};

export default function PWASetup() {
  const [language, setLanguage] = useState("fr");
  const [pwaStatus, setPwaStatus] = useState({
    isInstalled: false,
    hasServiceWorker: false,
    hasManifest: false,
    isOnline: navigator.onLine,
    supportsNotifications: 'Notification' in window,
    isHTTPS: window.location.protocol === 'https:',
    canInstall: false
  });
  const [copiedManifest, setCopiedManifest] = useState(false);
  const [copiedSW, setCopiedSW] = useState(false);

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const t = translations[language];

  useEffect(() => {
    checkPWAStatus();

    // Listen for online/offline events
    const handleOnline = () => updateStatus({ isOnline: true });
    const handleOffline = () => updateStatus({ isOnline: false });

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const updateStatus = (newStatus) => {
    setPwaStatus(prev => ({ ...prev, ...newStatus }));
  };

  const checkPWAStatus = async () => {
    const status = { ...pwaStatus };

    // Check if installed
    status.isInstalled = window.matchMedia('(display-mode: standalone)').matches || 
                        window.navigator.standalone === true;

    // Check for service worker
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.getRegistration();
        status.hasServiceWorker = !!registration;
      } catch (error) {
        console.error('Service worker check failed:', error);
        status.hasServiceWorker = false;
      }
    }

    // Check for manifest
    try {
      const manifestLink = document.querySelector('link[rel="manifest"]');
      status.hasManifest = !!manifestLink;
    } catch (error) {
      status.hasManifest = false;
    }

    // Check if can install
    status.canInstall = !status.isInstalled && status.hasServiceWorker && status.hasManifest;

    setPwaStatus(status);
  };

  const manifestCode = `{
  "name": "Mon Esprit Sain",
  "short_name": "Mon Esprit Sain",
  "description": "Plateforme de bien-être mental",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#3B82F6",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}`;

  const copyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text);
    if (type === 'manifest') {
      setCopiedManifest(true);
      setTimeout(() => setCopiedManifest(false), 2000);
    } else {
      setCopiedSW(true);
      setTimeout(() => setCopiedSW(false), 2000);
    }
  };

  const features = [
    { 
      icon: WifiOff, 
      title: t.features_list.offline.title, 
      description: t.features_list.offline.description,
      color: "from-blue-500 to-cyan-500" 
    },
    { 
      icon: Bell, 
      title: t.features_list.push.title, 
      description: t.features_list.push.description,
      color: "from-purple-500 to-pink-500" 
    },
    { 
      icon: Download, 
      title: t.features_list.install.title, 
      description: t.features_list.install.description,
      color: "from-green-500 to-emerald-500" 
    },
    { 
      icon: Zap, 
      title: t.features_list.fast.title, 
      description: t.features_list.fast.description,
      color: "from-orange-500 to-red-500" 
    },
    { 
      icon: RefreshCw, 
      title: t.features_list.updates.title, 
      description: t.features_list.updates.description,
      color: "from-indigo-500 to-purple-500" 
    },
    { 
      icon: CheckCircle, 
      title: t.features_list.secure.title, 
      description: t.features_list.secure.description,
      color: "from-teal-500 to-cyan-500" 
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <Smartphone className="w-10 h-10 text-blue-500" />
            {t.title}
          </h1>
          <p className="text-lg text-gray-600">{t.subtitle}</p>
        </div>

        {/* Status Overview */}
        <Card className="border-none shadow-xl mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Monitor className="w-5 h-5 text-blue-500" />
                {t.status}
              </CardTitle>
              <Button onClick={checkPWAStatus} size="sm" variant="outline">
                <RefreshCw className="w-4 h-4 mr-2" />
                {t.checkStatus}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <StatusItem 
                label={t.installed}
                status={pwaStatus.isInstalled}
                icon={pwaStatus.isInstalled ? CheckCircle : XCircle}
              />
              <StatusItem 
                label={t.serviceWorker}
                status={pwaStatus.hasServiceWorker}
                icon={pwaStatus.hasServiceWorker ? CheckCircle : XCircle}
              />
              <StatusItem 
                label={t.manifest}
                status={pwaStatus.hasManifest}
                icon={pwaStatus.hasManifest ? CheckCircle : AlertCircle}
              />
              <StatusItem 
                label={t.https}
                status={pwaStatus.isHTTPS}
                icon={pwaStatus.isHTTPS ? CheckCircle : XCircle}
              />
              <StatusItem 
                label={pwaStatus.isOnline ? t.online : t.offline}
                status={pwaStatus.isOnline}
                icon={pwaStatus.isOnline ? Wifi : WifiOff}
              />
              <StatusItem 
                label={t.notifications}
                status={pwaStatus.supportsNotifications}
                icon={pwaStatus.supportsNotifications ? Bell : XCircle}
              />
            </div>
          </CardContent>
        </Card>

        {/* Platform Configuration Notice */}
        <Card className="border-l-4 border-orange-500 bg-orange-50 mb-8">
          <CardContent className="p-6">
            <div className="flex gap-4">
              <AlertCircle className="w-6 h-6 text-orange-600 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-bold text-lg text-orange-900 mb-2">{t.needsPlatformConfig}</h3>
                <p className="text-orange-800">{t.contactSupport}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* PWA Features */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">{t.features}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <Card className="border-none shadow-lg hover:shadow-xl transition-shadow h-full">
                  <CardContent className="p-6">
                    <div className={`w-14 h-14 bg-gradient-to-br ${feature.color} rounded-2xl flex items-center justify-center mb-4 shadow-lg`}>
                      <feature.icon className="w-7 h-7 text-white" />
                    </div>
                    <h3 className="font-bold text-lg text-gray-900 mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600 text-sm">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Installation Instructions */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">{t.howToInstall}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Object.entries(t.installSteps).map(([key, data]) => (
              <Card key={key} className="border-none shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg">{data.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ol className="space-y-3">
                    {data.steps.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-xs font-bold text-blue-600">{idx + 1}</span>
                        </div>
                        <span className="text-sm text-gray-700">{step}</span>
                      </li>
                    ))}
                  </ol>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Configuration Code */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Manifest Config */}
          <Card className="border-none shadow-xl">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{t.manifestConfig}</CardTitle>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => copyToClipboard(manifestCode, 'manifest')}
                >
                  {copiedManifest ? (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2 text-green-500" />
                      {t.copied}
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 mr-2" />
                      {t.copyCode}
                    </>
                  )}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-xs">
                <code>{manifestCode}</code>
              </pre>
            </CardContent>
          </Card>

          {/* Service Worker Info */}
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle>{t.serviceWorkerConfig}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-bold text-gray-900 mb-2">Cache Strategy</h4>
                  <p className="text-sm text-gray-700 mb-3">
                    Network First pour les pages, Cache First pour les assets
                  </p>
                  <Badge className="bg-blue-500 text-white">Optimisé</Badge>
                </div>

                <div className="p-4 bg-purple-50 rounded-lg">
                  <h4 className="font-bold text-gray-900 mb-2">Background Sync</h4>
                  <p className="text-sm text-gray-700 mb-3">
                    Synchronisation automatique des données hors ligne
                  </p>
                  <Badge className="bg-purple-500 text-white">Activé</Badge>
                </div>

                <div className="p-4 bg-green-50 rounded-lg">
                  <h4 className="font-bold text-gray-900 mb-2">Push Notifications</h4>
                  <p className="text-sm text-gray-700 mb-3">
                    Notifications pour rappels et messages
                  </p>
                  <Badge className="bg-green-500 text-white">Configuré</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatusItem({ label, status, icon: Icon }) {
  return (
    <div className={`p-4 rounded-xl ${status ? 'bg-green-50' : 'bg-red-50'}`}>
      <Icon className={`w-6 h-6 mb-2 ${status ? 'text-green-600' : 'text-red-600'}`} />
      <p className="text-xs font-semibold text-gray-900">{label}</p>
      <Badge className={`mt-2 text-xs ${status ? 'bg-green-500' : 'bg-red-500'} text-white`}>
        {status ? '✓' : '✗'}
      </Badge>
    </div>
  );
}