import * as React from "react"
import { cn } from "@/frontend/lib/utils"
import { MoreHorizontalIcon } from "lucide-react"

import { Button } from "@/frontend/components/ui/button"

const Pagination = ({ className, ...props }: React.ComponentProps<"nav">) => {
  return (
    <nav
      data-slot="pagination"
      className={cn("flex w-full", className)}
      {...props}
    />
  )
};

const PaginationContent = ({
  className,
  ...props
}: React.ComponentProps<"ul">) => {
  return (
    <ul
      data-slot="pagination-content"
      className={cn("m-0 flex list-none flex-row items-center gap-1 p-0", className)}
      {...props}
    />
  )
};

const PaginationItem = ({ ...props }: React.ComponentProps<"li">) => {
  return <li data-slot="pagination-item" {...props} />
};

type PaginationLinkProps = { isActive?: boolean } & React.ComponentProps<typeof Button>

/** A button, not a link: pages are component state here, not addresses. */
const PaginationLink = ({ className, isActive, ...props }: PaginationLinkProps) => {
  return (
    <Button
      variant="ghost"
      aria-current={isActive ? "page" : undefined}
      data-active={isActive}
      className={cn(
        "h-8 min-w-8 px-2 text-[13px] tabular-nums",
        isActive ? "bg-primary-50 text-primary-800 hover:bg-primary-100" : "text-ink-2",
        className
      )}
      {...props}
    />
  )
};

const PaginationEllipsis = ({
  className,
  ...props
}: React.ComponentProps<"span">) => {
  return (
    <span
      aria-hidden
      data-slot="pagination-ellipsis"
      className={cn("flex size-6 items-center justify-center", className)}
      {...props}
    >
      <MoreHorizontalIcon className="size-4" />
    </span>
  )
};

export {
  Pagination,
  PaginationContent,
  PaginationLink,
  PaginationItem,
  PaginationEllipsis,
}
