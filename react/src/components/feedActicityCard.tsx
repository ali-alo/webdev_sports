import { useEffect, useMemo, useState } from "react";
import {
  MessageCircle,
  Send,
  Trash2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Card } from "./ui/card";

import {
  addComment,
  addReaction,
  deleteComment,
  getActivityComments,
  getActivityReactions,
  type CommentItem,
  type ReactionItem,
} from "./../services/activityInteraction";

type FeedActivity = {
  id: number;
  userId: number;
  userName: string;
  sportType: string;
  duration: number;
  distance?: number;
  calories?: number;
  activityDate: string;
};

type StoredUser = {
  success: boolean;
  userId: number;
  name: string;
  email: string;
};

const QUICK_REACTIONS = [
  { type: "like", emoji: "👍" },
  { type: "love", emoji: "❤️" },
  { type: "haha", emoji: "😂" },
  { type: "wow", emoji: "😮" },
];

function initials(name: string | null | undefined) {
  if (!name) return "U";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function formatDuration(mins: number) {
  if (mins < 60) return `${mins}m`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

function formatTime(dateString: string) {
  return new Date(dateString).toLocaleDateString();
}

export function FeedActivityCard({ activity }: { activity: FeedActivity }) {
  const storedUserRaw = localStorage.getItem("user");
  const currentUser: StoredUser | null = storedUserRaw
    ? JSON.parse(storedUserRaw)
    : null;

  const [comments, setComments] = useState<CommentItem[]>([]);
  const [reactions, setReactions] = useState<ReactionItem[]>([]);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [loadingInteractions, setLoadingInteractions] = useState(false);
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [reactionLoading, setReactionLoading] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function loadInteractions() {
    try {
      setLoadingInteractions(true);

      const [commentsRes, reactionsRes] = await Promise.all([
        getActivityComments(activity.id),
        getActivityReactions(activity.id),
      ]);

      setComments(commentsRes.data.data ?? []);
      setReactions(reactionsRes.data.data ?? []);
    } catch (err: any) {
      setError("Failed to load interactions.");
    } finally {
      setLoadingInteractions(false);
    }
  }

  useEffect(() => {
    loadInteractions();
  }, [activity.id]);

  // counts
  const reactionCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    reactions.forEach((r) => {
      counts[r.reactionType] = (counts[r.reactionType] ?? 0) + 1;
    });
    return counts;
  }, [reactions]);

  // my reaction
  const myReaction = useMemo(() => {
    return reactions.find((r) => r.userId === currentUser?.userId) ?? null;
  }, [reactions, currentUser?.userId]);

  // optimistic reaction handler
  async function handleReactionClick(reactionType: string) {
    if (!currentUser) return;

    const previous = [...reactions]; // backup for rollback

    // optimistic update
    setReactions((prev) => {
      const existing = prev.find(
        (r) => r.userId === currentUser.userId
      );

      if (!existing) {
        return [
          ...prev,
          {
            id: Date.now(),
            userId: currentUser.userId,
            userName: currentUser.name,
            activityId: activity.id,
            reactionType,
            createdAt: new Date().toISOString(),
          },
        ];
      }

      if (existing.reactionType === reactionType) {
        return prev.filter((r) => r.userId !== currentUser.userId);
      }

      return prev.map((r) =>
        r.userId === currentUser.userId
          ? { ...r, reactionType }
          : r
      );
    });

    try {
      setReactionLoading(reactionType);
      await addReaction(activity.id, reactionType);
    } catch (err) {
      // rollback if failed
      setReactions(previous);
      setError("Failed to react.");
    } finally {
      setReactionLoading(null);
    }
  }

  async function handleAddComment() {
    if (!commentText.trim()) return;

    try {
      setCommentSubmitting(true);

      await addComment(activity.id, commentText);

      setCommentText("");
      await loadInteractions();
      setCommentsOpen(true);
    } catch {
      setError("Failed to add comment.");
    } finally {
      setCommentSubmitting(false);
    }
  }

  async function handleDeleteComment(id: number) {
    try {
      await deleteComment(id);
      await loadInteractions();
    } catch {
      setError("Failed to delete comment.");
    }
  }

  return (
    <Card className="p-4 space-y-3">
      {/* HEADER */}
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold">
          {initials(activity.userName)}
        </div>

        <div className="flex-1">
          <p className="text-sm font-medium">{activity.userName}</p>
          <p className="text-xs text-muted-foreground">
            {formatTime(activity.activityDate)}
          </p>
        </div>
      </div>

      {/* ACTIVITY */}
      <div>
        <p className="text-sm">
          <span className="capitalize font-medium">
            {activity.sportType}
          </span>{" "}
          • {formatDuration(activity.duration)}
          {activity.distance ? ` • ${activity.distance} km` : ""}
        </p>

        {activity.calories && (
          <p className="text-xs text-orange-600 font-medium mt-1">
            {Math.round(activity.calories)} kcal
          </p>
        )}
      </div>

      {/* REACTIONS */}
      <div className="flex items-center gap-3 mt-2">
        {QUICK_REACTIONS.map((r) => {
          const isActive = myReaction?.reactionType === r.type;
          const count = reactionCounts[r.type] ?? 0;

          return (
            <div key={r.type} className="flex flex-col items-center">
              <button
                onClick={() => handleReactionClick(r.type)}
                disabled={reactionLoading === r.type}
                className={`
                  text-lg px-2 py-1 rounded-full transition-all
                  ${
                    isActive
                      ? "bg-blue-100 text-blue-600 scale-110 shadow"
                      : "hover:bg-gray-100 hover:scale-105"
                  }
                `}
              >
                {r.emoji}
              </button>

              {count > 0 && (
                <span className="text-[10px] mt-0.5 px-1.5 py-0.5 rounded-full bg-gray-200">
                  {count}
                </span>
              )}
            </div>
          );
        })}

        <button
          onClick={() => setCommentsOpen((p) => !p)}
          className="ml-auto flex items-center gap-1 text-xs text-muted-foreground"
        >
          <MessageCircle size={14} />
          {comments.length}
          {commentsOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>

      {/* COMMENTS */}
      {commentsOpen && (
        <div className="space-y-2 pt-2 border-t">
          {comments.map((c) => (
            <div key={c.id} className="flex justify-between text-sm">
              <span>
                <b>{c.userName}</b> {c.text}
              </span>

              {c.userId === currentUser?.userId && (
                <button onClick={() => handleDeleteComment(c.id)}>
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          ))}

          <div className="flex gap-2">
            <Input
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment..."
            />
            <Button size="icon" onClick={handleAddComment}>
              <Send size={14} />
            </Button>
          </div>
        </div>
      )}

      {error && <p className="text-xs text-red-500">{error}</p>}
    </Card>
  );
}