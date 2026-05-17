"use client";

import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/shared/lib/utils";
import { usePullToRefresh } from "@/hooks/use-pull-to-refresh";
import { iosSpring } from "./motion";

export interface PullToRefreshProps {
  onRefresh: () => Promise<void> | void;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function PullToRefresh({
  onRefresh,
  disabled,
  className,
  children,
}: PullToRefreshProps) {
  const { pullDistance, refreshing, progress, handlers } = usePullToRefresh({
    onRefresh,
    disabled,
  });

  return (
    <div className={cn("relative", className)} {...handlers}>
      <motion.div
        className="pointer-events-none fixed left-0 right-0 top-14 z-40 flex justify-center md:top-16"
        style={{ height: Math.max(pullDistance, refreshing ? 48 : 0) }}
        animate={{ opacity: pullDistance > 8 || refreshing ? 1 : 0 }}
      >
        <motion.div
          animate={{
            scale: refreshing ? 1 : 0.65 + progress * 0.35,
            rotate: refreshing ? 360 : progress * 200,
          }}
          transition={
            refreshing
              ? { repeat: Infinity, duration: 0.85, ease: "linear" }
              : iosSpring
          }
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-ios"
        >
          <Loader2
            className={cn("h-5 w-5 text-primary", refreshing && "animate-spin")}
          />
        </motion.div>
      </motion.div>

      <motion.div
        animate={{ y: pullDistance > 0 || refreshing ? pullDistance * 0.25 : 0 }}
        transition={iosSpring}
      >
        {children}
      </motion.div>
    </div>
  );
}
