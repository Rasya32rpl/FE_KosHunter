import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import axiosInstance from "@/utils/axiosInstance";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ImagePlus,
  Trash2,
  UploadCloud,
  Edit,
  X,
  Image as ImageIcon,
} from "lucide-react";

interface KosImage {
  id: number;
  file: string;
}

export default function KosImagesPage() {
  const router = useRouter();
  const { id } = router.query;

  const [images, setImages] = useState<KosImage[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  // untuk update
  const [isEditing, setIsEditing] = useState(false);
  const [editImageId, setEditImageId] = useState<number | null>(null);
  const [editFile, setEditFile] = useState<File | null>(null);

  useEffect(() => {
    if (id) fetchImages();
  }, [id]);

  const fetchImages = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axiosInstance.get(`/kos/${id}/images`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setImages(res.data.images);
    } catch (err) {
      console.error(err);
      toast.error("Gagal memuat gambar kos.");
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    setSelectedFiles([...selectedFiles, ...Array.from(e.target.files)]);
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles(selectedFiles.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      toast.error("Pilih gambar terlebih dahulu!");
      return;
    }

    const formData = new FormData();
    selectedFiles.forEach((file) => {
      formData.append("images[]", file);
    });

    try {
      setUploading(true);
      const token = localStorage.getItem("token");
      await axiosInstance.post(`/kos/${id}/images`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success("Gambar berhasil diunggah!");
      setSelectedFiles([]);
      fetchImages();
    } catch (err) {
      console.error(err);
      toast.error("Gagal mengunggah gambar.");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (imageId: number) => {
    if (!confirm("Yakin ingin menghapus gambar ini?")) return;

    try {
      const token = localStorage.getItem("token");
      await axiosInstance.delete(`/kos/${id}/images/${imageId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Gambar dihapus!");
      fetchImages();
    } catch (err) {
      console.error(err);
      toast.error("Gagal menghapus gambar.");
    }
  };

  const handleEditClick = (imageId: number) => {
    setEditImageId(imageId);
    setIsEditing(true);
    setEditFile(null);
  };

  const handleUpdateImage = async () => {
    if (!editFile || !editImageId) {
      toast.error("Pilih gambar baru terlebih dahulu!");
      return;
    }

    const formData = new FormData();
    formData.append("image", editFile);

    try {
      const token = localStorage.getItem("token");
      await axiosInstance.post(
        `/kos/${id}/images/${editImageId}?_method=PUT`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      toast.success("Gambar berhasil diperbarui!");
      setIsEditing(false);
      setEditFile(null);
      fetchImages();
    } catch (err) {
      console.error(err);
      toast.error("Gagal memperbarui gambar.");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen text-gray-500 text-lg animate-pulse">
        Memuat data gambar...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-purple-700 flex items-center gap-2">
            <ImageIcon /> Kelola Gambar Kos
          </h2>
          <button
            onClick={() => router.push("/owner/home")}
            className="flex items-center gap-2 text-purple-600 hover:text-purple-800 transition"
          >
            <ArrowLeft size={18} /> Kembali
          </button>
        </div>

        {/* 📸 Daftar gambar */}
        <div className="bg-white rounded-xl shadow p-5 mb-6 border border-gray-100">
          <h3 className="font-semibold text-gray-700 mb-4">
            Gambar Kos Saat Ini
          </h3>

          {images.length === 0 ? (
            <p className="text-gray-500 text-sm">Belum ada gambar kos.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {images.map((img, i) => (
                <motion.div
                  key={img.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="relative group"
                >
                  <img
                    src={`http://localhost:8000/storage/${img.file}`}
                    alt={`Kos Image ${img.id}`}
                    className="w-full h-48 object-cover rounded-lg shadow-sm"
                  />
                  <div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition">
                    <button
                      onClick={() => handleEditClick(img.id)}
                      className="bg-yellow-400 text-white p-1.5 rounded-full hover:bg-yellow-500"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(img.id)}
                      className="bg-red-500 text-white p-1.5 rounded-full hover:bg-red-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* 🖼️ Upload gambar baru */}
        <div className="bg-white rounded-xl shadow p-5 border border-gray-100">
          <h3 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <UploadCloud /> Tambah Gambar Baru
          </h3>

          <div className="border-2 border-dashed border-purple-300 rounded-lg p-6 text-center">
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              id="upload"
            />
            <label
              htmlFor="upload"
              className="cursor-pointer flex flex-col items-center justify-center"
            >
              <ImagePlus className="text-purple-500 mb-2" size={36} />
              <span className="text-purple-600 font-medium">
                Klik untuk memilih gambar
              </span>
              <p className="text-gray-400 text-sm mt-1">
                (Bisa upload beberapa sekaligus)
              </p>
            </label>
          </div>

          {selectedFiles.length > 0 && (
            <div className="mt-5">
              <h4 className="font-semibold text-gray-700 mb-3">
                Preview Gambar ({selectedFiles.length})
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {selectedFiles.map((file, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={URL.createObjectURL(file)}
                      alt="Preview"
                      className="w-full h-48 object-cover rounded-lg shadow-sm"
                    />
                    <button
                      onClick={() => handleRemoveFile(index)}
                      className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>

              <button
                onClick={handleUpload}
                disabled={uploading}
                className="mt-6 bg-gradient-to-r from-purple-500 to-purple-600 text-white px-6 py-2 rounded-lg hover:from-purple-600 hover:to-purple-700 transition shadow-sm disabled:opacity-60"
              >
                {uploading ? "Mengunggah..." : "Upload Gambar"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 🪄 Modal Update Gambar */}
      {isEditing && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-[90%] max-w-md shadow-lg relative">
            <button
              onClick={() => setIsEditing(false)}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-800"
            >
              <X size={18} />
            </button>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Ganti Gambar
            </h3>

            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                if (e.target.files) setEditFile(e.target.files[0]);
              }}
              className="mb-4"
            />

            {editFile && (
              <img
                src={URL.createObjectURL(editFile)}
                alt="Preview"
                className="w-full h-48 object-cover rounded-lg shadow mb-4"
              />
            )}

            <button
              onClick={handleUpdateImage}
              className="w-full bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 transition"
            >
              Simpan Perubahan
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
