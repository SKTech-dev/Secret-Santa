"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "relative inline-flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-2xl text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4c430]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b132b] disabled:pointer-events-none disabled:opacity-55 select-none",
  {
    variants: {
      variant: {
        festive:
          "btn-festive-bg shimmer-sweep text-white font-bold tracking-tight border border-[#fde68a]/40",
        gold: "bg-gradient-to-b from-[#fde68a] via-[#f4c430] to-[#d99b16] text-[#0b132b] font-bold shadow-[0_8px_24px_rgba(244,196,48,0.38)] hover:brightness-105 shimmer-sweep",
        goldOutline:
          "border border-[#f4c430]/55 bg-[#122048]/70 text-[#fde68a] hover:bg-[#f4c430]/12 hover:border-[#f4c430] backdrop-blur-md shadow-[0_6px_20px_rgba(3,6,18,0.35)]",
        glass:
          "border border-white/15 bg-white/8 text-slate-100 hover:bg-white/14 backdrop-blur-md",
        emerald:
          "bg-gradient-to-r from-[#0f5132] to-[#10b981] text-white font-bold border border-emerald-300/35 shadow-[0_8px_24px_rgba(16,185,129,0.3)]",
        facebook:
          "bg-[#1877F2] hover:bg-[#166fe5] text-white font-bold shadow-[0_8px_24px_rgba(24,119,242,0.42)] border border-blue-300/30 shimmer-sweep",
        ghost:
          "text-slate-300 hover:text-white hover:bg-white/8",
      },
      size: {
        default: "h-12 px-5 text-[15px]",
        sm: "h-9 rounded-xl px-3.5 text-xs",
        lg: "h-[54px] rounded-2xl px-6 text-base",
        icon: "h-10 w-10 rounded-xl p-0",
      },
    },
    defaultVariants: {
      variant: "festive",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends Omit<HTMLMotionProps<"button">, "ref" | "children">,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
  children?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, loading, disabled, children, ...props }, ref) => {
    return (
      <motion.button
        ref={ref}
        whileTap={disabled || loading ? undefined : { scale: 0.96 }}
        transition={{ type: "spring", stiffness: 520, damping: 28 }}
        disabled={disabled || loading}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      >
        {loading ? (
          <span className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
            />
            <span>{children}</span>
          </span>
        ) : (
          children
        )}
      </motion.button>
    );
  }
);
Button.displayName = "Button";
