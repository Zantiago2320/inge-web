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

export function getSummary(period) {
  return apiRequest(`/api/summary?period=${encodeURIComponent(period)}`);
}

export function listExercises() {
  return apiRequest("/api/exercises");
}

export function createExercise(session) {
  return apiRequest("/api/exercises", { method: "POST", body: session });
}

export function updateExercise(id, session) {
  return apiRequest(`/api/exercises/${id}`, { method: "PUT", body: session });
}

export function deleteExercise(id) {
  return apiRequest(`/api/exercises/${id}`, { method: "DELETE" });
}

export function getProfile() {
  return apiRequest("/api/profile");
}

export function updateProfile(profile) {
  return apiRequest("/api/profile", { method: "PUT", body: profile });
}
