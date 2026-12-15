import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/frontend/lib/utils"

const alertVariants = cva(
  "relative grid w-full grid-cols-[0_1fr] items-start gap-y-1 rounded-lg border border-transparent px-3.5 py-2.5 text-[13px] has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr] has-[>svg]:gap-x-3 [&>svg]:size-4 [&>svg]:translate-y-0.5 [&>svg]:text-current",
  {
    variants: {
      variant: {
        default: "bg-card text-card-foreground",
        destructive: "bg-danger-bg text-danger",
        warning: "bg-warning-bg text-warning",
        info: "bg-primary-50 text-primary-900",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

const Alert = ({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) => {
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  )
};

const AlertTitle = ({ className, ...props }: React.ComponentProps<"div">) => {
  return (
    <div
      data-slot="alert-title"
      className={cn(
        "col-start-2 font-semibold",
        className
      )}
      {...props}
    />
  )
};

const AlertDescription = ({
  className,
  ...props
}: React.ComponentProps<"div">) => {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "col-start-2 min-w-0 leading-relaxed font-medium [&_p]:m-0 [&_ul]:list-disc [&_ul]:pl-4.5",
        className
      )}
      {...props}
    />
  )
};

export { Alert, AlertTitle, AlertDescription }
