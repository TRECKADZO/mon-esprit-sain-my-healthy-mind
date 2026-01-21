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
    setIsCozy(saved === 'true');
  }, []);

  useEffect(() => {
    if (isCozy) {
      document.documentElement.classList.add('cozy-mode');
      document.body.style.background = '#2D1B3D';
      document.body.style.color = '#F5E6FF';
    } else {
      document.documentElement.classList.remove('cozy-mode');
      document.body.style.background = '';
      document.body.style.color = '';
    }
  }, [isCozy]);

  const toggleCozy = () => {
    const newValue = !isCozy;
    setIsCozy(newValue);
    localStorage.setItem('cozy-mode', String(newValue));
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