# PANDUAN PENGELOLAAN MEDIA (FOTO, LOGO & QRIS DANA)
## SISTEM BAYAN VISITOR — CAGAR BUDAYA MASJID KUNO BAYAN

Folder ini (`public/media/`) dirancang khusus agar Anda dapat mengganti, menambah, atau memperbarui logo website, barcode **QRIS DANA**, foto utama (*hero*), foto pakaian adat, foto cagar budaya, dan **foto banner Jejak Peradaban / Arsitektur Vernakular** dengan sangat mudah kapanpun Anda mau **tanpa perlu mengubah kode program**.

---

### STRUKTUR FOLDER MEDIA

```text
public/
└── media/
    ├── logo/                       <-- FOLDER KHUSUS LOGO WEBSITE
    │   ├── logo.png                (File Logo Utama Baru Anda)
    │   └── logo.svg                (File Logo Vektor Bawaan Sistem)
    │
    ├── qris/                       <-- FOLDER KHUSUS QRIS DANA
    │   ├── qris-dana.png           (Foto / Gambar Barcode QRIS DANA Anda)
    │   └── qris-dana.svg           (File Barcode QRIS Vektor Bawaan Sistem)
    │
    └── photos/                     <-- FOLDER KHUSUS FOTO-FOTO
        ├── heritage/               <-- Foto Hero Utama & Cagar Budaya
        │   ├── hero-bayan.jpg      (Foto Full-Width Hero Utama di Atas)
        │   ├── jejak-peradaban.jpg (FOTO BANNER BIRU JEJAK PERADABAN / ARSITEKTUR)
        │   ├── masjid-kuno.jpg     (Foto Kompleks Utama Masjid Kuno Bayan)
        │   ├── maulid-adat.jpg     (Foto Perayaan Maulid Adat Bayan)
        │   └── desa-bayan.jpg      (Foto Lanskap Desa Bayan & Gn. Rinjani)
        │
        └── products/               <-- Foto Pakaian Adat
            ├── kain-poleng.jpg     (Foto Kain Poleng Sasak / Bayan)
            ├── kain-batik.jpg      (Foto Kain Batik Sasak Lombok)
            └── sapuk-sabuk.jpg     (Foto Sapuk Ikat Kepala & Sabuk)
```

---

### 1. CARA MENGGANTI FOTO BANNER JEJAK PERADABAN (ARSITEKTUR MASJID KUNO)

1. Siapkan foto asli arsitektur Masjid Kuno Bayan Anda (format **`.jpg`** atau **`.png`**).
2. Beri nama file: **`jejak-peradaban.jpg`** (atau `masjid-kuno.jpg`).
3. Masukkan (*copy-paste*) file tersebut ke dalam folder:  
   👉 **`d:\BAYNEX\public\media\photos\heritage\`**
4. Refresh browser Anda. Banner biru bertuliskan **"Jejak Peradaban Leluhur Bayan"** (Arsitektur Vernakular Sasak, 0 Paku, 300+ Tahun) akan **langsung otomatis menampilkan foto asli baru Anda**!
5. Anda juga dapat melihat pratinjau seluruh foto yang aktif secara langsung melalui menu **Pengaturan Sistem** di dashboard Super Admin (`/dashboard/pengaturan`).

---

### 2. CARA MENGGANTI BARCODE QRIS DANA

1. Simpan gambar barcode QRIS dari aplikasi **DANA Bisnis** atau aplikasi DANA yang sudah Anda miliki (format **`.png`** atau **`.jpg`**).
2. Beri nama file: **`qris-dana.png`** (atau `qris-dana.jpg`).
3. Masukkan (*copy-paste*) file tersebut ke dalam folder:  
   👉 **`d:\BAYNEX\public\media\qris\`**
4. Refresh halaman kasir. Saat memilih metode **QRIS DANA**, gambar QRIS Anda akan **langsung otomatis muncul** dan siap dipindai oleh wisatawan menggunakan aplikasi DANA, BCA, Mandiri, BRI, BNI, GoPay, OVO, ShopeePay, maupun mobile banking lainnya!
5. Wisatawan maupun petugas juga dapat mengklik tombol **"🔍 Perbesar QRIS"** untuk menampilkan barcode satu layar penuh (*full screen*) atau mencetaknya sebagai stiker/standing akrilik kasir.

---

### 3. CARA MENGGANTI LOGO WEBSITE

1. Siapkan file logo Anda (format **`.png`**, **`.svg`**, **`.jpg`**, atau **`.webp`**), disarankan berlatar belakang transparan dengan rasio persegi (misal: 512x512 piksel).
2. Beri nama file: **`logo.png`**.
3. Salin (*copy-paste*) ke dalam folder:  
   👉 **`d:\BAYNEX\public\media\logo\`**
4. Refresh browser Anda. Seluruh logo pada:
   - Navbar Halaman Depan
   - Footer Halaman Depan
   - Halaman Formulir Pendaftaran Pengunjung
   - Halaman E-Tiket QR Code
   - Halaman Login Petugas
   - Sidebar Dashboard Admin & Super Admin  
   akan **otomatis berubah serentak** menampilkan logo baru Anda!

---

### 4. CARA MENGGANTI FOTO FULL-WIDTH HERO PALING ATAS

1. Siapkan foto panorama terbaik Masjid Kuno Bayan Anda (format **`.jpg`**, **`.png`**, atau **`.webp`**).
2. Beri nama file: **`hero-bayan.jpg`**.
3. Masukkan ke dalam folder:  
   👉 **`d:\BAYNEX\public\media\photos\heritage\`**
4. Refresh browser Anda, dan foto baru akan langsung tampil megah membentang lebar (*full-width*) di halaman utama!

---

### 5. CARA MENGGANTI FOTO PAKAIAN ADAT

1. Siapkan foto asli kain adat Anda (format **`.jpg`**, **`.png`**, atau **`.webp`**).
2. Beri nama file sesuai pakaian adatnya:
   - **`kain-poleng.jpg`** untuk Kain Poleng Sasak / Bayan
   - **`kain-batik.jpg`** untuk Kain Batik Sasak Lombok
   - **`sapuk-sabuk.jpg`** untuk Sapuk (Ikat Kepala) & Sabuk Anteng
3. Masukkan ke dalam folder:  
   👉 **`d:\BAYNEX\public\media\photos\products\`**
4. Refresh browser Anda, foto produk baru akan langsung tampil di kartu pakaian adat.

---

### 6. CARA MENGGANTI FOTO GALERI SUASANA & DOKUMENTASI

1. Masukkan file foto dengan nama:
   - **`maulid-adat.jpg`** (Dokumentasi Maulid Adat)
   - **`desa-bayan.jpg`** (Lanskap Desa Adat & Gn. Rinjani)
2. Masukkan ke dalam folder:  
   👉 **`d:\BAYNEX\public\media\photos\heritage\`**

---
*Catatan: Sistem secara otomatis memiliki gambar visual cadangan (fallback). Jadi meskipun file `.png` / `.jpg` belum dimasukkan, tampilan sistem kasir dan website tetap tampil indah, tajam, dan memukau.*
