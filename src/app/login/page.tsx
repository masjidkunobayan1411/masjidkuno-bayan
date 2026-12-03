"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  Loader2,
  ArrowLeft,
  Eye,
  EyeOff,
  LogIn,
} from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!email || !password) {
      setErrorMessage("Silakan lengkapi alamat email dan kata sandi.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMessage(
          data.message || "Gagal masuk. Periksa kembali email dan kata sandi Anda."
        );
        setIsLoading(false);
        return;
      }

      setSuccessMessage("Login berhasil! Mengalihkan ke dashboard...");
      setTimeout(() => {
        router.push(redirectUrl);
        router.refresh();
      }, 700);
    } catch {
      setErrorMessage("Terjadi gangguan jaringan atau server tidak merespons.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-light-surface dark:bg-deep-teal text-light-on-surface dark:text-white flex flex-col justify-between p-4 sm:p-6 lg:p-8 transition-colors">
      {/* Minimal Top Utility Bar */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-light-on-surface-variant dark:text-muted-text hover:text-light-on-surface dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Beranda</span>
        </Link>
        <ThemeToggle />
      </div>

      {/* Centered Split Auth Card */}
      <main className="max-w-5xl w-full mx-auto my-8 grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden bg-light-surface-container-low dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline shadow-xl">
        {/* Left Cultural Visual Column */}
        <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-[540px] bg-deep-teal flex flex-col justify-end p-6 sm:p-8">
          <img
            src="/media/photos/heritage/hero-bayan.jpg"
            onError={(e) => {
              e.currentTarget.src = "/media/photos/heritage/hero-bayan.svg";
            }}
            alt="Masjid Kuno Bayan Beleq"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-deep-teal via-deep-teal/80 to-deep-teal/30" />

          <div className="relative z-10 flex flex-col gap-3">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-soft-gold text-on-warning text-xs font-semibold w-fit">
              Portal Administrasi BAYNEX
            </span>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-white leading-tight">
              Kelola Kunjungan &amp; Warisan Budaya Bayan
            </h1>
            <p className="text-sm text-muted-text max-w-md leading-relaxed">
              Sistem terpadu untuk presensi QR pengunjung, kasir penyewaan pakaian adat,
              inventaris, dan laporan statistik Masjid Kuno Bayan.
            </p>
          </div>
        </div>

        {/* Right Minimalist Login Form */}
        <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-center gap-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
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
                <span className="font-heading text-lg font-bold text-light-on-surface dark:text-white block leading-none">
                  BAYAN VISITOR
                </span>
                <span className="text-xs text-light-on-surface-variant dark:text-muted-text block mt-1">
                  Modern Heritage Administration
                </span>
              </div>
            </div>

            <h2 className="font-heading text-xl sm:text-2xl font-bold text-light-on-surface dark:text-white pt-3">
              Masuk ke Portal Pengelola
            </h2>
            <p className="text-sm text-light-on-surface-variant dark:text-muted-text">
              Gunakan akun petugas atau Super Admin yang terdaftar.
            </p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-error/10 border border-error/30 flex items-start gap-3 text-error text-sm"
            >
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="leading-relaxed">{errorMessage}</div>
            </div>
          )}

          {successMessage && (
            <div className="p-4 rounded-xl bg-emerald-accent/15 border border-emerald-accent/40 flex items-center gap-3 text-light-secondary dark:text-mint-accent text-sm font-medium">
              <div className="w-2.5 h-2.5 rounded-full bg-mint-accent animate-ping" />
              <span>{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-light-on-surface dark:text-white">
                Alamat Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-muted-text pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@bayan.id"
                  disabled={isLoading}
                  required
                  className="w-full rounded-xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline pl-10 pr-4 py-3 text-sm text-light-on-surface dark:text-white placeholder:text-light-on-surface-variant/70 dark:placeholder:text-muted-text/70 focus:border-mint-accent focus:ring-2 focus:ring-mint-accent/30 focus:outline-none transition-all disabled:opacity-60"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-light-on-surface dark:text-white">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-muted-text pointer-events-none" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={isLoading}
                  required
                  className="w-full rounded-xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline pl-10 pr-11 py-3 text-sm text-light-on-surface dark:text-white placeholder:text-light-on-surface-variant/70 dark:placeholder:text-muted-text/70 focus:border-mint-accent focus:ring-2 focus:ring-mint-accent/30 focus:outline-none transition-all disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-muted-text hover:text-light-on-surface dark:hover:text-white p-1 transition-colors"
                  title={showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="mt-2 w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-light-secondary dark:bg-mint-accent text-white dark:text-dark-on-primary font-heading font-semibold text-sm hover:opacity-90 transition-all disabled:opacity-60 disabled:cursor-not-allowed group cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memverifikasi Akses...</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>Masuk ke Dashboard</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-light-outline-variant dark:border-dark-outline flex items-center justify-between gap-2 text-xs">
            <span className="text-light-on-surface-variant dark:text-muted-text">
              Zona Waktu Operasional
            </span>
            <span className="font-mono text-light-secondary dark:text-mint-accent tabular-nums">
              Asia/Makassar (WITA)
            </span>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-5xl w-full mx-auto text-center text-xs text-light-on-surface-variant dark:text-muted-text">
        &copy; Dikembangkan Oleh Kelompok KKN 92 UNDIKMA {new Date().getFullYear()} • Masjid Kuno Bayan
      </footer>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-light-surface dark:bg-deep-teal flex flex-col items-center justify-center p-8 gap-3 text-emerald-accent dark:text-mint-accent">
          <Loader2 className="w-8 h-8 animate-spin" />
          <span className="text-sm font-medium">Memuat portal login...</span>
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
