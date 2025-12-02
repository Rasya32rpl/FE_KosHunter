import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import axiosInstance from "@/utils/axiosInstance";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { ArrowLeft, PlusCircle, Trash2, Edit3, Settings } from "lucide-react";

interface Fasilitas {
  id: number;
  fasility: string;
}

export default function FasilitasKosPage() {
  const router = useRouter();
  const { id } = router.query;
  const [fasilitas, setFasilitas] = useState<Fasilitas[]>([]);
  const [newFasilities, setNewFasilities] = useState<string[]>([""]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");

  useEffect(() => {
    if (id) fetchFasilitas();
  }, [id]);

  const fetchFasilitas = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axiosInstance.get(`/owner/kos/${id}/fasilities`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFasilitas(res.data.fasilities);
    } catch (err) {
      console.error(err);
      toast.error("Gagal memuat data fasilitas");
    } finally {
      setLoading(false);
    }
  };

  const handleAddField = () => {
    setNewFasilities([...newFasilities, ""]);
  };

  const handleFieldChange = (index: number, value: string) => {
    const updated = [...newFasilities];
    updated[index] = value;
    setNewFasilities(updated);
  };

  const handleRemoveField = (index: number) => {
    setNewFasilities(newFasilities.filter((_, i) => i !== index));
  };

  const handleSaveFasilitas = async () => {
    try {
      const token = localStorage.getItem("token");
      const validFasilities = newFasilities.filter((f) => f.trim() !== "");

      if (validFasilities.length === 0) {
        toast.error("Minimal isi satu fasilitas!");
        return;
      }

      await axiosInstance.post(
        `/kos/${id}/fasilities`,
        { fasilities: validFasilities },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Fasilitas berhasil ditambahkan!");
      setNewFasilities([""]);
      fetchFasilitas();
    } catch (err) {
      console.error(err);
      toast.error("Gagal menambah fasilitas");
    }
  };

  const handleEdit = (fasilitasId: number, value: string) => {
    setEditing(fasilitasId);
    setEditValue(value);
  };

  const handleSaveEdit = async (fasilitasId: number) => {
    try {
      const token = localStorage.getItem("token");
      await axiosInstance.put(
        `/kos/${id}/fasilities/${fasilitasId}`,
        { fasility: editValue },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Fasilitas berhasil diperbarui!");
      setEditing(null);
      fetchFasilitas();
    } catch (err) {
      console.error(err);
      toast.error("Gagal memperbarui fasilitas");
    }
  };

  const handleDelete = async (fasilitasId: number) => {
    if (!confirm("Yakin ingin menghapus fasilitas ini?")) return;
    try {
      const token = localStorage.getItem("token");
      await axiosInstance.delete(`/kos/${id}/fasilities/${fasilitasId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Fasilitas dihapus!");
      fetchFasilitas();
    } catch (err) {
      console.error(err);
      toast.error("Gagal menghapus fasilitas");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen text-gray-500 text-lg animate-pulse">
        Memuat data fasilitas...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-purple-700 flex items-center gap-2">
            <Settings /> Kelola Fasilitas Kos
          </h2>
          <button
            onClick={() => router.push("/owner/home")}
            className="flex items-center gap-2 text-purple-600 hover:text-purple-800 transition"
          >
            <ArrowLeft size={18} /> Kembali
          </button>
        </div>

        {/* 🏠 Daftar fasilitas yang sudah ada */}
        <div className="bg-white rounded-xl shadow p-5 mb-6 border border-gray-100">
          <h3 className="font-semibold text-gray-700 mb-3">
            Fasilitas Saat Ini
          </h3>

          {fasilitas.length === 0 ? (
            <p className="text-gray-500 text-sm">Belum ada fasilitas.</p>
          ) : (
            <ul className="space-y-2">
              {fasilitas.map((f) => (
                <motion.li
                  key={f.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center justify-between bg-purple-50 px-4 py-2 rounded-lg"
                >
                  {editing === f.id ? (
                    <div className="flex items-center w-full gap-2">
                      <input
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        className="flex-1 border border-gray-300 rounded-lg px-3 py-1 focus:outline-none focus:ring-2 focus:ring-purple-400"
                      />
                      <button
                        onClick={() => handleSaveEdit(f.id)}
                        className="bg-green-500 text-white px-3 py-1 rounded-lg hover:bg-green-600 transition"
                      >
                        Simpan
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className="text-gray-800 font-medium">
                        {f.fasility}
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(f.id, f.fasility)}
                          className="p-1 text-yellow-500 hover:text-yellow-600"
                        >
                          <Edit3 size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(f.id)}
                          className="p-1 text-red-500 hover:text-red-600"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </>
                  )}
                </motion.li>
              ))}
            </ul>
          )}
        </div>

        {/* ➕ Tambah fasilitas baru */}
        <div className="bg-white rounded-xl shadow p-5 border border-gray-100">
          <h3 className="font-semibold text-gray-700 mb-3">
            Tambah Fasilitas Baru
          </h3>

          {newFasilities.map((f, i) => (
            <div key={i} className="flex items-center gap-2 mb-2">
              <input
                type="text"
                placeholder="Masukkan nama fasilitas..."
                value={f}
                onChange={(e) => handleFieldChange(i, e.target.value)}
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
              {newFasilities.length > 1 && (
                <button
                  onClick={() => handleRemoveField(i)}
                  className="text-red-500 hover:text-red-600"
                >
                  <Trash2 size={18} />
                </button>
              )}
            </div>
          ))}

          <div className="flex justify-between mt-4">
            <button
              onClick={handleAddField}
              className="flex items-center gap-2 text-purple-600 hover:text-purple-800 transition"
            >
              <PlusCircle size={18} /> Tambah Kolom
            </button>
            <button
              onClick={handleSaveFasilitas}
              className="bg-gradient-to-r from-purple-500 to-purple-600 text-white px-5 py-2 rounded-lg hover:from-purple-600 hover:to-purple-700 shadow-sm transition"
            >
              Simpan Fasilitas
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
