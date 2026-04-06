import * as React from "react";
import { cn } from "../../lib/utils";
import { Card } from "./card";

type StatCardProps = {
  label: string;
  value: React.ReactNode;
  icon: React.ElementType;
  iconClassName?: string;
  iconBgClassName?: string;
  className?: string;
};

export function StatCard({
  label,
  value,
  icon: Icon,
  iconClassName = "text-blue-600",
  iconBgClassName = "bg-blue-50",
  className,
}: StatCardProps) {
  return (
    <Card className={cn("p-5", className)}>
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </span>
        <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg", iconBgClassName)}>
          <Icon className={cn("h-4 w-4", iconClassName)} />
        </div>
      </div>
      <p className="text-2xl font-bold tracking-tight">{value}</p>
    </Card>
  );
}