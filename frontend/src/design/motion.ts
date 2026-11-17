/**
 * Kavach AI Remastered - Motion System Tokens & Shared Variants
 * Drives purposeful, crisp motion across all screens
 */

export const motionTokens = {
  dur1: 0.12, // micro feedback (hover, press)
  dur2: 0.2,  // enter/exit of small elements, page transition
  dur3: 0.32, // cards, dialogs, verdict assembly
  dur4: 0.6,  // signature reveal moments

  easeStd: [0.2, 0, 0, 1] as const,
  easeExit: [0.4, 0, 1, 1] as const,
};

// Route transition: 200ms fade with 8px rise between routes
export const pageTransitionVariants = {
  initial: { opacity: 0, y: 8 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: motionTokens.dur2,
      ease: motionTokens.easeStd,
    },
  },
  exit: {
    opacity: 0,
    y: -4,
    transition: {
      duration: motionTokens.dur1,
      ease: motionTokens.easeExit,
    },
  },
};

// Card / panel enter variant
export const cardEnterVariants = {
  initial: { opacity: 0, y: 12 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: motionTokens.dur3,
      ease: motionTokens.easeStd,
    },
  },
};

// Verdict pop-in
export const verdictRevealVariants = {
  initial: { opacity: 0, scale: 0.96 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: motionTokens.dur3,
      ease: motionTokens.easeStd,
    },
  },
};

// Red flag stagger container
export const flagStaggerContainer = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.06, // 60ms stagger per red flag
    },
  },
};

export const flagStaggerItem = {
  initial: { opacity: 0, x: -6 },
  animate: {
    opacity: 1,
    x: 0,
    transition: {
      duration: motionTokens.dur2,
      ease: motionTokens.easeStd,
    },
  },
};
