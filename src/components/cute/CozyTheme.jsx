import React, { createContext, useContext, useState, useEffect } from "react";

const CozyThemeContext = createContext({ isCozy: false, setCozy: () => {} });

export function useCozyTheme() {
  return useContext(CozyThemeContext);
}

export function CozyThemeProvider({ children }) {
  const [isCozy, setCozy] = useState(() => {
    const saved = localStorage.getItem('cozy-mode');
    if (saved !== null) return saved === 'true';
    return false;
  });

  useEffect(() => {
    localStorage.setItem('cozy-mode', isCozy.toString());
    
    if (isCozy) {
      document.documentElement.classList.add('cozy-mode');
    } else {
      document.documentElement.classList.remove('cozy-mode');
    }
  }, [isCozy]);

  return (
    <CozyThemeContext.Provider value={{ isCozy, setCozy }}>
      {children}
    </CozyThemeContext.Provider>
  );
}

export function CozyToggle({ language = "fr" }) {
  const { isCozy, setCozy } = useCozyTheme();
  
  const t = {
    fr: { cozy: 'Mode Cozy', on: 'Activé', off: 'Désactivé' },
    en: { cozy: 'Cozy Mode', on: 'Enabled', off: 'Disabled' }
  }[language];

  return (
    <button
      onClick={() => setCozy(!isCozy)}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
        isCozy 
          ? 'bg-purple-100 text-purple-700' 
          : 'bg-gray-100 text-gray-600'
      }`}
    >
      <span className={`w-2 h-2 rounded-full ${isCozy ? 'bg-purple-500' : 'bg-gray-400'}`} />
      {isCozy ? `${t.cozy} · ${t.on}` : `${t.cozy} · ${t.off}`}
    </button>
  );
}