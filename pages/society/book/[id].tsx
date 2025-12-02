import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import axiosInstance from "@/utils/axiosInstance";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, MapPin, BedDouble, DollarSign, UploadCloud } from "lucide-react";

interface Kos {
  id: number;
  name: string;
  address: string;
  price_per_month: string;
  gender: string;
  description: string;
  total_rooms: number;
  available_rooms: number;
  fasilities: { id: number; fasility: string }[];
  images: { id: number; file: string }[];
}

export default function BookingPage() {
  const router = useRouter();
  const { id } = router.query;

  const [kos, setKos] = useState<Kos | null>(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    if (id) fetchKosDetail();
  }, [id]);

  const fetchKosDetail = async () => {
    try {
      const res = await axiosInstance.get(`/kos/${id}`);
      setKos(res.data);
    } catch (err) {
      console.error("Gagal memuat detail kos:", err);
      toast.error("Gagal memuat detail kos.");
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async () => {
    if (!startDate || !endDate) {
      toast.error("Silakan isi tanggal mulai dan tanggal berakhir.");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast.error("Silakan login terlebih dahulu.");
        router.push("/login");
        return;
      }

      setBooking(true);

      const formData = new FormData();
      formData.append("start_date", startDate);
      formData.append("end_date", endDate);

      const res = await axiosInstance.post(`/kos/${id}/books`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success("Booking berhasil dibuat! 🎉");
      router.push("/society/bookings"); // redirect ke daftar booking
    } catch (err: any) {
      console.error("Booking error:", err.response?.data);
      if (err.response?.data?.message)
        toast.error(err.response.data.message);
      else toast.error("Gagal melakukan booking, coba lagi nanti.");
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen text-gray-500 text-lg animate-pulse">
        Memuat data kos...
      </div>
    );
  }

  if (!kos) {
    return (
      <div className="flex items-center justify-center h-screen text-gray-500 text-lg">
        Data kos tidak ditemukan.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-blue-100 p-6">
      <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-lg overflow-hidden">
        {/* 🔹 Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-blue-50">
          <button
            onClick={() => router.push("/society/home")}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-800 transition"
          >
            <ArrowLeft size={18} /> Kembali
          </button>
          <h2 className="text-xl font-bold text-blue-700">Form Booking</h2>
        </div>

        {/* 🔹 Konten utama */}
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* 🏠 Detail Kos */}
          <div className="p-6 border-r border-gray-100">
            <h3 className="text-2xl font-bold text-gray-800 mb-3">{kos.name}</h3>
            <p className="flex items-center gap-2 text-gray-600 mb-2">
              <MapPin size={18} /> {kos.address}
            </p>
            <p className="text-blue-700 font-bold mb-3">
                Rp {parseInt(kos.price_per_month).toLocaleString("id-ID")} / bulan
            </p>

            <div className="rounded-xl overflow-hidden shadow-sm mb-5">
              <img
                src={
                  kos.images.length > 0
                    ? `http://localhost:8000/storage/${kos.images[0].file}`
                    : "/no-image.jpg"
                }
                alt={kos.name}
                className="w-full h-64 object-cover"
              />
            </div>

            <p className="text-gray-700 mb-4">{kos.description}</p>

            <div className="flex items-center gap-3 text-sm text-gray-600 mb-4">
              <BedDouble size={16} />
              <span>
                {kos.available_rooms}/{kos.total_rooms} kamar tersedia
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {kos.fasilities.length > 0 ? (
                kos.fasilities.map((f) => (
                  <span
                    key={f.id}
                    className="bg-blue-50 text-blue-600 text-xs px-3 py-1 rounded-full"
                  >
                    {f.fasility}
                  </span>
                ))
              ) : (
                <span className="text-gray-400 text-xs">
                  Tidak ada fasilitas
                </span>
              )}
            </div>
          </div>

          {/* 🗓️ Form Booking */}
          <div className="p-6 bg-blue-50/30">
            <h3 className="text-xl font-bold text-blue-700 mb-4 flex items-center gap-2">
              <Calendar size={20} /> Isi Data Booking
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tanggal Mulai
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tanggal Berakhir
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 outline-none"
                />
              </div>

              <div className="pt-2">
                <button
                  onClick={handleBooking}
                  disabled={booking}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-2.5 rounded-lg font-semibold hover:from-blue-700 hover:to-blue-800 transition shadow-sm disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  <UploadCloud size={18} />
                  {booking ? "Mengirim..." : "Kirim Booking"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
