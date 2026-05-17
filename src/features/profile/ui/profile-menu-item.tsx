"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronRight, type LucideIcon } from "lucide-react";
import { Card } from "@/shared/ui/card";
import { triggerHaptic } from "@/shared/lib/haptics";
import { iosSpring } from "@/shared/ui/motion";

interface ProfileMenuItemProps {
  href: string;
  label: string;
  subtitle?: string;
  icon: LucideIcon;
  badge?: string | number;
  onClick?: () => void;
}

export function ProfileMenuItem({
  href,
  label,
  subtitle,
  icon: Icon,
  badge,
  onClick,
}: ProfileMenuItemProps) {
  const content = (
    <Card className="flex items-center gap-3 border-0 p-4 transition-shadow hover:shadow-soft">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-medium text-[15px]">{label}</p>
        {subtitle && (
          <p className="mt-0.5 truncate text-xs text-muted-foreground">{subtitle}</p>
        )}
      </div>
      {badge != null && badge !== 0 && (
        <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-white">
          {badge}
        </span>
      )}
      <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
    </Card>
  );

  if (onClick) {
    return (
      <motion.button
        type="button"
        onClick={() => {
          triggerHaptic("light");
          onClick();
        }}
        whileTap={{ scale: 0.98 }}
        transition={iosSpring}
        className="block w-full touch-manipulation text-left"
      >
        {content}
      </motion.button>
    );
  }

  return (
    <Link
      href={href}
      onClick={() => triggerHaptic("light")}
      className="block touch-manipulation"
    >
      <motion.div whileTap={{ scale: 0.98 }} transition={iosSpring}>
        {content}
      </motion.div>
    </Link>
  );
}
