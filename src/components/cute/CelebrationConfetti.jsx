import { useEffect } from "react";
import confetti from "canvas-confetti";

export function triggerConfetti(type = "default") {
  const configs = {
    default: {
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    },
    explosion: {
      particleCount: 150,
      spread: 100,
      origin: { y: 0.7 },
      colors: ['#FF6B9D', '#C44569', '#FFC048', '#F8B500', '#8E44AD', '#3498DB']
    },
    rain: {
      particleCount: 200,
      spread: 360,
      startVelocity: 30,
      gravity: 0.8,
      origin: { y: 0 }
    },
    fireworks: {
      particleCount: 50,
      spread: 360,
      ticks: 200,
      origin: { x: Math.random(), y: Math.random() * 0.5 }
    },
    hearts: {
      particleCount: 50,
      spread: 80,
      shapes: ['circle'],
      colors: ['#FF6B9D', '#FF1493', '#FF69B4', '#FFB6C1']
    },
    stars: {
      particleCount: 70,
      spread: 360,
      startVelocity: 25,
      shapes: ['star'],
      colors: ['#FFD700', '#FFA500', '#FF6347', '#9370DB']
    }
  };

  const config = configs[type] || configs.default;
  confetti(config);

  // For fireworks, trigger multiple times
  if (type === "fireworks") {
    setTimeout(() => confetti(config), 200);
    setTimeout(() => confetti(config), 400);
  }
}

export function CelebrationConfetti({ trigger, type = "default" }) {
  useEffect(() => {
    if (trigger) {
      triggerConfetti(type);
    }
  }, [trigger, type]);

  return null;
}

export default CelebrationConfetti;