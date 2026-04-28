import { useState, useEffect, createContext, useContext } from "react";
import React, { createContext, useContext, useState, useEffect } from "react";

const SoundContext = createContext();

export function useSoundEffects() {
  const context = useContext(SoundContext);
  // Return a no-op version if provider is missing
  if (!context) {
    return {
      enabled: false,
      toggle: () => {},
      play: () => {},
      sounds: {}
    };
  }
  return context;
}

// Generate simple sound using Web Audio API
const playTone = (frequency, duration, type = "sine", volume = 0.1) => {
  if (typeof window === "undefined" || !window.AudioContext) return;
  
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = frequency;
    oscillator.type = type;
    
    gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration);
  } catch (error) {
    console.warn("Sound playback failed:", error);
  }
};

const sounds = {
  tap: () => {
    playTone(800, 0.05, "sine", 0.06);
  },
  success: () => {
    playTone(523, 0.1, "sine", 0.1);
    setTimeout(() => playTone(659, 0.1, "sine", 0.1), 80);
    setTimeout(() => playTone(784, 0.15, "sine", 0.1), 160);
  },
  complete: () => {
    playTone(523, 0.1, "sine", 0.12);
    setTimeout(() => playTone(659, 0.1, "sine", 0.12), 100);
    setTimeout(() => playTone(784, 0.1, "sine", 0.12), 200);
    setTimeout(() => playTone(1047, 0.2, "sine", 0.12), 300);
  },
  error: () => {
    playTone(200, 0.15, "sawtooth", 0.08);
  },
  notification: () => {
    playTone(880, 0.1, "sine", 0.1);
    setTimeout(() => playTone(988, 0.15, "sine", 0.1), 100);
  },
  pop: () => {
    playTone(1200, 0.03, "sine", 0.08);
  },
  gentle: () => {
    playTone(523, 0.08, "sine", 0.06);
    setTimeout(() => playTone(659, 0.12, "sine", 0.06), 70);
  },
  chime: () => {
    playTone(1047, 0.1, "sine", 0.08);
    setTimeout(() => playTone(784, 0.15, "sine", 0.08), 90);
  },
  swoosh: () => {
    if (typeof window === "undefined" || !window.AudioContext) return;
    
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 0.3);
      oscillator.type = "sine";
      
      gainNode.gain.setValueAtTime(0.08, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
    } catch (error) {
      console.warn("Swoosh sound playback failed:", error);
    }
  }
};

export function SoundEffectsProvider({ children }) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("sound-effects-enabled");
    if (saved === "true") {
      setEnabled(true);
    }
  }, []);

  const toggle = () => {
    const newValue = !enabled;
    setEnabled(newValue);
    localStorage.setItem("sound-effects-enabled", String(newValue));
    
    if (newValue) {
      sounds.success();
    }
  };

  const play = (soundName) => {
    if (enabled && sounds[soundName]) {
      sounds[soundName]();
    }
  };

  return (
    <SoundContext.Provider value={{ enabled, toggle, play, sounds }}>
      {children}
    </SoundContext.Provider>
  );
}

export function SoundToggle({ language = "fr" }) {
  const { enabled, toggle } = useSoundEffects();
  
  const labels = {
    fr: { on: "Sons activés 🔊", off: "Sons désactivés 🔇" },
    en: { on: "Sounds enabled 🔊", off: "Sounds disabled 🔇" }
  };

  return (
    <button
      onClick={toggle}
      className={`
        px-4 py-2 rounded-full font-medium transition-all text-sm
        ${enabled 
          ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg' 
          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
        }
      `}
    >
      {enabled ? labels[language].on : labels[language].off}
    </button>
  );
}