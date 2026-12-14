# DESIGN.md — Sistem Desain Antarmuka (English Club Treasury)

## 1. Filosofi & Arah Visual (Visual Direction)
**Konsep:** *Editorial Minimalism meets Frosted Fluted Glass.*
Antarmuka memadukan kehangatan latar belakang **Cream** yang lapang dan bersih dengan efek **kaca bergaris vertikal (*fluted / ribbed glass*)** yang membiaskan pendaran cahaya **Biru Tua (*Deep Navy Radial Glow*)**. Gaya ini memberikan kesan modern, akademis, transparan, dan terpercaya untuk sistem pencatatan kas organisasi tanpa terlihat kaku seperti spreadsheet tradisional.

### Karakteristik Kunci dari Referensi
1. **Asymmetric Split Layout:** Kontras kuat antara area informasi yang sangat bersih/tenang di sisi kiri (*high whitespace*) dan area visual bertekstur kaca vertikal di sisi kanan (ideal untuk *Member ID Gate* `/` dan *Admin Login* `/login`).
2. **Fluted Vertical Glass Columns:** Panel kolom vertikal sejajar dengan garis pemisah tipis semi-transparan (`1px solid rgba(255,255,255,0.45)`) dan efek *backdrop-blur* yang membiaskan bentuk lingkaran biru tua di belakangnya.
3. **Soft Organic Radial Glow:** Pendaran bentuk lingkaran kabur (*Gaussian blur* lembut) berwarna biru tua yang muncul dari balik panel kaca, menciptakan kedalaman visual tanpa mengganggu keterbacaan angka dan tabel keuangan.
4. **High-Contrast Pill CTA:** Tombol aksi utama berbentuk kapsul penuh (`border-radius: 9999px`) berwarna solid biru tua gelap dengan teks terang yang kontras.

---

## 2. Palet Warna (Color Tokens)

### Warna Dasar & Utama (Adapted from Reference)
| Token CSS | Nama Warna | Kode Hex | Penggunaan Utama |
| :--- | :--- | :--- | :--- |
| `--bg-base` | **Warm Alabaster Cream** | `#F6F0E1` | Latar belakang utama halaman (*base canvas*) |
| `--bg-surface` | **Soft Ivory Cream** | `#FCF9F0` | Permukaan kartu (*cards*), kontainer tabel, dan modal |
| `--bg-elevated` | **Pure Warm White** | `#FFFDF8` | Input field, dropdown, dan state hover kartu |
| `--primary-navy` | **Deep Oxford Navy** | `#14213D` | Warna utama: teks judul, navigasi aktif, tombol CTA *pill* |
| `--primary-royal` | **Midnight Royal Blue** | `#1E3A8A` | Inti pendaran cahaya (*radial orb*) di balik *fluted glass* |
| `--accent-cobalt` | **Vibrant Cobalt Glow** | `#2B4C9B` | Gradasi tepi pendaran cahaya & seri grafik sekunder |
| `--accent-gold` | **Muted Brass Gold** | `#B9A56F` | Aksen halus, garis pembatas sekunder, dan seri grafik kedua |

### Warna Semantik Status Keuangan (WCAG AA Compliant)
| Token CSS | Status | Kode Hex (Teks) | Kode Hex (Badge BG) | Penggunaan |
| :--- | :--- | :--- | :--- | :--- |
| `--status-paid` | **Lunas / Pemasukan** | `#1B4332` | `#E6F2EC` | Badge status iuran *Lunas* & saldo positif |
| `--status-partial` | **Sebagian / Revised** | `#6B4400` | `#FDF3DC` | Badge status *Sebagian* & label tutup buku *Revised* |
| `--status-unpaid` | **Menunggak / Pengeluaran** | `#7F291A` | `#FBEAE6` | Badge *Belum Bayar*, daftar penunggak, & pengeluaran |
| `--border-subtle` | **Hairline Border** | `#E5DEC9` | — | Garis tepi kartu, pembatas baris tabel, & input |

---

## 3. Tipografi (Typography)

Mengadaptasi gaya huruf *geometric sans-serif* berkarakter tegas dengan *wide letter-spacing* untuk judul (seperti pada referensi) dan huruf baca yang sangat jernih untuk angka keuangan.

### Font Family
* **Display & Headings:** `Plus Jakarta Sans` atau `Poppins` (Geometric Sans)
* **Body & UI:** `Inter`
* **Angka & Nominal Kas:** `Plus Jakarta Sans` dengan `font-variant-numeric: tabular-nums` (wajib agar digit Rupiah sejajar vertikal di dalam tabel).

### Skala Tipografi
| Elemen | Font | Ukuran | Weight | Letter Spacing | Transform |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Brand Wordmark** | Plus Jakarta Sans | `16px` (`1rem`) | `700` (Bold) | `+0.14em` | `UPPERCASE` |
| **Hero / Gate Title** | Plus Jakarta Sans | `36px–44px` | `700` (Bold) | `+0.04em` | `UPPERCASE` / Title |
| **Page Title (H1)** | Plus Jakarta Sans | `24px–28px` | `700` (Bold) | `-0.01em` | Normal |
| **Section Title (H2)** | Plus Jakarta Sans | `18px` | `600` (SemiBold) | `0em` | Normal |
| **KPI Nominal Saldo** | Plus Jakarta Sans | `32px` (`2rem`) | `700` (Bold) | `-0.02em` | `tabular-nums` |
| **Body & Deskripsi** | Inter | `14px–15px` | `400` (Regular) | `0em` | Normal |
| **Micro Label / Glass Tag** | Inter | `12px` (`0.75rem`) | `500` (Medium) | `+0.02em` | Normal |

---

## 4. Efek Khas: Fluted Glass & Radial Glow (CSS Specification)

Efek visual utama pada referensi diterapkan secara strategis pada **Halaman Gerbang (`/` - Enter your Member ID)**, **Halaman Login (`/login`)**, dan **Header Banner Rekap Kas (`/rekap`)**. **Dilarang** memasang efek blur/glow tepat di belakang tabel angka agar keterbacaan tetap 100%.

```css
/* Container Utama dengan Latar Cream */
.ec-canvas {
  background-color: #F6F0E1;
  color: #14213D;
  position: relative;
  overflow: hidden;
}

/* Orb Pendaran Biru Tua di Belakang Kaca */
.ec-navy-orb {
  position: absolute;
  width: 480px;
  height: 480px;
  border-radius: 9999px;
  background: radial-gradient(
    circle at 40% 40%,
    #1E3A8A 0%,
    #14213D 55%,
    rgba(20, 33, 61, 0) 75%
  );
  filter: blur(48px);
  opacity: 0.88;
  pointer-events: none;
}

/* Panel Kolom Kaca Vertikal (Fluted / Ribbed Glass) */
.ec-fluted-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  backdrop-filter: blur(22px) saturate(120%);
  -webkit-backdrop-filter: blur(22px) saturate(120%);
  background: linear-gradient(
    180deg,
    rgba(252, 249, 240, 0.35) 0%,
    rgba(246, 240, 225, 0.15) 100%
  );
}

.ec-fluted-column {
  border-left: 1px solid rgba(255, 253, 248, 0.55);
  border-right: 1px solid rgba(20, 33, 61, 0.06);
  box-shadow: inset 1px 0 0 rgba(255, 255, 255, 0.4);
}