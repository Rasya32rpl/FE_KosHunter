import { useState } from "react";
import { useRouter } from "next/router";
import axiosInstance from "@/utils/axiosInstance";
import toast from "react-hot-toast";
import axios from "axios";


export default function Register() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: "society",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await axiosInstance.post("/auth/register", formData);

      if (response.status === 201 && response.data.user) {
        toast.success("Registrasi berhasil! Silakan login ✨");

        // Tunggu 1,5 detik supaya toast sempat muncul
        setTimeout(() => {
          router.push("/login");
        }, 1500);
      } else {
        toast.error("Registrasi gagal. Periksa data kamu.");
      }
    } catch (err: any) {
  console.error("Register error:", err);

  // Pastikan error ini adalah error dari axios
  if (axios.isAxiosError(err)) {
    const status = err.response?.status;

    // Error validasi dari backend
    if (status === 422) {
      const errors = err.response?.data;

      // Pastikan errors adalah object sebelum mengambil nilai
      if (errors && typeof errors === "object") {
        const firstErrorArray = Object.values(errors)[0] as string[];
        const firstError = firstErrorArray?.[0] ?? "Data tidak valid.";

        toast.error(firstError);
      } else {
        toast.error("Data tidak valid.");
      }
    } else {
      toast.error("Terjadi kesalahan. Coba lagi nanti.");
    }
  } else {
    toast.error("Terjadi kesalahan tak terduga.");
  }
}
 finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">
          Daftar ke KosHunter
        </h2>

        {error && (
          <div className="bg-red-100 text-red-700 p-2 rounded mb-4 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700 mb-1">Nama</label>
            <input
              type="text"
              name="name"
              onChange={handleChange}
              value={formData.name}
              className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 mb-1">Email</label>
            <input
              type="email"
              name="email"
              onChange={handleChange}
              value={formData.email}
              className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 mb-1">No. Telepon</label>
            <input
              type="text"
              name="phone"
              onChange={handleChange}
              value={formData.phone}
              className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 mb-1">Password</label>
            <input
              type="password"
              name="password"
              onChange={handleChange}
              value={formData.password}
              className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 mb-1">Daftar Sebagai</label>
            <select
              name="role"
              onChange={handleChange}
              value={formData.role}
              className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="society">Society (Pencari Kos)</option>
              <option value="owner">Owner (Pemilik Kos)</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full font-semibold py-2 rounded-lg transition text-white ${
              loading
                ? "bg-blue-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {loading ? "Memproses..." : "Register"}
          </button>
        </form>

        <p className="text-sm text-center mt-4">
          Sudah punya akun?{" "}
          <a href="/login" className="text-blue-600 hover:underline">
            Login sekarang
          </a>
        </p>
      </div>
    </div>
  );
}
