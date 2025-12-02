import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import axiosInstance from "@/utils/axiosInstance";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Edit3, Trash2, Home, MessageSquare, Clock } from "lucide-react";

interface Review {
  id: number;
  user: { id: number; name: string; role?: string };
  comment: string;
  created_at: string;
  owner_reply?: {
    id: number;
    reply: string;
    owner: { id?: number; name?: string; role?: string };
    created_at?: string;
  } | null;
}

export default function KosReviews() {
  const router = useRouter();
  const { kosId } = router.query;
  const [reviews, setReviews] = useState<Review[]>([]);
  const [newComment, setNewComment] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState("");
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [userId, setUserId] = useState<number | null>(null);
  const [replyInputs, setReplyInputs] = useState<Record<number, string>>({});

  useEffect(() => {
    if (kosId) {
      fetchUserData();
      fetchReviews();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kosId]);

  const fetchUserData = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setUserRole(null);
        setUserId(null);
        return;
      }
      const res = await axiosInstance.get("/user", {
        headers: { Authorization: `Bearer ${token}` },
      });

      // ✅ Perbaikan: support dua format respons
      const userData = res.data.user || res.data;
      setUserRole(userData.role || null);
      setUserId(userData.id || null);
    } catch {
      setUserRole(null);
      setUserId(null);
    }
  };

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get(`/kos/${kosId}/reviews`);
      setReviews(res.data);
    } catch (error: any) {
      console.error("Gagal memuat review:", error);
      toast.error("Gagal memuat ulasan kos.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddReview = async () => {
    if (!newComment.trim()) return toast.error("Tulis komentar terlebih dahulu.");
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast.error("Silakan login terlebih dahulu.");
        router.push("/login");
        return;
      }
      await axiosInstance.post(
        `/kos/${kosId}/reviews`,
        { comment: newComment },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Komentar berhasil ditambahkan!");
      setNewComment("");
      fetchReviews();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Gagal menambahkan komentar.");
    }
  };

  const handleUpdateReview = async (id: number) => {
    if (!editingText.trim()) return toast.error("Komentar tidak boleh kosong.");
    try {
      const token = localStorage.getItem("token");
      await axiosInstance.put(
        `/reviews/${id}`,
        { comment: editingText },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Komentar berhasil diperbarui!");
      setEditingId(null);
      setEditingText("");
      fetchReviews();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Gagal memperbarui komentar.");
    }
  };

  const handleDeleteReview = async (id: number) => {
    if (!confirm("Yakin ingin menghapus komentar ini?")) return;
    try {
      const token = localStorage.getItem("token");
      await axiosInstance.delete(`/reviews/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Komentar dihapus.");
      fetchReviews();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Gagal menghapus komentar.");
    }
  };

  const handleReplyOwner = async (reviewId: number) => {
    const replyText = (replyInputs[reviewId] || "").trim();
    if (!replyText) return toast.error("Tulis balasan terlebih dahulu.");
    try {
      const token = localStorage.getItem("token");
      await axiosInstance.post(
        `/reviews/${reviewId}/reply`,
        { reply: replyText },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Balasan berhasil dikirim!");
      setReplyInputs((prev) => ({ ...prev, [reviewId]: "" }));
      fetchReviews();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Gagal mengirim balasan.");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-blue-100 to-white">
        <p className="text-gray-600 animate-pulse">Memuat ulasan...</p>
      </div>
    );
  }

  const formatDate = (date: string) =>
    new Date(date).toLocaleString("id-ID", {
      dateStyle: "long",
      timeStyle: "short",
    });

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-blue-100">
      {/* Header */}
      <div className="max-w-4xl mx-auto px-6 py-6 flex items-center justify-between">
        <button
          onClick={() => router.push("/society/home")}
          className="flex items-center gap-2 text-blue-600 font-semibold hover:text-blue-800 transition"
        >
          <Home size={20} /> Kembali
        </button>
        <h2 className="text-2xl font-bold text-blue-700 flex items-center gap-2">
          <MessageSquare /> Ulasan Kost
        </h2>
      </div>

      {/* Review List */}
      <div className="max-w-4xl mx-auto px-6 space-y-6 pb-10">
        {reviews.length === 0 ? (
          <p className="text-gray-500 text-center mt-10">
            Belum ada ulasan untuk kos ini.
          </p>
        ) : (
          <AnimatePresence>
            {reviews.map((r, i) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="bg-white rounded-2xl p-5 shadow-md border border-gray-100"
              >
                {/* Header Review */}
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-semibold text-gray-800">
                      {r.user?.name || "User"}
                    </p>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          (r.user?.role || "society") === "owner"
                            ? "bg-purple-100 text-purple-700"
                            : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {(r.user?.role || "society").toUpperCase()}
                      </span>
                      <span className="text-xs text-gray-500 flex items-center gap-1">
                        <Clock size={12} /> {formatDate(r.created_at)}
                      </span>
                    </div>
                  </div>

                  {/* Hanya tampil jika user login = pemilik komentar */}
                  {userId === r.user?.id && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditingId(r.id);
                          setEditingText(r.comment);
                        }}
                        className="text-blue-500 hover:text-blue-700"
                        title="Edit"
                      >
                        <Edit3 size={18} />
                      </button>
                      <button
                        onClick={() => handleDeleteReview(r.id)}
                        className="text-red-500 hover:text-red-700"
                        title="Hapus"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Isi komentar */}
                {editingId === r.id ? (
                  <div className="space-y-2">
                    <textarea
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-400"
                    />
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => handleUpdateReview(r.id)}
                        className="bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700"
                      >
                        Simpan
                      </button>
                      <button
                        onClick={() => {
                          setEditingId(null);
                          setEditingText("");
                        }}
                        className="bg-gray-300 px-3 py-1 rounded-lg hover:bg-gray-400"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-700">{r.comment}</p>
                )}

                {/* Owner Reply */}
                {r.owner_reply ? (
                  <div className="ml-6 mt-4 bg-purple-50 border-l-4 border-purple-400 rounded-lg p-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-700">
                        <span className="font-semibold text-purple-700">
                          {r.owner_reply.owner?.name || "Owner"} (Owner)
                        </span>
                      </p>
                      {r.owner_reply.created_at && (
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <Clock size={12} />{" "}
                          {formatDate(r.owner_reply.created_at)}
                        </span>
                      )}
                    </div>
                    <p className="text-gray-700 mt-1">{r.owner_reply.reply}</p>
                  </div>
                ) : (
                  userRole === "owner" && (
                    <div className="ml-6 mt-3 flex items-center gap-2">
                      <input
                        value={replyInputs[r.id] || ""}
                        onChange={(e) =>
                          setReplyInputs((p) => ({
                            ...p,
                            [r.id]: e.target.value,
                          }))
                        }
                        type="text"
                        placeholder="Balas komentar..."
                        className="flex-1 border rounded-lg px-3 py-1 focus:ring-2 focus:ring-purple-400"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            handleReplyOwner(r.id);
                          }
                        }}
                      />
                      <button
                        onClick={() => handleReplyOwner(r.id)}
                        className="text-purple-600 hover:text-purple-800"
                      >
                        <Send size={18} />
                      </button>
                    </div>
                  )
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        )}

        {/* Add new comment (society only) */}
        {userRole === "society" ? (
          <div className="mt-8 bg-white shadow-md rounded-2xl p-4 border border-gray-100">
            <h3 className="font-semibold text-gray-800 mb-2">Tulis Ulasan</h3>
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-400"
              rows={3}
              placeholder="Bagikan pengalaman Anda..."
            />
            <div className="text-right mt-2">
              <button
                onClick={handleAddReview}
                className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-blue-600 hover:to-blue-700 transition shadow"
              >
                <Send size={18} className="inline-block mr-1" /> Kirim
              </button>
            </div>
          </div>
        ) : (
          !userRole && (
            <div className="mt-6 text-center text-gray-500">
              <p>Silakan login untuk menambahkan ulasan.</p>
            </div>
          )
        )}
      </div>
    </div>
  );
}
