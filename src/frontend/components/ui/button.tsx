import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Icon, type IconName } from "@/frontend/components/icon"
import { Spinner } from "@/frontend/components/ui/spinner"
import { cn } from "@/frontend/lib/utils"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-all outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive:
          "bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:bg-destructive/60 dark:focus-visible:ring-destructive/40",
        outline:
          "border border-input bg-surface shadow-xs hover:bg-accent hover:text-accent-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost:
          "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
        link: "text-primary-700 underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        xs: "h-6 gap-1 rounded-md px-2 text-xs has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1.5 rounded-md px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9",
        "icon-xs": "size-6 rounded-md [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
        /** Sits inside a sentence: no height or padding of its own */
        inline: "h-auto gap-1 rounded-sm p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

type ButtonProps = React.ComponentProps<"button"> &
  Omit<VariantProps<typeof buttonVariants>, "variant"> & {
    /** `unstyled` is for whole rows and cards that act as a button: it adds no look of its own, only `className` */
    variant?: VariantProps<typeof buttonVariants>["variant"] | "unstyled"
    asChild?: boolean
    icon?: IconName
    /** Shows a spinner in place of the icon and blocks clicks */
    loading?: boolean
  }

const Button = ({
  className,
  variant = "default",
  size,
  asChild = false,
  icon,
  loading,
  disabled,
  type = "button",
  children,
  ...props
}: ButtonProps) => {
  const iconOnly = Boolean(icon) && !children
  const resolvedSize = iconOnly && (!size || size === "default") ? "icon" : iconOnly && size === "sm" ? "icon-sm" : (size ?? "default")
  const shared = {
    "data-slot": "button",
    "data-variant": variant,
    "data-size": variant === "unstyled" ? undefined : resolvedSize,
    className: variant === "unstyled" ? className : cn(buttonVariants({ variant, size: resolvedSize }), className),
    ...props,
  }

  if (asChild) return <Slot.Root {...shared}>{children}</Slot.Root>
  return (
    <button type={type} disabled={disabled || loading} aria-busy={loading || undefined} {...shared}>
      {loading ? <Spinner aria-hidden /> : icon ? <Icon name={icon} size={size === "sm" ? 15 : 17} /> : null}
      {children}
    </button>
  )
};

export { Button, buttonVariants }
