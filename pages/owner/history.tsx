import { useEffect, useState } from "react";
import axiosInstance from "@/utils/axiosInstance";
import { useRouter } from "next/router";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import {
  Calendar,
  User2,
  Home,
  Clock,
  FileText,
  Download,
  X,
} from "lucide-react";

interface Booking {
  id: number;
  status: string;
  start_date: string;
  end_date: string;
  kos: {
    id: number;
    name: string;
    address: string;
    price_per_month?: string;
    images: { id: number; file: string }[];
  };
  user: {
    name: string;
    email: string;
  };
}

export default function OwnerHistoryPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedNota, setSelectedNota] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axiosInstance.get("/owner/books", {
        headers: { Authorization: `Bearer ${token}` },
      });

      // hanya tampilkan yang sudah diterima atau ditolak
      const filtered = (response.data || []).filter(
        (b: Booking) => b.status === "accept" || b.status === "reject"
      );
      setBookings(filtered);
    } catch (error: any) {
      console.error("Gagal memuat histori:", error);
      toast.error("Gagal memuat histori pemesanan.");
      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        router.push("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  const getImageUrl = (file?: string) => {
    if (!file) return "/no-image.jpg";
    if (file.startsWith("http")) return file;
    if (file.startsWith("storage/")) return `http://localhost:8000/${file}`;
    return `http://localhost:8000/storage/${file}`;
  };

  // ---------------------
  // Nota functions
  // ---------------------
  const handleViewNota = async (bookingId: number) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axiosInstance.get(`/nota/${bookingId}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: "blob",
      });

      const blob = new Blob([res.data], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      setSelectedNota(url);
      setShowModal(true);
    } catch {
      toast.error("Gagal menampilkan nota.");
    }
  };

  const handleDownloadNota = async (bookingId: number) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axiosInstance.get(`/nota/${bookingId}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: "blob",
      });

      const blob = new Blob([response.data], { type: "application/pdf" });
      const link = document.createElement("a");
      link.href = window.URL.createObjectURL(blob);
      link.download = `Nota_Pemesanan_${bookingId}.pdf`;
      link.click();
    } catch {
      toast.error("Gagal mengunduh nota.");
    }
  };

  // ---------------------
  // UI Rendering
  // ---------------------
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-purple-100 to-white">
        <p className="text-gray-600 text-lg animate-pulse">
          Memuat histori pemesanan...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-white to-purple-100">
      {/* Header */}
      <div className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <button
          onClick={() => router.push("/owner/home")}
          className="flex items-center gap-2 text-purple-600 font-semibold hover:text-purple-800 transition"
        >
          <Home size={20} /> Kembali ke Dashboard
        </button>
        <h2 className="text-2xl font-bold text-purple-700 flex items-center gap-2">
          <Clock /> Riwayat Pemesanan
        </h2>
      </div>

      {/* Konten */}
      <div className="max-w-6xl mx-auto px-6 pb-10">
        {bookings.length === 0 ? (
          <p className="text-center text-gray-500 mt-10">
            Belum ada riwayat pemesanan yang selesai atau ditolak.
          </p>
        ) : (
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
                    src={getImageUrl(book.kos?.images?.[0]?.file)}
                    alt={book.kos?.name || "Kos"}
                    className="w-full h-48 object-cover"
                  />
                  <span
                    className={`absolute top-3 right-3 text-xs font-semibold px-3 py-1 rounded-full shadow ${
                      book.status === "accept"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {book.status === "accept" ? "DITERIMA" : "DITOLAK"}
                  </span>
                </div>

                <div className="p-5">
                  <h3 className="text-lg font-bold text-gray-800 mb-1">
                    {book.kos.name}
                  </h3>
                  <p className="text-sm text-gray-600 mb-2">
                    {book.kos.address}
                  </p>
                  {book.kos.price_per_month && (
                    <p className="text-purple-700 font-bold mb-3">
                      Rp{" "}
                      {parseInt(book.kos.price_per_month).toLocaleString(
                        "id-ID"
                      )}{" "}
                      / bulan
                    </p>
                  )}

                  <div className="text-sm text-gray-600 mb-2 flex items-center gap-2">
                    <Calendar size={16} />
                    <span>
                      {new Date(book.start_date).toLocaleDateString("id-ID")} -{" "}
                      {new Date(book.end_date).toLocaleDateString("id-ID")}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <User2 size={16} />
                    <span>{book.user.name}</span>
                  </div>

                  <div className="mt-3 text-xs text-gray-400">
                    Email penyewa: {book.user.email}
                  </div>

                  {/* Tombol Nota */}
                  {book.status === "accept" && (
                    <div className="flex gap-2 mt-4">
                      <button
                        onClick={() => handleViewNota(book.id)}
                        className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-green-500 to-green-600 text-white py-2 rounded-lg hover:from-green-600 hover:to-green-700 transition shadow-sm"
                      >
                        <FileText size={16} /> Lihat Nota
                      </button>
                      <button
                        onClick={() => handleDownloadNota(book.id)}
                        className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white py-2 rounded-lg hover:from-blue-600 hover:to-blue-700 transition shadow-sm"
                      >
                        <Download size={16} /> Download
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Nota */}
      <AnimatePresence>
        {showModal && selectedNota && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl w-[90%] md:w-[70%] lg:w-[60%] h-[80vh] relative overflow-hidden"
            >
              <button
                onClick={() => {
                  setShowModal(false);
                  URL.revokeObjectURL(selectedNota);
                  setSelectedNota(null);
                }}
                className="absolute top-3 right-3 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition"
              >
                <X size={18} />
              </button>

              <iframe
                src={selectedNota}
                className="w-full h-full rounded-b-2xl"
                title="Nota Preview"
              ></iframe>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
