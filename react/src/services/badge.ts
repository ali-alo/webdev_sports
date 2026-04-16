import api from "../lib/api";

export type BadgeItem = {
  id: number;
  code: string;
  name: string;
  description: string;
  unlockedAt: string;
};

export function getMyBadges() {
  return api.get<BadgeItem[]>("/badges");
}

export function checkBadges() {
  return api.post<BadgeItem[]>("/badges/check");
}