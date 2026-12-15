import * as React from "react"
import { cn } from "@/frontend/lib/utils"
import { Loader2Icon } from "lucide-react"

const Spinner = ({ className, ...props }: React.ComponentProps<"svg">) => {
  return (
    <Loader2Icon
      role="status"
      aria-label="Loading"
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  )
};

export { Spinner }
