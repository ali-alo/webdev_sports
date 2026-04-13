import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Activity, Filter, Plus, Trash2 } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import { PageShell } from "../components/ui/page-shell";
import { SectionHeader } from "../components/ui/section-header";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { getMyActivities, deleteActivity, type ActivityItem } from "../services/activity";
import { useEffect } from "react";

const SPORT_COLORS: Record<string, string> = {
  running: "bg-blue-100 text-blue-700",
  cycling: "bg-green-100 text-green-700",
  swimming: "bg-cyan-100 text-cyan-700",
  walking: "bg-amber-100 text-amber-700",
  skiing: "bg-indigo-100 text-indigo-700",
  snowboarding: "bg-slate-100 text-slate-700",
  skating: "bg-pink-100 text-pink-700",
  jogging: "bg-orange-100 text-orange-700",
};

function sportColor(type: string) {
  return SPORT_COLORS[type.toLowerCase()] ?? "bg-gray-100 text-gray-700";
}

function formatDuration(mins: number) {
  if (mins < 60) return `${mins} min`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

type SortKey = "date" | "duration" | "distance" | "calories";

export function ActivitiesPage() {
  const navigate = useNavigate();

  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    async function loadActivities() {
      try {
        setLoading(true);
        setLoadError("");
        const response = await getMyActivities();
        setActivities(response.data);
      } catch (err: any) {
        setLoadError(
          err?.response?.data?.errorMessage ||
          err?.message ||
          "Failed to load activities"
        );
      } finally {
        setLoading(false);
      }
    }

    loadActivities();
  }, []);

  const sportTypes = useMemo(() => {
    return Array.from(
      new Set(activities.map((a) => a.sportType.toLowerCase()))
    ).sort();
  }, [activities]);

  const filteredAndSorted = useMemo(() => {
    const filtered = activities.filter((a) =>
      filterType === "all" ? true : a.sportType.toLowerCase() === filterType
    );

    return [...filtered].sort((a, b) => {
      if (sortKey === "date") {
        return (
          new Date(b.activityDate ?? 0).getTime() -
          new Date(a.activityDate ?? 0).getTime()
        );
      }

      if (sortKey === "duration") {
        return b.duration - a.duration;
      }

      if (sortKey === "distance") {
        return (b.distance ?? 0) - (a.distance ?? 0);
      }

      return (b.calories ?? 0) - (a.calories ?? 0);
    });
  }, [activities, filterType, sortKey]);

  async function handleDelete(activityId: number) {
    try {
      setActionError("");
      setDeletingId(activityId);

      const response = await deleteActivity(activityId);

      if (response.data.success) {
        setActivities((prev) => prev.filter((a) => a.id !== activityId));
      } else {
        setActionError(response.data.errorMessage || "Failed to delete activity");
      }
    } catch (err: any) {
      setActionError(
        err?.response?.data?.errorMessage ||
        err?.message ||
        "Failed to delete activity"
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <DashboardLayout>
      <PageShell>
        <SectionHeader
          title="Activities"
          description={`${filteredAndSorted.length} workout${filteredAndSorted.length === 1 ? "" : "s"} shown`}
          action={
            <Button onClick={() => navigate("/activities/new")} className="gap-2 shadow-sm">
              <Plus className="h-4 w-4" />
              Log Activity
            </Button>
          }
        />

        <Card className="p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Filter className="h-4 w-4" />
              <span>Filter & sort</span>
            </div>

            <div className="flex flex-wrap gap-3">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="all">All types</option>
                {sportTypes.map((type) => (
                  <option key={type} value={type}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </option>
                ))}
              </select>

              <select
                value={sortKey}
                onChange={(e) => setSortKey(e.target.value as SortKey)}
                className="rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="date">Sort by date</option>
                <option value="duration">Sort by duration</option>
                <option value="distance">Sort by distance</option>
                <option value="calories">Sort by calories</option>
              </select>
            </div>
          </div>
        </Card>

        {loadError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {loadError}
          </div>
        )}

        {actionError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {actionError}
          </div>
        )}

        <Card className="overflow-hidden">
          {loading ? (
            <div className="py-16 text-center text-sm text-muted-foreground">
              Loading activities...
            </div>
          ) : filteredAndSorted.length === 0 ? (
            <div className="py-16 text-center">
              <Activity className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
              <p className="text-sm font-medium text-muted-foreground">
                No activities found
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {filterType !== "all" ? "Try another filter" : "Log your first workout"}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border/40">
              {filteredAndSorted.map((act) => (
                <div
                  key={act.id}
                  className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-muted/30"
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${sportColor(
                      act.sportType
                    )}`}
                  >
                    <Activity className="h-4 w-4" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold capitalize">
                        {act.sportType}
                      </p>
                      <span className="text-xs text-muted-foreground">
                        {act.activityDate
                          ? new Date(act.activityDate).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })
                          : ""}
                      </span>
                    </div>

                    <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <span>{formatDuration(act.duration)}</span>
                      {act.distance ? <span>{act.distance.toFixed(2)} km</span> : null}
                      <span className="font-medium text-orange-600">
                        {Math.round(act.calories ?? 0)} kcal
                      </span>
                    </div>

                    {act.notes && (
                      <p className="mt-1 truncate text-xs italic text-muted-foreground">
                        "{act.notes}"
                      </p>
                    )}
                  </div>

                  <Badge variant="secondary" className="capitalize">
                    {act.sportType}
                  </Badge>

                  <button
                    type="button"
                    onClick={() => handleDelete(act.id)}
                    disabled={deletingId === act.id}
                    className="p-1.5 rounded-lg text-muted-foreground/70 hover:text-red-500 hover:bg-red-50 transition"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </PageShell>
    </DashboardLayout>
  );
}