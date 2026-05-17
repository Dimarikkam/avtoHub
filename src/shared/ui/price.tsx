import { cn, formatPrice } from "@/shared/lib/utils";

export interface PriceProps {
  amount: number;
  currency?: string;
  size?: "sm" | "md" | "lg" | "xl";
  oldAmount?: number;
  className?: string;
}

const sizeClasses = {
  sm: "text-sm font-semibold",
  md: "text-base font-bold",
  lg: "text-xl font-bold",
  xl: "text-2xl font-bold",
};

export function Price({
  amount,
  currency,
  size = "md",
  oldAmount,
  className,
}: PriceProps) {
  return (
    <div className={cn("flex items-baseline gap-2", className)}>
      <span className={cn("text-primary", sizeClasses[size])}>
        {formatPrice(amount, currency)}
      </span>
      {oldAmount != null && oldAmount > amount && (
        <span className="text-sm text-muted-foreground line-through">
          {formatPrice(oldAmount, currency)}
        </span>
      )}
    </div>
  );
}
