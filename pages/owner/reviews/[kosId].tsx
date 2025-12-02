import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import axiosInstance from "@/utils/axiosInstance";
import toast from "react-hot-toast";
import {
  MessageCircle,
  Send,
  Edit3,
  Trash2,
  Reply,
  ArrowLeft,
} from "lucide-react";
import { motion } from "framer-motion";

interface Review {
  id: number;
  comment: string;
  created_at: string;
  user: { id: number; name: string };
  owner_reply?: {
    id: number;
    reply: string;
    created_at: string;
    owner_id: number;
  } | null;
}

export default function OwnerReviewsPage() {
  const router = useRouter();
  const { kosId } = router.query;
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyInputs, setReplyInputs] = useState<Record<number, string>>({});
  const [editingReplyId, setEditingReplyId] = useState<number | null>(null);
  const [userId, setUserId] = useState<number | null>(null);

  // ✅ ambil user ID supaya tahu siapa yang login
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
          return;
        }
        const res = await axiosInstance.get("/user", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUserId(res.data.user?.id || res.data.id);
      } catch (error) {
        console.error("Gagal ambil user:", error);
      }
    };
    fetchUser();
  }, []);

  useEffect(() => {
    if (kosId) fetchReviews();
  }, [kosId]);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get(`/kos/${kosId}/reviews`);
      setReviews(res.data);
    } catch (error) {
      console.error("Gagal memuat review:", error);
      toast.error("Gagal memuat ulasan kos ini.");
    } finally {
      setLoading(false);
    }
  };

  const handleReply = async (reviewId: number) => {
    const text = replyInputs[reviewId]?.trim();
    if (!text) return toast.error("Balasan tidak boleh kosong.");

    try {
      await axiosInstance.post(
        `/reviews/${reviewId}/reply`,
        { reply: text },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
      toast.success("Balasan berhasil dikirim!");
      setReplyInputs((prev) => ({ ...prev, [reviewId]: "" }));
      fetchReviews();
    } catch (error) {
      console.error(error);
      toast.error("Gagal mengirim balasan.");
    }
  };

  const handleEditReply = async (replyId: number, reviewId: number) => {
    const text = replyInputs[reviewId]?.trim();
    if (!text) return toast.error("Balasan tidak boleh kosong.");

    try {
      await axiosInstance.put(
        `/owner/replies/${replyId}`,
        { reply: text },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
      toast.success("Balasan berhasil diperbarui!");
      setEditingReplyId(null);
      setReplyInputs((prev) => ({ ...prev, [reviewId]: "" }));
      fetchReviews();
    } catch (error) {
      console.error(error);
      toast.error("Gagal memperbarui balasan.");
    }
  };

  const handleDeleteReply = async (replyId: number) => {
    if (!confirm("Yakin ingin menghapus balasan ini?")) return;
    try {
      await axiosInstance.delete(`/owner/replies/${replyId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      toast.success("Balasan dihapus.");
      fetchReviews();
    } catch (error) {
      console.error(error);
      toast.error("Gagal menghapus balasan.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white p-6">
      <div className="max-w-3xl mx-auto bg-white/80 backdrop-blur rounded-2xl shadow-md p-6 border border-gray-100">
        <button
          onClick={() => router.push("/owner/home")}
          className="flex items-center gap-2 text-purple-600 mb-4 hover:underline"
        >
          <ArrowLeft size={18} /> Kembali ke Dashboard
        </button>

        <h2 className="text-2xl font-bold text-purple-700 mb-4 flex items-center gap-2">
          <MessageCircle /> Ulasan Kos
        </h2>

        {loading ? (
          <p className="text-gray-500 text-center">Memuat ulasan...</p>
        ) : reviews.length === 0 ? (
          <p className="text-gray-500 text-center">Belum ada ulasan.</p>
        ) : (
          <div className="space-y-6">
            {reviews.map((rev, i) => (
              <motion.div
                key={rev.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="p-4 bg-white border border-gray-100 rounded-xl shadow-sm"
              >
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-semibold text-gray-800">
                    {rev.user?.name ?? "Anonim"}
                  </h3>
                  <span className="text-xs text-gray-400">
                    {new Date(rev.created_at).toLocaleString("id-ID")}
                  </span>
                </div>
                <p className="text-gray-700 mb-3">{rev.comment}</p>

                {/* Owner Reply Section */}
                {rev.owner_reply ? (
                  <div className="ml-4 pl-4 border-l-2 border-purple-200 mt-3">
                    <div className="flex justify-between items-start">
                      <p className="text-sm text-purple-700 font-semibold flex items-center gap-1">
                        <Reply size={14} /> Balasan Anda:
                      </p>
                      <span className="text-xs text-gray-400">
                        {new Date(
                          rev.owner_reply.created_at
                        ).toLocaleString("id-ID")}
                      </span>
                    </div>

                    {editingReplyId === rev.owner_reply.id ? (
                      <div className="mt-2">
                        <textarea
                          value={replyInputs[rev.id] || ""}
                          onChange={(e) =>
                            setReplyInputs((p) => ({
                              ...p,
                              [rev.id]: e.target.value,
                            }))
                          }
                          className="w-full border border-purple-300 rounded-lg p-2 text-sm focus:ring focus:ring-purple-200"
                        />
                        <div className="flex gap-2 mt-2">
                          <button
                            onClick={() =>
                              handleEditReply(rev.owner_reply!.id, rev.id)
                            }
                            className="bg-purple-600 text-white px-3 py-1 rounded-lg text-sm flex items-center gap-1"
                          >
                            <Send size={14} /> Simpan
                          </button>
                          <button
                            onClick={() => {
                              setEditingReplyId(null);
                              setReplyInputs((p) => ({ ...p, [rev.id]: "" }));
                            }}
                            className="bg-gray-200 text-gray-700 px-3 py-1 rounded-lg text-sm"
                          >
                            Batal
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-1 flex justify-between items-center">
                        <p className="text-gray-700 text-sm italic">
                          {rev.owner_reply.reply}
                        </p>
                        {userId === rev.owner_reply.owner_id && (
                          <div className="flex gap-2">
                            <button
                              title="Edit balasan"
                              onClick={() => {
                                setEditingReplyId(rev.owner_reply!.id);
                                setReplyInputs((p) => ({
                                  ...p,
                                  [rev.id]: rev.owner_reply!.reply,
                                }));
                              }}
                              className="text-yellow-500 hover:text-yellow-600 transition"
                            >
                              <Edit3 size={16} />
                            </button>
                            <button
                              title="Hapus balasan"
                              onClick={() =>
                                handleDeleteReply(rev.owner_reply!.id)
                              }
                              className="text-red-500 hover:text-red-600 transition"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="mt-2">
                    <textarea
                      placeholder="Balas ulasan ini..."
                      value={replyInputs[rev.id] || ""}
                      onChange={(e) =>
                        setReplyInputs((p) => ({
                          ...p,
                          [rev.id]: e.target.value,
                        }))
                      }
                      className="w-full border border-purple-300 rounded-lg p-2 text-sm focus:ring focus:ring-purple-200"
                    />
                    <button
                      onClick={() => handleReply(rev.id)}
                      className="mt-2 bg-gradient-to-r from-purple-500 to-purple-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:scale-[1.02] transition"
                    >
                      <Send size={16} /> Kirim Balasan
                    </button>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
