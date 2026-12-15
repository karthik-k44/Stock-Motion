import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/frontend/lib/utils"

import { Label } from "@/frontend/components/ui/label"

const fieldVariants = cva("group/field flex min-w-0", {
  variants: {
    orientation: {
      vertical: "flex-col gap-1.5",
      horizontal: "flex-row items-center gap-2",
    },
  },
  defaultVariants: {
    orientation: "vertical",
  },
})

const Field = ({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof fieldVariants>) => {
  return (
    <div
      data-slot="field"
      data-orientation={orientation}
      className={cn(fieldVariants({ orientation }), className)}
      {...props}
    />
  )
};

const FieldLabel = ({
  className,
  ...props
}: React.ComponentProps<typeof Label>) => {
  return (
    <Label
      data-slot="field-label"
      className={cn(
        "w-fit group-data-[disabled=true]/field:opacity-50",
        className
      )}
      {...props}
    />
  )
};

const FieldDescription = ({ className, ...props }: React.ComponentProps<"p">) => {
  return (
    <p
      data-slot="field-description"
      className={cn(
        "m-0 text-xs leading-normal text-muted-foreground",
        className
      )}
      {...props}
    />
  )
};

const FieldError = ({ className, ...props }: React.ComponentProps<"p">) => {
  return (
    <p
      role="alert"
      data-slot="field-error"
      className={cn("m-0 text-xs font-medium text-destructive", className)}
      {...props}
    />
  )
};

export {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
}
