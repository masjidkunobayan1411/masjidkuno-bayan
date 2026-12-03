"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Clock,
  MapPin,
  ArrowRight,
  ArrowLeft,
  Menu,
  X,
  Shirt,
  ChevronDown,
  QrCode,
  Landmark,
  Star,
  Verified,
  VolumeX,
  Camera,
  Leaf,
  Hand,
  Footprints,
  Navigation,
  HelpCircle,
  MessageSquarePlus,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Mail,
  Phone,
  Info,
} from "lucide-react";
import { translations, Language } from "@/lib/i18n";
import {
  DEFAULT_HERO_MEDIA_URL,
  DEFAULT_SITE_CONTACT,
  parseHeroMediaUrl,
} from "@/lib/site-defaults";
import ThemeToggle from "@/components/ThemeToggle";
import { SmoothScroll, AnimatedHeading, MotionCard } from "@/components/Animations";

interface ReviewItem {
  id: string;
  nama: string;
  asal: string;
  rating: number;
  tanggal: string;
  komentar: string;
}

interface CustomGalleryPhoto {
  id: string;
  judul: string;
  url: string;
  deskripsi: string;
  dibuat_pada?: string;
}

const DEFAULT_MAPS_EMBED =
  "https://www.google.com/maps?q=Masjid+Kuno+Bayan+Beleq,+Desa+Bayan,+Lombok+Utara,+NTB&output=embed";

