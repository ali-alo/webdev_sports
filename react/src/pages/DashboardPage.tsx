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
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/card";
import { PageShell } from "../components/ui/page-shell";
import { SectionHeader } from "../components/ui/section-header";
import { StatCard } from "../components/ui/stat-card";
import { Badge } from "../components/ui/badge";
import { BadgeDisplay } from "../components/BadgeDisplay";
import { clearStoredUser } from "../lib/auth";
import { getDashboard } from "../services/dashboard";

type StoredUser = {
  success: boolean;
  errorMessage?: string;
  userId: number;
  name: string;
  email: string;
  token?: string;
};

type ActivityItem = {
  id: number;
  sportType: string;
  duration: number;
  distance?: number;
  calories?: number;
  activityDate?: string;
  notes?: string;
};

type ProfileData = {
  id: number;
  name: string;
  email: string;
  age?: number;
  sex?: string;
  height?: number;
  weight?: number;
  fitnessLevel?: string;
  personalGoal?: string;
};

type ActivityStats = {
  totalSessions: number;
  totalDistance: number;
  totalCalories: number;
  totalDuration: number;
  streak: number;
};

type BadgeItem = {
  name: string;
  description: string;
};

type ChallengeItem = {
  id: number;
  title: string;
  endDate?: string;
  metric: string;
};

const SPORT_COLORS: Record<string, string> = {
  running: "bg-blue-100 text-blue-700",
  cycling: "bg-green-100 text-green-700",
  swimming: "bg-cyan-100 text-cyan-700",
  walking: "bg-amber-100 text-amber-700",
  yoga: "bg-purple-100 text-purple-700",
  strength: "bg-orange-100 text-orange-700",
  skiing: "bg-indigo-100 text-indigo-700",
  snowboarding: "bg-slate-100 text-slate-700",
  skating: "bg-pink-100 text-pink-700",
  jogging: "bg-orange-100 text-orange-700",
};

function sportColor(type: string) {
  return SPORT_COLORS[type.toLowerCase()] ?? "bg-gray-100 text-gray-700";
}

function formatDuration(mins: number) {
  if (mins < 60) return `${mins}m`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

function getWeeklyChartData(activities: ActivityItem[]) {
  const buckets: Record<string, { week: string; distance: number; calories: number }> = {};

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

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [stats, setStats] = useState<ActivityStats | null>(null);
  const [badges, setBadges] = useState<BadgeItem[]>([]);
  const [challenges, setChallenges] = useState<ChallengeItem[]>([]);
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

    async function load() {
      try {
        setLoading(true);
        setLoadError("");

        const res = await getDashboard();

        if (!cancelled) {
          setProfile(res.data.profile);
          setStats(res.data.stats);
          setActivities(res.data.activities ?? []);
          setBadges(res.data.badges ?? []);
          setChallenges(res.data.challenges ?? []);
        }
      } catch (err: any) {
        if (!cancelled) {
          setLoadError(
            err?.response?.data?.errorMessage ||
              err?.message ||
              "Could not load dashboard data"
          );
          setProfile(null);
          setStats(null);
          setActivities([]);
          setBadges([]);
          setChallenges([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [navigate, user]);

  const streakMessage = useMemo(() => {
    const streak = stats?.streak ?? 0;

    if (streak >= 30) return "Unstoppable. You're absolutely on fire. 🔥";
    if (streak >= 14) return "Amazing consistency. Keep the momentum going. 💪";
    if (streak >= 7) return "One full week strong. You're on fire! 🔥";
    if (streak >= 3) return "Nice rhythm. Keep building the habit.";
    if (streak >= 1) return "Great start. Come back tomorrow and extend it.";
    return "Log an activity today to start your streak.";
  }, [stats]);

  const recentActivities = useMemo(() => {
    return [...activities]
      .sort((a, b) => {
        const da = a.activityDate ? new Date(a.activityDate).getTime() : 0;
        const db = b.activityDate ? new Date(b.activityDate).getTime() : 0;
        return db - da;
      })
      .slice(0, 5);
  }, [activities]);

  const weeklyData = useMemo(() => getWeeklyChartData(activities), [activities]);

  if (!user) return null;

  if (loading) {
    return <DashboardLayoutSkeleton />;
  }

  return (
    <DashboardLayout>
      <PageShell>
        <SectionHeader
          title={`Welcome back, ${profile?.name?.split(" ")[0] ?? "Athlete"} 👋`}
          description="Here's your fitness overview"
          action={
            <Button
              onClick={() => navigate("/activities/new")}
              className="gap-2 shadow-sm"
            >
              <Plus className="h-4 w-4" />
              Log Activity
            </Button>
          }
        />

        {loadError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {loadError}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          <StatCard
            label="Total Sessions"
            value={stats?.totalSessions ?? 0}
            icon={Activity}
            iconClassName="text-blue-600"
            iconBgClassName="bg-blue-50"
          />
          <StatCard
            label="Total Distance"
            value={`${Number(stats?.totalDistance ?? 0).toFixed(1)} km`}
            icon={Route}
            iconClassName="text-green-600"
            iconBgClassName="bg-green-50"
          />
          <StatCard
            label="Total Calories"
            value={`${Math.round(Number(stats?.totalCalories ?? 0))} kcal`}
            icon={Flame}
            iconClassName="text-orange-600"
            iconBgClassName="bg-orange-50"
          />
          <StatCard
            label="Total Duration"
            value={formatDuration(Number(stats?.totalDuration ?? 0))}
            icon={Timer}
            iconClassName="text-purple-600"
            iconBgClassName="bg-purple-50"
          />
          <StatCard
            label="Streak"
            value={`${stats?.streak ?? 0} days 🔥`}
            icon={Flame}
            iconClassName="text-orange-600"
            iconBgClassName="bg-orange-50"
          />
        </div>

        <Card className="border-orange-100 bg-orange-50/50">
          <CardContent className="p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                <Flame className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-orange-900">
                  Streak status
                </h3>
                <p className="mt-1 text-sm text-orange-800">
                  {streakMessage}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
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
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Achievements</CardTitle>
          </CardHeader>
          <CardContent>
            <BadgeDisplay badges={badges} />
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Recent Activities</CardTitle>
                <button
                  type="button"
                  onClick={() => navigate("/activities")}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  View all
                </button>
              </div>
            </CardHeader>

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
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Challenges You Joined</CardTitle>
                <button
                  type="button"
                  onClick={() => navigate("/challenges")}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  View all
                </button>
              </div>
            </CardHeader>

            <div className="divide-y divide-border/40">
              {challenges.length === 0 ? (
                <div className="px-5 py-10 text-center">
                  <Trophy className="mx-auto mb-2 h-8 w-8 text-muted-foreground/40" />
                  <p className="text-sm text-muted-foreground">No active challenges yet</p>
                </div>
              ) : (
                challenges.map((c) => (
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
                        {c.endDate
                          ? `Ends ${new Date(c.endDate).toLocaleDateString()}`
                          : "No end date"}
                      </p>
                    </div>

                    <Badge variant="secondary" className="capitalize">
                      {c.metric}
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </PageShell>
    </DashboardLayout>
  );
}