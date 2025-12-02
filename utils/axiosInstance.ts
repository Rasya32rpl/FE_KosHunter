import axios from "axios";

const axiosInstance = axios.create({
  baseURL: "http://localhost:8000/api", // Ganti dengan URL backend kamu jika sudah deploy
  headers: {
    "Content-Type": "application/json",
  },
});

export default axiosInstance;
