/**
 * ============================================================================
 * SISTEM BAYAN VISITOR - MASJID KUNO BAYAN
 * API Route Handler: Konten Publik Dinamis (Galeri, Ulasan, & Google Maps)
 * Endpoint: GET /api/public/site-content
 * ============================================================================
 */

import { NextResponse } from "next/server";
import { callGasApi } from "@/lib/gas-client";
import { ApiResponse } from "@/types";
import {
  DEFAULT_HERO_MEDIA_URL,
  DEFAULT_MAPS_EMBED_URL,
  DEFAULT_SITE_CONTACT,
} from "@/lib/site-defaults";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const gasRes = await callGasApi("system:info", {}).catch(() => ({
      success: false,
      data: null,
    }));

    const settingsList: any[] =
      (gasRes.success && Array.isArray(gasRes.data?.settings) && gasRes.data.settings) || [];

    const getSetting = (key: string): string => {
      const found = settingsList.find((s: any) => s.nama_pengaturan === key);
      return found ? String(found.nilai || "").trim() : "";
    };

    const heroMediaUrl = getSetting("hero_media_url") || DEFAULT_HERO_MEDIA_URL;
    const mapsEmbedUrl = getSetting("maps_embed_url") || DEFAULT_MAPS_EMBED_URL;
    const mapsKoordinat = getSetting("maps_koordinat") || "-8.2219, 116.4258";
    const jamBuka = getSetting("jam_operasional_buka") || "08:00";
    const jamTutup = getSetting("jam_operasional_tutup") || "17:00";
    const alamatSitus = getSetting("alamat_situs") || DEFAULT_SITE_CONTACT.alamat_situs;
    const kontakEmail = getSetting("kontak_email") || DEFAULT_SITE_CONTACT.kontak_email;
    const kontakTelepon = getSetting("kontak_telepon") || DEFAULT_SITE_CONTACT.kontak_telepon;
    const kontakInfoTambahan =
      getSetting("kontak_info_tambahan") || DEFAULT_SITE_CONTACT.kontak_info_tambahan;

    let galleryPhotos: any[] = [];
    const rawGallery = getSetting("gallery_photos");
    if (rawGallery) {
      try {
        const parsed = JSON.parse(rawGallery);
        if (Array.isArray(parsed)) galleryPhotos = parsed;
      } catch {
        galleryPhotos = [];
      }
    }

    let reviews: any[] = [];
    const rawReviews = getSetting("visitor_reviews");
    if (rawReviews) {
      try {
        const parsed = JSON.parse(rawReviews);
        if (Array.isArray(parsed)) {
          reviews = parsed;
        }
      } catch {
        reviews = [];
      }
    }

    return NextResponse.json<ApiResponse<any>>({
      success: true,
      message: "Konten publik berhasil dimuat.",
      data: {
        hero_media_url: heroMediaUrl,
        maps_embed_url: mapsEmbedUrl,
        maps_koordinat: mapsKoordinat,
        jam_operasional: `${jamBuka} – ${jamTutup} WITA`,
        alamat_situs: alamatSitus,
        kontak_email: kontakEmail,
        kontak_telepon: kontakTelepon,
        kontak_info_tambahan: kontakInfoTambahan,
        gallery_photos: galleryPhotos,
        reviews,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    return NextResponse.json<ApiResponse<any>>({
      success: true,
      message: "Menggunakan konten default.",
      data: {
        hero_media_url: DEFAULT_HERO_MEDIA_URL,
        maps_embed_url: DEFAULT_MAPS_EMBED_URL,
        maps_koordinat: "-8.2219, 116.4258",
        jam_operasional: "08:00 – 17:00 WITA",
        alamat_situs: DEFAULT_SITE_CONTACT.alamat_situs,
        kontak_email: DEFAULT_SITE_CONTACT.kontak_email,
        kontak_telepon: DEFAULT_SITE_CONTACT.kontak_telepon,
        kontak_info_tambahan: DEFAULT_SITE_CONTACT.kontak_info_tambahan,
        gallery_photos: [],
        reviews: [],
      },
      timestamp: new Date().toISOString(),
    });
  }
}
