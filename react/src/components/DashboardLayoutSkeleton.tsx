export function DashboardLayoutSkeleton() {
  return (
    <div className="flex min-h-screen bg-background">
      <div className="hidden w-64 border-r border-border/60 bg-card p-4 md:block">
        <div className="mb-6 flex items-center gap-3">
          <div className="h-10 w-10 animate-pulse rounded-2xl bg-muted" />
          <div className="space-y-2">
            <div className="h-3 w-24 animate-pulse rounded bg-muted" />
            <div className="h-4 w-20 animate-pulse rounded bg-muted" />
          </div>
        </div>

        <div className="space-y-2">
          <div className="h-10 w-full animate-pulse rounded-xl bg-muted" />
          <div className="h-10 w-full animate-pulse rounded-xl bg-muted" />
          <div className="h-10 w-full animate-pulse rounded-xl bg-muted" />
          <div className="h-10 w-full animate-pulse rounded-xl bg-muted" />
        </div>
      </div>

      <div className="flex-1 p-4 md:p-6">
        <div className="mb-6 h-10 w-48 animate-pulse rounded-xl bg-muted" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="h-32 animate-pulse rounded-xl bg-muted" />
          <div className="h-32 animate-pulse rounded-xl bg-muted" />
          <div className="h-32 animate-pulse rounded-xl bg-muted" />
          <div className="h-32 animate-pulse rounded-xl bg-muted" />
        </div>
        <div className="mt-6 h-72 animate-pulse rounded-xl bg-muted" />
      </div>
    </div>
  );
}