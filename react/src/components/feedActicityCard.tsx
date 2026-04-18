import { useEffect, useMemo, useState } from "react";
import {
  MessageCircle,
  Send,
  Trash2,
  ChevronDown,
  ChevronUp,
  Heart,
} from "lucide-react";

import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Card } from "./ui/card";

import {
  addComment,
  addReaction,
  deleteComment,
  getActivityComments,
  getActivityReactions,
  removeReaction,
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
  token?: string;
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

export function FeedActivityCard({
  activity,
}: {
  activity: FeedActivity;
}) {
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
      setError("");

      const [commentsRes, reactionsRes] = await Promise.all([
        getActivityComments(activity.id),
        getActivityReactions(activity.id),
      ]);

      setComments(commentsRes.data.data ?? []);
      setReactions(reactionsRes.data.data ?? []);
    } catch (err: any) {
      setError(
        err?.response?.data?.errorMessage ||
          err?.message ||
          "Failed to load interactions."
      );
    } finally {
      setLoadingInteractions(false);
    }
  }

  useEffect(() => {
    loadInteractions();
  }, [activity.id]);

  const reactionSummary = useMemo(() => {
    const grouped: Record<string, number> = {};

    reactions.forEach((r) => {
      grouped[r.reactionType] = (grouped[r.reactionType] ?? 0) + 1;
    });

    return grouped;
  }, [reactions]);

  const myReactions = useMemo(() => {
    return reactions.filter((r) => r.userId === currentUser?.userId);
  }, [reactions, currentUser?.userId]);

  async function handleAddComment() {
    if (!commentText.trim()) return;

    try {
      setCommentSubmitting(true);
      setError("");

      await addComment(activity.id, commentText.trim());
      setCommentText("");
      await loadInteractions();
      setCommentsOpen(true);
    } catch (err: any) {
      setError(
        err?.response?.data?.errorMessage ||
          err?.message ||
          "Failed to add comment."
      );
    } finally {
      setCommentSubmitting(false);
    }
  }

  async function handleDeleteComment(commentId: number) {
    try {
      setError("");
      await deleteComment(commentId);
      await loadInteractions();
    } catch (err: any) {
      setError(
        err?.response?.data?.errorMessage ||
          err?.message ||
          "Failed to delete comment."
      );
    }
  }

  async function handleAddReaction(reactionType: string) {
    try {
      setReactionLoading(reactionType);
      setError("");
      await addReaction(activity.id, reactionType);
      await loadInteractions();
    } catch (err: any) {
      setError(
        err?.response?.data?.errorMessage ||
          err?.message ||
          "Failed to add reaction."
      );
    } finally {
      setReactionLoading(null);
    }
  }

  async function handleRemoveReaction(reactionId: number) {
    try {
      setReactionLoading(String(reactionId));
      setError("");
      await removeReaction(reactionId);
      await loadInteractions();
    } catch (err: any) {
      setError(
        err?.response?.data?.errorMessage ||
          err?.message ||
          "Failed to remove reaction."
      );
    } finally {
      setReactionLoading(null);
    }
  }

  return (
    <Card className="overflow-hidden border-border/60 shadow-sm">
      <div className="flex items-start gap-3 px-5 py-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border bg-primary/10 text-xs font-semibold text-primary">
          {initials(activity.userName)}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">
            <span className="text-foreground">{activity.userName}</span>
            <span className="font-normal text-muted-foreground">
              {" "}logged a{" "}
            </span>
            <span className="capitalize">{activity.sportType}</span>
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            {formatDuration(activity.duration)}
            {activity.distance ? ` · ${activity.distance} km` : ""}
            {activity.calories ? ` · ${Math.round(activity.calories)} kcal` : ""}
            {" · "}
            {formatTime(activity.activityDate)}
          </p>
        </div>
      </div>

      <div className="border-t border-border/40 px-5 py-3">
        <div className="flex flex-wrap items-center gap-2">
          {Object.keys(reactionSummary).length === 0 ? (
            <span className="text-xs text-muted-foreground">
              No reactions yet
            </span>
          ) : (
            Object.entries(reactionSummary).map(([type, count]) => (
              <Badge key={type} variant="secondary" className="text-xs capitalize">
                {type} {count}
              </Badge>
            ))
          )}

          <span className="ml-auto text-xs text-muted-foreground">
            {comments.length} comment{comments.length !== 1 ? "s" : ""}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {QUICK_REACTIONS.map((item) => (
            <button
              key={item.type}
              type="button"
              onClick={() => handleAddReaction(item.type)}
              disabled={reactionLoading === item.type}
              className="rounded-full border border-border bg-background px-3 py-1 text-sm transition hover:bg-muted"
            >
              {item.emoji}
            </button>
          ))}

          <Button
            type="button"
            variant="ghost"
            className="ml-auto h-8 gap-1 px-2 text-xs"
            onClick={() => setCommentsOpen((prev) => !prev)}
          >
            <MessageCircle className="h-4 w-4" />
            {commentsOpen ? "Hide comments" : "View comments"}
            {commentsOpen ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </Button>
        </div>

        {myReactions.length > 0 && (
          <div className="mt-3 rounded-lg bg-muted/40 p-3">
            <p className="mb-2 text-xs font-medium text-muted-foreground">
              Your reactions
            </p>
            <div className="flex flex-wrap gap-2">
              {myReactions.map((reaction) => (
                <button
                  key={reaction.id}
                  type="button"
                  onClick={() => handleRemoveReaction(reaction.id)}
                  className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-3 py-1 text-xs transition hover:bg-red-50 hover:text-red-600"
                >
                  <Heart className="h-3 w-3" />
                  {reaction.reactionType}
                </button>
              ))}
            </div>
          </div>
        )}

        {commentsOpen && (
          <div className="mt-4 space-y-4 border-t border-border/40 pt-4">
            {loadingInteractions ? (
              <p className="text-sm text-muted-foreground">
                Loading comments...
              </p>
            ) : comments.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No comments yet.
              </p>
            ) : (
              <div className="space-y-3">
                {comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="flex items-start gap-3 rounded-xl bg-muted/30 p-3"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-semibold text-primary">
                      {initials(comment.userName)}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium">{comment.userName}</p>
                        <span className="text-xs text-muted-foreground">
                          {formatTime(comment.createdAt)}
                        </span>
                      </div>

                      <p className="mt-1 text-sm text-foreground">
                        {comment.text}
                      </p>
                    </div>

                    {comment.userId === currentUser?.userId && (
                      <button
                        type="button"
                        onClick={() => handleDeleteComment(comment.id)}
                        className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <Input
                placeholder="Write a comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddComment();
                  }
                }}
              />
              <Button
                type="button"
                onClick={handleAddComment}
                disabled={commentSubmitting || !commentText.trim()}
                className="gap-1.5"
              >
                <Send className="h-4 w-4" />
                Send
              </Button>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600">
            {error}
          </div>
        )}
      </div>
    </Card>
  );
}