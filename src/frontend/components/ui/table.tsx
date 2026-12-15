import * as React from "react"
import { cn } from "@/frontend/lib/utils"

type TableProps = React.ComponentProps<"table"> & {
  density?: "default" | "compact"
  /** `cards`: each row becomes a card on phones. `strips`: rows are separate rounded strips (cards on phones) */
  layout?: "rows" | "cards" | "strips"
  /** Props of the box around the table that scrolls */
  containerProps?: React.ComponentProps<"div">
}

/** The look lives in styles/data.css (`.table`), because the phone layouts restyle every cell at once. */
const Table = ({ className, density = "default", layout = "rows", containerProps, ...props }: TableProps) => {
  return (
    <div
      data-slot="table-container"
      {...containerProps}
      className={cn("relative w-full overflow-x-auto", containerProps?.className)}
    >
      <table
        data-slot="table"
        className={cn(
          "table",
          density === "compact" && "table-compact",
          layout !== "rows" && "table-cards",
          layout === "strips" && "table-strips",
          className
        )}
        {...props}
      />
    </div>
  )
};

const TableHeader = ({ className, ...props }: React.ComponentProps<"thead">) => {
  return (
    <thead
      data-slot="table-header"
      className={className}
      {...props}
    />
  )
};

const TableBody = ({ className, ...props }: React.ComponentProps<"tbody">) => {
  return (
    <tbody
      data-slot="table-body"
      className={className}
      {...props}
    />
  )
};

const TableFooter = ({ className, ...props }: React.ComponentProps<"tfoot">) => {
  return (
    <tfoot
      data-slot="table-footer"
      className={className}
      {...props}
    />
  )
};

const TableRow = ({ className, ...props }: React.ComponentProps<"tr">) => {
  return (
    <tr
      data-slot="table-row"
      className={className}
      {...props}
    />
  )
};

const TableHead = ({ className, ...props }: React.ComponentProps<"th">) => {
  return (
    <th
      data-slot="table-head"
      className={className}
      {...props}
    />
  )
};

const TableCell = ({ className, ...props }: React.ComponentProps<"td">) => {
  return (
    <td
      data-slot="table-cell"
      className={className}
      {...props}
    />
  )
};

const TableCaption = ({
  className,
  ...props
}: React.ComponentProps<"caption">) => {
  return (
    <caption
      data-slot="table-caption"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
};

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
}
