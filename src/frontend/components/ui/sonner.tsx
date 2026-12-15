import { CircleCheckIcon, InfoIcon, OctagonXIcon } from "lucide-react"
import { Toaster as Sonner, toast, type ToasterProps } from "sonner"

const Toaster = (props: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      position="bottom-right"
      closeButton
      visibleToasts={4}
      className="toaster group pointer-events-auto"
      icons={{
        success: <CircleCheckIcon className="size-4.5 text-success" />,
        info: <InfoIcon className="size-4.5 text-primary-600" />,
        error: <OctagonXIcon className="size-4.5 text-danger" />,
      }}
      toastOptions={{
        duration: 4500,
        classNames: { title: "font-semibold!", description: "text-muted-foreground!" },
      }}
      style={
        {
          "--normal-bg": "var(--color-popover)",
          "--normal-text": "var(--color-popover-foreground)",
          "--normal-border": "var(--color-border)",
          "--border-radius": "12px",
          fontFamily: "inherit",
        } as React.CSSProperties
      }
      {...props}
    />
  )
};

export { Toaster, toast }
