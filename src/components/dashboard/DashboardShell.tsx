"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Receipt,
  RotateCcw,
  Shirt,
  PackageCheck,
  FileBarChart,
  UserCheck,
  Settings,
  LogOut,
  Menu,
  X,
  Clock,
  ExternalLink,
  ChevronRight,
  QrCode,
} from "lucide-react";
import { SessionUser } from "@/types";
import ThemeToggle from "@/components/ThemeToggle";

interface DashboardShellProps {
  user: SessionUser;
  children: React.ReactNode;
}

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
  superAdminOnly?: boolean;
  badge?: string;
}

const NAV_GROUPS: { group: string; items: NavItem[] }[] = [
  {
    group: "Operasional Kunjungan",
    items: [
      {
        name: "Ringkasan Operasional",
        href: "/dashboard",
        icon: LayoutDashboard,
      },
      {
        name: "Buku Kunjungan",
        href: "/dashboard/kunjungan",
        icon: Users,
      },
      {
        name: "Scan Presensi (HP)",
        href: "/dashboard/kunjungan/scan",
        icon: QrCode,
      },
      {
        name: "Transaksi Sewa & Kasir",
        href: "/dashboard/transaksi",
        icon: Receipt,
      },
      {
        name: "Pengembalian Pakaian",
        href: "/dashboard/pengembalian",
        icon: RotateCcw,
      },
    ],
  },
  {
    group: "Katalog & Inventaris",
    items: [
      {
        name: "Katalog Pakaian Adat",
        href: "/dashboard/produk",
        icon: Shirt,
      },
      {
        name: "Pelacakan Unit Fisik",
        href: "/dashboard/inventaris",
        icon: PackageCheck,
      },
      {
        name: "Laporan & Statistik",
        href: "/dashboard/laporan",
        icon: FileBarChart,
      },
    ],
  },
  {
    group: "Sistem & Konfigurasi",
    items: [
      {
        name: "Kelola Petugas Admin",
        href: "/dashboard/admin-management",
        icon: UserCheck,
        superAdminOnly: true,
        badge: "SUPER",
      },
      {
        name: "Pengaturan Sistem",
        href: "/dashboard/pengaturan",
        icon: Settings,
        superAdminOnly: true,
        badge: "SUPER",
      },
    ],
  },
];

