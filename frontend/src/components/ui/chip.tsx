import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const chipVariants = cva(
  "inline-flex items-center gap-2 rounded-chip border px-3 py-1 text-xs font-mono tracking-wider uppercase transition-colors select-none",
  {
    variants: {
      variant: {
        default: "border-line bg-ink-1 text-text-2",
        signal: "border-signal-border bg-signal-dim text-signal",
        safe: "border-safe-border bg-safe-dim text-safe",
        warn: "border-warn-border bg-warn-dim text-warn",
        threat: "border-threat-border bg-threat-dim text-threat",
        cloud: "border-cloud-border bg-cloud-dim text-cloud",
      },
      interactive: {
        true: "cursor-pointer hover:border-line-active active:scale-95",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      interactive: false,
    },
  }
);

export interface ChipProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof chipVariants> {
  dot?: boolean;
  dotColor?: "signal" | "safe" | "warn" | "threat" | "cloud" | "text-3";
}

export const Chip = React.forwardRef<HTMLDivElement, ChipProps>(
  ({ className, variant, interactive, dot = false, dotColor = "signal", children, ...props }, ref) => {
    const dotColorClasses = {
      signal: "bg-signal",
      safe: "bg-safe",
      warn: "bg-warn",
      threat: "bg-threat",
      cloud: "bg-cloud",
      "text-3": "bg-text-3",
    };

    return (
      <div
        ref={ref}
        className={cn(chipVariants({ variant, interactive, className }))}
        {...props}
      >
        {dot && (
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full shrink-0",
              dotColorClasses[dotColor] || "bg-signal"
            )}
          />
        )}
        {children}
      </div>
    );
  }
);
Chip.displayName = "Chip";
