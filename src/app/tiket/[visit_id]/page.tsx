"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  Landmark,
  ArrowLeft,
  Printer,
  Clock,
  CheckCircle2,
  Share2,
  Loader2,
  ShieldCheck,
  QrCode,
} from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

interface TicketData {
  visit_id: string;
  visitor_id: string;
  nama_pengunjung: string;
  jenis_pengunjung: string;
  asal?: string;
  nomor_telepon?: string;
  asal_instansi?: string;
  tanggal_kunjungan: string;
  waktu_kunjungan: string;
  jumlah_dewasa: number;
  jumlah_anak: number;
  total_pengunjung: number;
  tujuan_kunjungan: string;
  status_kunjungan: string;
  dibuat_pada: string;
  visitor?: {
    nama_pengunjung?: string;
    jenis_pengunjung?: string;
    negara?: string;
    provinsi?: string;
    kabupaten_kota?: string;
    nomor_telepon?: string;
    asal_instansi?: string;
  };
}

export default function TiketPage({ params }: { params: { visit_id: string } }) {
  const { visit_id } = params;
  const [ticket, setTicket] = useState<TicketData | null>(null);
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    if (visit_id) {
      QRCode.toDataURL(visit_id, {
        width: 260,
        margin: 2,
        color: {
          dark: "#062F2D",
          light: "#ffffff",
        },
      })
        .then((url) => setQrCodeUrl(url))
        .catch((err) => console.error("Gagal generate QR Code:", err));
    }

    const fetchTicket = async () => {
      try {
        const res = await fetch(`/api/public/ticket/${visit_id}`);
        const json = await res.json();

        if (res.ok && json.success && json.data) {
          setTicket(json.data);
        } else {
          setTicket({
            visit_id: visit_id,
            visitor_id: "VISITOR",
            nama_pengunjung: "Pengunjung Terdaftar",
            jenis_pengunjung: "DOMESTIK",
            tanggal_kunjungan: new Date().toISOString().split("T")[0],
            waktu_kunjungan: "WITA",
            jumlah_dewasa: 1,
            jumlah_anak: 0,
            total_pengunjung: 1,
            tujuan_kunjungan: "Wisata Budaya",
            status_kunjungan: "TERDAFTAR",
            dibuat_pada: new Date().toISOString(),
          });
        }
      } catch {
        setErrorMessage("Tidak dapat memuat rincian tiket secara daring.");
      } finally {
        setLoading(false);
      }
    };

    fetchTicket();
  }, [visit_id]);

  const handlePrint = () => window.print();

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `E-Tiket Kunjungan Masjid Kuno Bayan [${visit_id}]`,
          text: `Bukti Pendaftaran Kunjungan Masjid Kuno Bayan untuk ${
            ticket?.nama_pengunjung || "Pengunjung"
          } (${visit_id})`,
          url: window.location.href,
        });
      } catch {
        // Abaikan pembatalan share
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("Tautan tiket berhasil disalin ke clipboard!");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-light-surface dark:bg-deep-teal flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3 text-light-secondary dark:text-mint-accent">
          <Loader2 className="w-8 h-8 animate-spin" />
          <p className="text-sm font-medium">Memuat E-Tiket Kunjungan...</p>
        </div>
      </div>
    );
  }

  const asalWilayah =
    ticket?.asal ||
    (ticket?.visitor
      ? ticket.visitor.jenis_pengunjung === "DOMESTIK"
        ? `${ticket.visitor.kabupaten_kota}, ${ticket.visitor.provinsi}`
        : ticket.visitor.negara
      : "Indonesia");

  return (
    <div className="min-h-screen bg-light-surface dark:bg-deep-teal text-light-on-surface dark:text-white flex flex-col font-body transition-colors">
      {/* Sticky Top Navigation */}
      <header className="sticky top-0 z-40 bg-light-surface/95 dark:bg-deep-teal/95 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant print:hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-light-primary-container dark:bg-forest-teal border border-light-outline-variant dark:border-dark-outline flex items-center justify-center p-1.5 overflow-hidden">
              <img
                src="/media/logo/logo.png"
                onError={(e) => {
                  e.currentTarget.src = "/media/logo/logo.svg";
                }}
                alt="Logo Bayan Visitor"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <span className="font-heading font-bold text-base text-light-on-surface dark:text-white block leading-none">
                BAYAN VISITOR
              </span>
              <span className="text-[11px] font-mono text-light-secondary dark:text-soft-gold uppercase tracking-wider mt-1 block">
                BAYNEX Heritage
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-light-surface-container dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline text-xs font-semibold hover:bg-light-surface-container-high dark:hover:bg-forest-teal transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Beranda</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 md:py-12 flex flex-col gap-6">
        {/* Confirmation Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
          <div className="flex flex-col gap-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-primary-container dark:bg-forest-teal text-light-on-primary-container dark:text-mint-accent text-xs font-semibold w-fit">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Registrasi Berhasil</span>
            </span>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-light-on-surface dark:text-white">
              E-Tiket Kunjungan Digital
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-light-surface-container dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline font-heading text-xs font-semibold hover:bg-light-surface-container-high dark:hover:bg-forest-teal transition-colors"
            >
              <Share2 className="w-4 h-4 text-light-secondary dark:text-mint-accent" />
              <span>Bagikan</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-light-secondary dark:bg-mint-accent text-white dark:text-dark-on-primary font-heading text-xs sm:text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak E-Tiket</span>
            </button>
          </div>
        </div>

        {errorMessage && (
          <div className="p-3 rounded-xl bg-soft-gold/15 border border-soft-gold/40 text-xs text-light-tertiary dark:text-soft-gold">
            {errorMessage}
          </div>
        )}

        {/* Digital Ticket Card */}
        <article className="rounded-3xl bg-light-surface-container-low dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline overflow-hidden shadow-xl print:shadow-none print:border-slate-300">
          {/* Ticket Header Band */}
          <div className="bg-deep-teal text-white px-6 sm:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-dark-outline">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-forest-teal border border-dark-outline flex items-center justify-center text-mint-accent shrink-0">
                <Landmark className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-soft-gold uppercase tracking-wider">
                  Cagar Budaya Masjid Kuno Bayan
                </p>
                <h2 className="font-heading text-lg sm:text-xl font-bold text-white">
                  BAYAN VISITOR PASS
                </h2>
              </div>
            </div>

            <div className="flex flex-col sm:items-end gap-0.5">
              <span className="text-[11px] text-muted-text">ID Kunjungan</span>
              <span className="font-mono text-base sm:text-lg font-bold text-mint-accent tabular-nums">
                {visit_id}
              </span>
            </div>
          </div>

          {/* Ticket Body: Split Info + Prominent QR */}
          <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            {/* Left Visitor & Visit Details */}
            <div className="md:col-span-7 flex flex-col gap-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="text-xs text-light-on-surface-variant dark:text-muted-text block">
                    Nama Perwakilan
                  </span>
                  <p className="font-heading text-lg font-bold text-light-on-surface dark:text-white mt-0.5">
                    {ticket?.nama_pengunjung || ticket?.visitor?.nama_pengunjung || "-"}
                  </p>
                </div>

                <div>
                  <span className="text-xs text-light-on-surface-variant dark:text-muted-text block">
                    Instansi / Komunitas
                  </span>
                  <p className="font-heading text-sm font-semibold text-light-on-surface dark:text-white mt-1">
                    {ticket?.asal_instansi || ticket?.visitor?.asal_instansi || "Umum / Pribadi"}
                  </p>
                </div>

                <div>
                  <span className="text-xs text-light-on-surface-variant dark:text-muted-text block">
                    Kategori &amp; Asal
                  </span>
                  <p className="text-sm text-light-on-surface dark:text-white mt-0.5">
                    {ticket?.jenis_pengunjung || "DOMESTIK"} • {asalWilayah}
                  </p>
                </div>

                <div>
                  <span className="text-xs text-light-on-surface-variant dark:text-muted-text block">
                    Tujuan Kunjungan
                  </span>
                  <p className="text-sm text-light-on-surface dark:text-white mt-0.5">
                    {ticket?.tujuan_kunjungan || "Wisata Budaya"}
                  </p>
                </div>
              </div>

              {/* Visitor Count Summary Strip */}
              <div className="rounded-2xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline p-4 grid grid-cols-3 gap-4">
                <div>
                  <span className="text-[11px] text-light-on-surface-variant dark:text-muted-text block">
                    Dewasa
                  </span>
                  <span className="font-mono text-xl font-bold text-light-on-surface dark:text-white tabular-nums">
                    {ticket?.jumlah_dewasa ?? 1}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-light-on-surface-variant dark:text-muted-text block">
                    Anak-anak
                  </span>
                  <span className="font-mono text-xl font-bold text-light-on-surface dark:text-white tabular-nums">
                    {ticket?.jumlah_anak ?? 0}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-light-on-surface-variant dark:text-muted-text block">
                    Total
                  </span>
                  <span className="font-mono text-xl font-bold text-light-secondary dark:text-mint-accent tabular-nums">
                    {ticket?.total_pengunjung ?? 1} Orang
                  </span>
                </div>
              </div>

              {/* Timestamp & Status Badge */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-light-outline-variant dark:border-dark-outline">
                <div className="flex items-center gap-2 text-xs font-mono text-light-on-surface-variant dark:text-muted-text tabular-nums">
                  <Clock className="w-4 h-4 text-light-secondary dark:text-mint-accent" />
                  <span>
                    {ticket?.tanggal_kunjungan} • {ticket?.waktu_kunjungan || "WITA"}
                  </span>
                </div>
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-soft-gold text-on-warning text-xs font-bold uppercase tracking-wider">
                  {ticket?.status_kunjungan || "SIAP PRESENSI"}
                </span>
              </div>
            </div>

            {/* Right Prominent QR Code Panel */}
            <div className="md:col-span-5 flex flex-col items-center justify-center gap-4 rounded-2xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline p-6">
              <div className="p-3 rounded-2xl bg-white border border-light-outline-variant shadow-sm">
                {qrCodeUrl ? (
                  <img
                    src={qrCodeUrl}
                    alt={`QR Code Kunjungan ${visit_id}`}
                    className="w-44 h-44 object-contain"
                  />
                ) : (
                  <div className="w-44 h-44 flex items-center justify-center text-deep-teal">
                    <QrCode className="w-16 h-16 opacity-30" />
                  </div>
                )}
              </div>
              <div className="text-center space-y-1">
                <p className="font-heading text-xs font-semibold text-light-on-surface dark:text-white">
                  Pindai di Loket Presensi
                </p>
                <p className="text-[11px] text-light-on-surface-variant dark:text-muted-text leading-relaxed">
                  Tunjukkan kode QR ini kepada petugas di pintu masuk Masjid Kuno Bayan.
                </p>
              </div>
            </div>
          </div>

          {/* Cultural Heritage Reminder Footer */}
          <div className="px-6 sm:px-8 py-4 bg-light-surface-container/70 dark:bg-dark-emerald/70 border-t border-light-outline-variant dark:border-dark-outline flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-light-on-surface-variant dark:text-muted-text">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-light-secondary dark:text-mint-accent shrink-0" />
              <span>
                Mohon kenakan busana adat Sasak Bayan (Kain Poleng / Batik) saat memasuki kawasan inti.
              </span>
            </div>
            <span className="font-mono text-[11px] text-soft-gold">Desa Bayan • NTB</span>
          </div>
        </article>
      </main>
    </div>
  );
}
