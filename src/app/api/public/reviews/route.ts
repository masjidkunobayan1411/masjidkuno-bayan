/**
 * ============================================================================
 * SISTEM BAYAN VISITOR - MASJID KUNO BAYAN
 * API Route Handler: Pengiriman Ulasan & Penilaian Pengunjung Publik
 * Endpoint: POST /api/public/reviews
 * ============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { callGasApi } from "@/lib/gas-client";
import { ApiResponse } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const nama = String(body.nama || "").trim();
    const asal = String(body.asal || "Pengunjung").trim();
    const rating = Math.min(5, Math.max(1, Number(body.rating) || 5));
    const komentar = String(body.komentar || "").trim();

    if (nama.length < 2) {
      return NextResponse.json<ApiResponse<null>>(
        {
          success: false,
          message: "Nama pengunjung wajib diisi minimal 2 karakter.",
          data: null,
          errors: ["Nama tidak valid"],
          timestamp: new Date().toISOString(),
        },
        { status: 400 }
      );
    }

    if (komentar.length < 5) {
      return NextResponse.json<ApiResponse<null>>(
        {
          success: false,
          message: "Ulasan / komentar wajib diisi minimal 5 karakter.",
          data: null,
          errors: ["Komentar terlalu pendek"],
          timestamp: new Date().toISOString(),
        },
        { status: 400 }
      );
    }

    // 1. Ambil daftar ulasan saat ini dari Google Spreadsheet (sheet PENGATURAN)
    const infoRes = await callGasApi("system:info", {}).catch(() => ({
      success: false,
      data: null,
    }));

    const settingsList: any[] =
      (infoRes.success && Array.isArray(infoRes.data?.settings) && infoRes.data.settings) || [];
    const existingRow = settingsList.find((s: any) => s.nama_pengaturan === "visitor_reviews");

    let currentReviews: any[] = [];
    if (existingRow && existingRow.nilai) {
      try {
        const parsed = JSON.parse(String(existingRow.nilai));
        if (Array.isArray(parsed)) {
          currentReviews = parsed;
        }
      } catch {
        currentReviews = [];
      }
    }

    const tanggalWita = new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Makassar",
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date());

    const newReview = {
      id: `REV-${Date.now()}`,
      nama,
      asal: asal || "Pengunjung",
      rating,
      tanggal: tanggalWita,
      komentar,
    };

    // Simpan seluruh ulasan terbaru di urutan teratas
    const updatedReviews = [newReview, ...currentReviews];

    const saveRes = await callGasApi("system:update_settings", {
      settings: {
        visitor_reviews: JSON.stringify(updatedReviews),
      },
      admin_id: "PUBLIC_VISITOR",
    });

    if (!saveRes.success) {
      return NextResponse.json<ApiResponse<null>>(
        {
          success: false,
          message: saveRes.message || "Gagal menyimpan ulasan ke database.",
          data: null,
          errors: saveRes.errors || [],
          timestamp: new Date().toISOString(),
        },
        { status: 500 }
      );
    }

    return NextResponse.json<ApiResponse<any>>({
      success: true,
      message: "Terima kasih! Ulasan dan penilaian Anda berhasil disimpan.",
      data: {
        review: newReview,
        reviews: updatedReviews,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    return NextResponse.json<ApiResponse<null>>(
      {
        success: false,
        message: `Terjadi kesalahan saat menyimpan ulasan: ${err.message}`,
        data: null,
        errors: [err.message],
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
