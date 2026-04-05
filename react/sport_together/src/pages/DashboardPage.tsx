import { Link, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { Button } from "../components/ui/button";
import {
  Zap,
  LogOut,
  Activity,
  Flame,
  Trophy,
  Target,
  ArrowLeft,
} from "lucide-react";
import { clearStoredUser, getStoredUser } from "../lib/auth";
import { getMyActivities, type ActivityItem } from "../components/Dashboard";

type SafeUser = {
  success: boolean;
  userId: number;
  name: string;
  email: string;
  token?: string;
};

export function DashboardPage() {
  const navigate = useNavigate();

  const storedUser = getStoredUser();
  const user: SafeUser = storedUser ?? {
    success: false,
    userId: 0,
    name: "",
    email: "",
    token: "",
  };

  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (!storedUser) {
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
  }, [navigate]);

  function handleLogout() {
    clearStoredUser();
    navigate("/login");
  }

  const stats = useMemo(() => {
    const workouts = activities.length;

    const totalCalories = activities.reduce(
      (sum, item) => sum + (item.calories ?? 0),
      0
    );

    const totalDistance = activities.reduce(
      (sum, item) => sum + (item.distance ?? 0),
      0
    );

    const recentGoal = "Run 50 km this month";

    const goalProgress = Math.min(
      100,
      totalDistance > 0 ? Math.round((totalDistance / 50) * 100) : 0
    );

    return {
      workouts,
      totalCalories,
      totalDistance,
      goalProgress,
      recentGoal,
    };
  }, [activities]);

  const recentActivities = useMemo(() => {
    return [...activities]
      .sort((a, b) => {
        const da = a.activityDate ? new Date(a.activityDate).getTime() : 0;
        const db = b.activityDate ? new Date(b.activityDate).getTime() : 0;
        return db - da;
      })
      .slice(0, 3);
  }, [activities]);

  if (!storedUser) {
    return null;
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-[10%] top-[-80px] h-[260px] w-[260px] rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute bottom-[-80px] right-[8%] h-[240px] w-[240px] rounded-full bg-emerald-400/10 blur-3xl" />
      </div>

      <header className="border-b border-border/60 bg-card/80 backdrop-blur">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary shadow-sm">
              <Zap className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Sport Together</p>
              <h1 className="text-base font-semibold">Dashboard</h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              Home
            </Link>

            <Button
              variant="outline"
              className="rounded-2xl"
              onClick={handleLogout}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="container py-10">
        <div className="mb-8">
          <p className="text-sm text-muted-foreground">Welcome back</p>
          <h2 className="text-3xl font-bold tracking-tight">
            {user.name || "Athlete"} 👋
          </h2>
          <p className="mt-2 text-muted-foreground">
            Here is your activity overview and fitness progress.
          </p>
        </div>

        {loading && (
          <div className="mb-6 rounded-2xl border border-border/60 bg-card p-4 text-sm text-muted-foreground">
            Loading dashboard data...
          </div>
        )}

        {!loading && loadError && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {loadError}
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-3xl border border-border/60 bg-card p-6 shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <Activity className="h-5 w-5" />
            </div>
            <p className="text-sm text-muted-foreground">Workouts</p>
            <p className="mt-2 text-3xl font-bold">{stats.workouts}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Logged activities
            </p>
          </div>

          <div className="rounded-3xl border border-border/60 bg-card p-6 shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
              <Flame className="h-5 w-5" />
            </div>
            <p className="text-sm text-muted-foreground">Calories burned</p>
            <p className="mt-2 text-3xl font-bold">{stats.totalCalories}</p>
            <p className="mt-1 text-sm text-muted-foreground">All activities</p>
          </div>

          <div className="rounded-3xl border border-border/60 bg-card p-6 shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <Trophy className="h-5 w-5" />
            </div>
            <p className="text-sm text-muted-foreground">Distance</p>
            <p className="mt-2 text-3xl font-bold">
              {stats.totalDistance.toFixed(1)} km
            </p>
            <p className="mt-1 text-sm text-muted-foreground">Total tracked</p>
          </div>

          <div className="rounded-3xl border border-border/60 bg-card p-6 shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-green-600">
              <Target className="h-5 w-5" />
            </div>
            <p className="text-sm text-muted-foreground">Goal progress</p>
            <p className="mt-2 text-3xl font-bold">{stats.goalProgress}%</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {stats.recentGoal}
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <section className="rounded-3xl border border-border/60 bg-card p-6 shadow-sm">
            <h3 className="text-lg font-semibold">Recent activity</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              A quick look at your latest sessions.
            </p>

            <div className="mt-6 space-y-4">
              {recentActivities.length > 0 ? (
                recentActivities.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-2xl bg-secondary p-4"
                  >
                    <div>
                      <p className="font-medium">{item.sportType}</p>
                      <p className="text-sm text-muted-foreground">
                        {item.distance ? `${item.distance} km • ` : ""}
                        {item.duration} min
                      </p>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {item.activityDate
                        ? new Date(item.activityDate).toLocaleDateString()
                        : "Recent"}
                    </span>
                  </div>
                ))
              ) : (
                <div className="rounded-2xl bg-secondary p-4 text-sm text-muted-foreground">
                  No activities yet. Add your first workout to see it here.
                </div>
              )}
            </div>
          </section>

          <section className="rounded-3xl border border-border/60 bg-card p-6 shadow-sm">
            <h3 className="text-lg font-semibold">Current challenge</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Mock preview until challenge backend is connected
            </p>

            <div className="mt-6 space-y-4">
              {[
                { name: "Emma", score: "68 km", width: "100%" },
                {
                  name: "You",
                  score: `${stats.totalDistance.toFixed(1)} km`,
                  width: "88%",
                },
                { name: "Lucas", score: "54 km", width: "78%" },
              ].map((item) => (
                <div key={item.name}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="font-medium">{item.name}</span>
                    <span className="text-muted-foreground">{item.score}</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-secondary">
                    <div
                      className="h-2.5 rounded-full bg-primary"
                      style={{ width: item.width }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}