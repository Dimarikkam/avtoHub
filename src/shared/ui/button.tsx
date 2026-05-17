"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { triggerHaptic } from "@/shared/lib/haptics";
import { cn } from "@/shared/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl text-[17px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:stroke-[2] ios-press touch-manipulation",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-white shadow-ios-primary hover:bg-[#0066D6]",
        secondary: "bg-[#E5E5EA] text-[#1C1C1E] hover:bg-[#D1D1D6]",
        outline:
          "border border-[#E5E5EA] bg-white text-[#1C1C1E] hover:bg-[#F2F2F7]",
        ghost: "text-primary hover:bg-[#E8F4FF]",
        destructive: "bg-[#FF3B30] text-white shadow-ios hover:bg-[#FF3B30]/90",
        link: "text-primary underline-offset-4 hover:underline p-0 h-auto min-h-0",
      },
      size: {
        default: "min-h-[52px] px-6",
        sm: "min-h-[44px] rounded-xl px-4 text-[15px]",
        lg: "min-h-[56px] rounded-2xl px-8 text-[17px]",
        icon: "h-[52px] w-[52px] min-h-[52px] p-0",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  haptic?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, haptic = true, onClick, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        onClick={(e) => {
          if (haptic && !props.disabled) triggerHaptic("light");
          onClick?.(e);
        }}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
