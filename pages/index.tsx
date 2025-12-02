import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <Navbar />

      <main className="flex-grow flex flex-col items-center justify-center text-center px-6 py-20">
        <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 mb-6 leading-tight">
          Temukan <span className="text-blue-600">Kos Impianmu</span> dengan Mudah!
        </h1>
        <p className="text-lg text-gray-600 mb-10 max-w-2xl">
          KosHunter membantu kamu mencari dan memesan kos dengan cepat, mudah, dan tanpa biaya tambahan.
        </p>

        <div className="flex flex-col sm:flex-row gap-4">
          <Link
            href="/login"
            className="bg-blue-600 text-white px-8 py-3 rounded-xl font-semibold shadow-md hover:shadow-lg hover:bg-blue-700 transition"
          >
            Mulai Sekarang
          </Link>
          <Link
            href="/register"
            className="border border-blue-600 text-blue-600 px-8 py-3 rounded-xl font-semibold hover:bg-blue-50 transition"
          >
            Daftar Gratis
          </Link>
        </div>

        <div className="mt-16 flex flex-wrap justify-center gap-8">
          <div className="bg-white p-6 rounded-2xl shadow-md w-64 hover:shadow-lg transition">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Cepat & Mudah</h3>
            <p className="text-gray-500 text-sm">Temukan kos sesuai kebutuhanmu hanya dengan beberapa klik.</p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-md w-64 hover:shadow-lg transition">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Tanpa Biaya Tambahan</h3>
            <p className="text-gray-500 text-sm">Gunakan KosHunter secara gratis untuk mencari kos terbaik.</p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-md w-64 hover:shadow-lg transition">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Aman & Terpercaya</h3>
            <p className="text-gray-500 text-sm">Semua pemilik kos diverifikasi agar kamu merasa nyaman.</p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
