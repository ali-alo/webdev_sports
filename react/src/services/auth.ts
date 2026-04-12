import axios from "axios";

const API = "http://localhost:8081/api/users";

export type RegisterPayload = {
  name: string;
  email: string;
  password: string;
  age?: number;
  sex?: string;
  height?: number;
  weight?: number;
  fitnessLevel?: string;
  personalGoal?: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export async function registerUser(payload: RegisterPayload) {
  return axios.post(`${API}/register`, payload);
}

export async function loginUser(payload: LoginPayload) {
  return axios.post(`${API}/login`, payload);
}