import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Calendar,
  Loader2,
  Plus,
  Trophy,
  Users,
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import { PageShell } from "../components/ui/page-shell";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";

import {
  createChallenge,
  getAllChallenges,
  getMyChallenges,
  joinChallenge,
  type ChallengeItem,
} from "../services/challenge";

const SPORT_TYPES = [
  { value: "running", label: "🏃 Running" },
  { value: "cycling", label: "🚴 Cycling" },
  { value: "swimming", label: "🏊 Swimming" },
  { value: "walking", label: "🚶 Walking" },
  { value: "skiing", label: "⛷️ Skiing" },
  { value: "snowboarding", label: "🏂 Snowboarding" },
  { value: "skating", label: "⛸️ Skating" },
  { value: "jogging", label: "🏃‍♂️ Jogging" },
] as const;

function sportTypeLabel(value: string) {
  return SPORT_TYPES.find((s) => s.value === value)?.label ?? value;
}

function challengeStatus(start: string, end: string) {
  const now = new Date();
  if (new Date(start) > now) {
    return { label: "Upcoming", color: "bg-blue-100 text-blue-700" };
  }
  if (new Date(end) < now) {
    return { label: "Ended", color: "bg-gray-100 text-gray-500" };
  }
  return { label: "Active", color: "bg-green-100 text-green-700" };
}

function metricLabel(metric: string) {
  if (metric === "distance") return "Distance";
  if (metric === "duration") return "Duration";
  return metric;
}

type TabKey = "all" | "mine";

