import api from "../lib/api";

type CommandEndpointResult = {
  success: boolean;
  errorMessage: string;
};

type GetEndpointResult<T> = {
  success: boolean;
  data: T;
  errorMessage: string;
};

export type CommentItem = {
  id: number;
  userId: number;
  userName: string;
  activityId: number;
  text: string;
  createdAt: string;
};

export type ReactionItem = {
  id: number;
  userId: number;
  userName: string;
  activityId: number;
  reactionType: string;
  createdAt: string;
};

export function getActivityComments(activityId: number) {
  return api.get<GetEndpointResult<CommentItem[]>>(
    `/activities/${activityId}/comments`
  );
}

export function addComment(activityId: number, text: string) {
  return api.post<CommandEndpointResult>(`/activities/${activityId}/comments`, {
    text,
  });
}

export function deleteComment(commentId: number) {
  return api.delete<CommandEndpointResult>(`/activities/comments/${commentId}`);
}

export function getActivityReactions(activityId: number) {
  return api.get<GetEndpointResult<ReactionItem[]>>(
    `/activities/${activityId}/reactions`
  );
}

export function addReaction(activityId: number, reactionType: string) {
  return api.post<CommandEndpointResult>(`/activities/${activityId}/reactions`, {
    reactionType,
  });
}

export function removeReaction(reactionId: number) {
  return api.delete<CommandEndpointResult>(`/activities/reactions/${reactionId}`);
}