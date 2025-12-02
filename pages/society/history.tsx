import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import axiosInstance from "@/utils/axiosInstance";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, Home, FileText, Download, X } from "lucide-react";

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

export default function SocietyHistory() {
  const router = useRouter();
  const [history, setHistory] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedNota, setSelectedNota] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axiosInstance.get("/books", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const filtered = res.data.filter(
        (b: Booking) => b.status === "accept" || b.status === "reject"
      );
      setHistory(filtered);
    } catch (error) {
      console.error("Gagal memuat riwayat:", error);
      toast.error("Gagal memuat riwayat pemesanan.");
    } finally {
      setLoading(false);
    }
  };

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
      link.download = `Nota_Booking_${bookingId}.pdf`;
      link.click();
    } catch {
      toast.error("Gagal mengunduh nota.");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-100 to-white">
        <p className="text-gray-600 text-lg animate-pulse">
          Memuat riwayat pemesanan Anda...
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
          <Clock /> Riwayat Pemesanan
        </h2>
      </div>

      {/* 📜 Konten Riwayat */}
      <div className="max-w-6xl mx-auto px-6 pb-10">
        {history.length === 0 ? (
          <p className="text-center text-gray-500 mt-10">
            Belum ada riwayat pemesanan yang selesai atau ditolak.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {history.map((book, i) => (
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
                  <span
                    className={`absolute top-3 right-3 text-xs font-semibold px-3 py-1 rounded-full shadow ${
                      book.status === "accept"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {book.status.toUpperCase()}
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

                  {book.status === "accept" && (
                    <div className="flex gap-2">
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

      {/* 🧾 Modal Preview Nota */}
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
