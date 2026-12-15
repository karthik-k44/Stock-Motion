import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Icon, type IconName } from "@/frontend/components/icon"
import { cn } from "@/frontend/lib/utils"
import { Slot } from "radix-ui"

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center overflow-hidden rounded-full border border-transparent font-semibold whitespace-nowrap transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      size: {
        default: "gap-1.5 px-2.5 py-0.5 text-xs",
        sm: "gap-1 px-1.5 py-px text-[11px]",
      },
      variant: {
        default: "bg-primary text-primary-foreground [a&]:hover:bg-primary/90",
        secondary:
          "bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90",
        destructive:
          "bg-destructive text-white focus-visible:ring-destructive/20 dark:bg-destructive/60 dark:focus-visible:ring-destructive/40 [a&]:hover:bg-destructive/90",
        outline:
          "border-border text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
        ghost: "[a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
        link: "text-primary underline-offset-4 [a&]:hover:underline",
        neutral: "bg-neutral-bg text-neutral",
        good: "bg-success-bg text-success",
        warning: "bg-warning-bg text-warning",
        critical: "bg-danger-bg text-danger",
        info: "bg-info-bg text-info",
        reserved: "bg-reserved-bg text-reserved",
        incoming: "bg-incoming-bg text-incoming",
      },
    },
    defaultVariants: {
      size: "default",
      variant: "default",
    },
  }
)

export type BadgeTone = "neutral" | "good" | "warning" | "critical" | "info" | "reserved" | "incoming"

type BadgeProps = React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    asChild?: boolean
    icon?: IconName
    /** A dot in the badge's colour, where there is no icon */
    dot?: boolean
  }

/** The status variants (`good`, `warning` …) always come with a label, so colour never carries the meaning alone. */
const Badge = ({ className, variant = "default", size, asChild = false, icon, dot, children, ...props }: BadgeProps) => {
  const shared = { "data-slot": "badge", "data-variant": variant, className: cn(badgeVariants({ variant, size }), className), ...props }
  if (asChild) return <Slot.Root {...shared}>{children}</Slot.Root>
  return (
    <span {...shared}>
      {icon ? <Icon name={icon} size={12} /> : dot ? <span className="size-1.5 rounded-full bg-current" aria-hidden /> : null}
      {children}
    </span>
  )
};

export { Badge, badgeVariants }
