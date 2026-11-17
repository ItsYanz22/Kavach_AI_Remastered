import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-control text-sm font-medium transition-all duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-ink-0 disabled:pointer-events-none disabled:opacity-40 select-none cursor-pointer",
  {
    variants: {
      variant: {
        primary:
          "bg-signal text-ink-0 font-semibold hover:opacity-90 active:scale-[0.98]",
        quiet:
          "bg-transparent text-text-1 border border-line hover:bg-ink-2 hover:border-line-active active:bg-ink-1",
        danger:
          "bg-threat text-ink-0 font-semibold hover:opacity-90 active:scale-[0.98]",
        secondary:
          "bg-ink-2 text-text-1 border border-line hover:border-line-active hover:bg-ink-1",
        ghost:
          "bg-transparent text-text-2 hover:text-text-1 hover:bg-ink-2 active:bg-ink-1",
        link:
          "text-signal underline-offset-4 hover:underline p-0 h-auto font-normal",
        // Backward-compatible alias for shadcn defaults
        default:
          "bg-signal text-ink-0 font-semibold hover:opacity-90 active:scale-[0.98]",
        outline:
          "bg-transparent text-text-1 border border-line hover:bg-ink-2 hover:border-line-active active:bg-ink-1",
        destructive:
          "bg-threat text-ink-0 font-semibold hover:opacity-90 active:scale-[0.98]",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-control px-3 text-xs",
        lg: "h-12 rounded-control px-6 text-base",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, loading = false, disabled, children, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <span className="inline-flex items-center gap-2">
            <svg
              className="animate-spin -ml-1 mr-2 h-4 w-4"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="3"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span>LOADING...</span>
          </span>
        ) : (
          children
        )}
      </Comp>
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
