import { apiRequest } from "./api.js";

export function listEntries() {
  return apiRequest("/api/entries");
}

export function createEntry(entry) {
  return apiRequest("/api/entries", { method: "POST", body: entry });
}

export function listFoods() {
  return apiRequest("/api/foods");
}
