import type { Variants } from "motion/react";

export const mainVariant: Variants = {
  hide: {
    opacity: 0,
  },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.4,
    },
  },
};
export const mainHeading: Variants = {
  hide: {
    opacity: 0,
    y: 200,
  },
  show: {
    y: 0,
    opacity: 1,
    transition: {
      type: "spring",
      damping: 10,
    },
  },
};
export const mainpara: Variants = {
  hide: {
    opacity: 0,
    y: 20,
  },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 120,
      damping: 14,
      duration: 0.3,
    },
  },
};
export const mainbtn: Variants = {
  hide: {
    opacity: 0,
    x: -100,
  },
  show: {
    x: 0,
    opacity: 1,
  },
};
