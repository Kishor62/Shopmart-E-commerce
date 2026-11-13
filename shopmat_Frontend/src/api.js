// src/api.js  (skip this file if you already created it earlier)
import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true, // needed for the login cookie
});
