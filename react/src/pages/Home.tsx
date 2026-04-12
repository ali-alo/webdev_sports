import {
  Activity,
  Trophy,
  Users,
  Zap,
  ArrowRight,
  Flame,
  BarChart3,
  LogOut,
  LayoutDashboard,
} from "lucide-react";
import { motion, type Variants } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { Button } from "../components/ui/button";
import { clearStoredUser, getStoredUser, type StoredUser } from "../lib/auth";

const features = [
  {
    icon: Activity,
    title: "Track Activities",
    description:
      "Log runs, rides, swims, walks and gym sessions with automatic calorie estimation.",
    color: "bg-blue-50 text-blue-600",
  },
  {
    icon: Users,
    title: "Connect with Friends",
    description:
      "Add friends, follow their progress, and stay motivated through shared fitness goals.",
    color: "bg-green-50 text-green-600",
  },
  {
    icon: Trophy,
    title: "Join Challenges",
    description:
      "Compete in weekly or monthly challenges and rise through the leaderboard.",
    color: "bg-amber-50 text-amber-600",
  },
  {
    icon: BarChart3,
    title: "See Your Progress",
    description:
      "Visualize your distance, workout duration, and consistency over time in one dashboard.",
    color: "bg-purple-50 text-purple-600",
  },
];

const leaderboard = [
  { name: "Emma", value: "68 km", width: "100%" },
  { name: "You", value: "61 km", width: "88%" },
  { name: "Lucas", value: "54 km", width: "78%" },
];

const fadeUp: Variants = {
  hidden: {
    opacity: 0,
    y: 28,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut",
    },
  },
};

