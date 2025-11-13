import axios from "axios";

const API = axios.create({
  baseURL: "https://backend-8xwv.onrender.com/api", // use env variable
});

// Add token to each request if exists
API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

export default API;