export default function HomePage() {
  const [lang, setLang] = useState<Language>("ID");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<string>("#beranda");
  const [activeFaq, setActiveFaq] = useState<number | null>(0);

  // Dynamic Site Content (Hero Media, Maps, Alamat, Kontak, Galeri Kustom, Ulasan dari Database)
  const [heroMediaUrl, setHeroMediaUrl] = useState<string>(DEFAULT_HERO_MEDIA_URL);
  const [mapsEmbedUrl, setMapsEmbedUrl] = useState<string>(DEFAULT_MAPS_EMBED);
  const [mapsKoordinat, setMapsKoordinat] = useState<string>("-8.2219, 116.4258");
  const [jamOperasional, setJamOperasional] = useState<string>("08:00 – 17:00 WITA");
  const [alamatSitus, setAlamatSitus] = useState<string>(DEFAULT_SITE_CONTACT.alamat_situs);
  const [kontakEmail, setKontakEmail] = useState<string>(DEFAULT_SITE_CONTACT.kontak_email);
  const [kontakTelepon, setKontakTelepon] = useState<string>(DEFAULT_SITE_CONTACT.kontak_telepon);
  const [kontakInfoTambahan, setKontakInfoTambahan] = useState<string>(
    DEFAULT_SITE_CONTACT.kontak_info_tambahan
  );
  const [customGallery, setCustomGallery] = useState<CustomGalleryPhoto[]>([]);
  const [reviewsList, setReviewsList] = useState<ReviewItem[]>([]);
  const [showAllReviews, setShowAllReviews] = useState(false);

  // Interactive Review Form State
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [revNama, setRevNama] = useState("");
  const [revAsal, setRevAsal] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revHoverRating, setRevHoverRating] = useState(0);
  const [revKomentar, setRevKomentar] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewFeedback, setReviewFeedback] = useState<{
    message: string;
    success: boolean;
  } | null>(null);

  useEffect(() => {
    const savedLang = localStorage.getItem("bayan_lang") as Language;
    if (savedLang === "ID" || savedLang === "EN") {
      setLang(savedLang);
    }

    // Sinkronisasi hash URL jika pengunjung datang ke /#galeri, /#sejarah, dll.
    if (typeof window !== "undefined" && window.location.hash) {
      const validHashes = [
        "#beranda",
        "#busana-adat",
        "#sejarah",
        "#tata-tertib",
        "#galeri",
        "#ulasan",
        "#lokasi",
        "#faq",
      ];
      if (validHashes.includes(window.location.hash)) {
        setActiveNav(window.location.hash);
      }
    }

    // Muat konten publik dinamis (Maps, Galeri Kustom, Ulasan)
    fetch("/api/public/site-content", { cache: "no-store" })
      .then((res) => res.json())
      .then((json) => {
        if (json.success && json.data) {
          if (json.data.hero_media_url) setHeroMediaUrl(json.data.hero_media_url);
          if (json.data.maps_embed_url) setMapsEmbedUrl(json.data.maps_embed_url);
          if (json.data.maps_koordinat) setMapsKoordinat(json.data.maps_koordinat);
          if (json.data.jam_operasional) setJamOperasional(json.data.jam_operasional);
          if (json.data.alamat_situs) setAlamatSitus(json.data.alamat_situs);
          if (json.data.kontak_email) setKontakEmail(json.data.kontak_email);
          if (json.data.kontak_telepon) setKontakTelepon(json.data.kontak_telepon);
          if (json.data.kontak_info_tambahan !== undefined) {
            setKontakInfoTambahan(json.data.kontak_info_tambahan);
          }
          if (Array.isArray(json.data.gallery_photos)) setCustomGallery(json.data.gallery_photos);
          if (Array.isArray(json.data.reviews)) {
            setReviewsList(json.data.reviews);
          }
        }
      })
      .catch(() => {
        // Fallback default tetap tampil
      });
  }, []);

  const handleLangChange = (newLang: Language) => {
    setLang(newLang);
    localStorage.setItem("bayan_lang", newLang);
  };

  const navigateToSection = (sectionId: string) => {
    setActiveNav(sectionId);
    setMobileMenuOpen(false);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", sectionId === "#beranda" ? "/" : sectionId);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewFeedback(null);

    if (revNama.trim().length < 2) {
      setReviewFeedback({
        message:
          lang === "ID"
            ? "Mohon isi nama Anda minimal 2 karakter."
            : "Please enter your name (at least 2 characters).",
        success: false,
      });
      return;
    }
    if (revKomentar.trim().length < 5) {
      setReviewFeedback({
        message:
          lang === "ID"
            ? "Mohon tuliskan pengalaman kunjungan minimal 5 karakter."
            : "Please write your visit experience (at least 5 characters).",
        success: false,
      });
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await fetch("/api/public/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: revNama.trim(),
          asal: revAsal.trim() || "Pengunjung",
          rating: revRating,
          komentar: revKomentar.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Gagal mengirim ulasan.");
      }

      if (Array.isArray(json.data?.reviews)) {
        setReviewsList(json.data.reviews);
      }
      setReviewFeedback({
        message:
          lang === "ID"
            ? "Terima kasih! Ulasan Anda telah tersimpan dan ditampilkan."
            : "Thank you! Your review has been saved and published.",
        success: true,
      });
      setRevNama("");
      setRevAsal("");
      setRevRating(5);
      setRevKomentar("");
      setTimeout(() => {
        setShowReviewForm(false);
        setReviewFeedback(null);
      }, 2500);
    } catch (err: any) {
      setReviewFeedback({
        message:
          err.message ||
          (lang === "ID"
            ? "Terjadi kesalahan saat menyimpan ulasan."
            : "An error occurred while saving your review."),
        success: false,
      });
    } finally {
      setSubmittingReview(false);
    }
  };

  const t = translations[lang];

  const navItems = [
    { label: lang === "ID" ? "Beranda" : "Home", href: "#beranda" },
    { label: lang === "ID" ? "Busana Adat" : "Attire", href: "#busana-adat" },
    { label: lang === "ID" ? "Sejarah" : "History", href: "#sejarah" },
    { label: lang === "ID" ? "Tata Tertib" : "Rules", href: "#tata-tertib" },
    { label: lang === "ID" ? "Galeri" : "Gallery", href: "#galeri" },
    { label: lang === "ID" ? "Ulasan" : "Reviews", href: "#ulasan" },
    { label: lang === "ID" ? "Lokasi" : "Location", href: "#lokasi" },
    { label: "FAQ", href: "#faq" },
  ];

  const attireItems = [
    {
      title: t.attire.item1Title,
      desc: t.attire.item1Desc,
      image: "/media/photos/products/kainpoleng.jpg",
      fallback: "/media/photos/products/kainpoleng.jpg",
      badge: lang === "ID" ? "TERSEDIA" : "AVAILABLE",
      meta: "QRIS Bayannesia",
      price: t.attire.item1Price,
    },
    {
      title: t.attire.item2Title,
      desc: t.attire.item2Desc,
      image: "/media/photos/products/kainbatik.jpg",
      fallback: "/media/photos/products/kainbatik.jpg",
      badge: lang === "ID" ? "TERSEDIA" : "AVAILABLE",
      meta: "QRIS BUMDes",
      price: t.attire.item2Price,
    },
    {
      title: "Sapuk",
      desc: t.attire.item3Desc,
      image: "/api/media/custom/sapuk",
      fallback: "/media/photos/products/sapuk.jpg",
      badge: lang === "ID" ? "TERSEDIA" : "AVAILABLE",
      meta: lang === "ID" ? "Atribut Pria" : "Men's Attire",
      price: t.attire.item3Price,
    },
    {
      title: "Jong",
      desc: (t.attire as any).item3Desc1 || t.attire.item3Desc,
      image: "/api/media/custom/jong",
      fallback: "/media/photos/products/jong.jpg",
      badge: lang === "ID" ? "TERSEDIA" : "AVAILABLE",
      meta: lang === "ID" ? "Kelengkapan Adat" : "Traditional Wear",
      price: t.attire.item3Price,
    },
  ];

  const rulesList = [
    { num: "01", title: t.rules.rule1Title, desc: t.rules.rule1Desc, icon: Shirt },
    { num: "02", title: t.rules.rule2Title, desc: t.rules.rule2Desc, icon: VolumeX },
    { num: "03", title: t.rules.rule3Title, desc: t.rules.rule3Desc, icon: Leaf },
    { num: "04", title: t.rules.rule4Title, desc: t.rules.rule4Desc, icon: Footprints },
    { num: "05", title: t.rules.rule5Title, desc: t.rules.rule5Desc, icon: Camera },
    { num: "06", title: t.rules.rule6Title, desc: t.rules.rule6Desc, icon: Hand },
  ];

  const faqs = [
    {
      q:
        lang === "ID"
          ? "Mengapa pengunjung wajib mengenakan kain adat untuk masuk ke area masjid?"
          : "Why are visitors required to wear traditional attire when entering the mosque sanctuary?",
      a:
        lang === "ID"
          ? "Masjid Kuno Bayan adalah situs cagar budaya sakral bernilai religius dan spiritual tinggi. Sesuai hukum adat Bayan, pemakaian kain adat (Kain Poleng bagi pria, kain sarung dan sabuk bagi wanita) merupakan tanda penghormatan kesucian tempat ibadah."
          : "Masjid Kuno Bayan is a sacred cultural heritage sanctuary. Wearing traditional Sasak attire (Kain Poleng for men, Batik sarong and sash for women) shows respect for the sanctity of the site.",
    },
    {
      q:
        lang === "ID"
          ? "Berapa tarif sewa pakaian adat dan apa saja fasilitas yang didapatkan?"
          : "What are the rental rates for traditional attire and what is included?",
      a:
        lang === "ID"
          ? "Tarif sewa busana adat sangat terjangkau: Kain Poleng Sasak Rp 20.000 dan Kain Batik Sasak Rp 10.000 per kunjungan (termasuk ikat kepala Sapuk dan Jong/Sabuk). Seluruh pakaian bersih, terawat, dan dipasangkan langsung oleh petugas di lokasi."
          : "Rental rates are very affordable: Sasak Poleng Cloth is IDR 20,000 and Batik Cloth is IDR 10,000 per visit (including Sapuk and Jong). All garments are clean and fitted by our staff.",
    },
    {
      q:
        lang === "ID"
          ? "Apakah pengunjung wanita yang sedang berhalangan (haid) diperbolehkan masuk?"
          : "Are female visitors who are menstruating allowed to enter the inner sanctuary?",
      a:
        lang === "ID"
          ? "Sesuai pantangan adat cagar budaya yang berlaku sejak abad ke-16, wanita yang sedang haid/nifas tidak diperkenankan memasuki pelataran inti masjid. Namun, pengunjung tetap dapat menikmati keindahan kawasan luar situs."
          : "In accordance with 16th-century customary traditions, women who are menstruating are not permitted inside the inner sacred courtyard, though they may explore the outer cultural grounds.",
    },
    {
      q:
        lang === "ID"
          ? "Apakah bisa mendaftar langsung di lokasi jika belum mendaftar online?"
          : "Can visitors register on-site if they haven't registered online?",
      a:
        lang === "ID"
          ? "Bisa. Anda dapat mendaftar langsung melalui smartphone Anda di lokasi atau dibantu petugas di pos pintu masuk."
          : "Yes. You can register directly via your smartphone upon arrival or with assistance from our entrance desk staff.",
    },
    {
      q:
        lang === "ID"
          ? "Bagaimana jam operasional kunjungan Masjid Kuno Bayan?"
          : "What are the visiting hours for Masjid Kuno Bayan?",
      a:
        lang === "ID"
          ? `Kawasan Cagar Budaya Masjid Kuno Bayan dibuka setiap hari pukul ${jamOperasional}.`
          : `Masjid Kuno Bayan Heritage Site is open daily from ${jamOperasional}.`,
    },
  ];

  // Kalkulasi Rata-rata Rating Ulasan
  const averageRating =
    reviewsList.length > 0
      ? (reviewsList.reduce((acc, r) => acc + Number(r.rating || 5), 0) / reviewsList.length).toFixed(1)
      : "0.0";

  const visibleReviews = showAllReviews ? reviewsList : reviewsList.slice(0, 3);

  const showAll = activeNav === "#beranda";
  const parsedHeroMedia = parseHeroMediaUrl(heroMediaUrl);

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-light-surface dark:bg-deep-teal text-light-on-surface dark:text-white flex flex-col font-body transition-colors duration-150">
      <SmoothScroll triggerKey={`${activeNav}-${lang}`} />
      {/* Sticky Top Navigation */}
      <header className="sticky top-0 z-40 bg-light-surface/95 dark:bg-deep-teal/95 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Brand Identity */}
          <button
            type="button"
            onClick={() => navigateToSection("#beranda")}
            className="flex items-center gap-3 shrink-0 group text-left"
          >
            <img
              src="/media/logo/logo.png"
              alt="Logo Bayan Visitor"
              className="w-10 h-10 object-contain shrink-0 invert dark:invert-0 group-hover:scale-105 transition-transform"
            />
            <div className="flex flex-col">
              <span className="font-heading font-bold text-base text-light-on-surface dark:text-white tracking-tight leading-none">
                BAYAN VISITOR
              </span>
              <span className="text-[11px] font-mono text-light-secondary dark:text-soft-gold uppercase tracking-wider mt-1">
                BAYNEX
              </span>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav aria-label="Navigasi utama" className="hidden xl:flex items-center gap-5">
            {navItems.map((item) => {
              const isActive = activeNav === item.href;
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => navigateToSection(item.href)}
                  className={`text-sm font-medium transition-colors whitespace-nowrap pb-1 border-b-2 cursor-pointer ${
                    isActive
                      ? "text-light-secondary dark:text-mint-accent border-light-secondary dark:border-mint-accent font-semibold"
                      : "text-light-on-surface-variant dark:text-muted-text border-transparent hover:text-light-on-surface dark:hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Utility & Action Controls */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => handleLangChange(lang === "ID" ? "EN" : "ID")}
              className="hidden sm:inline-flex items-center px-3 py-2 rounded-full bg-light-surface-container dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline text-light-on-surface dark:text-white font-mono text-xs hover:bg-light-surface-container-high dark:hover:bg-forest-teal transition-colors"
              aria-label="Ubah bahasa ID atau EN"
            >
              {lang === "ID" ? "ID / EN" : "EN / ID"}
            </button>

            <ThemeToggle />

            <Link
              href="/login"
              className="hidden md:inline-flex items-center justify-center px-4 py-2.5 rounded-full bg-light-surface-container dark:bg-card-surface text-light-on-surface dark:text-white border border-light-outline-variant dark:border-dark-outline font-heading text-xs font-semibold hover:bg-light-surface-container-high dark:hover:bg-forest-teal transition-colors whitespace-nowrap"
            >
              {t.nav.adminLogin}
            </Link>

            <Link
              href="/registrasi"
              className="hidden sm:inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-full bg-light-secondary dark:bg-mint-accent text-white dark:text-dark-on-primary font-heading text-xs sm:text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <span>{t.nav.register}</span>
              <ArrowRight className="w-4 h-4 hidden sm:block" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-2.5 rounded-full bg-light-surface-container dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline text-light-on-surface dark:text-white"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="xl:hidden bg-light-surface-container-low dark:bg-dark-emerald border-b border-light-outline-variant dark:border-dark-outline px-4 py-4 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              {navItems.map((item) => (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => navigateToSection(item.href)}
                  className={`px-3 py-2 rounded-xl text-sm font-medium text-left transition-colors ${
                    activeNav === item.href
                      ? "bg-light-secondary dark:bg-mint-accent text-white dark:text-dark-on-primary font-semibold"
                      : "bg-light-surface-container dark:bg-card-surface text-light-on-surface dark:text-white"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="pt-2 flex items-center justify-between gap-2 border-t border-light-outline-variant dark:border-dark-outline">
              <button
                type="button"
                onClick={() => handleLangChange(lang === "ID" ? "EN" : "ID")}
                className="px-3 py-2 rounded-xl bg-light-surface-container dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline font-mono text-xs"
              >
                {lang === "ID" ? "Bahasa" : "Language"}: {lang}
              </button>
              <Link
                href="/login"
                className="px-4 py-2 rounded-xl bg-light-surface-container dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline text-xs font-semibold"
              >
                {t.nav.adminLogin}
              </Link>
            </div>
            <Link
              href="/registrasi"
              className="sm:hidden w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-light-secondary dark:bg-mint-accent text-white dark:text-dark-on-primary font-heading text-xs font-semibold"
            >
              <span>{t.nav.register}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </header>

      {/* FULL-WIDTH HERO SECTION DENGAN BACKGROUND VIDEO / FOTO / YOUTUBE (Hanya di Beranda) */}
      {showAll && (
        <section
          id="beranda"
          className="relative w-full overflow-hidden bg-deep-teal min-h-[560px] lg:min-h-[640px] flex items-center border-b border-dark-outline"
        >
          {/* Layer Media Background Penuh */}
          <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
            {parsedHeroMedia.type === "video" ? (
              <video
                key={parsedHeroMedia.src}
                src={parsedHeroMedia.src}
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                onEnded={(e) => {
                  e.currentTarget.currentTime = 0;
                  e.currentTarget.play().catch(() => {});
                }}
                className="w-full h-full object-cover"
              />
            ) : parsedHeroMedia.type === "youtube" ? (
              <iframe
                title="Video Latar Masjid Kuno Bayan"
                src={parsedHeroMedia.src}
                className="w-full h-full scale-[1.35] border-0 pointer-events-none"
                allow="autoplay; encrypted-media; picture-in-picture"
              />
            ) : (
              <img
                src={parsedHeroMedia.src}
                onError={(e) => {
                  e.currentTarget.src = "/media/photos/heritage/hero-bayan.jpg";
                }}
                alt="Masjid Kuno Bayan Beleq di Desa Bayan, Kabupaten Lombok Utara"
                className="w-full h-full object-cover"
              />
            )}
            {/* Overlay Gradient agar teks tetap kontras & terbaca jelas */}
            <div className="absolute inset-0 bg-gradient-to-r from-deep-teal/90 via-deep-teal/75 to-deep-teal/45" />
            <div className="absolute inset-0 bg-gradient-to-t from-deep-teal/95 via-transparent to-deep-teal/40" />
          </div>

          {/* Konten Utama Hero di atas Full Background Video */}
          <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20">
            <div className="flex flex-col gap-8">
              {/* Teks Selamat Datang, CTA & 3 Kartu Fitur */}
              <div className="max-w-3xl flex flex-col gap-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-soft-gold text-on-warning text-xs font-semibold shadow-sm">
                    <Verified className="w-3.5 h-3.5" />
                    <span>{t.hero.badge}</span>
                  </span>
                </div>

                {/* Judul Terpisah 2 Baris dengan Animasi GSAP Per Kata */}
                <AnimatedHeading
                  as="h1"
                  immediate
                  text={t.hero.title}
                  highlightText={t.hero.titleHighlight}
                  className="font-display text-3xl sm:text-4xl lg:text-[50px] font-extrabold leading-tight tracking-tight text-white drop-shadow-sm"
                  highlightClassName="text-mint-accent"
                />

                <p className="text-base text-white/90 leading-relaxed max-w-xl">
                  {t.hero.subtitle}
                </p>

                {/* Primary & Secondary CTA */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href="/registrasi"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-mint-accent text-dark-on-primary font-heading text-sm font-semibold hover:opacity-90 transition-opacity shadow-lg"
                  >
                    <QrCode className="w-4 h-4" />
                    <span>{t.hero.registerCta}</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => navigateToSection("#galeri")}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-deep-teal/80 backdrop-blur-md text-white border border-white/25 font-heading text-sm font-semibold hover:bg-forest-teal transition-colors cursor-pointer"
                  >
                    <span>{lang === "ID" ? "Jelajahi Budaya" : "Explore Heritage"}</span>
                  </button>
                </div>

                {/* 3 Feature Cards dengan Animasi Motion */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  <MotionCard index={0}>
                    <button
                      type="button"
                      onClick={() => navigateToSection("#lokasi")}
                      className="w-full h-full text-left rounded-2xl bg-deep-teal/75 backdrop-blur-md border border-white/15 p-4 flex flex-col gap-2 hover:border-mint-accent transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-forest-teal text-mint-accent">
                        <Clock className="w-4 h-4" />
                      </span>
                      <h2 className="font-heading text-sm font-semibold text-white">
                        {lang === "ID" ? "Info Kunjungan" : "Visit Info"}
                      </h2>
                      <p className="text-xs text-white/80 leading-relaxed">
                        {lang === "ID"
                          ? `Buka harian ${jamOperasional} dengan e-tiket QR.`
                          : `Open daily ${jamOperasional} with QR e-ticket.`}
                      </p>
                    </button>
                  </MotionCard>

                  <MotionCard index={1}>
                    <button
                      type="button"
                      onClick={() => navigateToSection("#sejarah")}
                      className="w-full h-full text-left rounded-2xl bg-deep-teal/75 backdrop-blur-md border border-white/15 p-4 flex flex-col gap-2 hover:border-mint-accent transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-forest-teal text-mint-accent">
                        <Landmark className="w-4 h-4" />
                      </span>
                      <h2 className="font-heading text-sm font-semibold text-white">
                        {lang === "ID" ? "Warisan Budaya" : "Cultural Heritage"}
                      </h2>
                      <p className="text-xs text-white/80 leading-relaxed">
                        {lang === "ID"
                          ? "Masjid tertua di Lombok sejak abad ke-16."
                          : "Oldest mosque in Lombok since the 16th century."}
                      </p>
                    </button>
                  </MotionCard>

                  <MotionCard index={2}>
                    <button
                      type="button"
                      onClick={() => navigateToSection("#busana-adat")}
                      className="w-full h-full text-left rounded-2xl bg-deep-teal/75 backdrop-blur-md border border-white/15 p-4 flex flex-col gap-2 hover:border-mint-accent transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-forest-teal text-mint-accent">
                        <Shirt className="w-4 h-4" />
                      </span>
                      <h2 className="font-heading text-sm font-semibold text-white">
                        {lang === "ID" ? "Busana Adat" : "Traditional Attire"}
                      </h2>
                      <p className="text-xs text-white/80 leading-relaxed">
                        {lang === "ID"
                          ? "Kain Poleng, Batik Sasak, Sapuk, dan Jong."
                          : "Poleng Cloth, Sasak Batik, Sapuk & Jong."}
                      </p>
                    </button>
                  </MotionCard>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16 flex flex-col gap-16 md:gap-20">
        {/* Tombol Kembali ke Beranda saat berada di Sub-Halaman Menu */}
        {!showAll && (
          <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline pb-4 -mb-8">
            <button
              type="button"
              onClick={() => navigateToSection("#beranda")}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-light-surface-container dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline text-xs font-semibold text-light-on-surface dark:text-white hover:border-mint-accent transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-light-secondary dark:text-mint-accent" />
              <span>{lang === "ID" ? "Kembali ke Beranda (Semua Informasi)" : "Back to Home (All Sections)"}</span>
            </button>
            <span className="text-xs font-mono text-light-secondary dark:text-soft-gold uppercase">
              {navItems.find((n) => n.href === activeNav)?.label}
            </span>
          </div>
        )}

        {/* KATALOG BUSANA ADAT */}
        {(showAll || activeNav === "#busana-adat") && (
          <section id="busana-adat" className="flex flex-col gap-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-light-secondary dark:text-soft-gold uppercase tracking-wider">
                  {t.attire.sectionBadge}
                </span>
                <AnimatedHeading
                  text={t.attire.title}
                  className="font-heading text-2xl md:text-4xl font-bold text-light-on-surface dark:text-white"
                />
                <p className="text-sm text-light-on-surface-variant dark:text-muted-text max-w-2xl leading-relaxed">
                  {t.attire.subtitle}
                </p>
              </div>
              <Link
                href="/registrasi"
                className="inline-flex items-center gap-1.5 font-heading text-sm font-semibold text-light-secondary dark:text-mint-accent hover:underline whitespace-nowrap"
              >
                <span>{lang === "ID" ? "Registrasi & Sewa di Lokasi" : "Register & Rent On-Site"}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
              {attireItems.map((item, idx) => (
                <MotionCard key={idx} index={idx} className="h-full">
                  <article className="h-full rounded-3xl bg-light-surface-container-low dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline overflow-hidden flex flex-col justify-between hover:border-mint-accent transition-colors">
                  <div>
                    <div className="relative h-52 overflow-hidden bg-deep-teal">
                      <img
                        src={item.image}
                        onError={(e) => {
                          e.currentTarget.src = item.fallback;
                        }}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-3 left-3 inline-flex items-center px-2.5 py-1 rounded-full bg-deep-teal/95 text-mint-accent text-[11px] font-semibold border border-dark-outline">
                        {item.badge}
                      </span>
                      <span className="absolute bottom-3 right-3 inline-flex items-center px-2.5 py-1 rounded-full bg-deep-teal/90 text-soft-gold font-mono text-[11px] font-semibold border border-dark-outline">
                        {item.price}
                      </span>
                    </div>
                    <div className="p-5 flex flex-col gap-2">
                      <h3 className="font-heading text-lg font-semibold text-light-on-surface dark:text-white">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-light-on-surface-variant dark:text-muted-text leading-relaxed line-clamp-4">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                  <footer className="px-5 py-4 border-t border-light-outline-variant dark:border-dark-outline flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-light-secondary dark:text-soft-gold">
                      {item.meta}
                    </span>
                    <Link
                      href="/registrasi"
                      className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-light-secondary dark:bg-mint-accent text-white dark:text-dark-on-primary font-heading text-xs font-semibold hover:opacity-90"
                    >
                      {lang === "ID" ? "Sewa" : "Rent"}
                    </Link>
                  </footer>
                </article>
                </MotionCard>
              ))}
            </div>
          </section>
        )}

        {/* SEJARAH MASJID KUNO BAYAN */}
        {(showAll || activeNav === "#sejarah") && (
          <section
            id="sejarah"
            className="rounded-3xl bg-light-surface-container-low dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline p-6 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-light-outline-variant dark:border-dark-outline">
                <img
                  src="/media/photos/heritage/jejak-peradaban.jpg"
                  onError={(e) => {
                    e.currentTarget.src = "/media/photos/heritage/hero-bayan.jpg";
                  }}
                  alt="Pelataran batu dan arsitektur kayu Masjid Kuno Bayan"
                  className="w-full h-72 lg:h-96 object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-4">
              <span className="text-xs font-semibold text-light-secondary dark:text-soft-gold uppercase tracking-wider">
                {t.history.sectionBadge}
              </span>
              <AnimatedHeading
                text={t.history.title}
                className="font-heading text-2xl md:text-4xl font-bold text-light-on-surface dark:text-white leading-tight"
              />
              <p className="text-sm sm:text-base text-light-on-surface-variant dark:text-muted-text leading-relaxed">
                {t.history.card1Desc}
              </p>
              <p className="text-sm text-light-on-surface-variant dark:text-muted-text leading-relaxed">
                {t.history.card2Desc}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-light-outline-variant dark:border-dark-outline">
                <div>
                  <p className="font-heading text-xl sm:text-2xl font-bold text-light-secondary dark:text-mint-accent tabular-nums">
                    {lang === "ID" ? "Abad 16" : "16th Century"}
                  </p>
                  <p className="text-xs text-light-on-surface-variant dark:text-muted-text">
                    {lang === "ID" ? "Tahun Pendirian" : "Year Founded"}
                  </p>
                </div>
                <div>
                  <p className="font-heading text-xl sm:text-2xl font-bold text-light-secondary dark:text-mint-accent tabular-nums">
                    {lang === "ID" ? "4 Saka" : "4 Pillars"}
                  </p>
                  <p className="text-xs text-light-on-surface-variant dark:text-muted-text">
                    {lang === "ID" ? "Tiang Utama Kayu" : "Main Wooden Pillars"}
                  </p>
                </div>
                <div>
                  <p className="font-heading text-xl sm:text-2xl font-bold text-light-secondary dark:text-soft-gold">
                    {lang === "ID" ? "Cagar Budaya" : "Cultural Heritage"}
                  </p>
                  <p className="text-xs text-light-on-surface-variant dark:text-muted-text">
                    {lang === "ID" ? "Status Pelestarian" : "Preservation Status"}
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 6 TATA TERTIB CAGAR BUDAYA */}
        {(showAll || activeNav === "#tata-tertib") && (
          <section id="tata-tertib" className="flex flex-col gap-8">
            <div className="flex flex-col gap-2 max-w-2xl">
              <span className="text-xs font-semibold text-light-secondary dark:text-soft-gold uppercase tracking-wider">
                {t.rules.sectionBadge}
              </span>
              <AnimatedHeading
                text={t.rules.title}
                className="font-heading text-2xl md:text-4xl font-bold text-light-on-surface dark:text-white"
              />
              <p className="text-sm text-light-on-surface-variant dark:text-muted-text leading-relaxed">
                {t.rules.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {rulesList.map((rule, rIdx) => {
                const Icon = rule.icon;
                return (
                  <MotionCard key={rule.num} index={rIdx} className="h-full">
                    <article className="h-full rounded-2xl bg-light-surface-container-low dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline p-6 flex flex-col gap-3 hover:border-mint-accent transition-colors">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-primary-container dark:bg-forest-teal text-light-on-primary-container dark:text-mint-accent font-mono text-xs font-bold tabular-nums">
                        {rule.num}
                      </span>
                      <Icon className="w-5 h-5 text-light-secondary dark:text-mint-accent" />
                    </div>
                    <h3 className="font-heading text-base font-semibold text-light-on-surface dark:text-white">
                      {rule.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-light-on-surface-variant dark:text-muted-text leading-relaxed">
                      {rule.desc}
                    </p>
                  </article>
                  </MotionCard>
                );
              })}
            </div>
          </section>
        )}

        {/* GALERI MASJID KUNO BAYAN */}
        {(showAll || activeNav === "#galeri") && (
          <section id="galeri" className="flex flex-col gap-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="flex flex-col gap-2 max-w-2xl">
                <span className="text-xs font-semibold text-light-secondary dark:text-soft-gold uppercase tracking-wider">
                  {lang === "ID" ? "Dokumentasi Kawasan" : "Site Documentation"}
                </span>
                <AnimatedHeading
                  text={lang === "ID" ? "Galeri Desa Bayan" : "Bayan Village Gallery"}
                  className="font-heading text-2xl md:text-4xl font-bold text-light-on-surface dark:text-white"
                />
                <p className="text-sm text-light-on-surface-variant dark:text-muted-text leading-relaxed">
                  {lang === "ID"
                    ? "Potret arsitektur kayu tradisional, penenunan kain adat, serta suasana asri kaki Gunung Rinjani di Desa Bayan."
                    : "Portraits of traditional wooden architecture, cultural weaving, and the serene foothills of Mount Rinjani in Bayan Village."}
                </p>
              </div>
              <Link
                href="/registrasi"
                className="inline-flex items-center gap-1.5 font-heading text-sm font-semibold text-light-secondary dark:text-mint-accent hover:underline whitespace-nowrap"
              >
                <span>{lang === "ID" ? "Jadwalkan Kunjungan" : "Schedule a Visit"}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Galeri Foto dari Super Admin (Kosong jika belum ditambahkan) */}
            {customGallery.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {customGallery.map((photo, gIdx) => (
                  <MotionCard key={photo.id} index={gIdx}>
                    <figure className="relative rounded-2xl overflow-hidden border border-light-outline-variant dark:border-dark-outline h-64 bg-deep-teal group">
                    <img
                      src={photo.url}
                      alt={photo.judul}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-deep-teal via-deep-teal/55 to-transparent" />
                    <figcaption className="absolute bottom-4 left-4 right-4 flex flex-col gap-1">
                      <span className="text-[10px] font-semibold text-soft-gold uppercase tracking-wider">
                        {lang === "ID" ? "Galeri Kawasan" : "Site Gallery"}
                      </span>
                      <p className="font-heading text-base font-semibold text-white">
                        {photo.judul}
                      </p>
                      {photo.deskripsi && (
                        <p className="text-xs text-muted-text line-clamp-2">{photo.deskripsi}</p>
                      )}
                    </figcaption>
                  </figure>
                  </MotionCard>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-light-outline-variant dark:border-dark-outline bg-light-surface-container-low dark:bg-card-surface p-10 text-center flex flex-col items-center justify-center gap-2">
                <Camera className="w-8 h-8 text-light-on-surface-variant dark:text-muted-text opacity-60" />
                <p className="font-heading text-sm font-semibold text-light-on-surface dark:text-white">
                  {lang === "ID"
                    ? "Belum ada foto pada Galeri Desa Bayan"
                    : "No photos in the Bayan Village Gallery yet"}
                </p>
                <p className="text-xs text-light-on-surface-variant dark:text-muted-text max-w-md">
                  {lang === "ID"
                    ? "Foto dokumentasi kawasan akan tampil di sini setelah ditambahkan melalui menu Pengaturan Super Admin."
                    : "Site documentation photos will appear here once added via Super Admin Settings."}
                </p>
              </div>
            )}
          </section>
        )}

        {/* ULASAN & PENILAIAN PENGUNJUNG (INTERAKTIF TERSIMPAN KE DATABASE) */}
        {(showAll || activeNav === "#ulasan") && (
          <section id="ulasan" className="flex flex-col gap-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="flex flex-col gap-2 max-w-2xl">
                <span className="text-xs font-semibold text-light-secondary dark:text-soft-gold uppercase tracking-wider">
                  {lang === "ID" ? "Testimoni Pengunjung" : "Visitor Testimonials"}
                </span>
                <AnimatedHeading
                  text={lang === "ID" ? "Ulasan & Penilaian Pengunjung" : "Visitor Reviews & Ratings"}
                  className="font-heading text-2xl md:text-4xl font-bold text-light-on-surface dark:text-white"
                />
                <p className="text-sm text-light-on-surface-variant dark:text-muted-text leading-relaxed">
                  {lang === "ID"
                    ? "Pengalaman nyata wisatawan domestik maupun mancanegara setelah berkunjung ke kawasan cagar budaya Masjid Kuno Bayan."
                    : "Real experiences from domestic and international travelers after visiting the Bayan Ancient Mosque cultural heritage site."}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-4 rounded-2xl bg-light-surface-container-low dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline px-5 py-3 shrink-0">
                  <div>
                    <span className="font-heading text-2xl font-bold text-light-on-surface dark:text-white tabular-nums block">
                      {averageRating}{" "}
                      <span className="text-sm font-normal text-light-on-surface-variant dark:text-muted-text">
                        / 5.0
                      </span>
                    </span>
                    <span className="text-xs text-light-on-surface-variant dark:text-muted-text">
                      {lang === "ID"
                        ? `${reviewsList.length} Ulasan Terverifikasi`
                        : `${reviewsList.length} Verified Reviews`}
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5 text-soft-gold">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-soft-gold text-soft-gold" />
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowReviewForm(!showReviewForm)}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-light-secondary dark:bg-mint-accent text-white dark:text-dark-on-primary font-heading text-xs sm:text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <MessageSquarePlus className="w-4 h-4" />
                  <span>
                    {showReviewForm
                      ? lang === "ID"
                        ? "Tutup Form Ulasan"
                        : "Close Review Form"
                      : lang === "ID"
                      ? "Tulis Ulasan"
                      : "Write a Review"}
                  </span>
                </button>
              </div>
            </div>

            {/* Form Pengisian Ulasan Pengunjung */}
            {showReviewForm && (
              <form
                onSubmit={handleSubmitReview}
                className="rounded-3xl bg-light-surface-container-low dark:bg-card-surface border border-mint-accent/40 p-6 sm:p-8 space-y-5"
              >
                <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline pb-3">
                  <div>
                    <h3 className="font-heading text-lg font-bold text-light-on-surface dark:text-white">
                      {lang === "ID"
                        ? "Bagikan Pengalaman Kunjungan Anda"
                        : "Share Your Visit Experience"}
                    </h3>
                    <p className="text-xs text-light-on-surface-variant dark:text-muted-text">
                      {lang === "ID"
                        ? "Ulasan Anda tersimpan permanen di database dan membantu wisatawan lain."
                        : "Your review is permanently saved in our database and helps fellow travelers."}
                    </p>
                  </div>
                </div>

                {reviewFeedback && (
                  <div
                    className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
                      reviewFeedback.success
                        ? "bg-emerald-accent/15 border-emerald-accent/40 text-light-secondary dark:text-mint-accent"
                        : "bg-error/10 border-error/30 text-error"
                    }`}
                  >
                    {reviewFeedback.success ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0" />
                    )}
                    <span className="font-medium">{reviewFeedback.message}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-light-on-surface dark:text-white mb-1.5">
                      {lang === "ID" ? "Nama Pengunjung *" : "Visitor Name *"}
                    </label>
                    <input
                      type="text"
                      value={revNama}
                      onChange={(e) => setRevNama(e.target.value)}
                      placeholder={lang === "ID" ? "Contoh: Budi Santoso" : "e.g., John Doe"}
                      disabled={submittingReview}
                      required
                      className="w-full px-4 py-2.5 rounded-xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline text-sm text-light-on-surface dark:text-white focus:outline-none focus:border-mint-accent"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-light-on-surface dark:text-white mb-1.5">
                      {lang === "ID"
                        ? "Asal Daerah / Negara (Opsional)"
                        : "Origin / Country (Optional)"}
                    </label>
                    <input
                      type="text"
                      value={revAsal}
                      onChange={(e) => setRevAsal(e.target.value)}
                      placeholder={
                        lang === "ID"
                          ? "Contoh: Domestik • Surabaya"
                          : "e.g., International • Australia"
                      }
                      disabled={submittingReview}
                      className="w-full px-4 py-2.5 rounded-xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline text-sm text-light-on-surface dark:text-white focus:outline-none focus:border-mint-accent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-light-on-surface dark:text-white mb-2">
                    {lang === "ID" ? "Penilaian Bintang *" : "Star Rating *"}
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((starVal) => {
                      const active = (revHoverRating || revRating) >= starVal;
                      return (
                        <button
                          key={starVal}
                          type="button"
                          onMouseEnter={() => setRevHoverRating(starVal)}
                          onMouseLeave={() => setRevHoverRating(0)}
                          onClick={() => setRevRating(starVal)}
                          className="p-1.5 rounded-lg hover:bg-light-surface-container dark:hover:bg-dark-emerald transition-colors cursor-pointer"
                          aria-label={lang === "ID" ? `Beri ${starVal} bintang` : `Rate ${starVal} stars`}
                        >
                          <Star
                            className={`w-7 h-7 transition-colors ${
                              active
                                ? "fill-soft-gold text-soft-gold"
                                : "text-light-outline-variant dark:text-dark-outline"
                            }`}
                          />
                        </button>
                      );
                    })}
                    <span className="ml-2 font-mono text-sm font-bold text-soft-gold">
                      {revRating} / 5 {lang === "ID" ? "Bintang" : "Stars"}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-light-on-surface dark:text-white mb-1.5">
                    {lang === "ID" ? "Ulasan & Kesan Kunjungan *" : "Review & Impression *"}
                  </label>
                  <textarea
                    rows={3}
                    value={revKomentar}
                    onChange={(e) => setRevKomentar(e.target.value)}
                    placeholder={
                      lang === "ID"
                        ? "Tuliskan pengalaman Anda saat mengunjungi Masjid Kuno Bayan..."
                        : "Write about your experience visiting the Bayan Ancient Mosque..."
                    }
                    disabled={submittingReview}
                    required
                    className="w-full px-4 py-2.5 rounded-xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline text-sm text-light-on-surface dark:text-white focus:outline-none focus:border-mint-accent"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-light-secondary dark:bg-mint-accent text-white dark:text-dark-on-primary font-heading text-xs sm:text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-60"
                  >
                    {submittingReview ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{lang === "ID" ? "Menyimpan Ulasan..." : "Saving Review..."}</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>{lang === "ID" ? "Kirim Ulasan" : "Submit Review"}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {reviewsList.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                  {visibleReviews.map((rev, revIdx) => (
                    <MotionCard key={rev.id} index={revIdx} className="h-full">
                      <article className="h-full rounded-2xl bg-light-surface-container-low dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline p-6 flex flex-col justify-between gap-4 hover:border-mint-accent transition-colors">
                      <div className="flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-0.5 text-soft-gold">
                            {[...Array(5)].map((_, sIdx) => (
                              <Star
                                key={sIdx}
                                className={`w-4 h-4 ${
                                  sIdx < rev.rating
                                    ? "fill-soft-gold text-soft-gold"
                                    : "text-light-outline-variant dark:text-dark-outline"
                                }`}
                              />
                            ))}
                          </div>
                          <span className="font-mono text-xs text-light-on-surface-variant dark:text-muted-text tabular-nums">
                            {rev.tanggal}
                          </span>
                        </div>
                        <p className="text-sm text-light-on-surface dark:text-white leading-relaxed">
                          “{rev.komentar}”
                        </p>
                      </div>

                      <footer className="pt-3 border-t border-light-outline-variant dark:border-dark-outline flex items-center justify-between">
                        <div>
                          <p className="font-heading text-sm font-semibold text-light-on-surface dark:text-white">
                            {rev.nama}
                          </p>
                          <span className="text-xs text-light-on-surface-variant dark:text-muted-text">
                            {rev.asal}
                          </span>
                        </div>
                        <ShieldCheck className="w-4 h-4 text-light-secondary dark:text-mint-accent" />
                      </footer>
                    </article>
                    </MotionCard>
                  ))}
                </div>

                {reviewsList.length > 3 && (
                  <div className="flex justify-center pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAllReviews((prev) => !prev)}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-light-surface-container-low dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline text-light-on-surface dark:text-white font-heading text-xs sm:text-sm font-semibold hover:border-mint-accent transition-colors cursor-pointer"
                    >
                      <span>
                        {showAllReviews
                          ? lang === "ID"
                            ? "Tampilkan Lebih Sedikit"
                            : "Show Less"
                          : lang === "ID"
                          ? `Tampilkan Ulasan Lainnya (${reviewsList.length - 3} lainnya)`
                          : `Show More Reviews (${reviewsList.length - 3} more)`}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${
                          showAllReviews ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-2xl border border-dashed border-light-outline-variant dark:border-dark-outline bg-light-surface-container-low dark:bg-card-surface p-10 text-center flex flex-col items-center justify-center gap-2">
                <MessageSquarePlus className="w-8 h-8 text-light-on-surface-variant dark:text-muted-text opacity-60" />
                <p className="font-heading text-sm font-semibold text-light-on-surface dark:text-white">
                  {lang === "ID" ? "Belum ada ulasan pengunjung" : "No visitor reviews yet"}
                </p>
                <p className="text-xs text-light-on-surface-variant dark:text-muted-text max-w-md">
                  {lang === "ID"
                    ? 'Jadilah pengunjung pertama yang membagikan pengalaman kunjungan Anda dengan menekan tombol "Tulis Ulasan" di atas.'
                    : 'Be the first visitor to share your experience by clicking the "Write a Review" button above.'}
                </p>
              </div>
            )}
          </section>
        )}

        {/* LOKASI, ALAMAT, KONTAK & GOOGLE MAPS (2 KOLOM SEJAJAR) */}
        {(showAll || activeNav === "#lokasi") && (
          <section
            id="lokasi"
            className="rounded-3xl bg-light-surface-container-low dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline p-6 md:p-10 flex flex-col gap-6"
          >
            {/* Header Lokasi */}
            <div>
              <span className="text-xs font-semibold text-light-secondary dark:text-soft-gold uppercase tracking-wider">
                {t.location.sectionBadge}
              </span>
              <AnimatedHeading
                text={t.location.title}
                className="font-heading text-2xl md:text-3xl font-bold text-light-on-surface dark:text-white mt-1"
              />
            </div>

            {/* 2 Kolom Sejajar: Atas sejajar Alamat Kawasan, Bawah sejajar Informasi Tambahan */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
              {/* Kolom Kiri: Alamat, Jam Operasional & Informasi Kontak */}
              <div className="lg:col-span-6 flex flex-col justify-between gap-3">
                {/* Alamat */}
                <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline">
                  <div className="w-9 h-9 rounded-xl bg-light-primary-container dark:bg-forest-teal text-light-on-primary-container dark:text-mint-accent flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-light-on-surface-variant dark:text-muted-text">
                      {lang === "ID" ? "Alamat Kawasan" : "Site Address"}
                    </p>
                    <p className="text-sm font-medium text-light-on-surface dark:text-white mt-0.5 leading-relaxed">
                      {alamatSitus}
                    </p>
                  </div>
                </div>

                {/* Jam Operasional */}
                <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline">
                  <div className="w-9 h-9 rounded-xl bg-light-primary-container dark:bg-forest-teal text-light-on-primary-container dark:text-mint-accent flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-light-on-surface-variant dark:text-muted-text">
                      {lang === "ID" ? "Jam Operasional" : "Opening Hours"}
                    </p>
                    <p className="font-mono text-sm font-semibold text-light-secondary dark:text-mint-accent mt-0.5">
                      {jamOperasional}
                    </p>
                  </div>
                </div>

                {/* Kontak Email & Telepon */}
                {(kontakTelepon || kontakEmail) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {kontakTelepon && (
                      <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline">
                        <div className="w-8 h-8 rounded-lg bg-light-primary-container dark:bg-forest-teal text-light-on-primary-container dark:text-mint-accent flex items-center justify-center shrink-0">
                          <Phone className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-light-on-surface-variant dark:text-muted-text">
                            {lang === "ID" ? "Telepon / WhatsApp" : "Phone / WhatsApp"}
                          </p>
                          <a
                            href={`tel:${kontakTelepon.replace(/[^+\d]/g, "")}`}
                            className="text-xs sm:text-sm font-medium text-light-on-surface dark:text-white hover:text-light-secondary dark:hover:text-mint-accent transition-colors break-all"
                          >
                            {kontakTelepon}
                          </a>
                        </div>
                      </div>
                    )}

                    {kontakEmail && (
                      <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline">
                        <div className="w-8 h-8 rounded-lg bg-light-primary-container dark:bg-forest-teal text-light-on-primary-container dark:text-mint-accent flex items-center justify-center shrink-0">
                          <Mail className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-light-on-surface-variant dark:text-muted-text">
                            Email
                          </p>
                          <a
                            href={`mailto:${kontakEmail}`}
                            className="text-xs sm:text-sm font-medium text-light-on-surface dark:text-white hover:text-light-secondary dark:hover:text-mint-accent transition-colors break-all"
                          >
                            {kontakEmail}
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Informasi Kontak Tambahan */}
                {kontakInfoTambahan && (
                  <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline">
                    <div className="w-9 h-9 rounded-xl bg-light-primary-container dark:bg-forest-teal text-light-on-primary-container dark:text-mint-accent flex items-center justify-center shrink-0">
                      <Info className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-light-on-surface-variant dark:text-muted-text">
                        {lang === "ID" ? "Informasi Tambahan" : "Additional Information"}
                      </p>
                      <p className="text-xs sm:text-sm text-light-on-surface dark:text-white mt-0.5 leading-relaxed">
                        {kontakInfoTambahan}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Kolom Kanan: Frame Google Maps Sejajar Atas-Bawah dengan Alamat & Informasi Tambahan */}
              <div className="lg:col-span-6 flex">
                <div className="relative w-full h-72 sm:h-80 lg:h-full min-h-[280px] rounded-2xl overflow-hidden border-2 border-light-outline-variant dark:border-dark-outline bg-light-surface-container dark:bg-dark-emerald shadow-md">
                  <iframe
                    title="Peta Lokasi Masjid Kuno Bayan Beleq di Google Maps"
                    src={mapsEmbedUrl}
                    className="w-full h-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </div>
              </div>
            </div>

            {/* Footer Lokasi: Tombol CTA di kiri & Koordinat di kanan */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-1">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/registrasi"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-secondary dark:bg-mint-accent text-white dark:text-dark-on-primary font-heading text-xs sm:text-sm font-semibold hover:opacity-90"
                >
                  <QrCode className="w-4 h-4" />
                  <span>{t.nav.register}</span>
                </Link>
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(mapsKoordinat)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-surface-container dark:bg-dark-emerald border border-light-outline-variant dark:border-dark-outline text-light-on-surface dark:text-white font-heading text-xs sm:text-sm font-semibold hover:border-mint-accent transition-colors"
                >
                  <Navigation className="w-4 h-4 text-light-secondary dark:text-mint-accent" />
                  <span>{lang === "ID" ? "Buka di Google Maps" : "Open in Google Maps"}</span>
                </a>
              </div>

              <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4 text-xs">
                <span className="font-mono text-light-on-surface-variant dark:text-muted-text tabular-nums flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-light-secondary dark:text-mint-accent" />
                  {lang === "ID" ? "Koordinat:" : "Coordinates:"} {mapsKoordinat}
                </span>
                <span className="text-light-secondary dark:text-mint-accent font-medium">
                  {lang === "ID" ? "Google Maps Embed Terintegrasi" : "Integrated Google Maps Embed"}
                </span>
              </div>
            </div>
          </section>
        )}

        {/* FAQ INTERAKTIF */}
        {(showAll || activeNav === "#faq") && (
          <section id="faq" className="flex flex-col gap-6">
            <div className="flex flex-col gap-2 max-w-2xl">
              <span className="text-xs font-semibold text-light-secondary dark:text-soft-gold uppercase tracking-wider flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5" />
                <span>{lang === "ID" ? "Pertanyaan Umum (FAQ)" : "Frequently Asked Questions (FAQ)"}</span>
              </span>
              <AnimatedHeading
                text={lang === "ID" ? "Informasi Seputar Kunjungan" : "Visitor Information & Guide"}
                className="font-heading text-2xl md:text-3xl font-bold text-light-on-surface dark:text-white"
              />
            </div>

            <div className="space-y-3">
              {faqs.map((faq, idx) => {
                const isOpen = activeFaq === idx;
                return (
                  <div
                    key={idx}
                    className="rounded-2xl bg-light-surface-container-low dark:bg-card-surface border border-light-outline-variant dark:border-dark-outline overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => toggleFaq(idx)}
                      className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left font-heading text-sm sm:text-base font-semibold text-light-on-surface dark:text-white hover:bg-light-surface-container/50 dark:hover:bg-forest-teal/50 transition-colors"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`w-5 h-5 shrink-0 text-light-secondary dark:text-mint-accent transition-transform duration-150 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 pt-1 text-sm text-light-on-surface-variant dark:text-muted-text leading-relaxed border-t border-light-outline-variant/60 dark:border-dark-outline-variant">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-emerald mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 md:grid-cols-3 items-center gap-6">
          {/* Kiri: Identitas Sistem */}
          <div className="flex flex-col gap-0.5 text-center md:text-left">
            <span className="font-heading text-base font-bold text-light-on-surface dark:text-white">
              BAYAN VISITOR (BAYNEX)
            </span>
            <span className="text-xs text-light-on-surface-variant dark:text-muted-text">
              {lang === "ID"
                ? "Kelompok KKN 92 UNDIKMA 2026 • Desa Bayan, Lombok Utara"
                : "KKN Group 92 UNDIKMA 2026 • Bayan Village, North Lombok"}
            </span>
          </div>

          {/* Tengah: 3 Logo Kolaborasi (UNDIKMA, KKN 92 Bayan, Desa Bayan) */}
          <div className="flex items-center justify-center gap-5">
            <img
              src="/media/logos/undikma.png"
              alt="Logo Universitas Pendidikan Mandalika (UNDIKMA)"
              className="h-16 sm:h-20 w-auto object-contain shrink-0"
            />
            <img
              src="/media/logos/kkn-bayan-92.png"
              alt="Logo KKN UNDIKMA Desa Bayan Kelompok 92"
              className="h-16 sm:h-20 w-auto object-contain shrink-0"
            />
            <img
              src="/media/logos/desa-bayan.png"
              alt="Logo Pemerintah Desa Bayan"
              className="h-16 sm:h-20 w-auto object-contain shrink-0"
            />
          </div>

          {/* Kanan: Tautan Aksi */}
          <div className="flex flex-wrap items-center justify-center md:justify-end gap-6 text-sm">
            <Link
              href="/registrasi"
              className="font-semibold text-light-secondary dark:text-mint-accent hover:underline"
            >
              {t.nav.register}
            </Link>
            <Link
              href="/login"
              className="text-light-on-surface-variant dark:text-muted-text hover:text-light-on-surface dark:hover:text-white"
            >
              {t.nav.adminLogin}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