export function ChallengesPage() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<TabKey>("all");

  const [allChallenges, setAllChallenges] = useState<ChallengeItem[]>([]);
  const [myChallenges, setMyChallenges] = useState<ChallengeItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");

  const [open, setOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [sportType, setSportType] = useState("running");
  const [metric, setMetric] = useState<"distance" | "duration">("distance");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [creating, setCreating] = useState(false);
  const [joiningId, setJoiningId] = useState<number | null>(null);

  async function loadChallenges() {
    try {
      setLoading(true);
      setLoadError("");

      const [allRes, mineRes] = await Promise.all([
        getAllChallenges(),
        getMyChallenges(),
      ]);

      setAllChallenges(allRes.data.data ?? []);
      setMyChallenges(mineRes.data.data ?? []);
    } catch (err: any) {
      setLoadError(
        err?.response?.data?.errorMessage ||
          err?.message ||
          "Failed to load challenges"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadChallenges();
  }, []);

  const myIds = useMemo(() => {
    return new Set(myChallenges.map((c) => c.id));
  }, [myChallenges]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setActionError("");

    if (!title.trim() || !startDate || !endDate) {
      setActionError("Please fill all required fields.");
      return;
    }

    if (new Date(endDate) < new Date(startDate)) {
      setActionError("End date must be after or equal to start date.");
      return;
    }

    try {
      setCreating(true);

      const res = await createChallenge({
        title: title.trim(),
        description: description.trim() || undefined,
        sportType,
        metric,
        startDate,
        endDate,
      });

      if (res.data.success) {
        setOpen(false);
        setTitle("");
        setDescription("");
        setSportType("running");
        setMetric("distance");
        setStartDate("");
        setEndDate("");
        await loadChallenges();
      } else {
        setActionError(res.data.errorMessage || "Failed to create challenge.");
      }
    } catch (err: any) {
      setActionError(
        err?.response?.data?.errorMessage ||
          err?.message ||
          "Failed to create challenge."
      );
    } finally {
      setCreating(false);
    }
  }

  async function handleJoin(challengeId: number) {
    try {
      setActionError("");
      setJoiningId(challengeId);

      const res = await joinChallenge(challengeId);

      if (res.data.success) {
        await loadChallenges();
      } else {
        setActionError(res.data.errorMessage || "Failed to join challenge.");
      }
    } catch (err: any) {
      setActionError(
        err?.response?.data?.errorMessage ||
          err?.message ||
          "Failed to join challenge."
      );
    } finally {
      setJoiningId(null);
    }
  }

  function ChallengeCard({ challenge }: { challenge: ChallengeItem }) {
    const status = challengeStatus(challenge.startDate, challenge.endDate);
    const joined = myIds.has(challenge.id);

    return (
      <div
        className="flex cursor-pointer items-center gap-4 px-5 py-4 transition-colors hover:bg-muted/30"
        onClick={() => navigate(`/challenges/${challenge.id}`)}
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50">
          <Trophy className="h-4 w-4 text-amber-600" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-sm font-semibold">{challenge.title}</p>
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${status.color}`}
            >
              {status.label}
            </span>
          </div>

          <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {new Date(challenge.startDate).toLocaleDateString()} –{" "}
              {new Date(challenge.endDate).toLocaleDateString()}
            </span>

            <Badge variant="secondary" className="text-[10px] capitalize">
              {metricLabel(challenge.metric)}
            </Badge>

            <Badge variant="secondary" className="text-[10px]">
              {sportTypeLabel(challenge.sportType)}
            </Badge>
          </div>

          {challenge.description && (
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {challenge.description}
            </p>
          )}
        </div>

        <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
          {joined ? (
            <Badge
              variant="secondary"
              className="border-green-200 bg-green-50 text-xs text-green-600"
            >
              Joined
            </Badge>
          ) : (
            <Button
              size="sm"
              variant="outline"
              className="h-8 gap-1 text-xs"
              onClick={() => handleJoin(challenge.id)}
              disabled={joiningId === challenge.id}
            >
              <Users className="h-3 w-3" />
              {joiningId === challenge.id ? "Joining..." : "Join"}
            </Button>
          )}
        </div>
      </div>
    );
  }

  const listToRender = activeTab === "all" ? allChallenges : myChallenges;

  return (
    <DashboardLayout>
      <PageShell className="max-w-4xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Challenges</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {allChallenges.length} challenges available
            </p>
          </div>

          <Button className="gap-2 shadow-sm" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            Create Challenge
          </Button>
        </div>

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

        {open && (
          <Card className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Create a Challenge</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Title *</label>
                <Input
                  placeholder="e.g. Longest running distance this week"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <textarea
                  placeholder="Optional description..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Sport Type *</label>
                  <select
                    value={sportType}
                    onChange={(e) => setSportType(e.target.value)}
                    className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                  >
                    {SPORT_TYPES.map((sport) => (
                      <option key={sport.value} value={sport.value}>
                        {sport.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Metric *</label>
                  <select
                    value={metric}
                    onChange={(e) =>
                      setMetric(e.target.value as "distance" | "duration")
                    }
                    className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="distance">Distance (km)</option>
                    <option value="duration">Duration (minutes)</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Start Date *</label>
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">End Date *</label>
                  <Input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={creating}>
                {creating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Challenge"
                )}
              </Button>
            </form>
          </Card>
        )}

        <Card className="overflow-hidden p-2">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("all")}
              className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
                activeTab === "all"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              All Challenges ({allChallenges.length})
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("mine")}
              className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
                activeTab === "mine"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              My Challenges ({myChallenges.length})
            </button>
          </div>
        </Card>

        <Card className="overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-16 text-sm text-muted-foreground">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Loading challenges...
            </div>
          ) : listToRender.length === 0 ? (
            <div className="py-14 text-center">
              <Trophy className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
              <p className="text-sm font-medium text-muted-foreground">
                {activeTab === "all"
                  ? "No challenges yet"
                  : "You haven't joined any challenges"}
              </p>
              {activeTab === "all" && (
                <p className="mt-1 text-xs text-muted-foreground">
                  Create the first one!
                </p>
              )}
            </div>
          ) : (
            <div className="divide-y divide-border/40">
              {listToRender.map((challenge) => (
                <ChallengeCard key={challenge.id} challenge={challenge} />
              ))}
            </div>
          )}
        </Card>
      </PageShell>
    </DashboardLayout>
  );
}