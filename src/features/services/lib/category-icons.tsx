import {
  Car,
  CircleStop,
  Cog,
  Gem,
  Paintbrush,
  Sparkles,
  Stethoscope,
  Wind,
  Wrench,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  maintenance: Wrench,
  engine: Cog,
  suspension: Car,
  brakes: CircleStop,
  paint: Paintbrush,
  sandblast: Wind,
  polish: Sparkles,
  detailing: Gem,
  diagnostics: Stethoscope,
};

export function getCategoryIcon(slug: string): LucideIcon {
  return ICONS[slug] ?? Wrench;
}
