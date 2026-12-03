"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Users,
  Phone,
  Building2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import { PROVINSI_INDONESIA, POPULAR_COUNTRIES, TUJUAN_KUNJUNGAN_LIST } from "@/lib/regions";
import { Language } from "@/lib/i18n";
import ThemeToggle from "@/components/ThemeToggle";

export default function RegistrasiPage() {
  const router = useRouter();
  const [lang, setLang] = useState<Language>("ID");

  useEffect(() => {
    const saved = localStorage.getItem("bayan_lang") as Language;
    if (saved === "ID" || saved === "EN") setLang(saved);
  }, []);

  const handleLangChange = (newLang: Language) => {
    setLang(newLang);
    localStorage.setItem("bayan_lang", newLang);
  };

  // Form State
  const [namaPengunjung, setNamaPengunjung] = useState("");
  const [jenisPengunjung, setJenisPengunjung] = useState<"DOMESTIK" | "MANCANEGARA">("DOMESTIK");
  const [provinsi, setProvinsi] = useState("Nusa Tenggara Barat");
  const [kabupatenKota, setKabupatenKota] = useState("Kabupaten Lombok Utara");
  const [negara, setNegara] = useState("Indonesia");
  const [nomorTelepon, setNomorTelepon] = useState("");
  const [asalInstansi, setAsalInstansi] = useState("");
  const [jumlahDewasa, setJumlahDewasa] = useState(1);
  const [jumlahAnak, setJumlahAnak] = useState(0);
  const [tujuanKunjungan, setTujuanKunjungan] = useState("Wisata Budaya");
  const [persetujuanData, setPersetujuanData] = useState(false);

  // Status Form
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const totalPengunjung = Number(jumlahDewasa || 0) + Number(jumlahAnak || 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setValidationErrors([]);

    const errs: string[] = [];
    if (!namaPengunjung.trim()) {
      errs.push(
        lang === "ID"
          ? "Nama perwakilan rombongan wajib diisi."
          : "Representative name is required."
      );
    }
    if (totalPengunjung < 1) {
      errs.push(
        lang === "ID"
          ? "Total pengunjung minimal 1 orang."
          : "Total visitors must be at least 1 person."
      );
    }
    if (jenisPengunjung === "DOMESTIK") {
      if (!provinsi.trim())
        errs.push(lang === "ID" ? "Provinsi wajib dipilih." : "Province is required.");
      if (!kabupatenKota.trim())
        errs.push(lang === "ID" ? "Kabupaten/Kota wajib diisi." : "City/Regency is required.");
    } else {
      if (!negara.trim() || negara === "Indonesia") {
        errs.push(
          lang === "ID"
            ? "Negara asal mancanegara wajib dipilih."
            : "Country of origin is required."
        );
      }
    }
    if (!persetujuanData) {
      errs.push(
        lang === "ID"
          ? "Anda wajib menyetujui tata tertib cagar budaya dan persetujuan data."
          : "You must agree to cultural heritage guidelines and data consent."
      );
    }

    // Validasi Nomor Telepon / WhatsApp (Opsional, hanya diperiksa jika diisi)
    if (nomorTelepon.trim()) {
      const cleanPhone = nomorTelepon.replace(/[\s\-\(\)]/g, "");
      if (!/^\+?[0-9]{8,16}$/.test(cleanPhone)) {
        errs.push(
          lang === "ID"
            ? "Format nomor WhatsApp / HP tidak valid (contoh: 08123456789 atau kosongkan jika tidak ada)."
            : "Invalid WhatsApp / phone format (e.g. +628123456789 or leave blank)."
        );
      }
    }

    if (errs.length > 0) {
      setValidationErrors(errs);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setIsLoading(true);

    try {
      const payload = {
        nama_pengunjung: namaPengunjung,
        jenis_pengunjung: jenisPengunjung,
        negara: jenisPengunjung === "DOMESTIK" ? "Indonesia" : negara,
        provinsi: jenisPengunjung === "DOMESTIK" ? provinsi : "-",
        kabupaten_kota: jenisPengunjung === "DOMESTIK" ? kabupatenKota : "-",
        nomor_telepon: nomorTelepon.trim() || "-",
        asal_instansi: asalInstansi || "Umum / Pribadi",
        jumlah_dewasa: jumlahDewasa,
        jumlah_anak: jumlahAnak,
        total_pengunjung: totalPengunjung,
        tujuan_kunjungan: tujuanKunjungan,
        bahasa: lang,
        persetujuan_data: true,
      };

      const res = await fetch("/api/public/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        setErrorMessage(
          json.message || "Gagal melakukan pendaftaran. Silakan coba kembali."
        );
        if (json.errors && Array.isArray(json.errors)) {
          setValidationErrors(json.errors);
        }
        setIsLoading(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      const ticketData = json.data;
      if (ticketData && ticketData.visit_id) {
        router.push(`/tiket/${ticketData.visit_id}`);
      } else {
        router.push("/");
      }
    } catch {
      setErrorMessage("Terjadi gangguan jaringan atau server tidak merespons.");
      setIsLoading(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-light-surface dark:bg-deep-teal text-light-on-surface dark:text-white flex flex-col font-body transition-colors">
      {/* Sticky Top Navigation (Parity with Homepage) */}
      <header className="sticky top-0 z-40 bg-light-surface/95 dark:bg-deep-teal/95 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 shrink-0 group">
            <div className="w-10 h-10 rounded-xl bg-light-primary-container dark:bg-forest-teal border border-light-outline-variant dark:border-dark-outline flex items-center justify-center p-1.5 overflow-hidden group-hover:scale-105 transition-transform">
              <img
                src="/media/logo/logo.png"
                onError={(e) => {
                  e.currentTarget.src = "/media/logo/logo.svg";
                }}
                alt="Logo Bayan Visitor"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-heading font-bold text-base text-light-on-surface dark:text-white tracking-tight leading-none">
                BAYAN VISITOR
              </span>
              <span className="text-[11px] font-mono text-light-secondary dark:text-soft-gold uppercase tracking-wider mt-1">
                BAYNEX Heritage
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-light-on-surface-variant dark:text-muted-text">
            <Link href="/#beranda" className="hover:text-light-on-surface dark:hover:text-white transition-colors">
              {lang === "ID" ? "Beranda" : "Home"}
            </Link>
            <Link href="/#sejarah" className="hover:text-light-on-surface dark:hover:text-white transition-colors">
              {lang === "ID" ? "Sejarah" : "History"}
            </Link>
            <Link href="/#tata-tertib" className="hover:text-light-on-surface dark:hover:text-white transition-colors">
              {lang === "ID" ? "Tata Tertib" : "Rules"}
            </Link>
            <Link href="/#busana-adat" className="hover:text-light-on-surface dark:hover:text-white transition-colors">
              {lang === "ID" ? "Busana Adat" : "Attire"}
            </Link>
            <Link href="/#lokasi" className="hover:text-light-on-surface dark:hover:text-white transition-colors">
              {lang === "ID" ? "Lokasi" : "Location"}
            </Link>
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => handleLangChange(lang === "ID" ? "EN" : "ID")}
              className="inline-flex items-center px-3 py-2 rounded-full bg-light-surface-container dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline font-mono text-xs hover:bg-light-surface-container-high dark:hover:bg-forest-teal transition-colors"
            >
              {lang === "ID" ? "ID / EN" : "EN / ID"}
            </button>

            <ThemeToggle />

            <Link
              href="/login"
              className="hidden md:inline-flex items-center justify-center px-4 py-2.5 rounded-full bg-light-surface-container dark:bg-card-surface text-light-on-surface dark:text-white border border-light-outline-variant dark:border-dark-outline font-heading text-xs font-semibold hover:bg-light-surface-container-high dark:hover:bg-forest-teal transition-colors"
            >
              {lang === "ID" ? "Portal Pengelola" : "Staff Portal"}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Cultural Context Panel */}
          <aside className="lg:col-span-5 flex flex-col gap-6 lg:sticky lg:top-28">
            <div className="flex flex-col gap-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-soft-gold text-on-warning text-xs font-semibold w-fit">
                <QrCode className="w-3.5 h-3.5" />
                <span>{lang === "ID" ? "E-Tiket Kunjungan Resmi" : "Official Visitor E-Ticket"}</span>
              </span>

              <h1 className="font-heading text-2xl sm:text-3xl font-bold text-light-on-surface dark:text-white leading-tight">
                {lang === "ID"
                  ? "Registrasi Pengunjung Masjid Kuno Bayan"
                  : "Masjid Kuno Bayan Visitor Registration"}
              </h1>

              <p className="text-sm text-light-on-surface-variant dark:text-muted-text leading-relaxed">
                {lang === "ID"
                  ? "Lengkapi data kunjungan untuk mendapatkan kode QR e-tiket secara instan. Tunjukkan e-tiket saat tiba di loket presensi Desa Bayan."
                  : "Complete your visit details to get an instant QR e-ticket. Present your e-ticket upon arrival at the Bayan checkpoint."}
              </p>
            </div>

            {/* Visual Heritage Card */}
            <div className="relative rounded-2xl overflow-hidden border border-light-outline-variant dark:border-dark-outline bg-light-surface-container-low dark:bg-card-surface">
              <img
                src="/media/photos/heritage/registrasi-bayan.jpg"
                onError={(e) => {
                  e.currentTarget.src = "/media/photos/heritage/hero-bayan.jpg";
                }}
                alt="Pos Pendaftaran Pengunjung Masjid Kuno Bayan"
                className="w-full h-auto block"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-deep-teal/90 via-deep-teal/15 to-transparent pointer-events-none" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-2">
                <div className="rounded-lg bg-deep-teal/90 px-3 py-1.5 border border-dark-outline">
                  <p className="text-[10px] text-soft-gold uppercase tracking-wider font-semibold">
                    {lang === "ID" ? "Jam Operasional" : "Visiting Hours"}
                  </p>
                  <p className="font-mono text-xs text-white tabular-nums">
                    08:00 – 17:00 WITA
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-deep-teal/95 border border-dark-outline text-mint-accent text-xs font-medium">
                  <span className="w-2 h-2 rounded-full bg-mint-accent" />
                  {lang === "ID" ? "Buka Hari Ini" : "Open Today"}
                </span>
              </div>
            </div>

            {/* Quick Guidelines Card */}
            <div className="rounded-2xl bg-light-surface-container-low dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline p-5 flex flex-col gap-3">
              <h2 className="font-heading text-sm font-semibold text-light-on-surface dark:text-white">
                {lang === "ID" ? "Alur Kedatangan" : "Arrival Flow"}
              </h2>
              <ul className="flex flex-col gap-2.5 text-xs sm:text-sm text-light-on-surface-variant dark:text-muted-text">
                <li className="flex items-start gap-2.5">
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-light-primary-container dark:bg-forest-teal text-light-on-primary-container dark:text-mint-accent font-mono text-xs font-bold shrink-0">
                    1
                  </span>
                  <span>
                    {lang === "ID"
                      ? "Isi formulir dan simpan halaman e-tiket QR yang diterbitkan."
                      : "Fill out the form and save your generated QR e-ticket."}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-light-primary-container dark:bg-forest-teal text-light-on-primary-container dark:text-mint-accent font-mono text-xs font-bold shrink-0">
                    2
                  </span>
                  <span>
                    {lang === "ID"
                      ? "Pindai QR di loket presensi petugas BAYNEX saat tiba."
                      : "Scan the QR code at the BAYNEX entrance desk upon arrival."}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-light-primary-container dark:bg-forest-teal text-light-on-primary-container dark:text-mint-accent font-mono text-xs font-bold shrink-0">
                    3
                  </span>
                  <span>
                    {lang === "ID"
                      ? "Kenakan busana adat (Kain Poleng, Batik Sasak, Sapuk, Jong) bila memasuki area inti."
                      : "Wear traditional attire (Poleng Cloth, Sasak Batik, Sapuk, Jong) when entering the sacred courtyard."}
                  </span>
                </li>
              </ul>
            </div>
          </aside>

          {/* Right Registration Form Card */}
          <section className="lg:col-span-7 rounded-3xl bg-light-surface-container-low dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline p-6 sm:p-8">
            {(errorMessage || validationErrors.length > 0) && (
              <div
                role="alert"
                className="mb-6 p-4 rounded-2xl bg-error/10 border border-error/30 flex items-start gap-3 text-error text-sm"
              >
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  {errorMessage && <p className="font-semibold">{errorMessage}</p>}
                  {validationErrors.length > 0 && (
                    <ul className="list-disc pl-4 mt-1 space-y-0.5 text-xs">
                      {validationErrors.map((err, idx) => (
                        <li key={idx}>{err}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-7" noValidate>
              {/* Section 1: Kategori & Identitas Pengunjung */}
              <fieldset className="flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline pb-2.5">
                  <legend className="font-heading text-lg font-bold text-light-on-surface dark:text-white">
                    {lang === "ID" ? "1. Identitas Pengunjung" : "1. Visitor Identification"}
                  </legend>
                  <span className="font-mono text-xs text-light-secondary dark:text-soft-gold">
                    {lang === "ID" ? "Wajib" : "Required"}
                  </span>
                </div>

                {/* Domestik / Mancanegara Segmented Toggle */}
                <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline">
                  <button
                    type="button"
                    onClick={() => {
                      setJenisPengunjung("DOMESTIK");
                      setNegara("Indonesia");
                      setProvinsi("Nusa Tenggara Barat");
                      setKabupatenKota("Kabupaten Lombok Utara");
                    }}
                    className={`py-2.5 px-4 rounded-xl font-heading text-sm font-semibold transition-all ${
                      jenisPengunjung === "DOMESTIK"
                        ? "bg-light-secondary dark:bg-mint-accent text-white dark:text-dark-on-primary"
                        : "text-light-on-surface-variant dark:text-muted-text hover:text-light-on-surface dark:hover:text-white"
                    }`}
                  >
                    Domestik (Nusantara)
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setJenisPengunjung("MANCANEGARA");
                      setNegara("Australia");
                      setProvinsi("-");
                      setKabupatenKota("-");
                    }}
                    className={`py-2.5 px-4 rounded-xl font-heading text-sm font-semibold transition-all ${
                      jenisPengunjung === "MANCANEGARA"
                        ? "bg-light-secondary dark:bg-mint-accent text-white dark:text-dark-on-primary"
                        : "text-light-on-surface-variant dark:text-muted-text hover:text-light-on-surface dark:hover:text-white"
                    }`}
                  >
                    Mancanegara (International)
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2 flex flex-col gap-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-light-on-surface dark:text-white">
                      {lang === "ID"
                        ? "Nama Perwakilan / Ketua Rombongan *"
                        : "Full Name of Representative *"}
                    </label>
                    <input
                      type="text"
                      value={namaPengunjung}
                      onChange={(e) => setNamaPengunjung(e.target.value)}
                      placeholder={lang === "ID" ? "Contoh: Lalu Ahmad Fauzi" : "e.g. John Doe"}
                      required
                      disabled={isLoading}
                      className="w-full rounded-xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline px-4 py-3 text-sm text-light-on-surface dark:text-white placeholder:text-light-on-surface-variant/70 dark:placeholder:text-muted-text/70 focus:border-mint-accent focus:ring-2 focus:ring-mint-accent/30 focus:outline-none"
                    />
                  </div>

                  {/* Nomor WhatsApp / HP (Opsional) */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold uppercase tracking-wider text-light-on-surface dark:text-white">
                        {lang === "ID" ? "Nomor WhatsApp / HP" : "WhatsApp / Phone"}
                      </label>
                      <span className="text-[11px] text-light-on-surface-variant dark:text-muted-text">
                        {lang === "ID" ? "(Opsional)" : "(Optional)"}
                      </span>
                    </div>
                    <div className="relative">
                      <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-muted-text pointer-events-none" />
                      <input
                        type="tel"
                        value={nomorTelepon}
                        onChange={(e) => setNomorTelepon(e.target.value)}
                        placeholder={
                          lang === "ID" ? "081234567890 (Boleh kosong)" : "+62812... (Optional)"
                        }
                        disabled={isLoading}
                        className="w-full rounded-xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline pl-10 pr-4 py-3 font-mono text-sm text-light-on-surface dark:text-white placeholder:text-light-on-surface-variant/70 dark:placeholder:text-muted-text/70 focus:border-mint-accent focus:ring-2 focus:ring-mint-accent/30 focus:outline-none"
                      />
                    </div>
                    <p className="text-[11px] text-light-on-surface-variant dark:text-muted-text">
                      {lang === "ID"
                        ? "Boleh dikosongkan jika tidak ingin menerima notifikasi WhatsApp."
                        : "Leave blank if you prefer not to share a phone number."}
                    </p>
                  </div>

                  {/* Asal Instansi / Komunitas */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold uppercase tracking-wider text-light-on-surface dark:text-white">
                        {lang === "ID" ? "Asal Instansi / Komunitas" : "Organization"}
                      </label>
                      <span className="text-[11px] text-light-on-surface-variant dark:text-muted-text">
                        {lang === "ID" ? "(Opsional)" : "(Optional)"}
                      </span>
                    </div>
                    <div className="relative">
                      <Building2 className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-muted-text pointer-events-none" />
                      <input
                        type="text"
                        value={asalInstansi}
                        onChange={(e) => setAsalInstansi(e.target.value)}
                        placeholder={lang === "ID" ? "Umum / Nama Instansi" : "General / University"}
                        disabled={isLoading}
                        className="w-full rounded-xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline pl-10 pr-4 py-3 text-sm text-light-on-surface dark:text-white placeholder:text-light-on-surface-variant/70 dark:placeholder:text-muted-text/70 focus:border-mint-accent focus:ring-2 focus:ring-mint-accent/30 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </fieldset>

              {/* Section 2: Asal Wilayah Pengunjung */}
              <fieldset className="flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline pb-2.5">
                  <legend className="font-heading text-lg font-bold text-light-on-surface dark:text-white">
                    {lang === "ID" ? "2. Asal Wilayah Pengunjung" : "2. Visitor Origin"}
                  </legend>
                </div>

                {jenisPengunjung === "DOMESTIK" ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-light-on-surface dark:text-white">
                        Provinsi Asal *
                      </label>
                      <select
                        value={provinsi}
                        onChange={(e) => {
                          setProvinsi(e.target.value);
                          if (e.target.value === "Nusa Tenggara Barat") {
                            setKabupatenKota("Kabupaten Lombok Utara");
                          } else {
                            setKabupatenKota("");
                          }
                        }}
                        disabled={isLoading}
                        className="w-full rounded-xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline px-4 py-3 text-sm text-light-on-surface dark:text-white focus:border-mint-accent focus:ring-2 focus:ring-mint-accent/30 focus:outline-none"
                      >
                        {PROVINSI_INDONESIA.map((prov) => (
                          <option key={prov} value={prov}>
                            {prov}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-light-on-surface dark:text-white">
                        Kabupaten / Kota *
                      </label>
                      <input
                        type="text"
                        value={kabupatenKota}
                        onChange={(e) => setKabupatenKota(e.target.value)}
                        placeholder="Contoh: Kota Mataram / Kab. Lombok Utara"
                        required
                        disabled={isLoading}
                        className="w-full rounded-xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline px-4 py-3 text-sm text-light-on-surface dark:text-white placeholder:text-light-on-surface-variant/70 dark:placeholder:text-muted-text/70 focus:border-mint-accent focus:ring-2 focus:ring-mint-accent/30 focus:outline-none"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-light-on-surface dark:text-white">
                      Country of Origin / Negara Asal *
                    </label>
                    <select
                      value={negara}
                      onChange={(e) => setNegara(e.target.value)}
                      disabled={isLoading}
                      className="w-full rounded-xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline px-4 py-3 text-sm text-light-on-surface dark:text-white focus:border-mint-accent focus:ring-2 focus:ring-mint-accent/30 focus:outline-none"
                    >
                      {POPULAR_COUNTRIES.map((ctry) => (
                        <option key={ctry} value={ctry}>
                          {ctry}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </fieldset>

              {/* Section 3: Rombongan & Tujuan Kunjungan */}
              <fieldset className="flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline pb-2.5">
                  <legend className="font-heading text-lg font-bold text-light-on-surface dark:text-white">
                    {lang === "ID" ? "3. Rombongan & Tujuan Kunjungan" : "3. Group Size & Purpose"}
                  </legend>
                </div>

                {/* Headcount Card */}
                <div className="rounded-2xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline p-5 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Dewasa */}
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-light-on-surface dark:text-white">
                        {lang === "ID" ? "Pengunjung Dewasa *" : "Adult Visitors *"}
                      </label>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setJumlahDewasa(Math.max(0, jumlahDewasa - 1))}
                          disabled={isLoading || jumlahDewasa <= 0}
                          className="w-10 h-10 rounded-xl bg-light-surface-container-low dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline font-bold text-light-on-surface dark:text-white hover:border-mint-accent disabled:opacity-40"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min="0"
                          value={jumlahDewasa}
                          onChange={(e) => setJumlahDewasa(Math.max(0, parseInt(e.target.value) || 0))}
                          disabled={isLoading}
                          className="w-20 text-center py-2.5 rounded-xl bg-light-surface-container-low dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline font-mono font-bold text-base text-light-on-surface dark:text-white tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={() => setJumlahDewasa(jumlahDewasa + 1)}
                          disabled={isLoading}
                          className="w-10 h-10 rounded-xl bg-light-surface-container-low dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline font-bold text-light-on-surface dark:text-white hover:border-mint-accent"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Anak-anak */}
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-light-on-surface dark:text-white">
                        {lang === "ID" ? "Pengunjung Anak (<12 Th)" : "Children (<12 yrs)"}
                      </label>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setJumlahAnak(Math.max(0, jumlahAnak - 1))}
                          disabled={isLoading || jumlahAnak <= 0}
                          className="w-10 h-10 rounded-xl bg-light-surface-container-low dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline font-bold text-light-on-surface dark:text-white hover:border-mint-accent disabled:opacity-40"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min="0"
                          value={jumlahAnak}
                          onChange={(e) => setJumlahAnak(Math.max(0, parseInt(e.target.value) || 0))}
                          disabled={isLoading}
                          className="w-20 text-center py-2.5 rounded-xl bg-light-surface-container-low dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline font-mono font-bold text-base text-light-on-surface dark:text-white tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={() => setJumlahAnak(jumlahAnak + 1)}
                          disabled={isLoading}
                          className="w-10 h-10 rounded-xl bg-light-surface-container-low dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline font-bold text-light-on-surface dark:text-white hover:border-mint-accent"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Total Pill */}
                  <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline flex items-center justify-between">
                    <span className="text-xs font-medium text-light-on-surface-variant dark:text-muted-text flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-light-secondary dark:text-mint-accent" />
                      {lang === "ID" ? "Total Pengunjung Terhitung" : "Calculated Total Visitors"}
                    </span>
                    <span className="px-3.5 py-1 rounded-full bg-light-primary-container dark:bg-forest-teal text-light-on-primary-container dark:text-mint-accent font-mono text-sm font-bold tabular-nums">
                      {totalPengunjung} {lang === "ID" ? "Orang" : "Persons"}
                    </span>
                  </div>
                </div>

                {/* Tujuan Kunjungan */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-light-on-surface dark:text-white">
                    {lang === "ID" ? "Tujuan Kunjungan *" : "Purpose of Visit *"}
                  </label>
                  <select
                    value={tujuanKunjungan}
                    onChange={(e) => setTujuanKunjungan(e.target.value)}
                    disabled={isLoading}
                    className="w-full rounded-xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline px-4 py-3 text-sm text-light-on-surface dark:text-white focus:border-mint-accent focus:ring-2 focus:ring-mint-accent/30 focus:outline-none"
                  >
                    {TUJUAN_KUNJUNGAN_LIST.map((tuj) => (
                      <option key={tuj.id} value={tuj.id}>
                        {lang === "ID" ? tuj.label_id : tuj.label_en}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Persetujuan Tata Tertib */}
                <label className="flex items-start gap-3 p-4 rounded-2xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline cursor-pointer hover:border-mint-accent transition-colors">
                  <input
                    type="checkbox"
                    checked={persetujuanData}
                    onChange={(e) => setPersetujuanData(e.target.checked)}
                    disabled={isLoading}
                    className="mt-1 w-4 h-4 rounded border-light-outline dark:border-dark-outline text-emerald-accent focus:ring-mint-accent"
                  />
                  <span className="text-xs sm:text-sm text-light-on-surface-variant dark:text-muted-text leading-relaxed">
                    {lang === "ID"
                      ? "Saya bersedia mematuhi seluruh 6 Tata Tertib Cagar Budaya Masjid Kuno Bayan (termasuk mengenakan busana adat) serta menyetujui pencatatan data kunjungan ini."
                      : "I agree to abide by all 6 Cultural Heritage Guidelines of Masjid Kuno Bayan (including traditional attire requirements) and consent to this visit registration."}
                  </span>
                </label>
              </fieldset>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 px-6 rounded-full bg-light-secondary dark:bg-mint-accent text-white dark:text-dark-on-primary font-heading font-semibold text-sm sm:text-base hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>
                      {lang === "ID" ? "Menerbitkan E-Tiket QR..." : "Generating QR E-Ticket..."}
                    </span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    <span>
                      {lang === "ID"
                        ? "Daftar & Terbitkan E-Tiket QR"
                        : "Submit & Generate QR E-Ticket"}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}
