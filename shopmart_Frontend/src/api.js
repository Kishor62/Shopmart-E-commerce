// src/api.js  (skip this file if you already created it earlier)
import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "https://shopmart-e-commerce.onrender.com/api",
  withCredentials: true, // needed for the login cookie
});
