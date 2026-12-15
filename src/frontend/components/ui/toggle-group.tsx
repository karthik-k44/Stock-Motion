import * as React from "react"
import { type VariantProps } from "class-variance-authority"
import { cn } from "@/frontend/lib/utils"
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui"

import { toggleVariants } from "@/frontend/components/ui/toggle"

const ToggleGroup = ({
  className,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Root>) => {
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      className={cn("flex w-fit items-center gap-1 rounded-lg", className)}
      {...props}
    />
  )
};

const ToggleGroupItem = ({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Item> &
  VariantProps<typeof toggleVariants>) => {
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={cn(
        toggleVariants({ variant, size }),
        "shrink-0 focus-visible:z-10",
        className
      )}
      {...props}
    />
  )
};

export { ToggleGroup, ToggleGroupItem }
