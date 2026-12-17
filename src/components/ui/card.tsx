import * as React from "react";
import { cn } from "@/lib/utils";

export function GlassCard({
  className,
  subtle = false,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { subtle?: boolean }) {
  return (
    <div
      className={cn(
        subtle ? "glass-card-subtle" : "glass-card",
        "rounded-3xl",
        className
      )}
      {...props}
    />
  );
}
