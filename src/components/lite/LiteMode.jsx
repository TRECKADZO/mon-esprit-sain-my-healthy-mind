import React, { createContext, useContext, useState, useEffect } from "react";

const LiteModeContext = createContext({ isLiteMode: false, setLiteMode: () => {} });

export function useLiteMode() {
  return useContext(LiteModeContext);
}

export function LiteModeProvider({ children }) {
  const [isLiteMode, setLiteMode] = useState(() => {
    const saved = localStorage.getItem('liteMode');
    if (saved !== null) return saved === 'true';
    
    // Auto-detect slow connection
    if (navigator.connection) {
      const { effectiveType, saveData } = navigator.connection;
      return saveData || ['slow-2g', '2g', '3g'].includes(effectiveType);
    }
    return false;
  });

  useEffect(() => {
    localStorage.setItem('liteMode', isLiteMode.toString());
  }, [isLiteMode]);

  // Listen for connection changes
  useEffect(() => {
    const updateConnectionStatus = () => {
      if (navigator.connection) {
        const { effectiveType, saveData } = navigator.connection;
        if (saveData || effectiveType === 'slow-2g' || effectiveType === '2g') {
          setLiteMode(true);
        }
      }
    };

    navigator.connection?.addEventListener('change', updateConnectionStatus);
    return () => navigator.connection?.removeEventListener('change', updateConnectionStatus);
  }, []);

  return (
    <LiteModeContext.Provider value={{ isLiteMode, setLiteMode }}>
      {children}
    </LiteModeContext.Provider>
  );
}

// Toggle button component
export function LiteModeToggle({ language = 'fr' }) {
  const { isLiteMode, setLiteMode } = useLiteMode();
  
  const t = {
    fr: { lite: 'Mode Léger', full: 'Mode Complet', on: 'Activé', off: 'Désactivé' },
    en: { lite: 'Lite Mode', full: 'Full Mode', on: 'On', off: 'Off' }
  }[language];

  return (
    <button
      onClick={() => setLiteMode(!isLiteMode)}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
        isLiteMode 
          ? 'bg-green-100 text-green-700' 
          : 'bg-gray-100 text-gray-600'
      }`}
    >
      <span className={`w-2 h-2 rounded-full ${isLiteMode ? 'bg-green-500' : 'bg-gray-400'}`} />
      {isLiteMode ? t.lite : t.full}
    </button>
  );
}