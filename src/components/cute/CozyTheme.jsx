import React, { createContext, useContext, useState, useEffect } from "react";

const CozyThemeContext = createContext();

export function useCozyTheme() {
  const context = useContext(CozyThemeContext);
  if (!context) {
    throw new Error("useCozyTheme must be used within CozyThemeProvider");
  }
  return context;
}

export function CozyThemeProvider({ children }) {
  const [isCozy, setIsCozy] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('cozy-mode');
    if (saved === 'true') {
      setIsCozy(true);
      applyCozyTheme();
    }
  }, []);

  const applyCozyTheme = () => {
    document.documentElement.style.setProperty('--cozy-bg', '#2D1B3D');
    document.documentElement.style.setProperty('--cozy-card', '#3D2A4D');
    document.documentElement.style.setProperty('--cozy-text', '#F5E6FF');
    document.documentElement.style.setProperty('--cozy-accent', '#FF9ECD');
    document.documentElement.classList.add('cozy-mode');
  };

  const removeCozyTheme = () => {
    document.documentElement.classList.remove('cozy-mode');
  };

  const toggleCozy = () => {
    const newValue = !isCozy;
    setIsCozy(newValue);
    localStorage.setItem('cozy-mode', String(newValue));
    
    if (newValue) {
      applyCozyTheme();
    } else {
      removeCozyTheme();
    }
  };

  return (
    <CozyThemeContext.Provider value={{ isCozy, toggleCozy }}>
      {children}
    </CozyThemeContext.Provider>
  );
}

export function CozyToggle({ language = "fr" }) {
  const { isCozy, toggleCozy } = useCozyTheme();
  
  const labels = {
    fr: { on: "Mode Cozy 🌙", off: "Mode Cozy" },
    en: { on: "Cozy Mode 🌙", off: "Cozy Mode" }
  };

  return (
    <button
      onClick={toggleCozy}
      className={`
        px-4 py-2 rounded-full font-medium transition-all
        ${isCozy 
          ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg' 
          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
        }
      `}
    >
      {isCozy ? labels[language].on : labels[language].off}
    </button>
  );
}