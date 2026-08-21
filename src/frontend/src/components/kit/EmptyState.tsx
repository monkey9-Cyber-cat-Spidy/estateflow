import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import React from "react";

interface EmptyStateAction {
  label: string;
  onClick: () => void;
  variant?: "primary" | "ghost";
}

interface EmptyStateSecondaryAction {
  label: string;
  onClick: () => void;
}

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: EmptyStateAction;
  secondaryAction?: EmptyStateSecondaryAction;
  className?: string;
}

const EmptyStateInner = React.memo(function EmptyState({
  icon,
  title,
  description,
  action,
  secondaryAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-2 text-center",
        className,
      )}
    >
      {icon && (
        <div className="text-muted-foreground/50 [&>svg]:h-10 [&>svg]:w-10">
          {icon}
        </div>
      )}
      <p className="text-sm font-medium text-muted-foreground">{title}</p>
      {description && (
        <p className="text-sm text-muted-foreground/70 max-w-xs">
          {description}
        </p>
      )}
      {(action || secondaryAction) && (
        <div className="flex flex-col items-center gap-1.5 mt-1">
          {action && (
            <Button
              variant={action.variant === "primary" ? "default" : "ghost"}
              onClick={action.onClick}
            >
              {action.label}
            </Button>
          )}
          {secondaryAction && (
            <Button variant="ghost" onClick={secondaryAction.onClick}>
              {secondaryAction.label}
            </Button>
          )}
        </div>
      )}
    </div>
  );
});

export const EmptyState = EmptyStateInner;
