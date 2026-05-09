import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Download, Smartphone, Chrome, Apple, Info, AlertCircle, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const translations = {
  fr: {
    install: "Installer l'app",
    installApp: "Installer Mon Esprit Sain",
    alreadyInstalled: "App installée",
    notSupported: "Installation non disponible",
    checkRequirements: "Vérifier les prérequis",
    requirements: {
      title: "Prérequis pour l'installation",
      https: "HTTPS activé",
      manifest: "Manifest configuré",
      serviceWorker: "Service Worker actif",
      icons: "Icônes disponibles"
    },
    browserInstructions: {
      title: "Instructions d'installation",
      chrome: "Chrome/Edge Desktop",
      chromeSteps: [
        "1. Cliquez sur l'icône ⋮ (menu)",
        "2. Sélectionnez 'Installer Mon Esprit Sain'",
        "3. Confirmez l'installation"
      ],
      chromeMobile: "Chrome/Edge Mobile",
      chromeMobileSteps: [
        "1. Appuyez sur ⋮ (menu)",
        "2. Sélectionnez 'Ajouter à l'écran d'accueil'",
        "3. Confirmez"
      ],
      safari: "Safari iOS",
      safariSteps: [
        "1. Appuyez sur l'icône Partager (carré avec flèche)",
        "2. Faites défiler et sélectionnez 'Sur l'écran d'accueil'",
        "3. Appuyez sur 'Ajouter'"
      ],
      firefox: "Firefox",
      firefoxSteps: [
        "1. Appuyez sur ⋮ (menu)",
        "2. Sélectionnez 'Installer'",
        "3. Confirmez l'installation"
      ]
    },
    close: "Fermer",
    tryInstall: "Essayer d'installer",
    installing: "Installation...",
    showInstructions: "Voir les instructions",
    cantInstall: "Impossible d'installer automatiquement",
    manualInstall: "Suivez les instructions ci-dessous pour installer manuellement"
  },
  en: {
    install: "Install app",
    installApp: "Install My Healthy Mind",
    alreadyInstalled: "App installed",
    notSupported: "Installation not available",
    checkRequirements: "Check requirements",
    requirements: {
      title: "Installation Requirements",
      https: "HTTPS enabled",
      manifest: "Manifest configured",
      serviceWorker: "Service Worker active",
      icons: "Icons available"
    },
    browserInstructions: {
      title: "Installation Instructions",
      chrome: "Chrome/Edge Desktop",
      chromeSteps: [
        "1. Click on ⋮ icon (menu)",
        "2. Select 'Install My Healthy Mind'",
        "3. Confirm installation"
      ],
      chromeMobile: "Chrome/Edge Mobile",
      chromeMobileSteps: [
        "1. Tap ⋮ (menu)",
        "2. Select 'Add to Home screen'",
        "3. Confirm"
      ],
      safari: "Safari iOS",
      safariSteps: [
        "1. Tap Share icon (square with arrow)",
        "2. Scroll and select 'Add to Home Screen'",
        "3. Tap 'Add'"
      ],
      firefox: "Firefox",
      firefoxSteps: [
        "1. Tap ⋮ (menu)",
        "2. Select 'Install'",
        "3. Confirm installation"
      ]
    },
    close: "Close",
    tryInstall: "Try to install",
    installing: "Installing...",
    showInstructions: "Show instructions",
    cantInstall: "Can't install automatically",
    manualInstall: "Follow instructions below to install manually"
  }
};

