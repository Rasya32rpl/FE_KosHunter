import { useState } from "react";
import { useRouter } from "next/router";
import axiosInstance from "@/utils/axiosInstance";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { ArrowLeft, Save } from "lucide-react";

export default function AddKos() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    address: "",
    price_per_month: "",
    gender: "male",
    description: "",
    total_rooms: "",
    available_rooms: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast.error("Silakan login terlebih dahulu.");
        router.push("/login");
        return;
      }

      await axiosInstance.post("/kos", form, {
        headers: { Authorization: `Bearer ${token}` },
      });

      toast.success("Kos berhasil ditambahkan 🎉");
      router.push("/owner/home");
    } catch (err: any) {
      console.error(err.response?.data);
      toast.error(err.response?.data?.message || "Gagal menambah kos.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-purple-100 flex flex-col items-center py-12 px-4">
      {/* Header */}
      <div className="w-full max-w-2xl mb-6 flex items-center justify-between">
        <button
          onClick={() => router.push("/owner/home")}
          className="flex items-center gap-2 text-purple-600 hover:text-purple-800 transition"
        >
          <ArrowLeft size={20} /> Kembali
        </button>
        <h1 className="text-2xl font-bold text-purple-700">Tambah Kos Baru 🏠</h1>
      </div>

      {/* Form Card */}
      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-white shadow-xl rounded-2xl p-8 w-full max-w-2xl border border-gray-100"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nama Kos
            </label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-400 outline-none"
              placeholder="Contoh: Kos Mawar Indah"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Alamat
            </label>
            <input
              type="text"
              name="address"
              value={form.address}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-400 outline-none"
              placeholder="Contoh: Jl. Soekarno No. 12"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Harga per Bulan
            </label>
            <input
              type="number"
              name="price_per_month"
              value={form.price_per_month}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-400 outline-none"
              placeholder="Contoh: 1500000"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Gender
            </label>
            <select
              name="gender"
              value={form.gender}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-400 outline-none"
            >
              <option value="male">Putra</option>
              <option value="female">Putri</option>
              <option value="all">Campur</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Total Kamar
            </label>
            <input
              type="number"
              name="total_rooms"
              value={form.total_rooms}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-400 outline-none"
              placeholder="Contoh: 10"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Kamar Tersedia
            </label>
            <input
              type="number"
              name="available_rooms"
              value={form.available_rooms}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-400 outline-none"
              placeholder="Contoh: 6"
            />
          </div>
        </div>

        <div className="mt-5">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Deskripsi
          </label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={3}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-400 outline-none"
            placeholder="Contoh: Kos Putra nyaman dan bersih dekat kampus."
          ></textarea>
        </div>

        <div className="mt-8 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-purple-600 text-white px-6 py-2 rounded-lg hover:from-purple-600 hover:to-purple-700 transition shadow-sm disabled:opacity-70"
          >
            <Save size={18} />{" "}
            {loading ? "Menyimpan..." : "Simpan Kos"}
          </button>
        </div>
      </motion.form>
    </div>
  );
}
