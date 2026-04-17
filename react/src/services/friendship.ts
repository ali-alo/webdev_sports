import api from "../lib/api";

export type FriendshipResponse = {
  id: number;
  senderId: number;
  senderName: string;
  receiverId: number;
  receiverName: string;
  status: string;
};

export type FriendUser = {
  id: number;
  name: string;
  email: string;
  fitnessLevel?: string;
};

export type FriendSearchResult = {
  id: number;
  name: string;
  email: string;
  fitnessLevel?: string;
  friendshipStatus: string;
};

export type FriendFeedActivity = {
  id: number;
  userId: number;
  userName: string;
  sportType: string;
  duration: number;
  distance?: number;
  calories?: number;
  activityDate: string;
};

type GetEndpointResult<T> = {
  success: boolean;
  data: T;
  errorMessage: string;
};

type CommandEndpointResult = {
  success: boolean;
  errorMessage: string;
};

export function getMyFriends() {
  return api.get<GetEndpointResult<FriendUser[]>>("/friendships");
}

export function getPendingReceivedRequests() {
  return api.get<GetEndpointResult<FriendshipResponse[]>>(
    "/friendships/requests/received"
  );
}

export function getPendingSentRequests() {
  return api.get<GetEndpointResult<FriendshipResponse[]>>(
    "/friendships/requests/sent"
  );
}

export function searchUsers(query: string) {
  return api.get<GetEndpointResult<FriendSearchResult[]>>(
    `/friendships/search?query=${encodeURIComponent(query)}`
  );
}

export function getFriendsFeed() {
  return api.get<GetEndpointResult<FriendFeedActivity[]>>("/friendships/feed");
}

export function sendFriendRequest(receiverId: number) {
  return api.post<CommandEndpointResult>("/friendships/request", {
    receiverId,
  });
}

export function acceptFriendRequest(friendshipId: number) {
  return api.post<CommandEndpointResult>(`/friendships/${friendshipId}/accept`);
}

export function declineFriendRequest(friendshipId: number) {
  return api.post<CommandEndpointResult>(`/friendships/${friendshipId}/decline`);
}

export function cancelFriendRequest(friendshipId: number) {
  return api.post<CommandEndpointResult>(`/friendships/${friendshipId}/cancel`);
}