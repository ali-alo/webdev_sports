import api from "../lib/api";

export type ChallengeItem = {
  id: number;
  title: string;
  description?: string;
  sportType: string;
  metric: string;
  startDate: string;
  endDate: string;
  creatorId: number;
  creatorName: string;
  participantsCount: number;
};

export type ChallengeLeaderboardEntry = {
  rank: number;
  userId: number;
  userName: string;
  score: number;
};

type CommandEndpointResult = {
  success: boolean;
  errorMessage: string;
};

type GetEndpointResult<T> = {
  success: boolean;
  data: T;
  errorMessage: string;
};

export type CreateChallengePayload = {
  title: string;
  description?: string;
  sportType: string;
  metric: "distance" | "duration";
  startDate: string;
  endDate: string;
};

export function getAllChallenges() {
  return api.get<GetEndpointResult<ChallengeItem[]>>("/challenges");
}

export function getMyChallenges() {
  return api.get<GetEndpointResult<ChallengeItem[]>>("/challenges/me");
}

export function getChallenge(challengeId: number) {
  return api.get<GetEndpointResult<ChallengeItem>>(`/challenges/${challengeId}`);
}

export function createChallenge(payload: CreateChallengePayload) {
  return api.post<CommandEndpointResult>("/challenges", payload);
}

export function joinChallenge(challengeId: number) {
  return api.post<CommandEndpointResult>(`/challenges/${challengeId}/join`);
}

export function getChallengeLeaderboard(challengeId: number) {
  return api.get<GetEndpointResult<ChallengeLeaderboardEntry[]>>(
    `/challenges/${challengeId}/leaderboard`
  );
}