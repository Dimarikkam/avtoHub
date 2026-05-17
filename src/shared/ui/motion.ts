import type { Transition, Variants } from "framer-motion";

export const iosSpring: Transition = {
  type: "spring",
  stiffness: 400,
  damping: 30,
};

export const iosSpringSoft: Transition = {
  type: "spring",
  stiffness: 320,
  damping: 28,
};

export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0 },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: { opacity: 1, scale: 1 },
};

export const staggerContainer: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05, delayChildren: 0.02 } },
};

export const pageSlide: Variants = {
  enter: { opacity: 0, y: 10 },
  center: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
};

export const listItem: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

export const bottomBarSlide: Variants = {
  hidden: { y: "100%" },
  visible: { y: 0 },
};