export default function DashboardShell({ user, children }: DashboardShellProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [witaTime, setWitaTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        timeZone: "Asia/Makassar",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      };
      setWitaTime(new Intl.DateTimeFormat("id-ID", options).format(now));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const isSuperAdmin = user.role === "SUPER_ADMIN";

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      window.location.href = "/login";
    }
  };

  return (
    <div className="min-h-screen bg-light-surface dark:bg-deep-teal text-light-on-surface dark:text-white flex transition-colors duration-150">
      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-deep-teal/70 z-40 lg:hidden backdrop-blur-xs transition-opacity"
        />
      )}

      {/* Persistent Sidebar (Desktop) & Slide Drawer (Mobile) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-light-surface-container-low dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between transition-transform duration-200 ease-out lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Header Sidebar: Brand Identitas Bayan */}
        <div className="h-20 px-5 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-light-primary-container dark:bg-forest-teal border border-light-outline-variant dark:border-dark-outline flex items-center justify-center group-hover:scale-105 transition-transform overflow-hidden p-1.5">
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
              <span className="font-heading font-bold text-base text-light-on-surface dark:text-white block tracking-tight leading-none">
                BAYAN VISITOR
              </span>
              <span className="font-mono text-[11px] text-light-secondary dark:text-soft-gold block font-medium mt-1 uppercase tracking-wider">
                BAYNEX
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="p-2 rounded-lg text-light-on-surface-variant dark:text-muted-text hover:text-light-on-surface dark:hover:text-white hover:bg-light-surface-container dark:hover:bg-card-surface lg:hidden"
            aria-label="Tutup Menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Profil Singkat Admin */}
        <div className="p-4 mx-4 mt-4 rounded-2xl bg-light-surface-container dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline-variant">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-accent text-white flex items-center justify-center text-sm font-bold shrink-0">
              {user.nama ? user.nama.charAt(0).toUpperCase() : "A"}
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-xs font-heading font-semibold text-light-on-surface dark:text-white block truncate">
                {user.nama}
              </span>
              <span className="text-[11px] text-light-on-surface-variant dark:text-muted-text block truncate">
                {user.email}
              </span>
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between text-[10px]">
            <span className="text-light-on-surface-variant dark:text-muted-text font-medium">
              Hak Akses:
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full font-mono font-bold uppercase tracking-wider ${
                isSuperAdmin
                  ? "bg-soft-gold text-on-warning"
                  : "bg-light-primary-container dark:bg-forest-teal text-light-on-primary-container dark:text-mint-accent border border-mint-accent/30"
              }`}
            >
              {user.role}
            </span>
          </div>
        </div>

        {/* Daftar Navigasi Berkelompok */}
        <nav className="flex-1 px-4 py-4 space-y-5 overflow-y-auto">
          {NAV_GROUPS.map((group, gIdx) => {
            const visibleItems = group.items.filter(
              (item) => !item.superAdminOnly || isSuperAdmin
            );
            if (visibleItems.length === 0) return null;

            return (
              <div key={gIdx} className="space-y-1">
                <span className="px-3 text-[10px] font-semibold uppercase tracking-wider text-light-on-surface-variant dark:text-muted-text block mb-2">
                  {group.group}
                </span>

                {visibleItems.map((item) => {
                  const isActive =
                    item.href === "/dashboard"
                      ? pathname === "/dashboard"
                      : pathname.startsWith(item.href);
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs transition-all duration-150 group ${
                        isActive
                          ? "bg-light-primary-container dark:bg-forest-teal text-light-on-primary-container dark:text-dark-on-primary-container font-heading font-semibold border border-emerald-accent/30"
                          : "text-light-on-surface-variant dark:text-muted-text hover:bg-light-surface-container dark:hover:bg-card-surface hover:text-light-on-surface dark:hover:text-white font-medium"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon
                          className={`w-4 h-4 transition-colors ${
                            isActive
                              ? "text-light-secondary dark:text-mint-accent"
                              : "text-light-on-surface-variant dark:text-muted-text group-hover:text-light-on-surface dark:group-hover:text-white"
                          }`}
                        />
                        <span>{item.name}</span>
                      </div>

                      {item.badge && (
                        <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-soft-gold/20 text-light-tertiary dark:text-soft-gold border border-soft-gold/30 uppercase">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* Footer Sidebar: Status Sistem, Jam WITA & Logout */}
        <div className="p-4 border-t border-light-outline-variant dark:border-dark-outline-variant space-y-3">
          <div className="px-3.5 py-2.5 rounded-xl bg-light-surface-container dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-light-on-surface-variant dark:text-muted-text">
              <span className="w-2 h-2 rounded-full bg-mint-accent" />
              <Clock className="w-3.5 h-3.5 text-emerald-accent dark:text-mint-accent" />
              <span className="text-[11px] font-medium">WITA</span>
            </div>
            <span className="font-mono font-medium text-light-on-surface dark:text-white text-xs tabular-nums">
              {witaTime || "08:00:00"}
            </span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full py-2.5 px-3.5 rounded-xl bg-error/10 hover:bg-error text-error hover:text-white border border-error/30 text-xs font-semibold transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar dari Sesi</span>
          </button>
        </div>
      </aside>

      {/* Area Konten Utama & Topbar */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-72">
        <header className="sticky top-0 z-30 h-20 bg-light-surface/95 dark:bg-deep-teal/95 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant px-4 sm:px-6 lg:px-8 flex items-center justify-between transition-colors">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="w-10 h-10 rounded-full flex items-center justify-center text-light-on-surface dark:text-white bg-light-surface-container dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline lg:hidden"
              aria-label="Buka Menu Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0 max-w-[190px] sm:max-w-md lg:max-w-none">
              <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-light-on-surface-variant dark:text-muted-text truncate">
                <span>Dashboard</span>
                <ChevronRight className="w-3 h-3 opacity-60 shrink-0" />
                <span className="text-light-secondary dark:text-mint-accent font-semibold capitalize truncate">
                  {pathname === "/dashboard"
                    ? "Ringkasan Operasional"
                    : pathname.replace("/dashboard/", "").replace(/-/g, " ")}
                </span>
              </div>
              <h1 className="text-sm sm:text-lg font-heading font-bold text-light-on-surface dark:text-white leading-tight mt-0.5 truncate">
                Pengelolaan Masjid Kuno Bayan
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {/* Live WITA Clock Pill (Desktop) */}
            <div className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-light-surface-container dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline">
              <Clock className="w-3.5 h-3.5 text-light-secondary dark:text-mint-accent" />
              <span className="font-mono text-xs text-light-on-surface dark:text-white tabular-nums whitespace-nowrap">
                {witaTime || "08:00:00"} WITA
              </span>
            </div>

            <ThemeToggle />

            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-light-on-surface dark:text-white bg-light-surface-container dark:bg-card-surface hover:bg-light-surface-container-high dark:hover:bg-forest-teal border border-light-outline-variant dark:border-dark-outline transition-colors"
              title="Buka Website Publik di Tab Baru"
            >
              <span>Website Publik</span>
              <ExternalLink className="w-3 h-3 text-light-on-surface-variant dark:text-muted-text" />
            </Link>

            <div className="hidden sm:flex items-center gap-2.5 pl-3 border-l border-light-outline-variant dark:border-dark-outline">
              <div className="text-right">
                <span className="text-xs font-heading font-semibold text-light-on-surface dark:text-white block leading-tight">
                  {user.nama}
                </span>
                <span className="inline-flex items-center px-2 py-0.5 mt-0.5 rounded-full bg-soft-gold text-on-warning font-mono text-[10px] font-bold">
                  {user.role}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title="Keluar dari Akun"
              className="w-10 h-10 rounded-full flex items-center justify-center text-light-on-surface-variant dark:text-muted-text hover:text-error hover:bg-error/10 bg-light-surface-container dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
