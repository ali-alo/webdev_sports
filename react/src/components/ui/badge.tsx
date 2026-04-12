import React from "react";

type BadgeProps = {
  children: React.ReactNode;
  variant?: "default" | "secondary";
  className?: string;
};

export function Badge({
  children,
  variant = "default",
  className = "",
}: BadgeProps) {
  const base =
    "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium";

  const styles =
    variant === "secondary"
      ? "bg-muted text-muted-foreground"
      : "bg-primary/10 text-primary";

  return <span className={`${base} ${styles} ${className}`}>{children}</span>;
}