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

function getAuthHeader() {
  const rawUser = localStorage.getItem("user");
  if (!rawUser) return {};

  try {
    const user = JSON.parse(rawUser);
    if (!user.token) return {};

    return {
      Authorization: `Bearer ${user.token}`,
    };
  } catch {
    return {};
  }
}

export async function getMyActivities() {
  return axios.get<ActivityItem[]>(`${API}/activities/me`, {
    headers: getAuthHeader(),
  });
}