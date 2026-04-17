import { useEffect, useState } from "react";
import { Check, Clock3, UserPlus, Users, X } from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import { PageShell } from "../components/ui/page-shell";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";

import {
  acceptFriendRequest,
  cancelFriendRequest,
  declineFriendRequest,
  getMyFriends,
  getPendingReceivedRequests,
  getPendingSentRequests,
  type FriendUser,
  type FriendshipResponse,
} from "../services/friendship";

function initials(name: string | null | undefined) {
  if (!name) return "U";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

type TabKey = "friends" | "received" | "sent";

export function FriendsPage() {
  const [activeTab, setActiveTab] = useState<TabKey>("friends");

  const [friends, setFriends] = useState<FriendUser[]>([]);
  const [receivedRequests, setReceivedRequests] = useState<FriendshipResponse[]>([]);
  const [sentRequests, setSentRequests] = useState<FriendshipResponse[]>([]);

  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [friendsRes, receivedRes, sentRes] = await Promise.all([
        getMyFriends(),
        getPendingReceivedRequests(),
        getPendingSentRequests(),
      ]);

      setFriends(friendsRes.data.data ?? []);
      setReceivedRequests(receivedRes.data.data ?? []);
      setSentRequests(sentRes.data.data ?? []);
    } catch (err: any) {
      setError(
        err?.response?.data?.errorMessage ||
          err?.message ||
          "Failed to load friendships."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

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

  return (
    <DashboardLayout>
      <PageShell className="max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Friends</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {friends.length} friends · {receivedRequests.length} pending received ·{" "}
            {sentRequests.length} pending sent
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("friends")}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
              activeTab === "friends"
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            Friends ({friends.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("received")}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
              activeTab === "received"
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            Requests Received ({receivedRequests.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("sent")}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
              activeTab === "sent"
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            Requests Sent ({sentRequests.length})
          </button>
        </div>

        {loading ? (
          <Card className="p-8 text-center text-sm text-muted-foreground">
            Loading friendships...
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
                      Send some friend requests to build your network
                    </p>
                  </div>
                ) : (
                  friends.map((friend) => (
                    <div
                      key={friend.id}
                      className="flex items-center gap-3 px-5 py-4"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border bg-primary/10 text-xs font-semibold text-primary">
                        {initials(friend.name)}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {friend.name || "Unknown"}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {friend.email || ""}
                        </p>
                      </div>

                      {friend.fitnessLevel && (
                        <Badge variant="secondary" className="capitalize">
                          {friend.fitnessLevel}
                        </Badge>
                      )}
                    </div>
                  ))
                )}
              </Card>
            )}

            {activeTab === "received" && (
              <Card className="divide-y divide-border/40 overflow-hidden">
                {receivedRequests.length === 0 ? (
                  <div className="py-14 text-center">
                    <UserPlus className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
                    <p className="text-sm font-medium text-muted-foreground">
                      No pending requests
                    </p>
                  </div>
                ) : (
                  receivedRequests.map((request) => (
                    <div
                      key={request.id}
                      className="flex items-center gap-3 px-5 py-4"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border bg-primary/10 text-xs font-semibold text-primary">
                        {initials(request.senderName)}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {request.senderName || "Unknown"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Wants to be your friend
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-8 w-8 p-0 hover:border-red-200 hover:bg-red-50 hover:text-red-500"
                          onClick={() => handleDecline(request.id)}
                          disabled={actionLoadingId === request.id}
                        >
                          <X className="h-4 w-4" />
                        </Button>

                        <Button
                          type="button"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() => handleAccept(request.id)}
                          disabled={actionLoadingId === request.id}
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </Card>
            )}

            {activeTab === "sent" && (
              <Card className="divide-y divide-border/40 overflow-hidden">
                {sentRequests.length === 0 ? (
                  <div className="py-14 text-center">
                    <Clock3 className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
                    <p className="text-sm font-medium text-muted-foreground">
                      No sent requests
                    </p>
                  </div>
                ) : (
                  sentRequests.map((request) => (
                    <div
                      key={request.id}
                      className="flex items-center gap-3 px-5 py-4"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border bg-primary/10 text-xs font-semibold text-primary">
                        {initials(request.receiverName)}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {request.receiverName || "Unknown"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Request pending
                        </p>
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="gap-1.5"
                        onClick={() => handleCancel(request.id)}
                        disabled={actionLoadingId === request.id}
                      >
                        <X className="h-3.5 w-3.5" />
                        Cancel
                      </Button>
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