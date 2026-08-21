import { CheckCircle2, Info, TriangleAlert, X, XCircle } from "lucide-react";
import * as React from "react";

import { cn } from "@/lib/utils";

type BannerVariant = "info" | "success" | "warning" | "error";

interface BannerProps {
  variant?: BannerVariant;
  title?: string;
  children: React.ReactNode;
  dismissible?: boolean;
  onDismiss?: () => void;
  icon?: React.ReactNode;
  className?: string;
}

const variantConfig: Record<
  BannerVariant,
  {
    bg: string;
    border: string;
    text: string;
    iconColor: string;
    defaultIcon: React.ReactNode;
  }
> = {
  info: {
    bg: "bg-primary/8",
    border: "border-l-primary",
    text: "text-primary",
    iconColor: "text-primary",
    defaultIcon: <Info className="size-4 shrink-0" aria-hidden />,
  },
  success: {
    bg: "bg-success/8",
    border: "border-l-success",
    text: "text-success",
    iconColor: "text-success",
    defaultIcon: <CheckCircle2 className="size-4 shrink-0" aria-hidden />,
  },
  warning: {
    bg: "bg-warning/8",
    border: "border-l-warning",
    text: "text-warning",
    iconColor: "text-warning",
    defaultIcon: <TriangleAlert className="size-4 shrink-0" aria-hidden />,
  },
  error: {
    bg: "bg-destructive/8",
    border: "border-l-destructive",
    text: "text-destructive",
    iconColor: "text-destructive",
    defaultIcon: <XCircle className="size-4 shrink-0" aria-hidden />,
  },
};

function Banner({
  variant = "info",
  title,
  children,
  dismissible = true,
  onDismiss,
  icon,
  className,
}: BannerProps) {
  const [dismissed, setDismissed] = React.useState(false);

  const handleDismiss = () => {
    setDismissed(true);
    onDismiss?.();
  };

  if (dismissed) return null;

  const config = variantConfig[variant];
  const resolvedIcon = icon ?? config.defaultIcon;

  return (
    <div
      data-ocid="banner"
      className={cn(
        "w-full border-l-4 px-4 py-3 transition-opacity duration-200",
        config.bg,
        config.border,
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <span className={cn("mt-0.5", config.iconColor)}>{resolvedIcon}</span>

        <div className="min-w-0 flex-1">
          {title && (
            <p
              className={cn("text-sm font-semibold leading-snug", config.text)}
            >
              {title}
            </p>
          )}
          <div className="text-sm text-foreground [&+*]:mt-1">{children}</div>
        </div>

        {dismissible && (
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss"
            data-ocid="banner.close_button"
            className="ml-auto shrink-0 rounded p-0.5 text-muted-foreground transition-colors duration-200 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-4" aria-hidden />
          </button>
        )}
      </div>
    </div>
  );
}

export { Banner };
export type { BannerProps, BannerVariant };
