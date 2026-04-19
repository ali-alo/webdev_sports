import { useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Activity, Filter, Plus, Trash2 } from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import { PageShell } from "../components/ui/page-shell";
import { SectionHeader } from "../components/ui/section-header";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";

import {
  getMyActivities,
  deleteActivity,
  type ActivityItem,
} from "../services/activity";

import {
  addReaction,
  removeReaction,
  getActivityReactions,
  type ReactionItem,
} from "../services/activityInteraction";

const QUICK_REACTIONS = [
  { type: "like", emoji: "👍" },
  { type: "love", emoji: "❤️" },
  { type: "haha", emoji: "😂" },
  { type: "wow", emoji: "😮" },
];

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

const SPORT_EMOJIS: Record<string, string> = {
  running: "🏃",
  cycling: "🚴",
  swimming: "🏊",
  walking: "🚶",
  skiing: "⛷️",
  snowboarding: "🏂",
  skating: "⛸️",
  jogging: "🏃‍♂️",
};

function sportColor(type: string) {
  return SPORT_COLORS[type.toLowerCase()] ?? "bg-gray-100 text-gray-700";
}

function sportEmoji(type: string) {
  return SPORT_EMOJIS[type.toLowerCase()] ?? "🏅";
}

const WEATHER_META: Record<string, { icon: string; className: string }> = {
  clear: { icon: "☀️", className: "bg-yellow-50 text-yellow-700 border-yellow-200" },
  "partly cloudy": {
    icon: "⛅",
    className: "bg-sky-50 text-sky-700 border-sky-200",
  },
  fog: { icon: "🌫️", className: "bg-slate-50 text-slate-700 border-slate-200" },
  drizzle: { icon: "🌦️", className: "bg-cyan-50 text-cyan-700 border-cyan-200" },
  rain: { icon: "🌧️", className: "bg-blue-50 text-blue-700 border-blue-200" },
  snow: { icon: "❄️", className: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  "rain showers": {
    icon: "🌦️",
    className: "bg-blue-50 text-blue-700 border-blue-200",
  },
  "snow showers": {
    icon: "🌨️",
    className: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  thunderstorm: {
    icon: "⛈️",
    className: "bg-violet-50 text-violet-700 border-violet-200",
  },
  unknown: { icon: "❔", className: "bg-gray-50 text-gray-700 border-gray-200" },
};

function getWeatherMeta(condition?: string) {
  const normalized = condition?.toLowerCase().trim() ?? "unknown";
  return WEATHER_META[normalized] ?? WEATHER_META.unknown;
}

function formatTemperatureRange(min: number, max: number) {
  return `${Math.round(min)}-${Math.round(max)}°C`;
}

function formatDuration(mins: number) {
  if (mins < 60) return `${mins} min`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

type SortKey = "date" | "duration" | "distance" | "calories";

export function ActivitiesPage() {
  const navigate = useNavigate();

  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;

  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [reactionsMap, setReactionsMap] = useState<Record<number, ReactionItem[]>>({});

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");

  const [filterType, setFilterType] = useState("all");
  const [sortKey, setSortKey] = useState<SortKey>("date");

  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [reactionLoading, setReactionLoading] = useState<string | null>(null);

  // load activities
  useEffect(() => {
    async function loadActivities() {
      try {
        setLoading(true);
        setLoadError("");
        const res = await getMyActivities();
        setActivities(res.data);
      } catch {
        setLoadError("Failed to load activities");
      } finally {
        setLoading(false);
      }
    }

    loadActivities();
  }, []);

  // load reactions for all activities
  useEffect(() => {
    async function loadReactions() {
      try {
        const entries = await Promise.all(
          activities.map(async (a) => {
            const res = await getActivityReactions(a.id);
            return [a.id, res.data.data ?? []] as const;
          })
        );

        setReactionsMap(Object.fromEntries(entries));
      } catch {
        console.log("Failed to load reactions");
      }
    }

    if (activities.length > 0) loadReactions();
  }, [activities]);

  // filter & sort options
  const sportTypes = useMemo(() => {
    return Array.from(new Set(activities.map((a) => a.sportType.toLowerCase()))).sort();
  }, [activities]);

  const filteredAndSorted = useMemo(() => {
    const filtered = activities.filter((a) =>
      filterType === "all" ? true : a.sportType.toLowerCase() === filterType
    );

    return [...filtered].sort((a, b) => {
      const dateA = a.activityDate ? new Date(a.activityDate) : new Date(0);
      const dateB = b.activityDate ? new Date(b.activityDate) : new Date(0);

      if (sortKey === "date") return dateB.getTime() - dateA.getTime();
      if (sortKey === "duration") return b.duration - a.duration;
      if (sortKey === "distance") return (b.distance ?? 0) - (a.distance ?? 0);
      return (b.calories ?? 0) - (a.calories ?? 0);
    });
  }, [activities, filterType, sortKey]);

  // delete activity
  async function handleDelete(id: number) {
    try {
      setDeletingId(id);
      const res = await deleteActivity(id);

      if (res.data.success) {
        setActivities((prev) => prev.filter((a) => a.id !== id));
      }
    } catch {
      setActionError("Failed to delete activity");
    } finally {
      setDeletingId(null);
    }
  }

  // reactions
  async function handleReaction(activityId: number, type: string) {
    const current = reactionsMap[activityId] || [];
    const existing = current.find((r) => r.userId === currentUser?.userId);

    try {
      setReactionLoading(`${activityId}-${type}`);

      if (!existing) {
        await addReaction(activityId, type);
      } else if (existing.reactionType === type) {
        await removeReaction(existing.id);
      } else {
        await removeReaction(existing.id);
        await addReaction(activityId, type);
      }

      const res = await getActivityReactions(activityId);

      setReactionsMap((prev) => ({
        ...prev,
        [activityId]: res.data.data ?? [],
      }));
    } finally {
      setReactionLoading(null);
    }
  }

  function getCounts(id: number) {
    const counts: Record<string, number> = {};
    (reactionsMap[id] || []).forEach((r) => {
      counts[r.reactionType] = (counts[r.reactionType] ?? 0) + 1;
    });
    return counts;
  }

  function getMyReaction(id: number) {
    return (reactionsMap[id] || []).find(
      (r) => r.userId === currentUser?.userId
    );
  }

  return (
    <DashboardLayout>
      <PageShell>
        <SectionHeader
          title="Activities"
          description={`${filteredAndSorted.length} workouts`}
          action={
            <Button onClick={() => navigate("/activities/new")} className="gap-2">
              <Plus className="h-4 w-4" />
              Log Activity
            </Button>
          }
        />

        {/* filter */}
        <Card className="p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <Filter className="h-4 w-4" />
            Filter & Sort
          </div>

          <div className="flex gap-3 flex-wrap">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="h-9 w-40 rounded-xl border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="all">All</option>
              {sportTypes.map((t) => (
                <option key={t} value={t}>
                  {sportEmoji(t)} {t}
                </option>
              ))}
            </select>

            <select
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as SortKey)}
              className="h-9 w-44 rounded-xl border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="date">Date</option>
              <option value="duration">Duration</option>
              <option value="distance">Distance</option>
              <option value="calories">Calories</option>
            </select>
          </div>
        </Card>

        {loadError && <div className="text-red-500 text-sm">{loadError}</div>}
        {actionError && <div className="text-red-500 text-sm">{actionError}</div>}

        {/* list */}
        <Card className="divide-y">
          {loading ? (
            <div className="py-10 text-center text-muted-foreground">
              Loading...
            </div>
          ) : filteredAndSorted.length === 0 ? (
            <div className="py-10 text-center text-muted-foreground">
              No activities
            </div>
          ) : (
            filteredAndSorted.map((act) => {
              const counts = getCounts(act.id);
              const myReaction = getMyReaction(act.id);
              const weather = getWeatherMeta(act.weatherCondition);

              return (
                <div key={act.id} className="px-5 py-4 space-y-2">
                  {/* main */}
                  <div className="flex items-center gap-4">
                    <div
                      className={`h-10 w-10 flex items-center justify-center rounded-xl ${sportColor(
                        act.sportType
                      )}`}
                    >
                      <Activity className="h-4 w-4" />
                    </div>

                    <div>
                      <p className="font-semibold capitalize flex items-center gap-2">
                        <span>{act.sportType}</span>
                      </p>

                      <p className="text-xs text-muted-foreground">
                        {act.activityDate
                          ? new Date(act.activityDate).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })
                          : "No date"}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        {formatDuration(act.duration)}
                        {act.distance ? ` · ${act.distance} km` : ""}
                        {` · ${Math.round(act.calories ?? 0)} kcal`}
                      </p>
                    </div>
                    
                    {
                      act.notes ?
                        <div className="mx-10 hidden overflow-hidden  flex-1 self-stretch items-center rounded-xl border border-border/70 bg-muted/30 px-3 md:flex">
                          <p className="mr-2 shrink-0 text-xs text-muted-foreground">📝 Notes</p>
                          <p className="truncate text-sm text-foreground/90" title={act.notes}>
                            {act.notes.trim()}
                          </p>
                        </div>
                      : null
                    }
                    

                    <Badge className="ms-auto" variant="secondary">
                      {sportEmoji(act.sportType)} {act.sportType}
                    </Badge>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium ${weather.className}`}
                      title={act.weatherCondition || "unknown"}
                    >
                      <span>{weather.icon}</span>
                      <span>{formatTemperatureRange(act.minTemperature, act.maxTemperature)}</span>
                    </span>

                    <button
                      disabled={deletingId === act.id}
                      onClick={() => handleDelete(act.id)}
                      className="hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* reactions */}
                  <div className="flex gap-3 pl-14">
                    {QUICK_REACTIONS.map((r) => {
                      const active = myReaction?.reactionType === r.type;
                      const count = counts[r.type] ?? 0;

                      return (
                        <div key={r.type} className="flex flex-col items-center">
                          <button
                            disabled={reactionLoading === `${act.id}-${r.type}`}
                            onClick={() => handleReaction(act.id, r.type)}
                            className={`text-lg transition ${
                              active
                                ? "bg-blue-100 text-blue-600 scale-110 rounded-full px-2"
                                : "hover:scale-110"
                            }`}
                          >
                            {r.emoji}
                          </button>

                          {count > 0 && (
                            <span className="text-[10px] text-muted-foreground">
                              {count}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </Card>
      </PageShell>
    </DashboardLayout>
  );
}