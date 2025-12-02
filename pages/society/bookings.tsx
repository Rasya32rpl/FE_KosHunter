import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import axiosInstance from "@/utils/axiosInstance";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { FileText, Home, Trash2, Clock } from "lucide-react";

interface Booking {
  id: number;
  kos: {
    id: number;
    name: string;
    address: string;
    price_per_month: string;
    images: { id: number; file: string }[];
  };
  start_date: string;
  end_date: string;
  status: string;
}

export default function SocietyBookings() {
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axiosInstance.get("/books", {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Hanya tampilkan booking yang masih pending
      const pendingBookings = response.data.filter(
        (b: Booking) => b.status === "pending"
      );
      setBookings(pendingBookings);
    } catch (error) {
      console.error("Gagal memuat data booking:", error);
      toast.error("Gagal memuat daftar booking.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId: number) => {
    if (!confirm("Apakah Anda yakin ingin membatalkan booking ini?")) return;

    try {
      const token = localStorage.getItem("token");
      await axiosInstance.delete(`/books/${bookingId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      toast.success("Booking berhasil dibatalkan ❌");
      setBookings((prev) => prev.filter((b) => b.id !== bookingId));
    } catch (error: any) {
      console.error("Gagal membatalkan booking:", error.response?.data);
      toast.error(error.response?.data?.message || "Gagal membatalkan booking.");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-100 to-white">
        <p className="text-gray-600 text-lg animate-pulse">
          Memuat booking Anda...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-blue-100">
      {/* 🔙 Header */}
      <div className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <button
          onClick={() => router.push("/society/home")}
          className="flex items-center gap-2 text-blue-600 font-semibold hover:text-blue-800 transition"
        >
          <Home size={20} /> Kembali ke Beranda
        </button>
        <h2 className="text-2xl font-bold text-blue-700 flex items-center gap-2">
          <FileText /> Booking Pending
        </h2>
      </div>

      {/* 📦 Konten Booking */}
      <div className="max-w-6xl mx-auto px-6 pb-10">
        {bookings.length === 0 ? (
          <div className="text-center mt-10 space-y-4">
            <p className="text-gray-500">Tidak ada booking yang sedang menunggu konfirmasi.</p>

            {/* 🌟 Tombol Shortcut ke Riwayat */}
            <button
              onClick={() => router.push("/society/history")}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-5 py-2 rounded-full hover:from-teal-600 hover:to-teal-700 transition shadow-md"
            >
              <Clock size={18} /> Lihat Riwayat Pemesanan
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {bookings.map((book, i) => (
                <motion.div
                  key={book.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition duration-300 overflow-hidden border border-gray-100"
                >
                  <div className="relative">
                    <img
                      src={
                        book.kos?.images?.length > 0
                          ? `http://localhost:8000/storage/${book.kos.images[0].file}`
                          : "/no-image.jpg"
                      }
                      alt={book.kos?.name || "Kos"}
                      className="w-full h-48 object-cover"
                    />
                    <span className="absolute top-3 right-3 text-xs font-semibold px-3 py-1 rounded-full shadow bg-yellow-100 text-yellow-700">
                      PENDING
                    </span>
                  </div>

                  <div className="p-5">
                    <h3 className="text-lg font-bold text-gray-800 mb-1">
                      {book.kos?.name}
                    </h3>
                    <p className="text-sm text-gray-600 mb-2">
                      {book.kos?.address}
                    </p>
                    <p className="text-blue-700 font-bold mb-3">
                      Rp{" "}
                      {parseInt(book.kos?.price_per_month || "0").toLocaleString(
                        "id-ID"
                      )}{" "}
                      / bulan
                    </p>

                    <div className="text-sm text-gray-600 mb-4">
                      <p>
                        <strong>Mulai:</strong>{" "}
                        {new Date(book.start_date).toLocaleDateString("id-ID")}
                      </p>
                      <p>
                        <strong>Selesai:</strong>{" "}
                        {new Date(book.end_date).toLocaleDateString("id-ID")}
                      </p>
                    </div>

                    {/* ❌ Tombol Batalkan */}
                    <button
                      onClick={() => handleCancelBooking(book.id)}
                      className="flex items-center justify-center gap-2 w-full bg-gradient-to-r from-red-500 to-red-600 text-white py-2 rounded-lg hover:from-red-600 hover:to-red-700 transition shadow-sm"
                    >
                      <Trash2 size={16} /> Batalkan
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* 🌟 Shortcut ke Riwayat */}
            <div className="text-center mt-12">
              <button
                onClick={() => router.push("/society/history")}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-6 py-2 rounded-full hover:from-teal-600 hover:to-teal-700 transition shadow-md"
              >
                <Clock size={18} /> Lihat Riwayat Pemesanan
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
