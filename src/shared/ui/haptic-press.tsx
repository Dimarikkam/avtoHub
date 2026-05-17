"use client";

import * as React from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { triggerHaptic, type HapticStyle } from "@/shared/lib/haptics";
import { iosSpring } from "./motion";
import { cn } from "@/shared/lib/utils";

export interface HapticPressProps extends HTMLMotionProps<"button"> {
  haptic?: HapticStyle | false;
  asChild?: boolean;
}

export function HapticPress({
  haptic = "light",
  className,
  onClick,
  children,
  disabled,
  ...props
}: HapticPressProps) {
  return (
    <motion.button
      type="button"
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      transition={iosSpring}
      className={cn("touch-manipulation", className)}
      onClick={(e) => {
        if (!disabled && haptic) triggerHaptic(haptic);
        onClick?.(e);
      }}
      {...props}
    >
      {children}
    </motion.button>
  );
}
