import { useEffect, useState } from "react";
import axios from "axios";
import axiosInstance from "@/utils/axiosInstance";
import toast from "react-hot-toast";
import { useRouter } from "next/router";
import { motion } from "framer-motion";
import {
  Home,
  PlusCircle,
  Settings,
  ClipboardList,
  History,
  LogOut,
  Edit,
  Trash2,
  Users,
  BedDouble,
  Building2,
  User2,
  MessageSquare,
} from "lucide-react";

/**
 * Owner Dashboard (Owner Home)
 * - Elegant modern style (glassmorphism + purple gradient)
 * - Sidebar kiri dengan profile (nama, email)
 * - Daftar kos owner, tombol CRUD per kos
 * - Tombol Kelola Fasilitas, Kelola Gambar -> navigasi ke route masing-masing
 * - Error handling token expired (401) -> redirect ke /login
 *
 * Catatan penting:
 * - Endpoint /user mengembalikan { user: { ... } } pada backend -> gunakan res.data.user
 * - Endpoint /owner/kos mengembalikan array kos
 */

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
  reviews: { id: number; comment: string }[];
}

interface UserProfile {
  id?: number;
  name: string;
  email: string;
}

export default function OwnerDashboard() {
  const router = useRouter();
  const [kosList, setKosList] = useState<Kos[]>([]);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [activePage, setActivePage] = useState<"kos" | "fasilitas" | "pemesanan" | "histori">("kos");
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0); // to refresh after CRUD actions

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    // fetch profile & kos in parallel
    (async () => {
      setLoading(true);
      await Promise.all([fetchUserProfile(), fetchOwnerKos()]);
      setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  // ---------------------------
  // Fetch user profile
  // ---------------------------
  const fetchUserProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;
      const res = await axiosInstance.get("/user", {
        headers: { Authorization: `Bearer ${token}` },
      });
      // backend returns { user: { ... } }
      if (res?.data?.user) {
        setUser(res.data.user);
      } else {
        // fallback: if backend returns user directly
        setUser(res.data);
      }
    } catch (err: any) {
      console.error("Gagal memuat profil user:", err);
      // jika token expired / unauthorized, bersihkan dan redirect
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        router.push("/login");
      }
    }
  };

  // ---------------------------
  // Fetch owner kos
  // ---------------------------
  const fetchOwnerKos = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;
      const response = await axiosInstance.get("/owner/kos", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setKosList(response.data || []);
    } catch (err: any) {
      console.error("Gagal memuat data kos:", err);
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        // token invalid or expired
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        toast.error("Sesi habis. Silakan login ulang.");
        router.push("/login");
        return;
      }
      toast.error("Gagal memuat data kos Anda.");
    }
  };

  // ---------------------------
  // Logout
  // ---------------------------
  const handleLogout = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }

      // try logout endpoint; tolerate 401/other errors by clearing local storage anyway
      await axiosInstance.post(
        "/logout",
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      ).catch((err) => {
        // ignore but log
        console.warn("Logout request error (ignored):", err?.response?.status);
      });

      localStorage.removeItem("token");
      localStorage.removeItem("role");
      toast.success("Berhasil logout 👋");
      router.push("/login");
    } catch (err) {
      console.error("Logout error:", err);
      // fallback clearing
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      toast.success("Berhasil logout 👋");
      router.push("/login");
    }
  };

  // ---------------------------
  // CRUD helpers
  // ---------------------------
  const handleDeleteKos = async (id: number) => {
    if (!confirm("Yakin ingin menghapus kos ini?")) return;
    try {
      const token = localStorage.getItem("token");
      await axiosInstance.delete(`/kos/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Kos berhasil dihapus.");
      // refresh list
      setRefreshKey(k => k + 1);
    } catch (err) {
      console.error(err);
      toast.error("Gagal menghapus kos.");
    }
  };

  const handleEditKos = (id: number) => {
    router.push(`/owner/kos/edit/${id}`);
  };

  const handleAddKos = () => {
    router.push("/owner/kos/add");
  };

  const goToFasilitas = (kosId: number) => {
    router.push(`/owner/fasilitas/${kosId}`);
  };

  const goToImages = (kosId: number) => {
    router.push(`/owner/images/${kosId}`);
  };

  const goToReviews = (kosId: number) => {
    router.push(`/owner/reviews/${kosId}`); // ✅ tombol lihat ulasan
  };

  const goToBookings = () => {
    setActivePage("pemesanan");
  };

  const goToHistory = () => {
    setActivePage("histori");
  };

  // ---------------------------
  // Small helpers
  // ---------------------------
  const initialLetter = (name?: string) => {
    if (!name || name.length === 0) return "U";
    return name.charAt(0).toUpperCase();
  };

  // ---------------------------
  // Render content per page
  // ---------------------------
  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-full">
          <p className="text-gray-600 text-lg animate-pulse">Memuat data kos Anda...</p>
        </div>
      );
    }

    switch (activePage) {
      case "kos":
        return (
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-purple-700 flex items-center gap-3">
                <Building2 /> Daftar Kos Anda
              </h2>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleAddKos}
                  className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-purple-600 text-white px-4 py-2 rounded-lg hover:scale-[1.02] transition transform shadow-sm"
                >
                  <PlusCircle size={18} /> Tambah Kos
                </button>
                <button
                  onClick={() => { setActivePage("fasilitas"); }}
                  className="hidden sm:inline-flex items-center gap-2 bg-white border border-purple-100 text-purple-700 px-3 py-2 rounded-lg hover:shadow-md transition"
                >
                  <Settings size={16} /> Kelola Semua Fasilitas
                </button>
              </div>
            </div>

            <div className="mb-6">
              <p className="text-gray-600">
                Kelola properti-mu secara cepat dan aman. Klik "Tambah Kos" untuk menambahkan properti baru, atau gunakan tombol <span className="font-semibold">Fasilitas</span> / <span className="font-semibold">Gambar</span> untuk mengatur detail tiap kos.
              </p>
            </div>

            {kosList.length === 0 ? (
              <p className="text-center text-gray-500 mt-10">Kamu belum memiliki kos.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {kosList.map((kos, i) => (
                  <motion.div
                    key={kos.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="bg-white/75 backdrop-blur rounded-2xl shadow-md hover:shadow-2xl transition duration-300 overflow-hidden border border-gray-100"
                  >
                    <div className="relative">
                      <img
                        src={
                          kos.images.length > 0
                            ? `http://localhost:8000/storage/${kos.images[0].file}`
                            : "/no-image.jpg"
                        }
                        alt={kos.name}
                        className="w-full h-52 object-cover"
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
                        {kos.gender === "all" ? "Campur" : kos.gender}
                      </span>
                    </div>

                    <div className="p-5">
                      <h3 className="text-lg font-bold text-gray-800 mb-1">{kos.name}</h3>
                      <p className="text-sm text-gray-600 mb-2">{kos.address}</p>
                      <p className="text-purple-700 font-bold mb-3">
                        Rp {parseInt(kos.price_per_month).toLocaleString("id-ID")} / bulan
                      </p>

                      <div className="flex items-center gap-4 text-sm mb-3">
                        <span className="flex items-center gap-1 text-blue-600">
                          <BedDouble size={16} /> {kos.available_rooms}/{kos.total_rooms} kamar
                        </span>
                        <span className="flex items-center gap-1 text-gray-500">
                          <Users size={16} /> {kos.reviews.length} ulasan
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2 mb-4">
                        {kos.fasilities.length > 0 ? (
                          kos.fasilities.map((f) => (
                            <span key={f.id} className="bg-purple-50 text-purple-600 text-xs px-3 py-1 rounded-full">
                              {f.fasility}
                            </span>
                          ))
                        ) : (
                          <span className="text-gray-400 text-xs">Tidak ada fasilitas</span>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col gap-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEditKos(kos.id)}
                            className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-yellow-400 to-yellow-500 text-white py-2 rounded-lg hover:scale-[1.02] transition"
                          >
                            <Edit size={16} /> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteKos(kos.id)}
                            className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-red-500 to-red-600 text-white py-2 rounded-lg hover:scale-[1.02] transition"
                          >
                            <Trash2 size={16} /> Hapus
                          </button>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => goToFasilitas(kos.id)}
                            className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-purple-500 to-purple-600 text-white py-2 rounded-lg hover:scale-[1.02] transition"
                          >
                            <Settings size={16} /> Fasilitas
                          </button>
                          <button
                            onClick={() => goToImages(kos.id)}
                            className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white py-2 rounded-lg hover:scale-[1.02] transition"
                          >
                            <ClipboardList size={16} /> Gambar
                          </button>
                        </div>
                        <button
                          onClick={() => goToReviews(kos.id)}
                          className="flex items-center justify-center gap-2 bg-gradient-to-r from-green-500 to-green-600 text-white py-2 rounded-lg hover:scale-[1.02] transition shadow-sm"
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
        );

      case "fasilitas":
        return (
          <div className="p-6 text-gray-700">
            <h2 className="text-2xl font-bold text-purple-700 mb-6 flex items-center gap-2">
              <Settings /> Kelola Fasilitas Kos 🛠️
            </h2>

            {kosList.length === 0 ? (
              <p className="text-center text-gray-500 mt-10">Kamu belum memiliki kos untuk dikelola.</p>
            ) : (
              <div className="space-y-8">
                {kosList.map((kos, index) => (
                  <motion.div
                    key={kos.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.04 }}
                    className="bg-white/75 backdrop-blur border border-gray-100 rounded-xl p-6 hover:shadow-lg transition"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-semibold text-purple-700 mb-1">{kos.name}</h3>
                        <p className="text-sm text-gray-500">{kos.address}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => goToFasilitas(kos.id)}
                          className="bg-gradient-to-r from-purple-500 to-purple-600 text-white px-4 py-2 rounded-lg hover:shadow-sm transition"
                        >
                          Kelola Fasilitas
                        </button>
                      </div>
                    </div>

                    {kos.fasilities.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {kos.fasilities.map((f) => (
                          <span key={f.id} className="bg-purple-50 text-purple-600 text-xs px-3 py-1 rounded-full">
                            {f.fasility}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-400 text-sm italic">Belum ada fasilitas terdaftar.</p>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        );

      case "pemesanan":
        return (
          <div className="p-6 text-gray-700">
            <h2 className="text-2xl font-bold text-purple-700 mb-4">
              Daftar Pemesanan 📋
            </h2>
            <p>Owner dapat melihat dan mengubah status pemesanan di sini. (Bagian ini masih bisa diisi dengan endpoint pemesanan yang kamu punya.)</p>
          </div>
        );

      case "histori":
        return (
          <div className="p-6 text-gray-700">
            <h2 className="text-2xl font-bold text-purple-700 mb-4">
              Histori Pemesanan ⏳
            </h2>
            <p>Riwayat seluruh pemesanan kos Anda akan tampil di sini. (Isi dengan endpoint histori pemesanan nanti.)</p>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-b from-purple-50 to-white">
      {/* Sidebar */}
      <aside className="w-72 bg-white/70 backdrop-blur border-r border-gray-100 shadow-sm fixed h-screen flex flex-col">
        <div className="px-6 py-5 border-b border-gray-100">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => router.push("/owner/home")}>
            <Home className="text-purple-700" />
            <h1 className="text-2xl font-bold text-purple-700">KosHunter Owner</h1>
          </div>
        </div>

        {/* Profile */}
        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-white/40 to-purple-50 flex items-center gap-3">
          <div className="bg-purple-600 text-white w-12 h-12 flex items-center justify-center rounded-full text-lg font-semibold shadow">
            {initialLetter(user?.name)}
          </div>
          <div>
            <p className="font-semibold text-gray-800">{user?.name ?? "Unknown"}</p>
            <p className="text-xs text-gray-500">{user?.email ?? "-"}</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {[
  { key: "kos", label: "Daftar Kos", icon: Building2 },
  { key: "fasilitas", label: "Kelola Fasilitas", icon: Settings },
  { key: "pemesanan", label: "Daftar Pemesanan", icon: ClipboardList, route: "/owner/bookings" },
  { key: "histori", label: "Histori Pemesanan", icon: History, route: "/owner/history" },
].map((item) => {
  const Icon = item.icon;
  const active = activePage === item.key;
  return (
    <button
      key={item.key}
      onClick={() => {
        if (item.route) router.push(item.route);
        else setActivePage(item.key as any);
      }}
      className={`flex items-center w-full gap-3 px-4 py-2 rounded-lg transition-all ${
        active ? "bg-purple-600 text-white shadow" : "text-gray-700 hover:bg-purple-50"
      }`}
    >
      <Icon size={18} />
      {item.label}
    </button>
  );
})}

        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 w-full bg-gradient-to-r from-red-500 to-red-600 text-white px-4 py-2 rounded-lg hover:from-red-600 hover:to-red-700 transition shadow-sm"
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 ml-72 p-6">
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
          {renderContent()}
        </motion.div>
      </main>
    </div>
  );
}
