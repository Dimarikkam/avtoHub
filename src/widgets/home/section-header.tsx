import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface SectionHeaderProps {
  title: string;
  href?: string;
  linkLabel?: string;
}

export function SectionHeader({
  title,
  href,
  linkLabel = "Все",
}: SectionHeaderProps) {
  return (
    <div className="mb-3 flex items-center justify-between px-4">
      <h2 className="ios-title-2">{title}</h2>
      {href && (
        <Link
          href={href}
          className="flex items-center gap-0.5 text-[15px] font-medium text-primary ios-press"
        >
          {linkLabel}
          <ChevronRight className="h-4 w-4 stroke-[2]" />
        </Link>
      )}
    </div>
  );
}
