import { useEffect, useState } from "react";
import { Activity, Check, Search, UserPlus, Users, X } from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import { PageShell } from "../components/ui/page-shell";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";

import {
  acceptFriendRequest,
  cancelFriendRequest,
  declineFriendRequest,
  getFriendsFeed,
  getMyFriends,
  getPendingReceivedRequests,
  getPendingSentRequests,
  searchUsers,
  sendFriendRequest,
  type FriendFeedActivity,
  type FriendSearchResult,
  type FriendUser,
  type FriendshipResponse,
} from "../services/friendship";

function initials(name: string | null | undefined) {
  if (!name) return "U";
  return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
}

function formatDuration(mins: number) {
  if (mins < 60) return `${mins}m`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

type TabKey = "friends" | "requests" | "search" | "feed";

export function FriendsPage() {
  const [activeTab, setActiveTab] = useState<TabKey>("friends");

  const [friends, setFriends] = useState<FriendUser[]>([]);
  const [pending, setPending] = useState<FriendshipResponse[]>([]);
  const [sentRequests, setSentRequests] = useState<FriendshipResponse[]>([]);
  const [searchResults, setSearchResults] = useState<FriendSearchResult[]>([]);
  const [feed, setFeed] = useState<FriendFeedActivity[]>([]);

  const [searchQuery, setSearchQuery] = useState("");

  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [friendsRes, pendingRes, sentRes, feedRes] = await Promise.all([
        getMyFriends(),
        getPendingReceivedRequests(),
        getPendingSentRequests(),
        getFriendsFeed(),
      ]);

      setFriends(friendsRes.data.data ?? []);
      setPending(pendingRes.data.data ?? []);
      setSentRequests(sentRes.data.data ?? []);
      setFeed(feedRes.data.data ?? []);
    } catch (err: any) {
      setError(
        err?.response?.data?.errorMessage ||
          err?.message ||
          "Failed to load friends page."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchQuery.trim().length < 2) {
        setSearchResults([]);
        return;
      }

      try {
        setSearchLoading(true);
        const res = await searchUsers(searchQuery.trim());
        setSearchResults(res.data.data ?? []);
      } catch (err: any) {
        setError(
          err?.response?.data?.errorMessage ||
            err?.message ||
            "Failed to search users."
        );
      } finally {
        setSearchLoading(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  async function handleAccept(friendshipId: number) {
    try {
      setActionLoadingId(friendshipId);
      await acceptFriendRequest(friendshipId);
      await loadData();
    } catch (err: any) {
      setError(
        err?.response?.data?.errorMessage ||
          err?.message ||
          "Failed to accept request."
      );
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleDecline(friendshipId: number) {
    try {
      setActionLoadingId(friendshipId);
      await declineFriendRequest(friendshipId);
      await loadData();
    } catch (err: any) {
      setError(
        err?.response?.data?.errorMessage ||
          err?.message ||
          "Failed to decline request."
      );
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleCancel(friendshipId: number) {
    try {
      setActionLoadingId(friendshipId);
      await cancelFriendRequest(friendshipId);
      await loadData();
    } catch (err: any) {
      setError(
        err?.response?.data?.errorMessage ||
          err?.message ||
          "Failed to cancel request."
      );
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleSendRequest(receiverId: number) {
    try {
      setActionLoadingId(receiverId);
      await sendFriendRequest(receiverId);

      if (searchQuery.trim().length >= 2) {
        const searchRes = await searchUsers(searchQuery.trim());
        setSearchResults(searchRes.data.data ?? []);
      }

      await loadData();
    } catch (err: any) {
      setError(
        err?.response?.data?.errorMessage ||
          err?.message ||
          "Failed to send request."
      );
    } finally {
      setActionLoadingId(null);
    }
  }

  const pendingCount = pending.length;

  return (
    <DashboardLayout>
      <PageShell className="max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Friends</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {friends.length} friends · {pendingCount} pending request
            {pendingCount !== 1 ? "s" : ""}
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted p-1 sm:grid-cols-4">
          <button
            type="button"
            onClick={() => setActiveTab("friends")}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
              activeTab === "friends"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground"
            }`}
          >
            Friends ({friends.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("requests")}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
              activeTab === "requests"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground"
            }`}
          >
            Requests {pendingCount > 0 ? `(${pendingCount})` : ""}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("search")}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
              activeTab === "search"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground"
            }`}
          >
            Find People
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("feed")}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
              activeTab === "feed"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground"
            }`}
          >
            Feed
          </button>
        </div>

        {loading ? (
          <Card className="p-8 text-center text-sm text-muted-foreground">
            Loading...
          </Card>
        ) : (
          <>
            {activeTab === "friends" && (
              <Card className="divide-y divide-border/40 overflow-hidden">
                {friends.length === 0 ? (
                  <div className="py-14 text-center">
                    <Users className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
                    <p className="text-sm font-medium text-muted-foreground">
                      No friends yet
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Search for people to connect with
                    </p>
                  </div>
                ) : (
                  friends.map((f) => (
                    <div key={f.id} className="flex items-center gap-3 px-5 py-3.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border bg-primary/10 text-xs font-semibold text-primary">
                        {initials(f.name)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {f.name || "Unknown"}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {f.email || ""}
                        </p>
                      </div>
                      {f.fitnessLevel && (
                        <Badge variant="secondary" className="shrink-0 text-xs capitalize">
                          {f.fitnessLevel}
                        </Badge>
                      )}
                    </div>
                  ))
                )}
              </Card>
            )}

            {activeTab === "requests" && (
              <div className="space-y-6">
                <Card className="divide-y divide-border/40 overflow-hidden">
                  <div className="px-5 py-4">
                    <h2 className="text-sm font-semibold">Received Requests</h2>
                  </div>

                  {pending.length === 0 ? (
                    <div className="py-12 text-center">
                      <UserPlus className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
                      <p className="text-sm text-muted-foreground">
                        No pending requests
                      </p>
                    </div>
                  ) : (
                    pending.map((req) => (
                      <div key={req.id} className="flex items-center gap-3 px-5 py-3.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border bg-primary/10 text-xs font-semibold text-primary">
                          {initials(req.senderName)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">
                            {req.senderName || "Unknown"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Wants to be your friend
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 w-8 p-0 hover:border-red-200 hover:bg-red-50 hover:text-red-500"
                            onClick={() => handleDecline(req.id)}
                            disabled={actionLoadingId === req.id}
                          >
                            <X className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            className="h-8 w-8 p-0"
                            onClick={() => handleAccept(req.id)}
                            disabled={actionLoadingId === req.id}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </Card>

                <Card className="divide-y divide-border/40 overflow-hidden">
                  <div className="px-5 py-4">
                    <h2 className="text-sm font-semibold">Sent Requests</h2>
                  </div>

                  {sentRequests.length === 0 ? (
                    <div className="py-12 text-center">
                      <Users className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
                      <p className="text-sm text-muted-foreground">
                        No sent requests
                      </p>
                    </div>
                  ) : (
                    sentRequests.map((req) => (
                      <div key={req.id} className="flex items-center gap-3 px-5 py-3.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border bg-primary/10 text-xs font-semibold text-primary">
                          {initials(req.receiverName)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">
                            {req.receiverName || "Unknown"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Request pending
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 gap-1.5 text-xs"
                          onClick={() => handleCancel(req.id)}
                          disabled={actionLoadingId === req.id}
                        >
                          <X className="h-3 w-3" />
                          Cancel
                        </Button>
                      </div>
                    ))
                  )}
                </Card>
              </div>
            )}

            {activeTab === "search" && (
              <div className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search by name or email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>

                <Card className="divide-y divide-border/40 overflow-hidden">
                  {searchQuery.trim().length < 2 ? (
                    <div className="py-12 text-center">
                      <Search className="mx-auto mb-2 h-8 w-8 text-muted-foreground/30" />
                      <p className="text-sm text-muted-foreground">
                        Type at least 2 characters to search
                      </p>
                    </div>
                  ) : searchLoading ? (
                    <div className="py-12 text-center">
                      <p className="text-sm text-muted-foreground">Searching...</p>
                    </div>
                  ) : searchResults.length === 0 ? (
                    <div className="py-12 text-center">
                      <p className="text-sm text-muted-foreground">
                        No users found for "{searchQuery}"
                      </p>
                    </div>
                  ) : (
                    searchResults.map((u) => (
                      <div key={u.id} className="flex items-center gap-3 px-5 py-3.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border bg-primary/10 text-xs font-semibold text-primary">
                          {initials(u.name)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">
                            {u.name || "Unknown"}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {u.email || ""}
                          </p>
                        </div>

                        <div className="shrink-0">
                          {u.friendshipStatus === "accepted" ? (
                            <Badge variant="secondary" className="text-xs">
                              Friends
                            </Badge>
                          ) : u.friendshipStatus === "pending" ? (
                            <Badge variant="secondary" className="text-xs">
                              Pending
                            </Badge>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 gap-1.5 text-xs"
                              onClick={() => handleSendRequest(u.id)}
                              disabled={actionLoadingId === u.id}
                            >
                              <UserPlus className="h-3 w-3" />
                              Add
                            </Button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </Card>
              </div>
            )}

            {activeTab === "feed" && (
              <Card className="divide-y divide-border/40 overflow-hidden">
                {feed.length === 0 ? (
                  <div className="py-14 text-center">
                    <Activity className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
                    <p className="text-sm font-medium text-muted-foreground">
                      No activity from friends yet
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Add friends to see their workouts here
                    </p>
                  </div>
                ) : (
                  feed.map((act) => (
                    <div key={act.id} className="flex items-center gap-3 px-5 py-3.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border bg-primary/10 text-xs font-semibold text-primary">
                        {initials(act.userName)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">
                          <span className="text-foreground">{act.userName || "Friend"}</span>
                          <span className="font-normal text-muted-foreground">
                            {" "}logged a{" "}
                          </span>
                          <span className="capitalize">{act.sportType}</span>
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDuration(act.duration)}
                          {act.distance ? ` · ${act.distance} km` : ""}
                          {" · "}
                          {new Date(act.activityDate).toLocaleDateString()}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs font-medium text-orange-600">
                        {Math.round(act.calories ?? 0)} kcal
                      </span>
                    </div>
                  ))
                )}
              </Card>
            )}
          </>
        )}
      </PageShell>
    </DashboardLayout>
  );
}