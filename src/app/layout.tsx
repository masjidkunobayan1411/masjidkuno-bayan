import type { Metadata, Viewport } from "next";
// @ts-ignore CSS imports are handled by Next.js.
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "BAYAN VISITOR | Masjid Kuno Bayan",
  description:
    "Sistem Digital Registrasi Pengunjung, Statistik Kunjungan, dan Manajemen Penyewaan Pakaian Adat Masjid Kuno Bayan, Lombok Utara, NTB.",
  keywords: [
    "Masjid Kuno Bayan",
    "Bayan Visitor",
    "Lombok Utara",
    "Wisata Budaya",
    "Kain Poleng",
    "Pakaian Adat Bayan",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="dark overflow-x-hidden" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased min-h-screen w-full overflow-x-hidden bg-light-surface dark:bg-deep-teal text-light-on-surface dark:text-white font-body selection:bg-mint-accent/30 selection:text-deep-teal dark:selection:text-white">
        {children}
      </body>
    </html>
  );
}
