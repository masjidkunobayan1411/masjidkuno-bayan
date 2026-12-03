import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/session";
import {
  ShieldCheck,
  User,
  Clock,
  Sparkles,
  Users,
  Shirt,
  FileBarChart,
  PlusCircle,
  RotateCcw,
  PackageCheck,
  QrCode,
} from "lucide-react";
import DashboardMetricsView from "@/components/dashboard/DashboardMetricsView";

export default async function DashboardPage() {
  const user = await getSession();

  if (!user) {
    redirect("/login");
  }

  const isSuperAdmin = user.role === "SUPER_ADMIN";

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-br from-deep-teal via-dark-emerald to-forest-teal rounded-3xl p-6 sm:p-8 text-white border border-dark-outline relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(#D6B46A_1px,transparent_1px)] [background-size:16px_16px] opacity-15 pointer-events-none" />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-deep-teal/80 text-soft-gold text-xs font-semibold mb-4 border border-soft-gold/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Sesi Terotentikasi Aman</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-heading font-bold tracking-tight">
            Selamat Datang, {user.nama}
          </h1>

          <p className="text-muted-text text-sm mt-2 max-w-2xl leading-relaxed">
            Anda terhubung ke sistem administrasi digital Masjid Kuno Bayan sebagai{" "}
            <span className="font-mono font-bold text-on-warning bg-soft-gold px-2 py-0.5 rounded-full text-xs">
              {user.role}
            </span>
            . Pantau kunjungan, kelola penyewaan pakaian adat, dan lakukan pencatatan operasional harian.
          </p>

          {/* Quick Action Strip */}
          <div className="mt-6 pt-5 border-t border-dark-outline flex flex-wrap gap-3">
            <Link
              href="/registrasi"
              target="_blank"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-mint-accent text-dark-on-primary text-xs font-heading font-semibold hover:opacity-90 transition-opacity"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Pendaftaran Baru di Tempat</span>
            </Link>

            <Link
              href="/dashboard/kunjungan/scan"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-card-surface hover:bg-forest-teal text-white text-xs font-semibold border border-dark-outline transition-colors"
            >
              <QrCode className="w-4 h-4 text-mint-accent" />
              <span>Scan Presensi</span>
            </Link>

            <Link
              href="/dashboard/transaksi/baru"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-card-surface hover:bg-forest-teal text-white text-xs font-semibold border border-dark-outline transition-colors"
            >
              <Shirt className="w-4 h-4 text-soft-gold" />
              <span>Transaksi Sewa Baru</span>
            </Link>

            <Link
              href="/dashboard/pengembalian"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-card-surface hover:bg-forest-teal text-white text-xs font-semibold border border-dark-outline transition-colors"
            >
              <RotateCcw className="w-4 h-4 text-mint-accent" />
              <span>Pengembalian Barang</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Real-time Statistik, Grafik & Audit Aktivitas */}
      <DashboardMetricsView />

      {/* Profil Sesi & Info Operasional */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-light-surface-container-low dark:bg-card-surface p-5 rounded-2xl border border-light-outline-variant dark:border-dark-outline flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 text-light-on-surface-variant dark:text-muted-text mb-2">
              <User className="w-4 h-4 text-light-secondary dark:text-mint-accent" />
              <span className="text-xs font-semibold uppercase tracking-wider">
                Identitas Pengelola
              </span>
            </div>
            <p className="font-heading font-bold text-light-on-surface dark:text-white text-lg">
              {user.nama}
            </p>
            <p className="text-xs text-light-on-surface-variant dark:text-muted-text mt-0.5">
              {user.email}
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-light-outline-variant dark:border-dark-outline flex items-center justify-between text-xs">
            <span className="text-light-on-surface-variant dark:text-muted-text">ID Petugas:</span>
            <span className="font-mono font-bold text-light-secondary dark:text-mint-accent">
              {user.admin_id}
            </span>
          </div>
        </div>

        <div className="bg-light-surface-container-low dark:bg-card-surface p-5 rounded-2xl border border-light-outline-variant dark:border-dark-outline flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 text-light-on-surface-variant dark:text-muted-text mb-2">
              <ShieldCheck className="w-4 h-4 text-light-secondary dark:text-mint-accent" />
              <span className="text-xs font-semibold uppercase tracking-wider">
                Tingkat Akses Akun
              </span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="font-heading text-base font-bold text-light-on-surface dark:text-white">
                {user.role}
              </span>
              <span className="px-2.5 py-0.5 bg-light-primary-container dark:bg-forest-teal text-light-on-primary-container dark:text-mint-accent text-[10px] font-bold rounded-full">
                {user.status}
              </span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-light-outline-variant dark:border-dark-outline text-xs text-light-on-surface-variant dark:text-muted-text">
            {isSuperAdmin
              ? "Hak istimewa penuh: manajemen admin, konfigurasi, dan audit."
              : "Hak akses operasional: registrasi, sewa pakaian, dan pelaporan."}
          </div>
        </div>

        <div className="bg-light-surface-container-low dark:bg-card-surface p-5 rounded-2xl border border-light-outline-variant dark:border-dark-outline flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 text-light-on-surface-variant dark:text-muted-text mb-2">
              <Clock className="w-4 h-4 text-light-secondary dark:text-mint-accent" />
              <span className="text-xs font-semibold uppercase tracking-wider">
                Zona Waktu Sistem
              </span>
            </div>
            <p className="font-heading font-bold text-light-on-surface dark:text-white text-base">
              WITA (Asia/Makassar)
            </p>
            <p className="text-xs text-light-on-surface-variant dark:text-muted-text mt-0.5">
              UTC+08:00 | Waktu Operasional Resmi
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-light-outline-variant dark:border-dark-outline flex items-center justify-between text-xs">
            <span className="text-light-on-surface-variant dark:text-muted-text">Jam Buka:</span>
            <span className="font-mono font-bold text-light-secondary dark:text-soft-gold">
              08:00 – 17:00 WITA
            </span>
          </div>
        </div>
      </div>

      {/* Grid Pintasan Modul Operasional */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-light-on-surface dark:text-white font-heading">
            Modul Pengelolaan Operasional
          </h2>
          <span className="text-xs text-light-on-surface-variant dark:text-muted-text">
            Pilih modul untuk mulai bertugas
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <Link
            href="/dashboard/kunjungan"
            className="bg-light-surface-container-low dark:bg-card-surface p-5 rounded-2xl border border-light-outline-variant dark:border-dark-outline text-center hover:border-mint-accent transition-all group flex flex-col items-center justify-center"
          >
            <div className="w-12 h-12 rounded-xl bg-light-primary-container dark:bg-forest-teal text-light-on-primary-container dark:text-mint-accent flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Users className="w-6 h-6" />
            </div>
            <span className="block text-xs font-heading font-bold text-light-on-surface dark:text-white">
              Buku Kunjungan
            </span>
            <span className="text-[10px] text-light-on-surface-variant dark:text-muted-text mt-1">
              Buku Tamu Digital
            </span>
          </Link>

          <Link
            href="/dashboard/transaksi"
            className="bg-light-surface-container-low dark:bg-card-surface p-5 rounded-2xl border border-light-outline-variant dark:border-dark-outline text-center hover:border-mint-accent transition-all group flex flex-col items-center justify-center"
          >
            <div className="w-12 h-12 rounded-xl bg-light-primary-container dark:bg-forest-teal text-light-on-primary-container dark:text-mint-accent flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Shirt className="w-6 h-6" />
            </div>
            <span className="block text-xs font-heading font-bold text-light-on-surface dark:text-white">
              Sewa Pakaian Adat
            </span>
            <span className="text-[10px] text-light-on-surface-variant dark:text-muted-text mt-1">
              Kasir &amp; Invoice
            </span>
          </Link>

          <Link
            href="/dashboard/pengembalian"
            className="bg-light-surface-container-low dark:bg-card-surface p-5 rounded-2xl border border-light-outline-variant dark:border-dark-outline text-center hover:border-mint-accent transition-all group flex flex-col items-center justify-center"
          >
            <div className="w-12 h-12 rounded-xl bg-soft-gold/20 text-light-tertiary dark:text-soft-gold flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <RotateCcw className="w-6 h-6" />
            </div>
            <span className="block text-xs font-heading font-bold text-light-on-surface dark:text-white">
              Pengembalian Barang
            </span>
            <span className="text-[10px] text-light-on-surface-variant dark:text-muted-text mt-1">
              Cek Fisik &amp; Selesai
            </span>
          </Link>

          <Link
            href="/dashboard/inventaris"
            className="bg-light-surface-container-low dark:bg-card-surface p-5 rounded-2xl border border-light-outline-variant dark:border-dark-outline text-center hover:border-mint-accent transition-all group flex flex-col items-center justify-center"
          >
            <div className="w-12 h-12 rounded-xl bg-light-primary-container dark:bg-forest-teal text-light-on-primary-container dark:text-mint-accent flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <PackageCheck className="w-6 h-6" />
            </div>
            <span className="block text-xs font-heading font-bold text-light-on-surface dark:text-white">
              Pelacakan Inventaris
            </span>
            <span className="text-[10px] text-light-on-surface-variant dark:text-muted-text mt-1">
              Barcode &amp; Kondisi
            </span>
          </Link>

          <Link
            href="/dashboard/laporan"
            className="bg-light-surface-container-low dark:bg-card-surface p-5 rounded-2xl border border-light-outline-variant dark:border-dark-outline text-center hover:border-mint-accent transition-all group flex flex-col items-center justify-center"
          >
            <div className="w-12 h-12 rounded-xl bg-light-primary-container dark:bg-forest-teal text-light-on-primary-container dark:text-mint-accent flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <FileBarChart className="w-6 h-6" />
            </div>
            <span className="block text-xs font-heading font-bold text-light-on-surface dark:text-white">
              Statistik &amp; Laporan
            </span>
            <span className="text-[10px] text-light-on-surface-variant dark:text-muted-text mt-1">
              Grafik &amp; Ekspor Excel
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
