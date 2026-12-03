"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Users,
  Search,
  Filter,
  Calendar,
  RefreshCw,
  QrCode,
  Receipt,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  MapPin,
  Globe2,
  Phone,
  ChevronRight,
  ExternalLink,
  Sparkles,
  Loader2,
  Check,
} from "lucide-react";

interface VisitRecord {
  visit_id: string;
  visitor_id: string;
  tanggal_kunjungan: string;
  jam_kunjungan: string;
  jumlah_dewasa: number;
  jumlah_anak: number;
  total_pengunjung: number;
  tujuan_kunjungan: string;
  status_kunjungan: string;
  catatan?: string;
  qr_code_url?: string;
  dibuat_pada: string;
  nama_pengunjung: string;
  jenis_pengunjung: string;
  negara: string;
  provinsi: string;
  kabupaten_kota: string;
  asal_instansi?: string;
  nomor_telepon?: string;
}

export default function BukuKunjunganPage() {
  const [visits, setVisits] = useState<VisitRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedVisit, setSelectedVisit] = useState<VisitRecord | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchVisits = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      let url = `/api/visits?status=${statusFilter}`;
      if (searchQuery.trim()) url += `&search=${encodeURIComponent(searchQuery.trim())}`;
      if (dateFilter) url += `&tanggal=${dateFilter}`;

      const res = await fetch(url, { cache: "no-store" });
      const json = await res.json();
      if (json.success && json.data) {
        setVisits(json.data.items || []);
      }
    } catch (err) {
      console.error("Gagal memuat buku kunjungan:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchVisits();
  }, [statusFilter, dateFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchVisits(true);
  };

  const handleResetSearch = () => {
    setSearchQuery("");
    setDateFilter("");
    setStatusFilter("ALL");
  };

  // Filter real-time di sisi client untuk pencarian cepat responsif
  const displayVisits = visits.filter((v) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      (v.visit_id && v.visit_id.toLowerCase().includes(q)) ||
      (v.visitor_id && v.visitor_id.toLowerCase().includes(q)) ||
      (v.nama_pengunjung && v.nama_pengunjung.toLowerCase().includes(q)) ||
      (v.asal_instansi && v.asal_instansi.toLowerCase().includes(q)) ||
      (v.nomor_telepon && v.nomor_telepon.toLowerCase().includes(q)) ||
      (v.kabupaten_kota && v.kabupaten_kota.toLowerCase().includes(q)) ||
      (v.provinsi && v.provinsi.toLowerCase().includes(q)) ||
      (v.negara && v.negara.toLowerCase().includes(q)) ||
      (v.tujuan_kunjungan && v.tujuan_kunjungan.toLowerCase().includes(q)) ||
      (v.status_kunjungan && v.status_kunjungan.toLowerCase().includes(q))
    );
  });

  const handleUpdateStatus = async (visit_id: string, newStatus: string) => {
    setUpdatingId(visit_id);
    try {
      const res = await fetch("/api/visits", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visit_id, status: newStatus }),
      });
      const json = await res.json();
      if (json.success) {
        setVisits((prev) =>
          prev.map((v) => (v.visit_id === visit_id ? { ...v, status_kunjungan: newStatus } : v))
        );
        if (selectedVisit && selectedVisit.visit_id === visit_id) {
          setSelectedVisit({ ...selectedVisit, status_kunjungan: newStatus });
        }
      } else {
        alert(json.message || "Gagal mengubah status kunjungan.");
      }
    } catch (err: any) {
      alert("Terjadi gangguan jaringan saat memperbarui status.");
    } finally {
      setUpdatingId(null);
    }
  };

  // Kalkulasi Metrik Kunjungan
  const totalRombongan = visits.length;
  const totalOrang = visits.reduce((acc, v) => acc + (Number(v.total_pengunjung) || 0), 0);
  const totalDomestik = visits.filter((v) => v.jenis_pengunjung === "DOMESTIK").length;
  const totalMancanegara = visits.filter((v) => v.jenis_pengunjung === "MANCANEGARA").length;

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-light-primary-container dark:bg-forest-teal text-light-on-primary-container dark:text-mint-accent flex items-center justify-center border border-light-outline-variant dark:border-dark-outline">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-light-on-surface dark:text-white font-heading">
              Buku Tamu &amp; Kunjungan Wisatawan
            </h1>
            <p className="text-xs sm:text-sm text-light-on-surface-variant dark:text-muted-text">
              Data registrasi digital peziarah dan wisatawan Cagar Budaya Masjid Kuno Bayan
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/dashboard/kunjungan/scan"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-light-secondary dark:bg-mint-accent text-white dark:text-dark-on-primary text-xs font-heading font-semibold hover:opacity-90 transition-opacity"
          >
            <QrCode className="w-4 h-4" />
            <span>Scan QR Presensi</span>
          </Link>

          <button
            type="button"
            onClick={() => fetchVisits(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-light-surface-container dark:bg-card-surface hover:bg-light-surface-container-high dark:hover:bg-forest-teal text-light-on-surface dark:text-white border border-light-outline-variant dark:border-dark-outline text-xs font-semibold transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-mint-accent" : ""}`} />
            <span>Segarkan</span>
          </button>

          <Link
            href="/registrasi"
            target="_blank"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-soft-gold text-on-warning text-xs font-heading font-semibold hover:opacity-90 transition-opacity"
          >
            <span>+ Form Tamu Baru</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* 4 Kartu Metrik Ringkasan */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-light-surface-container-low dark:bg-card-surface p-5 rounded-2xl border border-light-outline-variant dark:border-dark-outline">
          <span className="text-[11px] font-semibold text-light-on-surface-variant dark:text-muted-text block uppercase tracking-wider">
            Total Rombongan
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl sm:text-3xl font-bold text-light-on-surface dark:text-white font-heading tabular-nums">
              {totalRombongan}
            </span>
            <span className="text-xs text-light-on-surface-variant dark:text-muted-text">grup</span>
          </div>
        </div>

        <div className="bg-light-surface-container-low dark:bg-card-surface p-5 rounded-2xl border border-light-outline-variant dark:border-dark-outline">
          <span className="text-[11px] font-semibold text-light-on-surface-variant dark:text-muted-text block uppercase tracking-wider">
            Total Wisatawan
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl sm:text-3xl font-bold text-light-secondary dark:text-mint-accent font-heading tabular-nums">
              {totalOrang}
            </span>
            <span className="text-xs text-light-on-surface-variant dark:text-muted-text">jiwa</span>
          </div>
        </div>

        <div className="bg-light-surface-container-low dark:bg-card-surface p-5 rounded-2xl border border-light-outline-variant dark:border-dark-outline">
          <span className="text-[11px] font-semibold text-light-on-surface-variant dark:text-muted-text block uppercase tracking-wider">
            Domestik
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl sm:text-3xl font-bold text-emerald-accent font-heading tabular-nums">
              {totalDomestik}
            </span>
            <span className="text-xs text-light-on-surface-variant dark:text-muted-text">rombongan</span>
          </div>
        </div>

        <div className="bg-light-surface-container-low dark:bg-card-surface p-5 rounded-2xl border border-light-outline-variant dark:border-dark-outline">
          <span className="text-[11px] font-semibold text-light-on-surface-variant dark:text-muted-text block uppercase tracking-wider">
            Mancanegara
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl sm:text-3xl font-bold text-soft-gold font-heading tabular-nums">
              {totalMancanegara}
            </span>
            <span className="text-xs text-light-on-surface-variant dark:text-muted-text">rombongan</span>
          </div>
        </div>
      </div>

      {/* Bar Pencarian & Filter */}
      <div className="bg-light-surface-container-low dark:bg-card-surface p-4 rounded-2xl border border-light-outline-variant dark:border-dark-outline flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="flex-1 flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-light-on-surface-variant dark:text-muted-text absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari nama perwakilan, Visit ID (VST-...), no. HP, atau wilayah..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline text-xs sm:text-sm text-light-on-surface dark:text-white placeholder:text-light-on-surface-variant/70 dark:placeholder:text-muted-text/70 focus:outline-none focus:border-mint-accent focus:ring-2 focus:ring-mint-accent/30"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  fetchVisits(true);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-muted-text hover:text-light-on-surface dark:hover:text-white text-xs p-1"
                title="Hapus pencarian"
              >
                ✕
              </button>
            )}
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-full bg-light-secondary dark:bg-mint-accent text-white dark:text-dark-on-primary text-xs font-heading font-semibold hover:opacity-90 transition-opacity"
          >
            Cari
          </button>
        </form>

        <div className="flex items-center gap-2.5 overflow-x-auto pb-1 md:pb-0">
          <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline text-xs text-light-on-surface dark:text-white">
            <Calendar className="w-3.5 h-3.5 text-light-secondary dark:text-mint-accent" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="bg-transparent border-none text-xs text-light-on-surface dark:text-white focus:outline-none"
            />
            {dateFilter && (
              <button
                onClick={() => setDateFilter("")}
                className="text-[10px] text-light-on-surface-variant dark:text-muted-text hover:text-error"
              >
                ✕
              </button>
            )}
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline text-xs font-semibold text-light-on-surface dark:text-white focus:outline-none focus:border-mint-accent"
          >
            <option value="ALL">Semua Status</option>
            <option value="TERDAFTAR">Terdaftar</option>
            <option value="TERVERIFIKASI">Terverifikasi</option>
            <option value="SELESAI">Selesai</option>
            <option value="BATAL">Batal</option>
          </select>
        </div>
      </div>

      {/* Tabel Data Buku Kunjungan */}
      <div className="bg-light-surface-container-low dark:bg-card-surface rounded-2xl border border-light-outline-variant dark:border-dark-outline overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-light-on-surface-variant dark:text-muted-text space-y-3">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-light-secondary dark:text-mint-accent" />
            <p className="text-sm font-medium">Memuat buku kunjungan...</p>
          </div>
        ) : displayVisits.length === 0 ? (
          <div className="p-12 text-center text-light-on-surface-variant dark:text-muted-text space-y-3">
            <Users className="w-10 h-10 mx-auto opacity-40" />
            <p className="text-sm font-heading font-bold text-light-on-surface dark:text-white">
              Belum ada data kunjungan yang cocok
            </p>
            <p className="text-xs max-w-sm mx-auto">
              {searchQuery || dateFilter || statusFilter !== "ALL"
                ? `Tidak ditemukan kunjungan dengan kata kunci "${searchQuery || "filter terpilih"}".`
                : "Belum ada wisatawan atau rombongan yang terdaftar di sistem."}
            </p>
            {(searchQuery || dateFilter || statusFilter !== "ALL") && (
              <button
                type="button"
                onClick={handleResetSearch}
                className="px-4 py-2 rounded-full bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline text-xs font-semibold hover:border-mint-accent transition-colors mt-2"
              >
                Reset Filter &amp; Pencarian
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-light-surface-container dark:bg-dark-emerald border-b border-light-outline-variant dark:border-dark-outline text-[11px] uppercase tracking-wider text-light-on-surface-variant dark:text-muted-text font-semibold">
                  <th className="py-3.5 px-4">Visit ID</th>
                  <th className="py-3.5 px-4">Tanggal &amp; Waktu</th>
                  <th className="py-3.5 px-4">Nama Perwakilan</th>
                  <th className="py-3.5 px-4">Asal Wilayah</th>
                  <th className="py-3.5 px-4">Rombongan</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-center">Aksi Cepat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {displayVisits.map((visit) => {
                  const isDomestik = visit.jenis_pengunjung === "DOMESTIK";
                  const asalWilayah = isDomestik
                    ? `${visit.kabupaten_kota || ""}, ${visit.provinsi || ""}`
                    : visit.negara || "Mancanegara";

                  return (
                    <tr
                      key={visit.visit_id}
                      className="hover:bg-light-surface-container/60 dark:hover:bg-forest-teal/40 transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <span className="font-mono font-bold text-light-secondary dark:text-mint-accent block tabular-nums">
                          {visit.visit_id}
                        </span>
                        <span className="text-[10px] text-light-on-surface-variant dark:text-muted-text block">
                          {visit.tujuan_kunjungan}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-medium text-light-on-surface dark:text-white block tabular-nums">
                          {visit.tanggal_kunjungan}
                        </span>
                        <span className="text-[10px] font-mono text-light-on-surface-variant dark:text-muted-text block">
                          {visit.jam_kunjungan} WITA
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-heading font-semibold text-light-on-surface dark:text-white block">
                          {visit.nama_pengunjung}
                        </span>
                        {visit.nomor_telepon && visit.nomor_telepon !== "-" && (
                          <span className="text-[11px] font-mono text-light-on-surface-variant dark:text-muted-text flex items-center gap-1 mt-0.5">
                            <Phone className="w-3 h-3" />
                            {visit.nomor_telepon}
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          {isDomestik ? (
                            <MapPin className="w-3.5 h-3.5 text-emerald-accent shrink-0" />
                          ) : (
                            <Globe2 className="w-3.5 h-3.5 text-soft-gold shrink-0" />
                          )}
                          <span className="truncate max-w-[160px] font-medium text-light-on-surface dark:text-white">
                            {asalWilayah}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="inline-flex items-center px-2.5 py-1 rounded-full bg-light-primary-container dark:bg-forest-teal text-light-on-primary-container dark:text-mint-accent font-mono font-bold text-xs tabular-nums">
                          {visit.total_pengunjung} Orang
                        </div>
                        <span className="text-[10px] text-light-on-surface-variant dark:text-muted-text block mt-0.5 tabular-nums">
                          {visit.jumlah_dewasa} dws • {visit.jumlah_anak} ank
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                            visit.status_kunjungan === "TERVERIFIKASI"
                              ? "bg-light-primary-container dark:bg-forest-teal text-light-on-primary-container dark:text-mint-accent border-mint-accent/30"
                              : visit.status_kunjungan === "TERDAFTAR"
                              ? "bg-soft-gold/20 text-light-tertiary dark:text-soft-gold border-soft-gold/40"
                              : visit.status_kunjungan === "SELESAI"
                              ? "bg-emerald-accent/15 text-emerald-accent border-emerald-accent/30"
                              : "bg-error/15 text-error border-error/30"
                          }`}
                        >
                          {visit.status_kunjungan}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <Link
                            href={`/tiket/${visit.visit_id}`}
                            target="_blank"
                            title="Buka E-Tiket QR"
                            className="p-2 rounded-lg bg-light-surface-container dark:bg-dark-emerald hover:border-mint-accent border border-light-outline-variant dark:border-dark-outline text-light-on-surface dark:text-white transition-colors"
                          >
                            <QrCode className="w-4 h-4" />
                          </Link>

                          <Link
                            href={`/dashboard/transaksi/baru?visit_id=${visit.visit_id}`}
                            title="Buat Transaksi Sewa Kain Adat"
                            className="p-2 rounded-lg bg-light-surface-container dark:bg-dark-emerald hover:border-mint-accent border border-light-outline-variant dark:border-dark-outline text-light-secondary dark:text-mint-accent transition-colors"
                          >
                            <Receipt className="w-4 h-4" />
                          </Link>

                          <button
                            type="button"
                            onClick={() => setSelectedVisit(visit)}
                            title="Rincian Lengkap"
                            className="p-2 rounded-lg bg-light-surface-container dark:bg-dark-emerald hover:border-mint-accent border border-light-outline-variant dark:border-dark-outline text-light-on-surface dark:text-white transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL DETAIL KUNJUNGAN */}
      {selectedVisit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-deep-teal/80 backdrop-blur-xs p-4">
          <div className="bg-light-surface-container-low dark:bg-card-surface rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-light-outline-variant dark:border-dark-outline space-y-5">
            <div className="flex items-start justify-between border-b border-light-outline-variant dark:border-dark-outline pb-4">
              <div>
                <span className="text-[11px] font-semibold text-light-secondary dark:text-soft-gold uppercase tracking-wider block">
                  Detail Kunjungan Wisatawan
                </span>
                <h3 className="text-xl font-bold font-heading text-light-on-surface dark:text-white mt-0.5">
                  {selectedVisit.nama_pengunjung}
                </h3>
                <span className="font-mono text-xs text-light-secondary dark:text-mint-accent">
                  {selectedVisit.visit_id}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedVisit(null)}
                className="p-2 rounded-xl text-light-on-surface-variant dark:text-muted-text hover:text-light-on-surface dark:hover:text-white hover:bg-light-surface-container dark:hover:bg-dark-emerald"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline">
                <span className="text-light-on-surface-variant dark:text-muted-text block text-[10px] uppercase font-semibold">
                  Kategori Pengunjung
                </span>
                <span className="font-bold text-light-on-surface dark:text-white mt-1 block">
                  {selectedVisit.jenis_pengunjung}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline">
                <span className="text-light-on-surface-variant dark:text-muted-text block text-[10px] uppercase font-semibold">
                  Total Rombongan
                </span>
                <span className="font-bold text-light-on-surface dark:text-white mt-1 block tabular-nums">
                  {selectedVisit.total_pengunjung} Orang ({selectedVisit.jumlah_dewasa}D,{" "}
                  {selectedVisit.jumlah_anak}A)
                </span>
              </div>

              <div className="col-span-2 p-3.5 rounded-xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline">
                <span className="text-light-on-surface-variant dark:text-muted-text block text-[10px] uppercase font-semibold">
                  Asal Daerah / Negara
                </span>
                <span className="font-bold text-light-on-surface dark:text-white mt-1 block">
                  {selectedVisit.jenis_pengunjung === "DOMESTIK"
                    ? `${selectedVisit.kabupaten_kota}, ${selectedVisit.provinsi}`
                    : selectedVisit.negara}
                </span>
                {selectedVisit.asal_instansi && (
                  <span className="text-light-on-surface-variant dark:text-muted-text block text-[11px] mt-0.5">
                    Instansi: {selectedVisit.asal_instansi}
                  </span>
                )}
              </div>

              <div className="p-3.5 rounded-xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline">
                <span className="text-light-on-surface-variant dark:text-muted-text block text-[10px] uppercase font-semibold">
                  Tanggal &amp; Waktu
                </span>
                <span className="font-mono font-bold text-light-on-surface dark:text-white mt-1 block tabular-nums">
                  {selectedVisit.tanggal_kunjungan} • {selectedVisit.jam_kunjungan} WITA
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline">
                <span className="text-light-on-surface-variant dark:text-muted-text block text-[10px] uppercase font-semibold">
                  Status
                </span>
                <span className="font-bold text-light-secondary dark:text-mint-accent mt-1 block">
                  {selectedVisit.status_kunjungan}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline flex flex-wrap gap-2.5">
              {selectedVisit.status_kunjungan === "TERDAFTAR" && (
                <button
                  type="button"
                  disabled={updatingId === selectedVisit.visit_id}
                  onClick={() => handleUpdateStatus(selectedVisit.visit_id, "TERVERIFIKASI")}
                  className="flex-1 py-2.5 px-4 rounded-full bg-light-secondary dark:bg-mint-accent text-white dark:text-dark-on-primary font-heading font-semibold text-xs flex items-center justify-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Verifikasi Kehadiran</span>
                </button>
              )}

              {selectedVisit.status_kunjungan !== "SELESAI" && (
                <button
                  type="button"
                  disabled={updatingId === selectedVisit.visit_id}
                  onClick={() => handleUpdateStatus(selectedVisit.visit_id, "SELESAI")}
                  className="flex-1 py-2.5 px-4 rounded-full bg-forest-teal text-white font-heading font-semibold text-xs flex items-center justify-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Tandai Selesai</span>
                </button>
              )}

              {selectedVisit.status_kunjungan !== "BATAL" && (
                <button
                  type="button"
                  disabled={updatingId === selectedVisit.visit_id}
                  onClick={() => handleUpdateStatus(selectedVisit.visit_id, "BATAL")}
                  className="py-2.5 px-4 rounded-full bg-error/15 text-error hover:bg-error hover:text-white font-semibold text-xs transition-colors"
                >
                  Batalkan
                </button>
              )}

              <Link
                href={`/tiket/${selectedVisit.visit_id}`}
                target="_blank"
                className="py-2.5 px-4 rounded-full bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline text-light-on-surface dark:text-white font-semibold text-xs flex items-center justify-center gap-1.5"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>Tiket QR</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
