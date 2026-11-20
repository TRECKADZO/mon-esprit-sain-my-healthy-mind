import { useCallback, useEffect, useRef, useState } from "react";

// Paysage sonore propre à chaque thème : bourdon grave, respiration lente, brillance
const THEMES = {
  // Ancrage 5-4-3-2-1 : bourdon très grave et chaud, aucune tension, respiration lente
  "5-4-3-2-1": {
    notes: [
      { freq: 110, gain: 0.55 },
      { freq: 164.8, gain: 0.28 },
      { freq: 220, gain: 0.16 },
    ],
    filter: 650,
    breathRate: 0.09,
    depth: 0.3,
    shimmer: 0,
  },
  // Scan corporel : plus bas et plus lent encore, sensation d'enveloppement
  "body-scan": {
    notes: [
      { freq: 98, gain: 0.6 },
      { freq: 146.8, gain: 0.26 },
      { freq: 196, gain: 0.14 },
    ],
    filter: 520,
    breathRate: 0.055,
    depth: 0.35,
    shimmer: 0,
  },
  // Pleine conscience : accord ouvert et aérien, légère lueur aiguë
  mindfulness: {
    notes: [
      { freq: 130.8, gain: 0.5 },
      { freq: 196, gain: 0.26 },
      { freq: 261.6, gain: 0.15 },
    ],
    filter: 1500,
    breathRate: 0.08,
    depth: 0.28,
    shimmer: 0.05,
  },
  // Boost d'énergie : accord majeur plus clair, pulsation qui soutient le souffle
  energy: {
    notes: [
      { freq: 220, gain: 0.45 },
      { freq: 277.2, gain: 0.28 },
      { freq: 329.6, gain: 0.2 },
    ],
    filter: 2400,
    breathRate: 0.85,
    depth: 0.4,
    shimmer: 0,
  },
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
  const [musicOn, setMusicOn] = useState(true);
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
    const theme = THEMES[exerciseId] || THEMES.mindfulness;
    const now = ctx.currentTime;

    // Volume général avec fondu d'entrée, pour ne jamais surprendre
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.07, now + 3);
    master.connect(ctx.destination);

    // On adoucit les aigus : un bourdon ne doit jamais siffler
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = theme.filter;
    filter.Q.value = 0.3;
    filter.connect(master);

    // Respiration du son : le volume ondule au rythme du thème
    const tremolo = ctx.createGain();
    tremolo.gain.value = 1 - theme.depth / 2;
    tremolo.connect(filter);
    const breath = ctx.createOscillator();
    const breathDepth = ctx.createGain();
    breath.type = "sine";
    breath.frequency.value = theme.breathRate;
    breathDepth.gain.value = theme.depth / 2;
    breath.connect(breathDepth);
    breathDepth.connect(tremolo.gain);
    breath.start(now);

    const nodes = [master, filter, tremolo, breath, breathDepth];

    theme.notes.forEach((note, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = note.freq;
      osc.detune.value = index * 4;
      gain.gain.value = note.gain;
      osc.connect(gain);
      gain.connect(tremolo);
      osc.start(now);
      nodes.push(osc, gain);
    });

    // Lueur aiguë très douce, réservée à la pleine conscience
    if (theme.shimmer > 0) {
      const shimmer = ctx.createOscillator();
      const shimmerGain = ctx.createGain();
      const shimmerLfo = ctx.createOscillator();
      const shimmerDepth = ctx.createGain();
      shimmer.type = "sine";
      shimmer.frequency.value = 523.3;
      shimmerGain.gain.value = theme.shimmer;
      shimmerLfo.frequency.value = 0.13;
      shimmerDepth.gain.value = theme.shimmer;
      shimmerLfo.connect(shimmerDepth);
      shimmerDepth.connect(shimmerGain.gain);
      shimmer.connect(shimmerGain);
      shimmerGain.connect(filter);
      shimmer.start(now);
      shimmerLfo.start(now);
      nodes.push(shimmer, shimmerGain, shimmerLfo, shimmerDepth);
    }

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

  // Les navigateurs bloquent le son avant la première interaction : on débloque au premier geste
  useEffect(() => {
    const unlock = () => {
      const ctx = getCtx();
      if (ctx && ctx.state === "suspended") ctx.resume();
    };
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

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