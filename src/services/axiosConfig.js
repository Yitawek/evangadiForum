import axios from "axios";
import { auth } from "../utilis/firebase"; // your Firebase config

const axiosBase = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Interceptor: adds Firebase ID token automatically
axiosBase.interceptors.request.use(async (config) => {
  const user = auth.currentUser;

  if (user) {
    const token = await user.getIdToken(); // fetch fresh ID token
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default axiosBase;
