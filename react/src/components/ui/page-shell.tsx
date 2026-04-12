import * as React from "react";
import { cn } from "../../lib/utils";

type PageShellProps = {
  children: React.ReactNode;
  className?: string;
};

export function PageShell({ children, className }: PageShellProps) {
  return <div className={cn("mx-auto max-w-5xl space-y-8", className)}>{children}</div>;
}