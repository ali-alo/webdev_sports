import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  Flame,
  Plus,
  Route,
  Timer,
  Trophy,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import DashboardLayout from "../components/DashboardLayout";
import { DashboardLayoutSkeleton } from "../components/DashboardLayoutSkeleton";
import { Button } from "../components/ui/button";
import { clearStoredUser } from "../lib/auth";
import { getMyActivities, type ActivityItem } from "../components/Dashboard";

const SPORT_COLORS: Record<string, string> = {
  running: "bg-blue-100 text-blue-700",
  cycling: "bg-green-100 text-green-700",
  swimming: "bg-cyan-100 text-cyan-700",
  walking: "bg-amber-100 text-amber-700",
  yoga: "bg-purple-100 text-purple-700",
  strength: "bg-orange-100 text-orange-700",
};

function sportColor(type: string) {
  return SPORT_COLORS[type.toLowerCase()] ?? "bg-gray-100 text-gray-700";
}

function formatDuration(mins: number) {
  if (mins < 60) return `${mins}m`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

function getWeeklyChartData(activities: ActivityItem[]) {
  const buckets: Record<
    string,
    { week: string; distance: number; calories: number }
  > = {};

  activities.forEach((activity) => {
    const date = activity.activityDate ? new Date(activity.activityDate) : new Date();

    const weekStart = new Date(date);
    weekStart.setDate(date.getDate() - date.getDay());

    const weekKey = weekStart.toISOString().slice(0, 10);

    if (!buckets[weekKey]) {
      buckets[weekKey] = {
        week: weekKey,
        distance: 0,
        calories: 0,
      };
    }

    buckets[weekKey].distance += activity.distance ?? 0;
    buckets[weekKey].calories += activity.calories ?? 0;
  });

  return Object.values(buckets)
    .sort((a, b) => a.week.localeCompare(b.week))
    .slice(-4);
}

type StoredUser = {
  success: boolean;
  errorMessage?: string;
  userId: number;
  name: string;
  email: string;
  token?: string;
};

export function DashboardPage() {
  const navigate = useNavigate();

  const storedUserRaw = localStorage.getItem("user");

  const user = useMemo<StoredUser | null>(() => {
    if (!storedUserRaw) return null;

    try {
      return JSON.parse(storedUserRaw) as StoredUser;
    } catch {
      return null;
    }
  }, [storedUserRaw]);

  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [chartMetric, setChartMetric] = useState<"distance" | "calories">(
    "distance"
  );

  useEffect(() => {
    if (!user) {
      clearStoredUser();
      navigate("/login", { replace: true });
      return;
    }

    let cancelled = false;

    async function loadDashboard() {
      try {
        setLoading(true);
        setLoadError("");

        const response = await getMyActivities();

        if (!cancelled) {
          setActivities(response.data);
        }
      } catch (err: any) {
        if (!cancelled) {
          setLoadError(
            err?.response?.data?.errorMessage ||
              err?.message ||
              "Could not load dashboard data"
          );
          setActivities([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [navigate, storedUserRaw, user]);

  const stats = useMemo(() => {
    const totalSessions = activities.length;
    const totalDistance = activities.reduce(
      (sum, item) => sum + (item.distance ?? 0),
      0
    );
    const totalCalories = activities.reduce(
      (sum, item) => sum + (item.calories ?? 0),
      0
    );
    const totalDuration = activities.reduce(
      (sum, item) => sum + (item.duration ?? 0),
      0
    );

    return {
      totalSessions,
      totalDistance,
      totalCalories,
      totalDuration,
    };
  }, [activities]);

  const weeklyData = useMemo(() => getWeeklyChartData(activities), [activities]);

  const recentActivities = useMemo(() => {
    return [...activities]
      .sort((a, b) => {
        const da = a.activityDate ? new Date(a.activityDate).getTime() : 0;
        const db = b.activityDate ? new Date(b.activityDate).getTime() : 0;
        return db - da;
      })
      .slice(0, 5);
  }, [activities]);

  const statCards = [
    {
      label: "Total Sessions",
      value: stats.totalSessions,
      icon: Activity,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Total Distance",
      value: `${Number(stats.totalDistance).toFixed(1)} km`,
      icon: Route,
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      label: "Total Calories",
      value: `${Math.round(Number(stats.totalCalories))} kcal`,
      icon: Flame,
      color: "text-orange-600",
      bg: "bg-orange-50",
    },
    {
      label: "Total Duration",
      value: formatDuration(Number(stats.totalDuration)),
      icon: Timer,
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
  ];

  if (!user) return null;

  if (loading) {
    return <DashboardLayoutSkeleton />;
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Welcome back, {user.name?.split(" ")[0] ?? "Athlete"} 👋
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Here&apos;s your fitness overview
            </p>
          </div>

          <Button onClick={() => navigate("/activities/new")} className="gap-2 shadow-sm">
            <Plus className="h-4 w-4" />
            Log Activity
          </Button>
        </div>

        {loadError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {loadError}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {statCards.map((card) => (
            <div
              key={card.label}
              className="rounded-xl border border-border/60 bg-card p-5 shadow-sm"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {card.label}
                </span>
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-lg ${card.bg}`}
                >
                  <card.icon className={`h-4 w-4 ${card.color}`} />
                </div>
              </div>
              <p className="text-2xl font-bold tracking-tight">{card.value}</p>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-border/60 bg-card p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-sm font-semibold">Weekly Progress (Last 4 Weeks)</h2>

            <div className="overflow-hidden rounded-lg border border-border">
              <div className="flex">
                <button
                  type="button"
                  onClick={() => setChartMetric("distance")}
                  className={`px-3 py-1.5 text-xs ${
                    chartMetric === "distance"
                      ? "bg-primary text-primary-foreground"
                      : "bg-background text-muted-foreground"
                  }`}
                >
                  Distance
                </button>
                <button
                  type="button"
                  onClick={() => setChartMetric("calories")}
                  className={`px-3 py-1.5 text-xs ${
                    chartMetric === "calories"
                      ? "bg-primary text-primary-foreground"
                      : "bg-background text-muted-foreground"
                  }`}
                >
                  Calories
                </button>
              </div>
            </div>
          </div>

          {weeklyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={weeklyData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--color-border)"
                  vertical={false}
                />
                <XAxis
                  dataKey="week"
                  stroke="var(--color-muted-foreground)"
                  style={{ fontSize: "12px" }}
                  tickFormatter={(d) =>
                    new Date(d).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })
                  }
                />
                <YAxis
                  stroke="var(--color-muted-foreground)"
                  style={{ fontSize: "12px" }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--color-background)",
                    border: "1px solid var(--color-border)",
                    borderRadius: "8px",
                  }}
                  labelStyle={{ color: "var(--color-foreground)" }}
                  formatter={(value) => {
                    const numericValue =
                      typeof value === "number" ? value : Number(value ?? 0);

                    return [
                      chartMetric === "distance"
                        ? `${numericValue.toFixed(1)} km`
                        : `${Math.round(numericValue)} kcal`,
                      chartMetric === "distance" ? "Distance" : "Calories",
                    ];
                  }}
                />
                <Bar
                  dataKey={chartMetric}
                  fill={chartMetric === "distance" ? "#3B82F6" : "#F59E0B"}
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="rounded-xl bg-secondary p-8 text-center text-sm text-muted-foreground">
              No chart data yet. Add activities to see weekly progress.
            </div>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-border/60 bg-card shadow-sm">
            <div className="flex items-center justify-between border-b border-border/40 px-5 py-4">
              <h2 className="text-sm font-semibold">Recent Activities</h2>
              <button
                type="button"
                onClick={() => navigate("/activities")}
                className="text-xs font-medium text-primary hover:underline"
              >
                View all
              </button>
            </div>

            <div className="divide-y divide-border/40">
              {recentActivities.length === 0 ? (
                <div className="px-5 py-10 text-center">
                  <Activity className="mx-auto mb-2 h-8 w-8 text-muted-foreground/40" />
                  <p className="text-sm text-muted-foreground">No activities yet</p>
                  <button
                    type="button"
                    onClick={() => navigate("/activities/new")}
                    className="mt-1 text-xs font-medium text-primary hover:underline"
                  >
                    Log your first one
                  </button>
                </div>
              ) : (
                recentActivities.map((act) => (
                  <div key={act.id} className="flex items-center gap-3 px-5 py-3.5">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${sportColor(
                        act.sportType
                      )}`}
                    >
                      <Activity className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium capitalize">
                        {act.sportType}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDuration(act.duration)}
                        {act.distance ? ` · ${act.distance} km` : ""}
                        {" · "}
                        {act.activityDate
                          ? new Date(act.activityDate).toLocaleDateString()
                          : "Recent"}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-medium text-orange-600">
                      {Math.round(act.calories ?? 0)} kcal
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-xl border border-border/60 bg-card shadow-sm">
            <div className="flex items-center justify-between border-b border-border/40 px-5 py-4">
              <h2 className="text-sm font-semibold">Active Challenges</h2>
              <button
                type="button"
                onClick={() => navigate("/challenges")}
                className="text-xs font-medium text-primary hover:underline"
              >
                View all
              </button>
            </div>

            <div className="divide-y divide-border/40">
              {[{ id: 1, title: "Monthly Running Challenge", endDate: new Date(), metric: "distance" }].map(
                (c) => (
                  <div
                    key={c.id}
                    className="flex cursor-pointer items-center gap-3 px-5 py-3.5 transition-colors hover:bg-muted/40"
                    onClick={() => navigate(`/challenges/${c.id}`)}
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50">
                      <Trophy className="h-3.5 w-3.5 text-amber-600" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{c.title}</p>
                      <p className="text-xs text-muted-foreground">
                        Ends {new Date(c.endDate).toLocaleDateString()}
                      </p>
                    </div>

                    <span className="shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium capitalize text-muted-foreground">
                      {c.metric}
                    </span>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}