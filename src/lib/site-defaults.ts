export const DEFAULT_MAPS_EMBED_URL =
  "https://www.google.com/maps?q=Masjid+Kuno+Bayan+Beleq,+Desa+Bayan,+Lombok+Utara,+NTB&output=embed";

export const DEFAULT_HERO_MEDIA_URL = "/media/photos/heritage/hero-bayan.jpg";

export type HeroMediaParsed =
  | { type: "youtube"; src: string }
  | { type: "video"; src: string }
  | { type: "image"; src: string };

export function parseHeroMediaUrl(rawUrl?: string): HeroMediaParsed {
  const url = (rawUrl || "").trim();
  if (!url) {
    return { type: "image", src: DEFAULT_HERO_MEDIA_URL };
  }

  // Deteksi link YouTube (watch?v=, youtu.be/, shorts/, embed/)
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
  );
  if (ytMatch && ytMatch[1]) {
    const id = ytMatch[1];
    return {
      type: "youtube",
      src: `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&rel=0&playsinline=1&modestbranding=1`,
    };
  }

  // Deteksi video langsung (.mp4, .webm, .ogg, .mov atau path /videos/...)
  if (
    /^\/videos\//i.test(url) ||
    /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url)
  ) {
    return { type: "video", src: url };
  }

  // Konversi link Google Drive /file/d/... menjadi link gambar langsung
  const driveFileMatch = url.match(/drive\.google\.com\/file\/d\/([^/]+)/);
  if (driveFileMatch && driveFileMatch[1]) {
    return {
      type: "image",
      src: `https://drive.google.com/uc?export=view&id=${driveFileMatch[1]}`,
    };
  }
  const driveIdMatch = url.match(/drive\.google\.com\/open\?id=([^&]+)/);
  if (driveIdMatch && driveIdMatch[1]) {
    return {
      type: "image",
      src: `https://drive.google.com/uc?export=view&id=${driveIdMatch[1]}`,
    };
  }

  return { type: "image", src: url };
}

export const DEFAULT_SITE_CONTACT = {
  alamat_situs:
    "Karang Bajo, Desa Bayan, Kecamatan Bayan, Kabupaten Lombok Utara, Nusa Tenggara Barat (NTB) 83354",
  kontak_email: "info@masjidkunobayan.id",
  kontak_telepon: "+62 812-3456-7890",
  kontak_info_tambahan: "Pokdarwis & Pengelola Cagar Budaya Masjid Kuno Bayan",
};

export const DEFAULT_REVIEWS = [
  {
    id: "REV-DEFAULT-1",
    nama: "Rina Kusuma",
    asal: "Domestik • Jakarta",
    rating: 5,
    tanggal: "24 Nov 2026",
    komentar:
      "Registrasi e-tiket QR sangat praktis. Setiba di lokasi langsung diarahkan mengenakan Kain Poleng dan dijelaskan sejarah masjid dengan ramah oleh pemandu lokal.",
  },
  {
    id: "REV-DEFAULT-2",
    nama: "Marcus Lindqvist",
    asal: "Mancanegara • Swedia",
    rating: 5,
    tanggal: "19 Nov 2026",
    komentar:
      "Suasana cagar budaya yang sangat tenang dan terawat. Penyewaan busana adat menggunakan QRIS memudahkan wisatawan tanpa perlu repot uang pas.",
  },
  {
    id: "REV-DEFAULT-3",
    nama: "Hendra Wijaya",
    asal: "Domestik • Mataram",
    rating: 4,
    tanggal: "15 Nov 2026",
    komentar:
      "Tata tertib cagar budaya disampaikan dengan jelas sejak halaman depan sehingga rombongan kami paham etika berbusana adat sebelum tiba di Desa Bayan.",
  },
];
