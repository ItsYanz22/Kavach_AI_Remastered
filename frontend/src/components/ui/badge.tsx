import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-chip border px-2.5 py-0.5 text-xs font-mono font-medium transition-colors select-none",
  {
    variants: {
      variant: {
        default:
          "border-line bg-ink-2 text-text-2",
        signal:
          "border-signal-border bg-signal-dim text-signal",
        onDevice:
          "border-signal-border bg-signal-dim text-signal",
        cloud:
          "border-cloud-border bg-cloud-dim text-cloud",
        safe:
          "border-safe-border bg-safe-dim text-safe",
        warn:
          "border-warn-border bg-warn-dim text-warn",
        threat:
          "border-threat-border bg-threat-dim text-threat",
        secondary:
          "border-line bg-ink-1 text-text-2",
        outline:
          "border-line bg-transparent text-text-2",
        destructive:
          "border-threat-border bg-threat-dim text-threat",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
