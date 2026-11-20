import { useCallback, useEffect, useRef, useState } from "react";

// Ambiance douce par thème d'exercice (fréquences d'un accord apaisant)
const AMBIENCE = {
  "5-4-3-2-1": [174.6, 261.6, 349.2],
  "body-scan": [110, 164.8, 220],
  mindfulness: [130.8, 196, 261.6],
  energy: [220, 277.2, 329.6],
};

let sharedCtx = null;

const getCtx = () => {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedCtx) sharedCtx = new Ctor();
  if (sharedCtx.state === "suspended") sharedCtx.resume();
  return sharedCtx;
};

export default function useExerciseAudio({ language = "fr", exerciseId }) {
  const [voiceOn, setVoiceOn] = useState(true);
  const [musicOn, setMusicOn] = useState(false);
  const voiceRef = useRef(true);
  const nodesRef = useRef([]);

  useEffect(() => {
    voiceRef.current = voiceOn;
    if (!voiceOn && typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }, [voiceOn]);

  const tone = useCallback((freq, duration, { type = "sine", volume = 0.08, delay = 0 } = {}) => {
    const ctx = getCtx();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      osc.connect(gain);
      gain.connect(ctx.destination);
      const start = ctx.currentTime + delay;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(volume, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.start(start);
      osc.stop(start + duration + 0.05);
    } catch (error) {
      console.warn("Audio non disponible:", error);
    }
  }, []);

  const speak = useCallback(
    (text) => {
      if (!voiceRef.current || !text) return;
      if (typeof window === "undefined" || !window.speechSynthesis) return;
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = language === "fr" ? "fr-FR" : "en-US";
        utterance.rate = 0.92;
        utterance.pitch = 1;
        utterance.volume = 1;
        window.speechSynthesis.speak(utterance);
      } catch (error) {
        console.warn("Synthèse vocale indisponible:", error);
      }
    },
    [language]
  );

  const stopSpeech = useCallback(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const stopAmbience = useCallback(() => {
    nodesRef.current.forEach((node) => {
      try {
        if (node.stop) node.stop();
        if (node.disconnect) node.disconnect();
      } catch (error) {
        // ignore
      }
    });
    nodesRef.current = [];
  }, []);

  const startAmbience = useCallback(() => {
    const ctx = getCtx();
    if (!ctx) return;
    stopAmbience();
    const freqs = AMBIENCE[exerciseId] || AMBIENCE.mindfulness;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.07, ctx.currentTime + 2.5);
    master.connect(ctx.destination);
    const nodes = [master];
    freqs.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = index === 0 ? "sine" : "triangle";
      osc.frequency.value = freq;
      osc.detune.value = index * 5;
      gain.gain.value = index === 0 ? 0.5 : 0.2;
      osc.connect(gain);
      gain.connect(master);
      osc.start();
      nodes.push(osc, gain);
    });
    nodesRef.current = nodes;
  }, [exerciseId, stopAmbience]);

  useEffect(() => {
    if (musicOn) {
      startAmbience();
    } else {
      stopAmbience();
    }
    return () => stopAmbience();
  }, [musicOn, startAmbience, stopAmbience]);

  useEffect(
    () => () => {
      stopAmbience();
      stopSpeech();
    },
    [stopAmbience, stopSpeech]
  );

  const chime = useCallback(() => {
    tone(660, 0.35, { volume: 0.12 });
    tone(880, 0.5, { volume: 0.1, delay: 0.18 });
  }, [tone]);

  const tick = useCallback(() => tone(1046, 0.08, { volume: 0.05 }), [tone]);

  const success = useCallback(() => {
    [523, 659, 784, 1047].forEach((freq, index) =>
      tone(freq, 0.3, { volume: 0.1, delay: index * 0.15 })
    );
  }, [tone]);

  return {
    voiceOn,
    setVoiceOn,
    musicOn,
    setMusicOn,
    speak,
    stopSpeech,
    chime,
    tick,
    success,
    stopAmbience,
  };
}