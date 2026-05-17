"use client";

import { motion } from "framer-motion";
import { cn } from "@/shared/lib/utils";
import { bottomBarSlide, iosSpring } from "./motion";

export interface StickyBottomBarProps {
  children: React.ReactNode;
  className?: string;
}

export function StickyBottomBar({ children, className }: StickyBottomBarProps) {
  return (
    <motion.div
      variants={bottomBarSlide}
      initial="hidden"
      animate="visible"
      transition={iosSpring}
      className={cn("ios-sticky-cta lg:hidden", className)}
    >
      <div className="mx-auto w-full max-w-lg p-4">{children}</div>
    </motion.div>
  );
}
