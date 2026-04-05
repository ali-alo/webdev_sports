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
    console.log("Stored user:", user);

    if (!user.token) {
      console.log("No token found in stored user");
      return {};
    }

    return {
      Authorization: `Bearer ${user.token}`,
    };
  } catch (error) {
    console.log("Failed to parse stored user", error);
    return {};
  }
}

export async function getMyActivities() {
  const headers = getAuthHeader();
  console.log("Sending headers:", headers);

  return axios.get<ActivityItem[]>(`${API}/activities/me`, {
    headers,
  });
}