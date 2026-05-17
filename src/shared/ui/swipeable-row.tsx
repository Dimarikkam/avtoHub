"use client";

import { useState } from "react";
import { motion, useMotionValue, useTransform, type PanInfo } from "framer-motion";
import { Trash2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { triggerHaptic } from "@/shared/lib/haptics";
import { iosSpring } from "./motion";

const ACTION_WIDTH = 80;

export interface SwipeableRowProps {
  children: React.ReactNode;
  onDelete?: () => void;
  deleteLabel?: string;
  className?: string;
}

export function SwipeableRow({
  children,
  onDelete,
  deleteLabel = "Удалить",
  className,
}: SwipeableRowProps) {
  const x = useMotionValue(0);
  const [open, setOpen] = useState(false);
  const actionOpacity = useTransform(x, [-ACTION_WIDTH, -20, 0], [1, 0.6, 0]);
  const actionScale = useTransform(x, [-ACTION_WIDTH, 0], [1, 0.85]);

  const snap = (offset: number) => {
    if (offset < -ACTION_WIDTH / 2) {
      setOpen(true);
      triggerHaptic("medium");
      return -ACTION_WIDTH;
    }
    setOpen(false);
    return 0;
  };

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    const target = snap(info.offset.x + (open ? -ACTION_WIDTH : 0));
    x.set(target);
  };

  const handleDelete = () => {
    triggerHaptic("warning");
    onDelete?.();
    x.set(0);
    setOpen(false);
  };

  return (
    <motion.div
      layout
      className={cn("relative overflow-hidden rounded-xl", className)}
      initial={false}
    >
      {onDelete && (
        <motion.button
          type="button"
          style={{ opacity: actionOpacity, scale: actionScale }}
          onClick={handleDelete}
          className="absolute right-0 top-0 bottom-0 z-0 flex w-20 flex-col items-center justify-center gap-1 bg-destructive text-white"
          aria-label={deleteLabel}
        >
          <Trash2 className="h-5 w-5" />
          <span className="text-[10px] font-semibold">{deleteLabel}</span>
        </motion.button>
      )}

      <motion.div
        drag={onDelete ? "x" : false}
        dragConstraints={{ left: -ACTION_WIDTH, right: 0 }}
        dragElastic={0.12}
        style={{ x }}
        onDragEnd={handleDragEnd}
        className="relative z-10 touch-pan-y"
        whileTap={{ scale: 0.995 }}
        transition={iosSpring}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
