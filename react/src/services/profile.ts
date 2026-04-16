import api from "../lib/api";

export function getProfile() {
  return api.get("/users/me");
}

export function updateProfile(data: {
  name?: string;
  age?: number;
  sex?: string;
  height?: number;
  weight?: number;
  fitnessLevel?: string;
  personalGoal?: string;
}) {
  return api.put("/users/me", data);
}