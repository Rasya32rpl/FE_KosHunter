import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import axiosInstance from "@/utils/axiosInstance";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import {
  Search,
  LogOut,
  Home,
  BookOpen,
  User,
  UserRound,
  Users,
  MessageSquare,
  Clock,
} from "lucide-react";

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

export default function SocietyHome() {
  const router = useRouter();
  const [kosList, setKosList] = useState<Kos[]>([]);
  const [filteredKos, setFilteredKos] = useState<Kos[]>([]);
  const [selectedGender, setSelectedGender] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchKos();
  }, []);

  const fetchKos = async () => {
    try {
      const response = await axiosInstance.get("/kos");
      setKosList(response.data);
      setFilteredKos(response.data);
    } catch (error) {
      console.error("Gagal memuat data kos:", error);
      toast.error("Gagal memuat data kos.");
    } finally {
      setLoading(false);
    }
  };

  const applyFilter = (gender: string, query: string) => {
    let filtered = kosList;

    if (gender !== "all") {
      filtered = filtered.filter((k) => k.gender === gender);
    }

    if (query.trim() !== "") {
      filtered = filtered.filter((k) =>
        k.name.toLowerCase().includes(query.toLowerCase())
      );
    }

    setFilteredKos(filtered);
  };

  const handleGenderFilter = (gender: string) => {
    setSelectedGender(gender);
    applyFilter(gender, searchQuery);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    applyFilter(selectedGender, query);
  };

  const handleBooking = (kosId: number) => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Silakan login terlebih dahulu.");
      router.push("/login");
      return;
    }
    router.push(`/society/book/${kosId}`);
  };

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem("token");
      await axiosInstance.post(
        "/logout",
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      toast.success("Berhasil logout 👋");
      router.push("/login");
    } catch {
      toast.error("Gagal logout, coba lagi.");
    }
  };

  const goToBookingList = () => {
    router.push("/society/bookings");
  };

  const goToHistory = () => {
    router.push("/society/history");
  };

  const goToReviews = (kosId: number) => {
    router.push(`/society/reviews/${kosId}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-100 to-white">
        <p className="text-gray-600 text-lg animate-pulse">
          Memuat data kos...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-blue-100">
      {/* 🌟 Navbar */}
      <nav className="bg-white/80 backdrop-blur-md shadow-md sticky top-0 z-20 border-b border-blue-100">
        <div className="max-w-7xl mx-auto px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => router.push("/society/home")}
          >
            <Home className="text-blue-600" />
            <h1 className="text-2xl font-bold text-blue-600">KosHunter</h1>
          </div>

          {/* 🔍 Search bar */}
          <div className="flex items-center w-full sm:w-1/2 bg-gray-100 rounded-full px-4 py-2 focus-within:ring-2 focus-within:ring-blue-400 transition">
            <Search className="text-gray-500 mr-2" size={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Cari kos impianmu..."
              className="flex-grow bg-transparent text-gray-700 outline-none"
            />
          </div>

          {/* 🔘 Buttons */}
          <div className="flex gap-3">
            <button
              onClick={goToBookingList}
              className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-full hover:from-blue-600 hover:to-blue-700 transition shadow-sm"
            >
              <BookOpen size={18} /> Booking Saya
            </button>
            <button
              onClick={goToHistory}
              className="flex items-center gap-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-4 py-2 rounded-full hover:from-teal-600 hover:to-teal-700 transition shadow-sm"
            >
              <Clock size={18} /> Riwayat
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-gradient-to-r from-red-500 to-red-600 text-white px-4 py-2 rounded-full hover:from-red-600 hover:to-red-700 transition shadow-sm"
            >
              <LogOut size={18} /> Logout
            </button>
          </div>
        </div>
      </nav>

      {/* 💬 Hero Section */}
      <section className="text-center py-10 px-6">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">
          Temukan Kos Idamanmu di{" "}
          <span className="text-blue-600">KosHunter</span> 🏠
        </h2>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Jelajahi berbagai pilihan kos yang nyaman, aman, dan strategis.  
          Gunakan filter untuk menyesuaikan kebutuhanmu — baik untuk putra, putri, maupun campuran.
        </p>
      </section>

      {/* 🧍 Filter Gender */}
      <div className="flex justify-center gap-6 mb-8">
        {[
          { label: "Semua", value: "all", icon: Users },
          { label: "Putra", value: "male", icon: User },
          { label: "Putri", value: "female", icon: UserRound },
          { label: "Campur", value: "mix", icon: Users },
        ].map((item) => {
          const Icon = item.icon;
          const active = selectedGender === item.value;
          return (
            <button
              key={item.value}
              onClick={() => handleGenderFilter(item.value)}
              className={`flex items-center gap-2 px-5 py-2 rounded-full border transition-all ${
                active
                  ? "bg-blue-600 text-white border-blue-600 shadow-md scale-105"
                  : "bg-white text-gray-700 border-gray-300 hover:bg-blue-50"
              }`}
            >
              <Icon size={18} />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* 🏘️ Daftar Kos */}
      <div className="max-w-7xl mx-auto px-6 pb-12">
        {filteredKos.length === 0 ? (
          <p className="text-center text-gray-500 mt-10">
            Tidak ada kos ditemukan.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredKos.map((kos, i) => (
              <motion.div
                key={kos.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition duration-300 overflow-hidden border border-gray-100"
              >
                <div className="relative">
                  <img
                    src={
                      kos.images.length > 0
                        ? `http://localhost:8000/storage/${kos.images[0].file}`
                        : "/no-image.jpg"
                    }
                    alt={kos.name}
                    className="w-full h-56 object-cover"
                  />
                  <span
                    className={`absolute top-3 right-3 text-xs font-semibold px-3 py-1 rounded-full shadow ${
                      kos.gender === "male"
                        ? "bg-blue-100 text-blue-700"
                        : kos.gender === "female"
                        ? "bg-pink-100 text-pink-700"
                        : "bg-green-100 text-green-700"
                    }`}
                  >
                    {kos.gender === "mix" ? "Campur" : kos.gender}
                  </span>
                </div>

                <div className="p-5">
                  <h3 className="text-lg font-bold text-gray-800 mb-1">
                    {kos.name}
                  </h3>
                  <p className="text-sm text-gray-600 mb-2">{kos.address}</p>
                  <p className="text-blue-700 font-bold mb-3">
                    Rp {parseInt(kos.price_per_month).toLocaleString("id-ID")} / bulan
                  </p>

                  <div className="flex flex-wrap gap-2 mb-4">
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

                  <div className="flex flex-col sm:flex-row gap-2">
                    <button
                      onClick={() => handleBooking(kos.id)}
                      className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 text-white py-2 rounded-lg font-semibold hover:from-blue-700 hover:to-blue-800 transition shadow-sm"
                    >
                      Booking Sekarang
                    </button>
                    <button
                      onClick={() => goToReviews(kos.id)}
                      className="flex-1 flex items-center justify-center gap-2 border border-blue-500 text-blue-600 py-2 rounded-lg hover:bg-blue-50 transition"
                    >
                      <MessageSquare size={16} /> Lihat Ulasan
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