export default function PWAInstallButton({ language = "fr" }) {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isInstallable, setIsInstallable] = useState(false);
  const [showDialog, setShowDialog] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [browser, setBrowser] = useState('unknown');
  const [isIOS, setIsIOS] = useState(false);
  const [requirements, setRequirements] = useState({
    https: false,
    manifest: false,
    serviceWorker: false,
    icons: false
  });
  const t = translations[language];

  useEffect(() => {
    // Detect browser
    const userAgent = navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(userAgent)) {
      setBrowser('safari');
      setIsIOS(true);
    } else if (/chrome/.test(userAgent) && !/edge/.test(userAgent)) {
      setBrowser('chrome');
    } else if (/firefox/.test(userAgent)) {
      setBrowser('firefox');
    } else if (/edge/.test(userAgent)) {
      setBrowser('edge');
    }

    // Check if already installed
    const checkInstalled = () => {
      const isInStandalone = window.matchMedia('(display-mode: standalone)').matches || 
                            window.navigator.standalone === true;
      setIsInstalled(isInStandalone);
      return isInStandalone;
    };

    if (checkInstalled()) {
      return;
    }

    // Check requirements
    const checkRequirements = async () => {
      const reqs = {
        https: window.location.protocol === 'https:' || window.location.hostname === 'localhost',
        manifest: false,
        serviceWorker: false,
        icons: false
      };

      // Check manifest
      try {
        const response = await fetch('/manifest.json');
        if (response.ok) {
          const manifest = await response.json();
          reqs.manifest = !!manifest.name;
          reqs.icons = manifest.icons && manifest.icons.length > 0;
        }
      } catch (e) {
        console.log('[PWA Button] Manifest not available (normal in development)');
      }

      // Check service worker
      if ('serviceWorker' in navigator) {
        try {
          const registration = await navigator.serviceWorker.getRegistration();
          reqs.serviceWorker = !!registration;
        } catch (e) {
          console.log('[PWA Button] Service Worker not available');
        }
      }

      setRequirements(reqs);
      
      // On iOS or if deferred prompt exists, mark as installable
      setIsInstallable(isIOS || !!deferredPrompt);
    };

    checkRequirements();

    // Listen for beforeinstallprompt
    const handleBeforeInstallPrompt = (e) => {
      console.log('[PWA Button] beforeinstallprompt event fired!');
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
      console.log('[PWA Button] Deferred prompt saved and installable set to true');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    console.log('[PWA Button] beforeinstallprompt listener registered');

    // Listen for successful installation
    window.addEventListener('appinstalled', () => {
      console.log('[PWA Button] App installed successfully');
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowDialog(false);
    });

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstall = async () => {
    console.log('[PWA Button] Install clicked');
    console.log('[PWA Button] Deferred prompt:', !!deferredPrompt);
    console.log('[PWA Button] Is iOS:', isIOS);
    console.log('[PWA Button] Browser:', browser);
    console.log('[PWA Button] Installable:', isInstallable);

    setInstalling(true);

    // iOS or no deferred prompt - show instructions
    if (isIOS || !deferredPrompt) {
      console.log('[PWA Button] Showing manual instructions (iOS or no prompt)');
      setShowDialog(true);
      setInstalling(false);
      return;
    }

    // Try automatic installation
    try {
      console.log('[PWA Button] Showing install prompt...');
      const promptResult = await deferredPrompt.prompt();
      console.log('[PWA Button] Prompt result:', promptResult);
      
      const userChoice = await deferredPrompt.userChoice;
      console.log('[PWA Button] User choice:', userChoice);
      
      if (userChoice?.outcome === 'accepted') {
        console.log('[PWA Button] User accepted installation');
        setDeferredPrompt(null);
      } else {
        console.log('[PWA Button] User dismissed installation');
      }
    } catch (error) {
      console.error('[PWA Button] Installation error:', error);
      console.error('[PWA Button] Error stack:', error?.stack);
      // Show instructions as fallback
      setShowDialog(true);
    } finally {
      setInstalling(false);
    }
  };

  const getBrowserInstructions = () => {
    switch (browser) {
      case 'safari':
        return {
          title: t.browserInstructions.safari,
          steps: t.browserInstructions.safariSteps,
          icon: Apple
        };
      case 'firefox':
        return {
          title: t.browserInstructions.firefox,
          steps: t.browserInstructions.firefoxSteps,
          icon: Chrome
        };
      case 'chrome':
      case 'edge':
      default:
        return {
          title: /mobile|android/i.test(navigator.userAgent) 
            ? t.browserInstructions.chromeMobile 
            : t.browserInstructions.chrome,
          steps: /mobile|android/i.test(navigator.userAgent)
            ? t.browserInstructions.chromeMobileSteps
            : t.browserInstructions.chromeSteps,
          icon: Chrome
        };
    }
  };

  // Don't show if already installed
  if (isInstalled) {
    return (
      <Badge className="bg-green-100 text-green-800">
        <CheckCircle className="w-3 h-3 mr-1" />
        {t.alreadyInstalled}
      </Badge>
    );
  }

  const instructions = getBrowserInstructions();
  const Icon = instructions.icon;

  return (
    <>
      <Button
        onClick={handleInstall}
        disabled={installing}
        className="bg-gradient-to-r from-blue-500 to-purple-500 text-white"
        size="sm"
      >
        <Download className="w-4 h-4 mr-2" />
        {installing ? t.installing : t.install}
      </Button>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Download className="w-5 h-5 text-blue-500" />
              {t.installApp}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Requirements Check */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                <Info className="w-4 h-4 text-blue-500" />
                {t.requirements.title}
              </h4>
              <div className="space-y-2">
                {Object.entries(requirements).map(([key, value]) => (
                  <div key={key} className="flex items-center gap-2 text-sm">
                    {value ? (
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-red-500" />
                    )}
                    <span className={value ? 'text-gray-700' : 'text-red-600'}>
                      {t.requirements[key]}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Can't auto-install message */}
            {!deferredPrompt && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-sm text-yellow-800 font-medium mb-1">
                  {t.cantInstall}
                </p>
                <p className="text-xs text-yellow-700">
                  {t.manualInstall}
                </p>
              </div>
            )}

            {/* Browser-specific instructions */}
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <Icon className="w-5 h-5 text-blue-600" />
                <h4 className="font-semibold text-sm">{instructions.title}</h4>
              </div>
              <div className="space-y-2">
                {instructions.steps.map((step, index) => (
                  <div key={index} className="flex items-start gap-2 text-sm text-gray-700">
                    <span className="text-blue-600 font-bold">{step.split('.')[0]}.</span>
                    <span>{step.split('.').slice(1).join('.')}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Try install button (if available) */}
            {deferredPrompt && !isIOS && (
              <Button
                onClick={handleInstall}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white"
              >
                <Download className="w-4 h-4 mr-2" />
                {t.tryInstall}
              </Button>
            )}

            <Button
              onClick={() => setShowDialog(false)}
              variant="outline"
              className="w-full"
            >
              {t.close}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}