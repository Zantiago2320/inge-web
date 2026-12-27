import { apiRequest } from "./reactApi.js";

export const listEntries = () => apiRequest("/api/entries");
export const createEntry = (entry) => apiRequest("/api/entries", { method: "POST", body: entry });
export const updateEntry = (id, entry) => apiRequest(`/api/entries/${id}`, { method: "PUT", body: entry });
export const deleteEntry = (id) => apiRequest(`/api/entries/${id}`, { method: "DELETE" });

export const getSummary = (period) => apiRequest(`/api/summary?period=${period}`);
export const getSuggestions = () => apiRequest("/api/suggestions");

export const listExercises = () => apiRequest("/api/exercises");
export const createExercise = (exercise) => apiRequest("/api/exercises", { method: "POST", body: exercise });
export const updateExercise = (id, exercise) =>
  apiRequest(`/api/exercises/${id}`, { method: "PUT", body: exercise });
export const deleteExercise = (id) => apiRequest(`/api/exercises/${id}`, { method: "DELETE" });

export const getProfile = () => apiRequest("/api/profile");
export const updateProfile = (profile) => apiRequest("/api/profile", { method: "PUT", body: profile });
export const listFoods = () => apiRequest("/api/foods");
