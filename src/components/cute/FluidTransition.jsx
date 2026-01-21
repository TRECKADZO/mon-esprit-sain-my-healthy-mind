import React from "react";
import { motion, AnimatePresence } from "framer-motion";

const liquidVariants = {
  initial: {
    opacity: 0,
    scale: 0.8,
    filter: "blur(10px)",
    transformOrigin: "center center"
  },
  animate: {
    opacity: 1,
    scale: 1,
    filter: "blur(0px)",
    transition: {
      duration: 0.8,
      ease: [0.16, 1, 0.3, 1]
    }
  },
  exit: {
    opacity: 0,
    scale: 1.1,
    filter: "blur(10px)",
    transition: {
      duration: 0.6,
      ease: [0.16, 1, 0.3, 1]
    }
  }
};

const waveVariants = {
  initial: {
    clipPath: "circle(0% at 50% 50%)"
  },
  animate: {
    clipPath: "circle(150% at 50% 50%)",
    transition: {
      duration: 1.2,
      ease: [0.16, 1, 0.3, 1]
    }
  },
  exit: {
    clipPath: "circle(0% at 50% 50%)",
    transition: {
      duration: 0.8,
      ease: [0.16, 1, 0.3, 1]
    }
  }
};

const slideVariants = {
  initial: (direction) => ({
    x: direction === "left" ? "-100%" : direction === "right" ? "100%" : 0,
    y: direction === "up" ? "-100%" : direction === "down" ? "100%" : 0,
    opacity: 0
  }),
  animate: {
    x: 0,
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.8,
      ease: [0.16, 1, 0.3, 1]
    }
  },
  exit: (direction) => ({
    x: direction === "left" ? "100%" : direction === "right" ? "-100%" : 0,
    y: direction === "up" ? "100%" : direction === "down" ? "-100%" : 0,
    opacity: 0,
    transition: {
      duration: 0.6,
      ease: [0.16, 1, 0.3, 1]
    }
  })
};

export function FluidTransition({ 
  children, 
  type = "liquid", // liquid, wave, slide
  direction = "right", // for slide type
  className = "" 
}) {
  const getVariants = () => {
    switch (type) {
      case "wave": return waveVariants;
      case "slide": return slideVariants;
      default: return liquidVariants;
    }
  };

  return (
    <motion.div
      variants={getVariants()}
      initial="initial"
      animate="animate"
      exit="exit"
      custom={direction}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function FluidPageTransition({ children, pageKey, type = "liquid" }) {
  return (
    <AnimatePresence mode="wait">
      <FluidTransition key={pageKey} type={type}>
        {children}
      </FluidTransition>
    </AnimatePresence>
  );
}

export default FluidTransition;