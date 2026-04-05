import axios from "axios";

const API = "http://localhost:8081/api";

export type ActivityItem = {
  id: number;
  sportType: string;
  duration: number;
  distance?: number;
  calories?: number;
  activityDate?: string;
  notes?: string;
};

export async function getUserActivities(userId: number) {
  return axios.get<ActivityItem[]>(`${API}/activities/user/${userId}`);
}