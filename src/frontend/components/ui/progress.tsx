import * as React from "react"
import { Clamp, cn } from "@/frontend/lib/utils"
import { Progress as ProgressPrimitive } from "radix-ui"

const Progress = ({
  className,
  value,
  max = 100,
  indicatorClassName,
  ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root> & { indicatorClassName?: string }) => {
  const limit = max > 0 ? max : 1
  const current = Clamp(value ?? 0, 0, limit)
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      className={cn(
        "relative h-1.5 w-full overflow-hidden rounded-full bg-sunken",
        className
      )}
      value={current}
      max={limit}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={cn("h-full w-full flex-1 bg-primary transition-all data-[state=complete]:bg-success", indicatorClassName)}
        style={{ transform: `translateX(-${100 - (current / limit) * 100}%)` }}
      />
    </ProgressPrimitive.Root>
  )
};

export { Progress }
