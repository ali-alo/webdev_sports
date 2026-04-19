import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Crown,
  Loader2,
  Medal,
  Trophy,
  Users,
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import { PageShell } from "../components/ui/page-shell";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";

import {
  getChallenge,
  getChallengeLeaderboard,
  joinChallenge,
  type ChallengeItem,
  type ChallengeLeaderboardEntry,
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

function initials(name: string | null | undefined) {
  if (!name) return "U";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function metricUnit(metric: string) {
  if (metric === "distance") return "km";
  if (metric === "duration") return "min";
  return "";
}

function rankColor(rank: number) {
  if (rank === 1) return "text-amber-500";
  if (rank === 2) return "text-gray-400";
  if (rank === 3) return "text-amber-700";
  return "text-muted-foreground";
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

export function ChallengeDetailPage() {
  const navigate = useNavigate();
  const params = useParams();
  const challengeId = Number(params.id);

  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;

  const [challenge, setChallenge] = useState<ChallengeItem | null>(null);
  const [leaderboard, setLeaderboard] = useState<ChallengeLeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState("");

  async function loadPage() {
    try {
      setLoading(true);
      setError("");

      const [challengeRes, leaderboardRes] = await Promise.all([
        getChallenge(challengeId),
        getChallengeLeaderboard(challengeId),
      ]);

      setChallenge(challengeRes.data.data ?? null);
      setLeaderboard(leaderboardRes.data.data ?? []);
    } catch (err: any) {
      setError(
        err?.response?.data?.errorMessage ||
          err?.message ||
          "Failed to load challenge."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!Number.isFinite(challengeId)) return;
    loadPage();
  }, [challengeId]);

  const isParticipating = useMemo(() => {
    if (!currentUser) return false;
    return leaderboard.some((entry) => entry.userId === currentUser.userId);
  }, [leaderboard, currentUser]);

  async function handleJoin() {
    try {
      setJoining(true);
      setError("");

      const res = await joinChallenge(challengeId);

      if (res.data.success) {
        await loadPage();
      } else {
        setError(res.data.errorMessage || "Failed to join challenge.");
      }
    } catch (err: any) {
      setError(
        err?.response?.data?.errorMessage ||
          err?.message ||
          "Failed to join challenge."
      );
    } finally {
      setJoining(false);
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <PageShell className="max-w-3xl">
          <div className="flex items-center justify-center py-20 text-muted-foreground">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Loading...
          </div>
        </PageShell>
      </DashboardLayout>
    );
  }

  if (!challenge) {
    return (
      <DashboardLayout>
        <PageShell className="max-w-3xl">
          <div className="py-20 text-center">
            <p className="text-muted-foreground">Challenge not found</p>
            <button
              onClick={() => navigate("/challenges")}
              className="mt-2 text-sm text-primary hover:underline"
            >
              Back to challenges
            </button>
          </div>
        </PageShell>
      </DashboardLayout>
    );
  }

  const status = challengeStatus(challenge.startDate, challenge.endDate);
  const unit = metricUnit(challenge.metric);

  return (
    <DashboardLayout>
      <PageShell className="max-w-3xl">
        <button
          onClick={() => navigate("/challenges")}
          className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Challenges
        </button>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        <Card className="p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50">
              <Trophy className="h-6 w-6 text-amber-600" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight">
                  {challenge.title}
                </h1>
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${status.color}`}
                >
                  {status.label}
                </span>
              </div>

              {challenge.description && (
                <p className="mb-3 text-sm text-muted-foreground">
                  {challenge.description}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  {new Date(challenge.startDate).toLocaleDateString()} –{" "}
                  {new Date(challenge.endDate).toLocaleDateString()}
                </span>

                <span className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5" />
                  {challenge.participantsCount} participant
                  {challenge.participantsCount !== 1 ? "s" : ""}
                </span>

                <Badge variant="secondary" className="text-xs capitalize">
                  {challenge.metric}
                </Badge>

                <Badge variant="secondary" className="text-xs">
                  {sportTypeLabel(challenge.sportType)}
                </Badge>
              </div>
            </div>
          </div>

          {!isParticipating && (
            <div className="mt-5 border-t border-border/40 pt-5">
              <Button
                className="w-full gap-2"
                onClick={handleJoin}
                disabled={joining}
              >
                {joining ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Joining...
                  </>
                ) : (
                  <>
                    <Users className="h-4 w-4" />
                    Join Challenge
                  </>
                )}
              </Button>
            </div>
          )}
        </Card>

        <Card className="overflow-hidden">
          <div className="flex items-center gap-2 border-b border-border/40 px-5 py-4">
            <Medal className="h-4 w-4 text-amber-500" />
            <h2 className="text-sm font-semibold">Leaderboard</h2>
          </div>

          <div className="divide-y divide-border/40">
            {leaderboard.length === 0 ? (
              <div className="py-12 text-center">
                <Trophy className="mx-auto mb-2 h-8 w-8 text-muted-foreground/30" />
                <p className="text-sm text-muted-foreground">No scores yet</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Log activities during the challenge period to appear here
                </p>
              </div>
            ) : (
              leaderboard.map((entry) => {
                const isCurrentUser = entry.userId === currentUser?.userId;

                return (
                  <div
                    key={entry.userId}
                    className={`flex items-center gap-4 px-5 py-3.5 ${
                      isCurrentUser ? "bg-primary/5" : ""
                    }`}
                  >
                    <div
                      className={`w-7 shrink-0 text-center text-sm font-bold ${rankColor(
                        entry.rank
                      )}`}
                    >
                      {entry.rank === 1 ? (
                        <Crown className="mx-auto h-4 w-4 text-amber-500" />
                      ) : (
                        `#${entry.rank}`
                      )}
                    </div>

                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border bg-primary/10 text-xs font-semibold text-primary">
                      {initials(entry.userName)}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {entry.userName}
                        {isCurrentUser && (
                          <span className="ml-1.5 text-xs font-normal text-primary">
                            (you)
                          </span>
                        )}
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-sm font-bold">
                        {challenge.metric === "distance"
                          ? entry.score.toFixed(1)
                          : Math.round(entry.score)}
                      </p>
                      <p className="text-xs text-muted-foreground">{unit}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>
      </PageShell>
    </DashboardLayout>
  );
}