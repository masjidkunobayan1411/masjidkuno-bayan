"use client";

import React, { useState, useEffect } from "react";
import {
  Settings,
  Clock,
  MapPin,
  Database,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  FileSpreadsheet,
  Globe2,
  DollarSign,
  QrCode,
  Landmark,
  Save,
  Loader2,
  Server,
  Sparkles,
  Image as ImageIcon,
  FolderOpen,
  Camera,
  Upload,
  ExternalLink,
  Copy,
  Check,
  Plus,
  Trash2,
  Navigation,
  Film,
} from "lucide-react";
import { DEFAULT_HERO_MEDIA_URL, parseHeroMediaUrl } from "@/lib/site-defaults";

interface GalleryPhoto {
  id: string;
  judul: string;
  url: string;
  deskripsi: string;
  dibuat_pada: string;
}

const DEFAULT_MAPS_EMBED =
  "https://www.google.com/maps?q=Masjid+Kuno+Bayan+Beleq,+Desa+Bayan,+Lombok+Utara,+NTB&output=embed";

export default function PengaturanPage() {
  const [loading, setLoading] = useState(true);
  const [pinging, setPinging] = useState(false);
  const [pingResult, setPingResult] = useState<{ status: string; time: string; latency?: number } | null>(
    null
  );
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Settings state
  const [jamBuka, setJamBuka] = useState("08:00");
  const [jamTutup, setJamTutup] = useState("17:00");
  const [dendaRusak, setDendaRusak] = useState(50000);
  const [dendaHilang, setDendaHilang] = useState(100000);
  const [metodeTunai, setMetodeTunai] = useState(true);
  const [metodeQris, setMetodeQris] = useState(true);

  // Hero Background Media (Foto / Video Loop / YouTube) state
  const [heroMediaUrl, setHeroMediaUrl] = useState(DEFAULT_HERO_MEDIA_URL);

  // Google Maps Embed, Koordinat, Alamat & Kontak state
  const [mapsKoordinat, setMapsKoordinat] = useState("-8.2219, 116.4258");
  const [mapsEmbedUrl, setMapsEmbedUrl] = useState(DEFAULT_MAPS_EMBED);
  const [alamatSitus, setAlamatSitus] = useState(
    "Karang Bajo, Desa Bayan, Kecamatan Bayan, Kabupaten Lombok Utara, Nusa Tenggara Barat (NTB) 83354"
  );
  const [kontakEmail, setKontakEmail] = useState("info@masjidkunobayan.id");
  const [kontakTelepon, setKontakTelepon] = useState("+62 812-3456-7890");
  const [kontakInfoTambahan, setKontakInfoTambahan] = useState(
    "Pokdarwis & Pengelola Cagar Budaya Masjid Kuno Bayan"
  );

  // Manajemen Galeri Foto state
  const [galleryPhotos, setGalleryPhotos] = useState<GalleryPhoto[]>([]);
  const [newPhotoTitle, setNewPhotoTitle] = useState("");
  const [newPhotoUrl, setNewPhotoUrl] = useState("");
  const [newPhotoDesc, setNewPhotoDesc] = useState("");
  const [savingGallery, setSavingGallery] = useState(false);
  const [galleryFeedback, setGalleryFeedback] = useState<{
    message: string;
    success: boolean;
  } | null>(null);

  // Media Manager state
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [uploadFeedback, setUploadFeedback] = useState<{
    key: string;
    message: string;
    success: boolean;
  } | null>(null);
  const [mediaTimestamps, setMediaTimestamps] = useState<Record<string, number>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const compressImageIfNeeded = async (file: File): Promise<File> => {
    if (!file.type.startsWith("image/") || file.type.includes("svg")) {
      return file;
    }

    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 1200;
          let width = img.width;
          let height = img.height;

          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }

          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(file);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          canvas.toBlob(
            (blob) => {
              if (blob) {
                const compressedFile = new File([blob], file.name.replace(/\.[^/.]+$/, ".jpg"), {
                  type: "image/jpeg",
                  lastModified: Date.now(),
                });
                resolve(compressedFile);
              } else {
                resolve(file);
              }
            },
            "image/jpeg",
            0.78
          );
        };
        img.onerror = () => resolve(file);
        img.src = e.target?.result as string;
      };
      reader.onerror = () => resolve(file);
      reader.readAsDataURL(file);
    });
  };

  const handleUploadMedia = async (key: string, file: File) => {
    try {
      setUploadingKey(key);
      setUploadFeedback(null);

      // Kompres otomatis gambar sebelum diunggah agar ringan (~50-80KB) dan muat di cloud database
      const processedFile = await compressImageIfNeeded(file);

      const formData = new FormData();
      formData.append("file", processedFile);
      formData.append("targetKey", key);

      const res = await fetch("/api/media/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Gagal mengunggah foto.");
      }

      setMediaTimestamps((prev) => ({
        ...prev,
        [key]: Date.now(),
      }));

      setUploadFeedback({
        key,
        message: data.message || "Foto berhasil diperbarui dan aktif di website!",
        success: true,
      });

      setTimeout(() => {
        setUploadFeedback((prev) => (prev?.key === key ? null : prev));
      }, 6000);
    } catch (err: any) {
      setUploadFeedback({
        key,
        message: err.message || "Terjadi kesalahan saat mengunggah foto.",
        success: false,
      });
    } finally {
      setUploadingKey(null);
    }
  };

  const copyToClipboard = (text: string, key: string) => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2500);
    }
  };

  const convertGoogleDriveUrl = (rawUrl: string): string => {
    const trimmed = rawUrl.trim();
    if (!trimmed) return "";
    // Cocokkan pola https://drive.google.com/file/d/FILE_ID/view...
    const fileMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (fileMatch && fileMatch[1]) {
      return `https://lh3.googleusercontent.com/d/${fileMatch[1]}`;
    }
    // Cocokkan pola ?id=FILE_ID atau &id=FILE_ID pada drive.google.com
    if (trimmed.includes("drive.google.com")) {
      const idMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
      if (idMatch && idMatch[1]) {
        return `https://lh3.googleusercontent.com/d/${idMatch[1]}`;
      }
    }
    return trimmed;
  };

  const extractMapsEmbedUrl = (input: string): string => {
    const trimmed = input.trim();
    const srcMatch = trimmed.match(/src=["']([^"']+)["']/i);
    if (srcMatch && srcMatch[1]) {
      return srcMatch[1];
    }
    return trimmed;
  };

  const handleApplyCoordinatesToEmbed = () => {
    const clean = mapsKoordinat.trim();
    if (!clean) return;
    const encoded = encodeURIComponent(clean);
    setMapsEmbedUrl(`https://www.google.com/maps?q=${encoded}&z=16&output=embed`);
  };

  const saveGalleryToDb = async (updatedList: GalleryPhoto[], successMsg: string) => {
    setSavingGallery(true);
    setGalleryFeedback(null);
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update",
          settings: {
            gallery_photos: JSON.stringify(updatedList),
          },
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Gagal menyimpan galeri foto.");
      }
      setGalleryPhotos(updatedList);
      setGalleryFeedback({ message: successMsg, success: true });
      setTimeout(() => setGalleryFeedback(null), 5000);
    } catch (err: any) {
      setGalleryFeedback({
        message: err.message || "Terjadi kesalahan saat menyimpan galeri foto.",
        success: false,
      });
    } finally {
      setSavingGallery(false);
    }
  };

  const handleAddGalleryPhoto = async () => {
    const title = newPhotoTitle.trim();
    const rawUrl = newPhotoUrl.trim();
    const desc = newPhotoDesc.trim();

    if (!title) {
      setGalleryFeedback({ message: "Judul Foto wajib diisi.", success: false });
      return;
    }
    if (!rawUrl || !rawUrl.startsWith("https://")) {
      setGalleryFeedback({
        message: "URL Gambar wajib menggunakan format HTTPS (https://...).",
        success: false,
      });
      return;
    }

    const convertedUrl = convertGoogleDriveUrl(rawUrl);
    const newItem: GalleryPhoto = {
      id: `GAL-${Date.now()}`,
      judul: title,
      url: convertedUrl,
      deskripsi: desc || "Dokumentasi kawasan Cagar Budaya Masjid Kuno Bayan",
      dibuat_pada: new Date().toISOString(),
    };

    const updatedList = [newItem, ...galleryPhotos];
    await saveGalleryToDb(updatedList, `Foto "${title}" berhasil ditambahkan ke Galeri!`);
    setNewPhotoTitle("");
    setNewPhotoUrl("");
    setNewPhotoDesc("");
  };

  const handleDeleteGalleryPhoto = async (photoId: string) => {
    const updatedList = galleryPhotos.filter((p) => p.id !== photoId);
    await saveGalleryToDb(updatedList, "Foto berhasil dihapus dari Galeri.");
  };

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/settings");
      const json = await res.json();
      if (json.success && json.data) {
        const list = json.data.settings || [];
        list.forEach((item: any) => {
          if (item.nama_pengaturan === "jam_operasional_buka") setJamBuka(item.nilai);
          if (item.nama_pengaturan === "jam_operasional_tutup") setJamTutup(item.nilai);
          if (item.nama_pengaturan === "denda_rusak_default") setDendaRusak(Number(item.nilai) || 50000);
          if (item.nama_pengaturan === "denda_hilang_default") setDendaHilang(Number(item.nilai) || 100000);
          if (item.nama_pengaturan === "hero_media_url" && item.nilai) setHeroMediaUrl(item.nilai);
          if (item.nama_pengaturan === "maps_koordinat" && item.nilai) setMapsKoordinat(item.nilai);
          if (item.nama_pengaturan === "maps_embed_url" && item.nilai) setMapsEmbedUrl(item.nilai);
          if (item.nama_pengaturan === "alamat_situs" && item.nilai) setAlamatSitus(item.nilai);
          if (item.nama_pengaturan === "kontak_email" && item.nilai) setKontakEmail(item.nilai);
          if (item.nama_pengaturan === "kontak_telepon" && item.nilai) setKontakTelepon(item.nilai);
          if (item.nama_pengaturan === "kontak_info_tambahan" && item.nilai)
            setKontakInfoTambahan(item.nilai);
          if (item.nama_pengaturan === "gallery_photos" && item.nilai) {
            try {
              const parsed = JSON.parse(item.nilai);
              if (Array.isArray(parsed)) setGalleryPhotos(parsed);
            } catch {
              // abaikan
            }
          }
        });
      }
    } catch (err) {
      console.error("Gagal memuat pengaturan:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handlePingTest = async () => {
    setPinging(true);
    setPingResult(null);
    const start = performance.now();
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "ping" }),
      });
      const latency = Math.round(performance.now() - start);
      const json = await res.json();

      if (json.success) {
        setPingResult({
          status: "ONLINE",
          time: new Date().toLocaleTimeString("id-ID"),
          latency,
        });
      } else {
        setPingResult({
          status: "STANDBY",
          time: new Date().toLocaleTimeString("id-ID"),
          latency,
        });
      }
    } catch (err) {
      setPingResult({
        status: "ERROR",
        time: new Date().toLocaleTimeString("id-ID"),
      });
    } finally {
      setPinging(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSaveSuccess(false);
    setSaveError(null);

    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update",
          settings: {
            jam_operasional_buka: jamBuka,
            jam_operasional_tutup: jamTutup,
            denda_rusak_default: dendaRusak,
            denda_hilang_default: dendaHilang,
            hero_media_url: heroMediaUrl.trim() || DEFAULT_HERO_MEDIA_URL,
            maps_koordinat: mapsKoordinat.trim(),
            maps_embed_url: extractMapsEmbedUrl(mapsEmbedUrl),
            alamat_situs: alamatSitus.trim(),
            kontak_email: kontakEmail.trim(),
            kontak_telepon: kontakTelepon.trim(),
            kontak_info_tambahan: kontakInfoTambahan.trim(),
          },
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Gagal menyimpan perubahan pengaturan.");
      }

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 5000);
    } catch (err: any) {
      console.error("Gagal menyimpan pengaturan:", err);
      setSaveError(err.message || "Terjadi kesalahan saat menyimpan pengaturan.");
      setTimeout(() => setSaveError(null), 6000);
    } finally {
      setSavingSettings(false);
    }
  };

  const relasionalSheets = [
    { name: "ADMIN", desc: "Kredensial & peran admin/super admin" },
    { name: "PENGUNJUNG", desc: "Data perwakilan & profil wisatawan" },
    { name: "KUNJUNGAN", desc: "Buku tamu registrasi rombongan & tiket" },
    { name: "PRODUK", desc: "Master pakaian adat (Poleng, Batik, Sapuk)" },
    { name: "INVENTARIS", desc: "Pelacakan fisik unit pakaian adat per barcode" },
    { name: "TRANSAKSI", desc: "Data transaksi sewa pakaian & kasir" },
    { name: "DETAIL_TRANSAKSI", desc: "Rincian item pakaian adat yang disewa" },
    { name: "PEMBAYARAN", desc: "Catatan penerimaan kas Tunai & QRIS" },
    { name: "PENGEMBALIAN", desc: "Rekonsiliasi unit kembali & denda" },
    { name: "LOG_AKTIVITAS", desc: "Audit trail pencatatan aktivitas sistem" },
    { name: "PENGATURAN", desc: "Konfigurasi parameter operasional situs" },
  ];

  const mediaItems = [
    {
      key: "jejak-peradaban",
      title: "Foto Banner Jejak Peradaban (Arsitektur)",
      category: "Cagar Budaya",
      filename: "jejak-peradaban.jpg",
      folder: "public/media/photos/heritage/",
      fullPath: "d:\\BAYNEX\\public\\media\\photos\\heritage\\jejak-peradaban.jpg",
      folderPath: "d:\\BAYNEX\\public\\media\\photos\\heritage\\",
      src: "/api/media/custom/jejak-peradaban",
      fallback: "/media/photos/heritage/masjid-kuno.svg",
      desc: "Foto arsitektur pasak bambu pada banner biru 'Jejak Peradaban Leluhur Bayan'",
      locationLabel: "Beranda: Bagian Warisan Sejarah & Jejak Peradaban (Banner Biru)",
      siteUrl: "/#sejarah",
      featured: true,
    },
    {
      key: "hero-bayan",
      title: "Foto Full-Width Hero Utama",
      category: "Beranda Utama",
      filename: "hero-bayan.jpg",
      folder: "public/media/photos/heritage/",
      fullPath: "d:\\BAYNEX\\public\\media\\photos\\heritage\\hero-bayan.jpg",
      folderPath: "d:\\BAYNEX\\public\\media\\photos\\heritage\\",
      src: "/api/media/custom/hero-bayan",
      fallback: "/media/photos/heritage/hero-bayan.svg",
      desc: "Foto panorama paling atas pada halaman utama website",
      locationLabel: "Beranda: Bagian Paling Atas (Hero Banner)",
      siteUrl: "/#beranda",
    },
    {
      key: "qris-bayannesia",
      title: "Barcode QRIS BAYANNESIA (Kain Poleng)",
      category: "Kasir Pembayaran",
      filename: "qris-bayannesia.png",
      folder: "public/media/qris/",
      fullPath: "d:\\BAYNEX\\public\\media\\qris\\qris-bayannesia.png",
      folderPath: "d:\\BAYNEX\\public\\media\\qris\\",
      src: "/api/media/custom/qris-bayannesia",
      fallback: "/media/qris/qris-bayannesia.png",
      desc: "Barcode Payment QRIS resmi Bayannesia khusus untuk pembayaran sewa Kain Poleng",
      locationLabel: "Kasir: Pembayaran QRIS BAYANNESIA (Kain Poleng)",
      siteUrl: "/dashboard/transaksi",
    },
    {
      key: "qris-bumdes",
      title: "Barcode QRIS BUMDES BAYAN (Kain Batik)",
      category: "Kasir Pembayaran",
      filename: "qris-bumdes.png",
      folder: "public/media/qris/",
      fullPath: "d:\\BAYNEX\\public\\media\\qris\\qris-bumdes.png",
      folderPath: "d:\\BAYNEX\\public\\media\\qris\\",
      src: "/api/media/custom/qris-bumdes",
      fallback: "/media/qris/qris-bumdes.png",
      desc: "Barcode Payment QRIS resmi BUMDes Bayan khusus untuk pembayaran sewa Kain Batik",
      locationLabel: "Kasir: Pembayaran QRIS BUMDES BAYAN (Kain Batik)",
      siteUrl: "/dashboard/transaksi",
    },
    {
      key: "logo",
      title: "Logo Utama Website",
      category: "Identitas Brand",
      filename: "logo.png",
      folder: "public/media/logo/",
      fullPath: "d:\\BAYNEX\\public\\media\\logo\\logo.png",
      folderPath: "d:\\BAYNEX\\public\\media\\logo\\",
      src: "/api/media/custom/logo",
      fallback: "/media/logo/logo.svg",
      desc: "Logo website pada navbar, tiket QR, formulir tamu, dan dashboard",
      locationLabel: "Seluruh Halaman: Navbar, Tiket, Kasir, Dashboard",
      siteUrl: "/",
    },
    {
      key: "masjid-kuno",
      title: "Foto 1: Kompleks Masjid Kuno",
      category: "Galeri Foto",
      filename: "masjid-kuno.jpg",
      folder: "public/media/photos/heritage/",
      fullPath: "d:\\BAYNEX\\public\\media\\photos\\heritage\\masjid-kuno.jpg",
      folderPath: "d:\\BAYNEX\\public\\media\\photos\\heritage\\",
      src: "/api/media/custom/masjid-kuno",
      fallback: "/media/photos/heritage/masjid-kuno.svg",
      desc: "Foto cagar budaya bangunan utama Masjid Kuno Bayan abad ke-16",
      locationLabel: "Beranda: Galeri Suasana & Jejak Sejarah (Foto 1: Masjid Kuno)",
      siteUrl: "/#lokasi",
    },
    {
      key: "makam-wali",
      title: "Foto 2: Makam Para Wali & Sesepuh",
      category: "Galeri Foto",
      filename: "makam-wali.jpg",
      folder: "public/media/photos/heritage/",
      fullPath: "d:\\BAYNEX\\public\\media\\photos\\heritage\\makam-wali.jpg",
      folderPath: "d:\\BAYNEX\\public\\media\\photos\\heritage\\",
      src: "/api/media/custom/makam-wali",
      fallback: "/media/photos/heritage/makam-wali.svg",
      desc: "Foto kompleks pemakaman suci para wali dan sesepuh adat Bayan",
      locationLabel: "Beranda: Galeri Suasana & Jejak Sejarah (Foto 2: Makam Wali)",
      siteUrl: "/#lokasi",
    },
    {
      key: "kainpoleng",
      title: "Kain Poleng Sasak / Bayan",
      category: "Katalog Busana Adat",
      filename: "kainpoleng.jpg",
      folder: "public/media/photos/products/",
      fullPath: "d:\\BAYNEX\\public\\media\\photos\\products\\kainpoleng.jpg",
      folderPath: "d:\\BAYNEX\\public\\media\\photos\\products\\",
      src: "/api/media/custom/kainpoleng",
      fallback: "/media/photos/products/kainpoleng.svg",
      desc: "Kain adat motif kotak hitam-putih khas cagar budaya Bayan",
      locationLabel: "Beranda: Katalog Sewa Pakaian Adat",
      siteUrl: "/#pakaian-adat",
    },
    {
      key: "kainbatik",
      title: "Kain Batik Sasak Lombok",
      category: "Katalog Busana Adat",
      filename: "kainbatik.jpg",
      folder: "public/media/photos/products/",
      fullPath: "d:\\BAYNEX\\public\\media\\photos\\products\\kainbatik.jpg",
      folderPath: "d:\\BAYNEX\\public\\media\\photos\\products\\",
      src: "/api/media/custom/kainbatik",
      fallback: "/media/photos/products/kainbatik.svg",
      desc: "Kain batik tenun motif khas suku Sasak Lombok",
      locationLabel: "Beranda: Katalog Sewa Pakaian Adat",
      siteUrl: "/#pakaian-adat",
    },
    {
      key: "sapuk",
      title: "Sapuk (Ikat Kepala Pria)",
      category: "Katalog Busana Adat",
      filename: "sapuk.jpg",
      folder: "public/media/photos/products/",
      fullPath: "d:\\BAYNEX\\public\\media\\photos\\products\\sapuk.jpg",
      folderPath: "d:\\BAYNEX\\public\\media\\photos\\products\\",
      src: "/api/media/custom/sapuk",
      fallback: "/media/photos/products/sapukjong.svg",
      desc: "Ikat kepala adat pria suku Sasak",
      locationLabel: "Beranda: Katalog Busana Adat (Sapuk)",
      siteUrl: "/#busana-adat",
    },
    {
      key: "jong",
      title: "Jong (Penutup Kepala Wanita)",
      category: "Katalog Busana Adat",
      filename: "jong.jpg",
      folder: "public/media/photos/products/",
      fullPath: "d:\\BAYNEX\\public\\media\\photos\\products\\jong.jpg",
      folderPath: "d:\\BAYNEX\\public\\media\\photos\\products\\",
      src: "/api/media/custom/jong",
      fallback: "/media/photos/products/sapukjong.svg",
      desc: "Kain penutup kepala adat wanita suku Sasak",
      locationLabel: "Beranda: Katalog Busana Adat (Jong)",
      siteUrl: "/#busana-adat",
    },
  ];

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header Halaman */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-blue-600/10 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center border border-blue-200 dark:border-blue-800">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-light-on-surface dark:text-white dark:text-white font-heading">
                  Pengaturan Sistem &amp; Operasional
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400/20 text-amber-500 border border-amber-400/30 uppercase">
                  Super Admin
                </span>
              </div>
              <p className="text-xs sm:text-sm text-light-on-surface-variant dark:text-muted-text dark:text-light-on-surface-variant dark:text-muted-text">
                Konfigurasi jam operasional cagar budaya, tarif denda, dan koneksi Google Apps Script
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handlePingTest}
          disabled={pinging}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-light-surface-container-low dark:bg-card-surface dark:bg-slate-900 hover:bg-light-surface-container dark:bg-dark-emerald dark:hover:bg-slate-800 text-light-on-surface dark:text-white dark:text-slate-300 border border-light-outline-variant dark:border-dark-outline dark:border-slate-800 text-xs font-semibold shadow-xs transition-all"
        >
          <Server className={`w-3.5 h-3.5 ${pinging ? "animate-pulse text-blue-600" : "text-light-on-surface-variant dark:text-muted-text"}`} />
          <span>{pinging ? "Menguji Koneksi..." : "Uji Koneksi Backend"}</span>
        </button>
      </div>

      {/* Notifikasi Hasil Ping Test */}
      {pingResult && (
        <div
          className={`p-4 rounded-2xl border flex items-center justify-between text-xs font-medium animate-in fade-in duration-200 ${
            pingResult.status === "ONLINE"
              ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300"
              : "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Koneksi Google Apps Script Web App: <strong>{pingResult.status}</strong>{" "}
              {pingResult.latency && `(${pingResult.latency} ms)`} pada {pingResult.time} WITA.
            </span>
          </div>
          <button onClick={() => setPingResult(null)} className="text-light-on-surface-variant dark:text-muted-text hover:text-light-on-surface-variant dark:text-muted-text">
            ✕
          </button>
        </div>
      )}

      {saveSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center justify-between animate-in fade-in duration-200">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Pengaturan operasional berhasil disimpan ke database Google Spreadsheet!</span>
          </div>
          <button onClick={() => setSaveSuccess(false)} className="text-emerald-600 hover:text-emerald-800">
            ✕
          </button>
        </div>
      )}

      {saveError && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs font-semibold flex items-center justify-between animate-in fade-in duration-200">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{saveError}</span>
          </div>
          <button onClick={() => setSaveError(null)} className="text-rose-600 hover:text-rose-800">
            ✕
          </button>
        </div>
      )}

      {/* FORM PENGATURAN OPERASIONAL */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* 1. Jam Operasional & Landasan Adat */}
        <div className="bg-light-surface-container-low dark:bg-card-surface dark:bg-slate-900 rounded-3xl p-6 border border-light-outline-variant dark:border-dark-outline dark:border-slate-800 shadow-xs space-y-5">
          <div className="flex items-center gap-3 border-b border-light-outline-variant dark:border-dark-outline-variant dark:border-slate-800 pb-4">
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-light-on-surface dark:text-white dark:text-white font-heading">
                Jam Operasional &amp; Identitas Kawasan
              </h3>
              <p className="text-xs text-light-on-surface-variant dark:text-muted-text">
                Jadwal kunjungan resmi cagar budaya Masjid Kuno Bayan
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-light-on-surface dark:text-white dark:text-slate-300 mb-1">
                Jam Buka Kunjungan (WITA)
              </label>
              <input
                type="text"
                value={jamBuka}
                onChange={(e) => setJamBuka(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-light-surface-container dark:bg-dark-emerald dark:bg-slate-800 border border-light-outline-variant dark:border-dark-outline dark:border-slate-700 text-light-on-surface dark:text-white dark:text-white text-xs font-semibold focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label className="block font-semibold text-light-on-surface dark:text-white dark:text-slate-300 mb-1">
                Jam Tutup Kunjungan (WITA)
              </label>
              <input
                type="text"
                value={jamTutup}
                onChange={(e) => setJamTutup(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-light-surface-container dark:bg-dark-emerald dark:bg-slate-800 border border-light-outline-variant dark:border-dark-outline dark:border-slate-700 text-light-on-surface dark:text-white dark:text-white text-xs font-semibold focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-light-on-surface dark:text-white dark:text-slate-300 mb-1">
                Lokasi Situs Resmi
              </label>
              <div className="flex items-center gap-2 p-3 rounded-xl bg-light-surface-container dark:bg-dark-emerald dark:bg-slate-800/60 border border-light-outline-variant dark:border-dark-outline dark:border-slate-700 text-light-on-surface dark:text-white dark:text-slate-300 text-xs">
                <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Masjid Kuno Bayan, Desa Bayan, Kecamatan Bayan, Lombok Utara, NTB (Zona Waktu: Asia/Makassar - WITA, UTC+8)</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Denda & Kebijakan Perlindungan Pakaian Adat */}
        <div className="bg-light-surface-container-low dark:bg-card-surface dark:bg-slate-900 rounded-3xl p-6 border border-light-outline-variant dark:border-dark-outline dark:border-slate-800 shadow-xs space-y-5">
          <div className="flex items-center gap-3 border-b border-light-outline-variant dark:border-dark-outline-variant dark:border-slate-800 pb-4">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-light-on-surface dark:text-white dark:text-white font-heading">
                Tarif Denda Standar Perlindungan Inventaris
              </h3>
              <p className="text-xs text-light-on-surface-variant dark:text-muted-text">
                Kompensasi perbaikan dan penggantian kain adat rusak / hilang saat kunjungan
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-light-on-surface dark:text-white dark:text-slate-300 mb-1">
                Denda Standar Pakaian Adat Rusak (Rp)
              </label>
              <input
                type="number"
                value={dendaRusak}
                onChange={(e) => setDendaRusak(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl bg-light-surface-container dark:bg-dark-emerald dark:bg-slate-800 border border-light-outline-variant dark:border-dark-outline dark:border-slate-700 text-light-on-surface dark:text-white dark:text-white text-xs font-semibold focus:ring-2 focus:ring-blue-500/20"
              />
              <span className="text-[10px] text-light-on-surface-variant dark:text-muted-text mt-1 block">
                Biaya penjahitan ulang / pencucian khusus serat kain tenun
              </span>
            </div>

            <div>
              <label className="block font-semibold text-light-on-surface dark:text-white dark:text-slate-300 mb-1">
                Denda Standar Pakaian Adat Hilang (Rp)
              </label>
              <input
                type="number"
                value={dendaHilang}
                onChange={(e) => setDendaHilang(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl bg-light-surface-container dark:bg-dark-emerald dark:bg-slate-800 border border-light-outline-variant dark:border-dark-outline dark:border-slate-700 text-light-on-surface dark:text-white dark:text-white text-xs font-semibold focus:ring-2 focus:ring-blue-500/20"
              />
              <span className="text-[10px] text-light-on-surface-variant dark:text-muted-text mt-1 block">
                Biaya pengadaan kain tenun adat Sasak baru
              </span>
            </div>
          </div>
        </div>

        {/* 3. Metode Pembayaran QRIS DANA (Bayannesia & BUMDes Bayan) */}
        <div className="bg-light-surface-container-low dark:bg-card-surface dark:bg-slate-900 rounded-3xl p-6 border border-light-outline-variant dark:border-dark-outline dark:border-slate-800 shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant dark:border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <QrCode className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-light-on-surface dark:text-white dark:text-white font-heading">
                  Metode Pembayaran QRIS (Bayannesia &amp; BUMDes Bayan)
                </h3>
                <p className="text-xs text-light-on-surface-variant dark:text-muted-text">
                  Dukungan 2 merchant QRIS terpisah: Kain Poleng (Bayannesia) &amp; Kain Batik (BUMDes Bayan)
                </p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300">
              DUAL QRIS AKTIF
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Kartu 1: QRIS BAYANNESIA (Kain Poleng) */}
            <div className="p-5 bg-light-surface-container dark:bg-dark-emerald dark:bg-slate-800/70 rounded-2xl border border-light-outline-variant dark:border-dark-outline dark:border-slate-700 flex flex-col justify-between space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300">
                    Khusus Kain Poleng
                  </span>
                  <h4 className="font-bold text-sm text-light-on-surface dark:text-white dark:text-white mt-1">
                    Payment QRIS BAYANNESIA
                  </h4>
                  <p className="text-[11px] text-light-on-surface-variant dark:text-muted-text dark:text-light-on-surface-variant dark:text-muted-text">
                    Merchant resmi penerimaan sewa busana adat Kain Poleng (Bayannesia).
                  </p>
                </div>
              </div>

              <div className="p-3 bg-light-surface-container-low dark:bg-card-surface dark:bg-slate-900 rounded-xl border border-light-outline-variant dark:border-dark-outline dark:border-slate-700 text-center">
                <img
                  src={`/api/media/custom/qris-bayannesia${
                    mediaTimestamps["qris-bayannesia"]
                      ? `?t=${mediaTimestamps["qris-bayannesia"]}`
                      : ""
                  }`}
                  onError={(e) => {
                    const target = e.currentTarget;
                    target.src = "/media/qris/qris-bayannesia.png";
                  }}
                  alt="Preview QRIS BAYANNESIA"
                  className="w-36 h-auto max-h-48 mx-auto object-contain rounded-lg shadow-xs"
                />
                <code className="text-[10px] text-light-on-surface-variant dark:text-muted-text font-mono block mt-2">
                  public/media/qris/qris-bayannesia.png
                </code>
              </div>
            </div>

            {/* Kartu 2: QRIS BUMDES BAYAN (Kain Batik) */}
            <div className="p-5 bg-light-surface-container dark:bg-dark-emerald dark:bg-slate-800/70 rounded-2xl border border-light-outline-variant dark:border-dark-outline dark:border-slate-700 flex flex-col justify-between space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300">
                    Khusus Kain Batik
                  </span>
                  <h4 className="font-bold text-sm text-light-on-surface dark:text-white dark:text-white mt-1">
                    Payment QRIS BUMDES BAYAN
                  </h4>
                  <p className="text-[11px] text-light-on-surface-variant dark:text-muted-text dark:text-light-on-surface-variant dark:text-muted-text">
                    Merchant resmi penerimaan sewa busana adat Kain Batik (BUMDes Bayan).
                  </p>
                </div>
              </div>

              <div className="p-3 bg-light-surface-container-low dark:bg-card-surface dark:bg-slate-900 rounded-xl border border-light-outline-variant dark:border-dark-outline dark:border-slate-700 text-center">
                <img
                  src={`/api/media/custom/qris-bumdes${
                    mediaTimestamps["qris-bumdes"]
                      ? `?t=${mediaTimestamps["qris-bumdes"]}`
                      : ""
                  }`}
                  onError={(e) => {
                    const target = e.currentTarget;
                    target.src = "/media/qris/qris-bumdes.png";
                  }}
                  alt="Preview QRIS BUMDES BAYAN"
                  className="w-36 h-auto max-h-48 mx-auto object-contain rounded-lg shadow-xs"
                />
                <code className="text-[10px] text-light-on-surface-variant dark:text-muted-text font-mono block mt-2">
                  public/media/qris/qris-bumdes.png
                </code>
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-300 text-xs space-y-1">
            <span className="font-bold block">Cara Mengganti Barcode Masing-Masing QRIS:</span>
            <p className="text-[11px] text-blue-800 dark:text-blue-300 leading-relaxed">
              Anda dapat memperbarui barcode QRIS masing-masing kapan saja menggunakan tombol <strong>"Ganti Foto"</strong> pada bagian <strong>Pengelolaan Seluruh Foto &amp; Media Website</strong> di bawah, atau dengan menyalin file gambar ke folder <code>public/media/qris/</code> dengan nama <code>qris-bayannesia.png</code> dan <code>qris-bumdes.png</code>.
            </p>
          </div>
        </div>

        {/* 4. Pengelolaan Seluruh Foto & Media Website (Media Manager) */}
        <div className="bg-light-surface-container-low dark:bg-card-surface dark:bg-slate-900 rounded-3xl p-6 border border-light-outline-variant dark:border-dark-outline dark:border-slate-800 shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant dark:border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Camera className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-light-on-surface dark:text-white dark:text-white font-heading">
                  Pengelolaan Seluruh Foto &amp; Media Website
                </h3>
                <p className="text-xs text-light-on-surface-variant dark:text-muted-text">
                  Daftar seluruh foto website, lokasi folder, nama file, dan pratinjau yang sedang aktif
                </p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              Folder: public/media/
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/80 text-xs text-amber-900 dark:text-amber-300 space-y-2">
            <div className="flex items-center gap-2 font-bold text-amber-950 dark:text-amber-200">
              <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>Dua Cara Mudah Mengganti Foto di Website Bayan Visitor:</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1 text-[11px] leading-relaxed">
              <div className="p-2.5 rounded-xl bg-light-surface-container-low dark:bg-card-surface/70 dark:bg-slate-900/60 border border-amber-200/50 dark:border-amber-800/50">
                <span className="font-bold text-blue-700 dark:text-blue-400 block mb-0.5">
                  1. Cara Otomatis (Lewat Tombol Unggah):
                </span>
                Klik tombol <strong>"Ganti Foto"</strong> pada kartu foto di bawah. Pilih file gambar dari HP atau laptop Anda. Foto akan langsung tersimpan ke sistem dan berganti seketika di website!
              </div>
              <div className="p-2.5 rounded-xl bg-light-surface-container-low dark:bg-card-surface/70 dark:bg-slate-900/60 border border-amber-200/50 dark:border-amber-800/50">
                <span className="font-bold text-emerald-700 dark:text-emerald-400 block mb-0.5">
                  2. Cara Manual (Lewat Folder Komputer):
                </span>
                Klik tombol <strong>Salin Path Folder</strong>, buka File Explorer di komputer Anda, lalu salin foto Anda ke folder tersebut dengan nama file yang sesuai.
              </div>
            </div>
          </div>

          {/* Grid Pratinjau Foto Media */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {mediaItems.map((item) => {
              const isUploading = uploadingKey === item.key;
              const feedback = uploadFeedback?.key === item.key ? uploadFeedback : null;
              const isCopied = copiedKey === item.key;

              return (
                <div
                  key={item.key}
                  className={`p-4 rounded-2xl border transition-all duration-300 flex flex-col justify-between space-y-3.5 ${
                    item.featured
                      ? "bg-amber-50/30 dark:bg-amber-950/20 border-amber-400 dark:border-amber-500 shadow-md ring-2 ring-amber-400/30"
                      : "bg-light-surface-container dark:bg-dark-emerald dark:bg-slate-800/60 border-light-outline-variant dark:border-dark-outline dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600"
                  }`}
                >
                  <div className="space-y-3">
                    {/* Badge Khusus jika Featured */}
                    {item.featured && (
                      <div className="flex items-center justify-between pb-1">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500 text-slate-950 uppercase tracking-wider flex items-center gap-1 shadow-xs">
                          <Sparkles className="w-3 h-3" /> FOTO YANG DITANYAKAN
                        </span>
                        <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 font-heading">
                          Banner Jejak Peradaban
                        </span>
                      </div>
                    )}

                    {/* Preview Image */}
                    <div className="aspect-[16/10] rounded-xl overflow-hidden bg-slate-900 border border-light-outline-variant dark:border-dark-outline dark:border-slate-700 relative">
                      <img
                        src={`${item.src}${
                          mediaTimestamps[item.key]
                            ? `?t=${mediaTimestamps[item.key]}`
                            : ""
                        }`}
                        onError={(e) => {
                          e.currentTarget.src = item.fallback;
                        }}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-slate-950/85 backdrop-blur-xs text-[10px] font-bold text-white border border-white/10">
                        {item.category}
                      </span>
                      {isUploading && (
                        <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-xs flex flex-col items-center justify-center text-white text-xs font-semibold gap-2">
                          <Loader2 className="w-6 h-6 animate-spin text-amber-400" />
                          <span>Mengunggah foto baru...</span>
                        </div>
                      )}
                    </div>

                    <div>
                      <h4 className="font-bold text-xs sm:text-sm text-light-on-surface dark:text-white dark:text-white leading-tight">
                        {item.title}
                      </h4>
                      <p className="text-[11px] text-light-on-surface-variant dark:text-muted-text dark:text-light-on-surface-variant dark:text-muted-text mt-1 leading-snug">
                        {item.desc}
                      </p>
                    </div>

                    {/* Info Letak & Folder */}
                    <div className="p-2.5 rounded-xl bg-light-surface-container-low dark:bg-card-surface dark:bg-slate-900/80 border border-light-outline-variant dark:border-dark-outline/70 dark:border-slate-700/70 text-[10px] space-y-1.5">
                      <div>
                        <span className="text-light-on-surface-variant dark:text-muted-text block text-[9px] uppercase tracking-wider">
                          Letak Tampilan di Website:
                        </span>
                        <span className="font-semibold text-light-on-surface dark:text-white dark:text-slate-200 block">
                          {item.locationLabel}
                        </span>
                      </div>
                      <div className="pt-1 border-t border-light-outline-variant dark:border-dark-outline-variant dark:border-slate-800 flex items-center justify-between">
                        <span className="text-light-on-surface-variant dark:text-muted-text">File &amp; Folder:</span>
                        <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                          {item.filename}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Feedback Status Alert */}
                  {feedback && (
                    <div
                      className={`p-2.5 rounded-xl text-[11px] flex items-center gap-2 ${
                        feedback.success
                          ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200"
                          : "bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-200"
                      }`}
                    >
                      {feedback.success ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      )}
                      <span className="font-medium leading-tight">{feedback.message}</span>
                    </div>
                  )}

                  {/* Tombol Interaktif: Upload & Salin Path */}
                  <div className="pt-2 border-t border-light-outline-variant dark:border-dark-outline/70 dark:border-slate-700/70 space-y-2">
                    <div className="flex items-center gap-2">
                      {/* Label Input File sebagai Tombol Upload */}
                      <label
                        className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer ${
                          isUploading
                            ? "bg-slate-300 text-light-on-surface-variant dark:text-muted-text cursor-not-allowed"
                            : item.featured
                            ? "bg-amber-600 hover:bg-amber-700 text-white shadow-amber-600/20"
                            : "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/20"
                        }`}
                      >
                        {isUploading ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Mengunggah...</span>
                          </>
                        ) : (
                          <>
                            <Upload className="w-3.5 h-3.5" />
                            <span>Ganti Foto Ini</span>
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={isUploading}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              handleUploadMedia(item.key, file);
                            }
                            // Reset input agar dapat memilih berkas yang sama jika diulang
                            e.target.value = "";
                          }}
                        />
                      </label>

                      {/* Tombol Buka di Halaman Web */}
                      <a
                        href={item.siteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-xl bg-slate-200/80 dark:bg-slate-700 text-light-on-surface dark:text-white dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
                        title="Lihat Bagian Ini di Halaman Web"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>

                    {/* Tombol Salin Path Folder Laptop */}
                    <button
                      type="button"
                      onClick={() => copyToClipboard(item.fullPath, item.key)}
                      className="w-full flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-lg bg-light-surface-container dark:bg-dark-emerald dark:bg-slate-800 text-[10px] text-light-on-surface-variant dark:text-muted-text dark:text-light-on-surface-variant dark:text-muted-text hover:text-light-on-surface dark:text-white dark:hover:text-white transition-colors border border-light-outline-variant dark:border-dark-outline/60 dark:border-slate-700/60"
                      title="Salin path file lengkap di laptop"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span className="font-semibold text-emerald-600">Path Tersalin ke Clipboard!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span className="truncate">Salin Path Folder Laptop</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4A. Pengaturan Background Hero Utama (Video / Foto / YouTube) */}
        <div className="bg-light-surface-container-low dark:bg-card-surface rounded-3xl p-6 border border-light-outline-variant dark:border-dark-outline space-y-5">
          <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-light-primary-container dark:bg-forest-teal text-light-on-primary-container dark:text-mint-accent flex items-center justify-center">
                <Film className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-light-on-surface dark:text-white font-heading">
                  Background Utama Hero (Selamat Datang di Masjid Kuno Bayan)
                </h3>
                <p className="text-xs text-light-on-surface-variant dark:text-muted-text">
                  Atur video atau foto latar belakang penuh (full background) pada halaman depan website
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-light-on-surface dark:text-white mb-1.5">
                  URL Foto atau Video Utama Hero (HTTPS / /videos/...)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={heroMediaUrl}
                    onChange={(e) => setHeroMediaUrl(e.target.value)}
                    placeholder="/videos/hero.mp4"
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline text-xs font-mono text-light-on-surface dark:text-white focus:outline-none focus:border-mint-accent"
                  />
                  <button
                    type="button"
                    onClick={() => setHeroMediaUrl(DEFAULT_HERO_MEDIA_URL)}
                    className="px-3.5 py-2.5 rounded-xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline text-xs font-semibold text-light-on-surface dark:text-white hover:border-mint-accent transition-colors shrink-0"
                  >
                    Reset Default
                  </button>
                </div>
                <p className="text-[11px] text-light-on-surface-variant dark:text-muted-text mt-1.5 leading-relaxed">
                  Mendukung foto (HTTPS/Google Drive <code className="px-1 py-0.5 rounded bg-light-surface-container dark:bg-dark-emerald">/file/d/...</code>), video loop otomatis (<code className="px-1 py-0.5 rounded bg-light-surface-container dark:bg-dark-emerald">.mp4</code>/<code className="px-1 py-0.5 rounded bg-light-surface-container dark:bg-dark-emerald">.webm</code> atau <code className="px-1 py-0.5 rounded bg-light-surface-container dark:bg-dark-emerald">/videos/hero.mp4</code>), dan link YouTube.
                </p>
              </div>
            </div>

            <div className="lg:col-span-5">
              <span className="block text-xs font-semibold text-light-on-surface dark:text-white mb-1.5">
                Pratinjau Background Hero
              </span>
              {(() => {
                const parsedHero = parseHeroMediaUrl(heroMediaUrl);
                return (
                  <div className="relative rounded-2xl overflow-hidden border border-light-outline-variant dark:border-dark-outline h-44 bg-deep-teal">
                    {parsedHero.type === "video" ? (
                      <video
                        key={parsedHero.src}
                        src={parsedHero.src}
                        autoPlay
                        muted
                        loop
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    ) : parsedHero.type === "youtube" ? (
                      <iframe
                        title="Pratinjau Video Hero YouTube"
                        src={parsedHero.src}
                        className="w-full h-full border-0 pointer-events-none"
                        allow="autoplay; encrypted-media"
                      />
                    ) : (
                      <img
                        src={parsedHero.src}
                        onError={(e) => {
                          e.currentTarget.src = "/media/photos/heritage/hero-bayan.svg";
                        }}
                        alt="Pratinjau Background Hero"
                        className="w-full h-full object-cover"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-deep-teal/85 via-deep-teal/40 to-transparent pointer-events-none flex items-end p-3">
                      <span className="text-[11px] font-semibold text-white">
                        Selamat Datang di <span className="text-mint-accent">Masjid Kuno Bayan</span>
                      </span>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>

        {/* 4B. Pengaturan Lokasi, Alamat, Kontak & Peta Google Maps */}
        <div className="bg-light-surface-container-low dark:bg-card-surface rounded-3xl p-6 border border-light-outline-variant dark:border-dark-outline space-y-5">
          <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-light-primary-container dark:bg-forest-teal text-light-on-primary-container dark:text-mint-accent flex items-center justify-center">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-light-on-surface dark:text-white font-heading">
                  Pengaturan Lokasi, Kontak &amp; Google Maps
                </h3>
                <p className="text-xs text-light-on-surface-variant dark:text-muted-text">
                  Ubah alamat situs, informasi kontak pengelola, koordinat, dan link Embed Google Maps untuk halaman Lokasi publik
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-light-on-surface dark:text-white mb-1.5">
                Alamat Lengkap Situs *
              </label>
              <textarea
                rows={2}
                value={alamatSitus}
                onChange={(e) => setAlamatSitus(e.target.value)}
                placeholder="Desa Bayan, Kecamatan Bayan, Kabupaten Lombok Utara, NTB 83354"
                className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline text-xs text-light-on-surface dark:text-white focus:outline-none focus:border-mint-accent"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-light-on-surface dark:text-white mb-1.5">
                Email Pengelola / Kontak
              </label>
              <input
                type="email"
                value={kontakEmail}
                onChange={(e) => setKontakEmail(e.target.value)}
                placeholder="pengelola@masjidkunobayan.id"
                className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline text-xs text-light-on-surface dark:text-white focus:outline-none focus:border-mint-accent"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-light-on-surface dark:text-white mb-1.5">
                Nomor Telepon / WhatsApp
              </label>
              <input
                type="text"
                value={kontakTelepon}
                onChange={(e) => setKontakTelepon(e.target.value)}
                placeholder="+62 812-3456-7890"
                className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline text-xs text-light-on-surface dark:text-white focus:outline-none focus:border-mint-accent"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-light-on-surface dark:text-white mb-1.5">
                Informasi Kontak Tambahan / Media Sosial
              </label>
              <input
                type="text"
                value={kontakInfoTambahan}
                onChange={(e) => setKontakInfoTambahan(e.target.value)}
                placeholder="Instagram: @masjidkunobayan | Layanan Informasi Pemandu Adat"
                className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline text-xs text-light-on-surface dark:text-white focus:outline-none focus:border-mint-accent"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pt-2 border-t border-light-outline-variant/60 dark:border-dark-outline/60">
            <div className="lg:col-span-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-light-on-surface dark:text-white mb-1.5">
                  Koordinat Peta (Latitude, Longitude)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={mapsKoordinat}
                    onChange={(e) => setMapsKoordinat(e.target.value)}
                    placeholder="-8.2219, 116.4258"
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline text-xs font-mono text-light-on-surface dark:text-white focus:outline-none focus:border-mint-accent"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoordinatesToEmbed}
                    className="px-4 py-2.5 rounded-xl bg-light-secondary dark:bg-mint-accent text-white dark:text-dark-on-primary text-xs font-semibold hover:opacity-90 flex items-center gap-1.5 shrink-0"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Terapkan Koordinat</span>
                  </button>
                </div>
                <p className="text-[11px] text-light-on-surface-variant dark:text-muted-text mt-1">
                  Klik &quot;Terapkan Koordinat&quot; untuk memperbarui URL Embed Google Maps otomatis, lalu klik Simpan Pengaturan di bawah.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-light-on-surface dark:text-white mb-1.5">
                  URL Embed Google Maps / Kode &lt;iframe&gt;
                </label>
                <textarea
                  rows={3}
                  value={mapsEmbedUrl}
                  onChange={(e) => setMapsEmbedUrl(extractMapsEmbedUrl(e.target.value))}
                  placeholder="https://www.google.com/maps/embed?pb=... atau tempel kode <iframe> Google Maps"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline text-xs font-mono text-light-on-surface dark:text-white focus:outline-none focus:border-mint-accent"
                />
              </div>
            </div>

            <div className="lg:col-span-6">
              <span className="block text-xs font-semibold text-light-on-surface dark:text-white mb-1.5">
                Pratinjau Live Google Maps
              </span>
              <div className="rounded-2xl overflow-hidden border border-light-outline-variant dark:border-dark-outline h-52 bg-light-surface-container dark:bg-dark-emerald">
                <iframe
                  title="Pratinjau Google Maps Masjid Kuno Bayan"
                  src={mapsEmbedUrl || DEFAULT_MAPS_EMBED}
                  className="w-full h-full border-0"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>

        {/* 4C. Manajemen Galeri Foto Masjid Kuno Bayan */}
        <div className="bg-light-surface-container-low dark:bg-card-surface rounded-3xl p-6 border border-light-outline-variant dark:border-dark-outline space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant dark:border-dark-outline-variant pb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-soft-gold/20 text-light-tertiary dark:text-soft-gold flex items-center justify-center">
                <ImageIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-light-on-surface dark:text-white font-heading">
                  Manajemen Galeri Foto (Masjid Kuno Bayan)
                </h3>
                <p className="text-xs text-light-on-surface-variant dark:text-muted-text">
                  Tambahkan foto dokumentasi baru ke halaman Galeri publik menggunakan URL HTTPS atau link Google Drive
                </p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-mono font-semibold bg-light-primary-container dark:bg-forest-teal text-light-on-primary-container dark:text-mint-accent">
              {galleryPhotos.length} Foto Kustom
            </span>
          </div>

          {galleryFeedback && (
            <div
              className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
                galleryFeedback.success
                  ? "bg-emerald-accent/15 border-emerald-accent/40 text-light-secondary dark:text-mint-accent"
                  : "bg-error/10 border-error/30 text-error"
              }`}
            >
              {galleryFeedback.success ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span className="font-medium">{galleryFeedback.message}</span>
            </div>
          )}

          {/* Form Tambah Foto Galeri */}
          <div className="p-5 rounded-2xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-light-on-surface dark:text-white mb-1.5">
                  Judul Foto *
                </label>
                <input
                  type="text"
                  value={newPhotoTitle}
                  onChange={(e) => setNewPhotoTitle(e.target.value)}
                  placeholder="Contoh: Upacara Maulid Adat Bayan"
                  disabled={savingGallery}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline text-xs text-light-on-surface dark:text-white focus:outline-none focus:border-mint-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-light-on-surface dark:text-white mb-1.5">
                  URL Gambar (HTTPS) *
                </label>
                <input
                  type="url"
                  value={newPhotoUrl}
                  onChange={(e) => setNewPhotoUrl(e.target.value)}
                  placeholder="https://... (link Google Drive otomatis dikonversi)"
                  disabled={savingGallery}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline text-xs font-mono text-light-on-surface dark:text-white focus:outline-none focus:border-mint-accent"
                />
                {newPhotoUrl.includes("drive.google.com") && (
                  <p className="text-[11px] text-light-secondary dark:text-mint-accent mt-1">
                    ✓ Link Google Drive terdeteksi — akan dikonversi otomatis ke link gambar langsung.
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-light-on-surface dark:text-white mb-1.5">
                Deskripsi Singkat tentang gambar tersebut
              </label>
              <textarea
                rows={2}
                value={newPhotoDesc}
                onChange={(e) => setNewPhotoDesc(e.target.value)}
                placeholder="Deskripsi singkat mengenai foto galeri ini..."
                disabled={savingGallery}
                className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline text-xs text-light-on-surface dark:text-white focus:outline-none focus:border-mint-accent"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleAddGalleryPhoto}
                disabled={savingGallery}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-light-secondary dark:bg-mint-accent text-white dark:text-dark-on-primary text-xs font-heading font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {savingGallery ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
                <span>Tambah</span>
              </button>
            </div>
          </div>

          {/* Daftar Foto Galeri Kustom */}
          {galleryPhotos.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {galleryPhotos.map((photo) => (
                <div
                  key={photo.id}
                  className="rounded-2xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="h-40 bg-deep-teal overflow-hidden">
                      <img
                        src={photo.url}
                        alt={photo.judul}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4 space-y-1">
                      <h4 className="font-heading text-sm font-bold text-light-on-surface dark:text-white">
                        {photo.judul}
                      </h4>
                      <p className="text-xs text-light-on-surface-variant dark:text-muted-text line-clamp-2">
                        {photo.deskripsi}
                      </p>
                    </div>
                  </div>
                  <div className="px-4 py-2.5 border-t border-light-outline-variant dark:border-dark-outline flex items-center justify-between">
                    <span className="font-mono text-[10px] text-light-on-surface-variant dark:text-muted-text truncate max-w-[160px]">
                      {photo.url}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteGalleryPhoto(photo.id)}
                      disabled={savingGallery}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-error/10 text-error hover:bg-error hover:text-white text-[11px] font-semibold transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 5. Status Database Google Spreadsheet (11 Sheet) */}
        <div className="bg-light-surface-container-low dark:bg-card-surface dark:bg-slate-900 rounded-3xl p-6 border border-light-outline-variant dark:border-dark-outline dark:border-slate-800 shadow-xs space-y-5">
          <div className="flex items-center gap-3 border-b border-light-outline-variant dark:border-dark-outline-variant dark:border-slate-800 pb-4">
            <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-light-on-surface dark:text-white dark:text-white font-heading">
                Integrasi 11 Sheet Relasional Google Spreadsheet
              </h3>
              <p className="text-xs text-light-on-surface-variant dark:text-muted-text">
                Penyimpanan data cloud transparan yang dimiliki mutlak oleh pengelola adat Bayan
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
            {relasionalSheets.map((sheet) => (
              <div
                key={sheet.name}
                className="p-3 rounded-2xl bg-light-surface-container dark:bg-dark-emerald dark:bg-slate-800/60 border border-light-outline-variant dark:border-dark-outline/70 dark:border-slate-800 flex items-start gap-2.5"
              >
                <div className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                <div>
                  <span className="font-mono font-bold text-light-on-surface dark:text-white dark:text-white block">
                    {sheet.name}
                  </span>
                  <span className="text-[11px] text-light-on-surface-variant dark:text-muted-text dark:text-light-on-surface-variant dark:text-muted-text leading-tight block mt-0.5">
                    {sheet.desc}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tombol Simpan */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={savingSettings}
            className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-xs shadow-lg transition-all transform ${
              savingSettings
                ? "bg-slate-400 dark:bg-slate-700 text-white cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/30 hover:-translate-y-0.5 cursor-pointer"
            }`}
          >
            {savingSettings ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Menyimpan ke Database...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Simpan Perubahan Pengaturan</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
