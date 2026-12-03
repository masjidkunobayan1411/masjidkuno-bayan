"use client";

import React, { useState, useEffect } from "react";
import {
  Users,
  Shirt,
  RefreshCw,
  TrendingUp,
  DollarSign,
  PieChart as PieIcon,
  Clock,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

interface MetricData {
  waktu_server: string;
  tanggal_hari_ini: string;
  bulan_ini: string;
  hari_ini: {
    kunjungan: number;
    pengunjung: number;
    dewasa: number;
    anak: number;
    pendapatan: number;
  };
  bulan_ini_data: {
    kunjungan: number;
    pengunjung: number;
    dewasa: number;
    anak: number;
    pendapatan: number;
  };
  sewa_aktif: number;
  unit_sedang_dipakai?: number;
  demografi_bulan_ini: {
    domestik: number;
    mancanegara: number;
  };
  inventaris: {
    total: number;
    tersedia: number;
    disewa: number;
    ditahan: number;
    perawatan: number;
    rusak: number;
    hilang: number;
  };
  grafik_tren_7_hari: {
    tanggal: string;
    kunjungan: number;
    pengunjung: number;
    dewasa: number;
    anak: number;
  }[];
  aktivitas_terkini: {
    log_id: string;
    admin_id: string;
    aktivitas: string;
    objek: string;
    objek_id: string;
    waktu: string;
    keterangan: string;
  }[];
}

const DEMO_COLORS = ["#16A085", "#D6B46A"];

export default function DashboardMetricsView() {
  const [data, setData] = useState<MetricData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const fetchMetrics = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    setErrorMessage("");

    try {
      const res = await fetch("/api/dashboard/stats", { cache: "no-store" });
      const json = await res.json();

      if (res.ok && json.success && json.data) {
        setData(json.data);
      } else {
        setErrorMessage(json.message || "Gagal memuat metrik real-time.");
      }
    } catch {
      setErrorMessage("Koneksi ke server gagal saat memperbarui metrik.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
    const timer = setInterval(() => fetchMetrics(), 60000);
    return () => clearInterval(timer);
  }, []);

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  if (loading) {
    return (
      <div className="rounded-2xl bg-light-surface-container-low dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline p-12 text-center">
        <RefreshCw className="w-8 h-8 animate-spin text-light-secondary dark:text-mint-accent mx-auto mb-3" />
        <p className="text-sm font-medium text-light-on-surface-variant dark:text-muted-text">
          Menghubungkan ke database &amp; memuat metrik real-time...
        </p>
      </div>
    );
  }

  const pieData = [
    { name: "Domestik", value: data?.demografi_bulan_ini?.domestik || 0 },
    { name: "Mancanegara", value: data?.demografi_bulan_ini?.mancanegara || 0 },
  ];
  const hasDemographyData =
    (data?.demografi_bulan_ini?.domestik || 0) +
      (data?.demografi_bulan_ini?.mancanegara || 0) >
    0;

  return (
    <div className="space-y-6">
      {/* Baris Kontrol & Timestamp Pembaruan */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-bold text-light-on-surface dark:text-white flex items-center gap-2">
            <span>Ringkasan Statistik &amp; Operasional</span>
            <span className="w-2 h-2 rounded-full bg-mint-accent animate-pulse" />
          </h2>
          <p className="text-xs text-light-on-surface-variant dark:text-muted-text mt-0.5">
            Data teragregasi langsung dari Google Spreadsheet • Zona Asia/Makassar (WITA)
          </p>
        </div>

        <div className="flex items-center gap-2">
          {errorMessage && (
            <span className="text-xs text-soft-gold bg-soft-gold/15 px-3 py-1 rounded-full border border-soft-gold/30">
              {errorMessage}
            </span>
          )}

          <button
            type="button"
            onClick={() => fetchMetrics(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-surface-container dark:bg-card-surface hover:bg-light-surface-container-high dark:hover:bg-forest-teal text-light-on-surface dark:text-white border border-light-outline-variant dark:border-dark-outline text-xs font-semibold transition-all disabled:opacity-60"
            title="Perbarui Data Sekarang"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-light-secondary dark:text-mint-accent ${
                refreshing ? "animate-spin" : ""
              }`}
            />
            <span>{refreshing ? "Memperbarui..." : "Perbarui Data"}</span>
          </button>
        </div>
      </div>

      {/* 1. 4 KARTU METRIK UTAMA */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1: Pengunjung Hari Ini */}
        <article className="rounded-2xl bg-light-surface-container-low dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline p-5 flex flex-col justify-between gap-4 hover:border-mint-accent transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-light-on-surface-variant dark:text-muted-text">
              Pengunjung Hari Ini
            </span>
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-light-primary-container dark:bg-forest-teal text-light-on-primary-container dark:text-mint-accent">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-heading text-3xl font-bold text-light-on-surface dark:text-white tabular-nums">
                {data?.hari_ini?.pengunjung || 0}
              </span>
              <span className="text-xs text-light-on-surface-variant dark:text-muted-text">
                Orang
              </span>
            </div>
            <div className="mt-3 pt-3 border-t border-light-outline-variant dark:border-dark-outline flex items-center justify-between text-xs text-light-on-surface-variant dark:text-muted-text">
              <span>{data?.hari_ini?.kunjungan || 0} Sesi</span>
              <span className="font-mono text-light-secondary dark:text-mint-accent tabular-nums">
                {data?.hari_ini?.dewasa || 0}D • {data?.hari_ini?.anak || 0}A
              </span>
            </div>
          </div>
        </article>

        {/* Card 2: Pengunjung Bulan Ini */}
        <article className="rounded-2xl bg-light-surface-container-low dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline p-5 flex flex-col justify-between gap-4 hover:border-mint-accent transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-light-on-surface-variant dark:text-muted-text">
              Pengunjung Bulan Ini
            </span>
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-light-primary-container dark:bg-forest-teal text-light-on-primary-container dark:text-mint-accent">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-heading text-3xl font-bold text-light-on-surface dark:text-white tabular-nums">
                {data?.bulan_ini_data?.pengunjung || 0}
              </span>
              <span className="text-xs text-light-on-surface-variant dark:text-muted-text">
                Orang
              </span>
            </div>
            <div className="mt-3 pt-3 border-t border-light-outline-variant dark:border-dark-outline flex items-center justify-between text-xs text-light-on-surface-variant dark:text-muted-text">
              <span>{data?.bulan_ini_data?.kunjungan || 0} Sesi</span>
              <span className="font-semibold text-light-secondary dark:text-mint-accent">
                Bulan {data?.bulan_ini || "Berjalan"}
              </span>
            </div>
          </div>
        </article>

        {/* Card 3: Penyewaan Aktif (unit_sedang_dipakai) */}
        <article className="rounded-2xl bg-light-surface-container-low dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline p-5 flex flex-col justify-between gap-4 hover:border-mint-accent transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-light-on-surface-variant dark:text-muted-text">
              Penyewaan Aktif
            </span>
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-light-primary-container dark:bg-forest-teal text-light-on-primary-container dark:text-mint-accent">
              <Shirt className="w-4 h-4" />
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-heading text-3xl font-bold text-light-secondary dark:text-mint-accent tabular-nums">
                {data?.unit_sedang_dipakai ?? data?.inventaris?.disewa ?? data?.sewa_aktif ?? 0}
              </span>
              <span className="text-xs text-light-on-surface-variant dark:text-muted-text">
                Unit Sedang Dipakai
              </span>
            </div>
            <div className="mt-3 pt-3 border-t border-light-outline-variant dark:border-dark-outline flex items-center justify-between text-xs text-light-on-surface-variant dark:text-muted-text">
              <span>Sesi Aktif:</span>
              <span className="font-mono font-bold text-soft-gold tabular-nums">
                {data?.sewa_aktif || 0} Transaksi
              </span>
            </div>
          </div>
        </article>

        {/* Card 4: Pendapatan Sewa Bulan Ini */}
        <article className="rounded-2xl bg-light-surface-container-low dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline p-5 flex flex-col justify-between gap-4 hover:border-mint-accent transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-light-on-surface-variant dark:text-muted-text">
              Pendapatan Bulan Ini
            </span>
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-soft-gold text-on-warning">
              <DollarSign className="w-4 h-4" />
            </span>
          </div>
          <div>
            <span className="font-heading text-2xl font-bold text-light-on-surface dark:text-white tabular-nums block">
              {formatRupiah(data?.bulan_ini_data?.pendapatan || 0)}
            </span>
            <div className="mt-3 pt-3 border-t border-light-outline-variant dark:border-dark-outline flex items-center justify-between text-xs text-light-on-surface-variant dark:text-muted-text">
              <span>Hari Ini:</span>
              <span className="font-mono font-semibold text-light-secondary dark:text-soft-gold tabular-nums">
                {formatRupiah(data?.hari_ini?.pendapatan || 0)}
              </span>
            </div>
          </div>
        </article>
      </div>

      {/* 2. GRAFIK TREN & DIAGRAM KOMPOSISI PENGUNJUNG */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-2xl bg-light-surface-container-low dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <div>
              <h3 className="font-heading text-base font-bold text-light-on-surface dark:text-white">
                Tren Kunjungan 7 Hari Terakhir
              </h3>
              <p className="text-xs text-light-on-surface-variant dark:text-muted-text mt-0.5">
                Jumlah orang pengunjung per tanggal pencatatan
              </p>
            </div>
            <span className="inline-flex items-center gap-2 text-xs font-mono text-light-secondary dark:text-mint-accent bg-light-surface-container dark:bg-dark-emerald px-3 py-1 rounded-full border border-light-outline-variant dark:border-dark-outline">
              <span className="w-2 h-2 rounded-full bg-mint-accent" />
              7 Hari
            </span>
          </div>

          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data?.grafik_tren_7_hari || []}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="emeraldFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16A085" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#16A085" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" stroke="#284D4A" strokeOpacity={0.3} vertical={false} />
                <XAxis
                  dataKey="tanggal"
                  tickFormatter={(val) => {
                    const parts = String(val).split("-");
                    return parts.length === 3 ? `${parts[2]}/${parts[1]}` : val;
                  }}
                  stroke="#A9C1BC"
                  fontSize={11}
                  tickLine={false}
                />
                <YAxis stroke="#A9C1BC" fontSize={11} tickLine={false} allowDecimals={false} />
                <Tooltip
                  formatter={(val: any) => [`${val} Orang`, "Pengunjung"]}
                  labelFormatter={(lbl: any) => `Tanggal: ${lbl}`}
                  contentStyle={{
                    backgroundColor: "#062F2D",
                    borderColor: "#284D4A",
                    borderRadius: "12px",
                    color: "#FFFFFF",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="pengunjung"
                  stroke="#69D6C0"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#emeraldFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Diagram Komposisi Pengunjung */}
        <div className="lg:col-span-4 rounded-2xl bg-light-surface-container-low dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-heading text-base font-bold text-light-on-surface dark:text-white">
              Komposisi Pengunjung
            </h3>
            <p className="text-xs text-light-on-surface-variant dark:text-muted-text mt-0.5">
              Domestik vs Mancanegara (Bulan Ini)
            </p>

            <div className="h-52 w-full mt-3 flex items-center justify-center">
              {hasDemographyData ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={74}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((_, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={DEMO_COLORS[index % DEMO_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: any) => [`${val} Orang`, ""]}
                      contentStyle={{
                        backgroundColor: "#062F2D",
                        borderColor: "#284D4A",
                        borderRadius: "12px",
                        color: "#FFFFFF",
                        fontSize: "12px",
                      }}
                    />
                    <Legend
                      verticalAlign="bottom"
                      height={36}
                      formatter={(value) => (
                        <span className="text-xs font-medium text-light-on-surface dark:text-white">
                          {value}
                        </span>
                      )}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center p-6 bg-light-surface-container dark:bg-dark-emerald rounded-2xl w-full border border-dashed border-light-outline-variant dark:border-dark-outline">
                  <PieIcon className="w-8 h-8 text-light-on-surface-variant dark:text-muted-text opacity-40 mx-auto mb-2" />
                  <p className="text-xs text-light-on-surface-variant dark:text-muted-text">
                    Belum ada data demografi bulan ini
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-light-outline-variant dark:border-dark-outline grid grid-cols-2 gap-2.5 text-center text-xs">
            <div className="bg-light-surface-container dark:bg-dark-emerald p-3 rounded-xl border border-light-outline-variant dark:border-dark-outline">
              <span className="block text-[11px] text-light-secondary dark:text-mint-accent font-semibold">
                Domestik
              </span>
              <span className="font-mono font-bold text-base text-light-on-surface dark:text-white tabular-nums">
                {data?.demografi_bulan_ini?.domestik || 0}
              </span>
            </div>
            <div className="bg-light-surface-container dark:bg-dark-emerald p-3 rounded-xl border border-light-outline-variant dark:border-dark-outline">
              <span className="block text-[11px] text-light-tertiary dark:text-soft-gold font-semibold">
                Mancanegara
              </span>
              <span className="font-mono font-bold text-base text-light-on-surface dark:text-white tabular-nums">
                {data?.demografi_bulan_ini?.mancanegara || 0}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. DAFTAR RIWAYAT AKTIVITAS TERKINI */}
      <div className="rounded-2xl bg-light-surface-container-low dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div>
            <h3 className="font-heading text-base font-bold text-light-on-surface dark:text-white">
              Daftar Riwayat Aktivitas &amp; Transaksi Terkini
            </h3>
            <p className="text-xs text-light-on-surface-variant dark:text-muted-text mt-0.5">
              Audit jejak aktivitas operasional tercatat pada sheet LOG_AKTIVITAS
            </p>
          </div>
          <span className="text-xs font-mono text-light-secondary dark:text-mint-accent bg-light-surface-container dark:bg-dark-emerald px-3 py-1 rounded-full border border-light-outline-variant dark:border-dark-outline">
            10 Aktivitas Terakhir
          </span>
        </div>

        {data?.aktivitas_terkini && data.aktivitas_terkini.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-light-outline-variant dark:border-dark-outline text-light-on-surface-variant dark:text-muted-text uppercase tracking-wider font-semibold">
                  <th className="pb-3 px-3">Waktu (WITA)</th>
                  <th className="pb-3 px-3">Petugas</th>
                  <th className="pb-3 px-3">Aktivitas</th>
                  <th className="pb-3 px-3">Objek / ID</th>
                  <th className="pb-3 px-3">Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {data.aktivitas_terkini.map((act, idx) => (
                  <tr
                    key={idx}
                    className="hover:bg-light-surface-container/70 dark:hover:bg-forest-teal/40 transition-colors"
                  >
                    <td className="py-3 px-3 text-light-on-surface-variant dark:text-muted-text font-mono whitespace-nowrap tabular-nums">
                      {act.waktu || "-"}
                    </td>
                    <td className="py-3 px-3 font-semibold text-light-on-surface dark:text-white whitespace-nowrap">
                      {act.admin_id || "SISTEM"}
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-light-primary-container dark:bg-forest-teal text-light-on-primary-container dark:text-mint-accent uppercase tracking-wide">
                        {act.aktivitas}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono text-light-secondary dark:text-mint-accent whitespace-nowrap">
                      {act.objek_id || "-"}
                    </td>
                    <td className="py-3 px-3 text-light-on-surface-variant dark:text-muted-text max-w-xs truncate">
                      {act.keterangan}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-10 bg-light-surface-container dark:bg-dark-emerald rounded-2xl border border-dashed border-light-outline-variant dark:border-dark-outline">
            <Clock className="w-8 h-8 text-light-on-surface-variant dark:text-muted-text opacity-40 mx-auto mb-2" />
            <p className="text-xs font-semibold text-light-on-surface dark:text-white">
              Belum ada riwayat aktivitas yang tercatat hari ini
            </p>
            <p className="text-[11px] text-light-on-surface-variant dark:text-muted-text mt-0.5">
              Aktivitas pendaftaran kunjungan dan sewa pakaian akan otomatis muncul di sini
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
