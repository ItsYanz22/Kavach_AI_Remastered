import { Toaster as Sonner } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="dark"
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-ink-1 group-[.toaster]:text-text-1 group-[.toaster]:border-line group-[.toaster]:border group-[.toaster]:rounded-card group-[.toaster]:shadow-none font-sans",
          description: "group-[.toast]:text-text-2",
          actionButton:
            "group-[.toast]:bg-signal group-[.toast]:text-ink-0 group-[.toast]:font-semibold",
          cancelButton:
            "group-[.toast]:bg-ink-2 group-[.toast]:text-text-2 group-[.toast]:border-line",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
