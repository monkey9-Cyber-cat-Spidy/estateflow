import type { LucideIcon } from "lucide-react";
import type React from "react";

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number | React.ReactNode;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  className?: string;
}

export default function StatCard({
  icon: Icon,
  label,
  value,
  change,
  changeType = "neutral",
  className = "",
}: StatCardProps) {
  const changeColor =
    changeType === "positive"
      ? "text-success"
      : changeType === "negative"
        ? "text-destructive"
        : "text-muted-foreground";

  return (
    <div
      className={`bg-card border border-border rounded-lg p-5 card-shadow ${className}`}
      data-ocid="dashboard.stat.card"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
            {label}
          </p>
          <p className="text-2xl font-bold text-foreground font-display">
            {value}
          </p>
          {change && (
            <p
              className={`text-xs mt-1.5 font-medium ${changeColor}`}
              aria-label={
                changeType === "positive"
                  ? `up ${change}`
                  : changeType === "negative"
                    ? `down ${change}`
                    : `no change, ${change}`
              }
            >
              <span aria-hidden="true">{change}</span>
            </p>
          )}
        </div>
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-primary" />
        </div>
      </div>
    </div>
  );
}
