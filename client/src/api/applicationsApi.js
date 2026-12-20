
import axios from "axios";

// API base URL
const API_BASE_URL = "http://localhost:5000/api";

// Create reusable Axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,

  // Send and receive HTTP-only authentication cookies
  withCredentials: true,
});

// AUTHENTICATION APIs

// Register a new user
export const registerUser = (userData) => {
  return api.post("/auth/register", userData);
};

// Login user
export const loginUser = (credentials) => {
  return api.post("/auth/login", credentials);
};

// Logout user
export const logoutUser = () => {
  return api.post("/auth/logout");
};

// Get currently logged-in user
export const getCurrentUser = () => {
  return api.get("/auth/me");
};

// APPLICATION APIs

// Get all applications
export const getApplications = (params = {}) => {
  return api.get("/applications", {
    params,
  });
};

// Get application by ID
export const getApplicationById = (id) => {
  return api.get(`/applications/${id}`);
};

// Create a new application
export const createApplication = (applicationData) => {
  return api.post("/applications", applicationData);
};

// Update an existing application
export const updateApplication = (id, applicationData) => {
  return api.put(`/applications/${id}`, applicationData);
};

// Delete an application
export const deleteApplication = (id) => {
  return api.delete(`/applications/${id}`);
};

// Get application statistics
export const getApplicationStats = () => {
  return api.get("/applications/stats");
};

export default api;
