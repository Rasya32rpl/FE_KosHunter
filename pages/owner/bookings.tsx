import { useEffect, useState } from "react";
import axiosInstance from "@/utils/axiosInstance";
import toast from "react-hot-toast";
import { useRouter } from "next/router";
import { motion } from "framer-motion";
import { ClipboardList, CheckCircle2, XCircle, Home } from "lucide-react";

interface Booking {
  id: number;
  status: string;
  start_date: string;
  end_date: string;
  user: { id: number; name: string; email: string };
  kos: { id: number; name: string; address: string };
}

export default function OwnerBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }
      const res = await axiosInstance.get("/owner/books", {
        headers: { Authorization: `Bearer ${token}` },
      });
      // filter hanya pending
      const pending = res.data.filter((b: Booking) => b.status === "pending");
      setBookings(pending);
    } catch (err: any) {
      console.error("Gagal memuat pemesanan:", err);
      toast.error("Gagal memuat daftar pemesanan");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: number, status: "accept" | "reject") => {
    try {
      const token = localStorage.getItem("token");
      await axiosInstance.put(
        `/books/${id}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(`Pemesanan ${status === "accept" ? "diterima" : "ditolak"}!`);
      fetchBookings(); // refresh list
    } catch (err: any) {
      console.error(err);
      toast.error("Gagal mengubah status pemesanan");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-b from-purple-50 to-white">
        <p className="text-gray-600 animate-pulse">Memuat daftar pemesanan...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white pb-10">
      <div className="max-w-5xl mx-auto px-6 py-6 flex justify-between items-center">
        <button
          onClick={() => router.push("/owner/home")}
          className="flex items-center gap-2 text-purple-600 font-semibold hover:text-purple-800 transition"
        >
          <Home size={20} /> Kembali ke Dashboard
        </button>
        <h2 className="text-2xl font-bold text-purple-700 flex items-center gap-2">
          <ClipboardList /> Daftar Pemesanan Kos
        </h2>
      </div>

      <div className="max-w-5xl mx-auto px-6 space-y-6">
        {bookings.length === 0 ? (
          <p className="text-center text-gray-500 mt-10">
            Tidak ada pemesanan yang menunggu konfirmasi.
          </p>
        ) : (
          bookings.map((b, i) => (
            <motion.div
              key={b.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="bg-white shadow-md rounded-2xl p-5 border border-gray-100 hover:shadow-lg transition"
            >
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-semibold text-gray-800">
                    {b.user?.name || "User"} —{" "}
                    <span className="text-purple-600 font-medium">{b.kos?.name}</span>
                  </h3>
                  <p className="text-sm text-gray-500">{b.kos?.address}</p>
                  <p className="text-sm text-gray-600 mt-1">
                    Periode: {b.start_date} → {b.end_date}
                  </p>
                </div>
                <span
                  className={`text-xs font-semibold px-3 py-1 rounded-full shadow ${
                    b.status === "pending"
                      ? "bg-yellow-100 text-yellow-700"
                      : b.status === "accept"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {b.status.toUpperCase()}
                </span>
              </div>

              <div className="flex justify-end gap-3 mt-3">
                <button
                  onClick={() => updateStatus(b.id, "accept")}
                  className="flex items-center gap-1 bg-green-500 hover:bg-green-600 text-white px-4 py-1.5 rounded-lg shadow transition"
                >
                  <CheckCircle2 size={18} /> Terima
                </button>
                <button
                  onClick={() => updateStatus(b.id, "reject")}
                  className="flex items-center gap-1 bg-red-500 hover:bg-red-600 text-white px-4 py-1.5 rounded-lg shadow transition"
                >
                  <XCircle size={18} /> Tolak
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