export function Home() {
  const navigate = useNavigate();
  const [user, setUser] = useState<StoredUser | null>(getStoredUser());

  useEffect(() => {
    const syncAuth = () => {
      const nextUser = getStoredUser();
      setUser(nextUser);

      if (nextUser?.token) {
        navigate("/dashboard", { replace: true });
      }
    };

    syncAuth();

    window.addEventListener("storage", syncAuth);
    window.addEventListener("auth-changed", syncAuth as EventListener);

    return () => {
      window.removeEventListener("storage", syncAuth);
      window.removeEventListener("auth-changed", syncAuth as EventListener);
    };
  }, [navigate]);

  const isLoggedIn = useMemo(() => !!user?.token, [user]);

  function handleLogout() {
    clearStoredUser();
    setUser(null);
    window.dispatchEvent(new Event("auth-changed"));
    navigate("/", { replace: true });
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background text-foreground">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-[-120px] h-[320px] w-[320px] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl" />
        <div className="absolute right-[10%] top-[420px] h-[240px] w-[240px] rounded-full bg-emerald-400/10 blur-3xl" />
      </div>

      <nav className="sticky top-0 z-50 border-b border-border/60 bg-card/75 backdrop-blur-xl">
        <div className="container flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-primary shadow-sm">
              <Zap className="h-4 w-4 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight">Sport Together</span>
          </Link>

          <div className="flex items-center gap-3">
            {!isLoggedIn ? (
              <>
                <Button asChild variant="ghost" className="rounded-xl">
                  <Link to="/login">Sign in</Link>
                </Button>

                <Button asChild className="rounded-xl shadow-md">
                  <Link to="/register">Get started</Link>
                </Button>
              </>
            ) : (
              <>
                <Button asChild variant="ghost" className="rounded-xl">
                  <Link to="/dashboard">
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Dashboard
                  </Link>
                </Button>

                <Button
                  variant="outline"
                  className="rounded-xl"
                  onClick={handleLogout}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign out
                </Button>
              </>
            )}
          </div>
        </div>
      </nav>

      <section className="container pt-20 pb-20 md:pt-28 md:pb-28">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <div className="text-center lg:text-left">
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0 }}
              className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary"
            >
              <Flame className="h-3.5 w-3.5" />
              Fitness feels better together
            </motion.div>

            <motion.h1
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.1 }}
              className="mx-auto mb-5 max-w-3xl text-5xl font-bold leading-tight tracking-tight md:text-6xl lg:mx-0"
            >
              Track your workouts.{" "}
              <span className="text-primary">Challenge your friends.</span>{" "}
              Stay consistent.
            </motion.h1>

            <motion.p
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.2 }}
              className="mx-auto mb-9 max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl lg:mx-0"
            >
              Sport Together helps you log activities, follow progress, join
              challenges, and turn your fitness journey into something social
              and motivating.
            </motion.p>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.3 }}
              className="flex flex-col items-center gap-3 sm:flex-row lg:items-start"
            >
              {!isLoggedIn ? (
                <>
                  <Button
                    asChild
                    size="lg"
                    className="rounded-2xl px-8 shadow-lg transition-transform hover:scale-[1.02]"
                  >
                    <Link to="/register">
                      Get started free
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>

                  <Button
                    asChild
                    variant="secondary"
                    size="lg"
                    className="rounded-2xl px-8"
                  >
                    <Link to="/login">Sign in</Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    asChild
                    size="lg"
                    className="rounded-2xl px-8 shadow-lg transition-transform hover:scale-[1.02]"
                  >
                    <Link to="/dashboard">
                      Go to dashboard
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>

                  <Button
                    variant="secondary"
                    size="lg"
                    className="rounded-2xl px-8"
                    onClick={handleLogout}
                  >
                    Sign out
                  </Button>
                </>
              )}
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, ease: "easeOut", delay: 0.15 }}
            className="relative"
          >
            <div className="rounded-[28px] border border-border/60 bg-card p-5 shadow-[0_20px_60px_rgba(0,0,0,0.08)]">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">This week</p>
                  <h3 className="text-2xl font-bold">Your Dashboard</h3>
                </div>
                <div className="rounded-2xl bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
                  +12%
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-secondary p-4">
                  <p className="text-sm text-muted-foreground">Distance</p>
                  <p className="mt-2 text-3xl font-bold">42.6 km</p>
                  <p className="mt-1 text-sm text-green-600">+8.4 km this week</p>
                </div>

                <div className="rounded-2xl bg-secondary p-4">
                  <p className="text-sm text-muted-foreground">Calories</p>
                  <p className="mt-2 text-3xl font-bold">3,280</p>
                  <p className="mt-1 text-sm text-blue-600">Across 6 activities</p>
                </div>
              </div>

              <div className="mt-4 rounded-2xl bg-secondary p-4">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="font-semibold">Monthly Challenge</p>
                    <p className="text-sm text-muted-foreground">
                      Most running distance
                    </p>
                  </div>
                  <div className="rounded-xl bg-amber-100 px-3 py-1 text-sm font-medium text-amber-700">
                    Rank #2
                  </div>
                </div>

                <div className="space-y-3">
                  {leaderboard.map((item) => (
                    <div key={item.name}>
                      <div className="mb-1 flex items-center justify-between text-sm">
                        <span className="font-medium">{item.name}</span>
                        <span className="text-muted-foreground">{item.value}</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-background">
                        <div
                          className="h-2.5 rounded-full bg-primary"
                          style={{ width: item.width }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="absolute -bottom-5 -left-5 hidden rounded-2xl border border-border/60 bg-card px-4 py-3 shadow-lg md:block">
              <p className="text-sm text-muted-foreground">Current streak</p>
              <p className="text-lg font-bold">9 days 🔥</p>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="container pb-20 md:pb-28">
        <div className="mb-10 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Features
          </p>
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
            Everything you need to stay motivated
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {features.map((f, index) => (
            <motion.div
              key={f.title}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.25 }}
              transition={{ delay: index * 0.08 }}
              className="rounded-3xl border border-border/60 bg-card p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
            >
              <div
                className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${f.color}`}
              >
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mb-2 text-lg font-semibold">{f.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {f.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="container pb-24">
        <div className="rounded-[32px] bg-primary px-6 py-14 text-center text-white shadow-[0_20px_60px_rgba(59,130,246,0.28)] md:px-10">
          <h2 className="mb-3 text-3xl font-bold md:text-4xl">
            Ready to make every workout count?
          </h2>
          <p className="mx-auto mb-8 max-w-2xl text-base text-primary-foreground/85 md:text-lg">
            Create your account, track your first session, and invite friends to
            your first challenge.
          </p>

          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            {!isLoggedIn ? (
              <>
                <Button
                  asChild
                  variant="secondary"
                  size="lg"
                  className="rounded-2xl px-8"
                >
                  <Link to="/register">Create account</Link>
                </Button>

                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="rounded-2xl border-white/30 bg-white/10 px-8 text-white hover:bg-white/20"
                >
                  <Link to="/login">Sign in</Link>
                </Button>
              </>
            ) : (
              <>
                <Button
                  asChild
                  variant="secondary"
                  size="lg"
                  className="rounded-2xl px-8"
                >
                  <Link to="/dashboard">Go to dashboard</Link>
                </Button>

                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-2xl border-white/30 bg-white/10 px-8 text-white hover:bg-white/20"
                  onClick={handleLogout}
                >
                  Sign out
                </Button>
              </>
            )}
          </div>
        </div>
      </section>

      <footer className="border-t border-border/60 py-8">
        <div className="container flex flex-col items-center justify-between gap-3 text-sm text-muted-foreground md:flex-row">
          <p>© {new Date().getFullYear()} Sport Together</p>
          <div className="flex items-center gap-5">
            {!isLoggedIn ? (
              <>
                <Link
                  to="/login"
                  className="transition-colors hover:text-foreground"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="transition-colors hover:text-foreground"
                >
                  Register
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/dashboard"
                  className="transition-colors hover:text-foreground"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="transition-colors hover:text-foreground"
                >
                  Sign out
                </button>
              </>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}