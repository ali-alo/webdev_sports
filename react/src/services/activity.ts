import api from "../lib/api";

export type ActivityItem = {
  id: number;
  sportType: string;
  duration: number;
  distance?: number; 
  calories?: number;
  notes?: string;
  activityDate?: string;
  minTemperature: number;
  maxTemperature: number;
  weatherCondition: string;
};

export type CreateActivityPayload = {
  sportType: string;
  duration: number;
  distance?: number;
  notes?: string;
  date?: string;
};

type CommandEndpointResult = {
  success: boolean;
  errorMessage: string;
};

export async function getMyActivities() {
  return api.get<ActivityItem[]>("/activities");
}

export async function createActivity(data: CreateActivityPayload) {
  return api.post<CommandEndpointResult>("/activities", data);
}

export async function deleteActivity(activityId: number) {
  return api.delete<CommandEndpointResult>(`/activities/${activityId}`);
}

export function getActivityStats() {
  return api.get("/activities/stats");
}
