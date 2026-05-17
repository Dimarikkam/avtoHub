import * as React from "react";
import { cn } from "@/shared/lib/utils";

export interface InputProps extends React.ComponentProps<"input"> {
  error?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, error, ...props }, ref) => (
    <input
      type={type}
      className={cn(
        "flex min-h-[52px] w-full rounded-2xl border-0 bg-[#F2F2F7] px-4 text-[17px] text-[#1C1C1E] transition-all",
        "placeholder:text-[#8E8E93]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25 focus-visible:bg-white focus-visible:shadow-ios",
        "disabled:cursor-not-allowed disabled:opacity-50",
        error && "ring-2 ring-destructive/50 bg-red-50",
        className
      )}
      ref={ref}
      {...props}
    />
  )
);
Input.displayName = "Input";

export { Input };
