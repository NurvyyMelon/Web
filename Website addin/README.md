# Addin's Pixel World — Interactive 16-Bit Portfolio

Website profil personal interaktif bergaya desa RPG pixel-art 16-bit (*Harvest Moon / Stardew Valley vibe*) milik **Lalu Muhammad Naufal Farid Addin** (Mahasiswa Universitas Muhammadiyah Yogyakarta • Fokus Belajar Networking).

## Fitur Utama
- **Eksplorasi Desa 16-Bit Interaktif**: Jalan bebas dengan **WASD / Tombol Panah**, **klik peta** (dengan BFS pathfinder otomatis), atau **D-Pad layar sentuh**.
- **6 NPC Interaktif**:
  - **Addin** (Api Unggun) — Tentang Saya, Bio & Status
  - **Mechanic** (`UPGRADES`) — Skill Networking (`LV.5`) & Pemrograman
  - **Instructor** (`PROJECTS`) — Sinkronisasi otomatis repositori terbaru GitHub `@NurvyyMelon`
  - **Archivist** (`JOURNEY`) — Catatan Kuliah (UMY) & Belajar Mandiri
  - **Pet Keeper** (`PETS`) — Hobi & Fun Facts
  - **Crate Keeper** (`CONTACT`) — Email (`adinnaufal9@gmail.com`), LinkedIn, GitHub & Form Pesan
- **Mode Pagi / Sore / Malam + Kunang-Kunang**: Otomatis menyesuaikan jam lokal pengunjung dan bisa diganti manual lewat tombol waktu di HUD.
- **Interaksi Lingkungan**: Duduk di 5 bangku taman, elus 4 hewan peliharaan pixel, buka **Papan Pengumuman** (Target 2026), dan klik **Kotak Pos** untuk kirim pesan cepat.
- **Layar Isi Nama & Jukebox Musik YouTube**: Pengunjung memasukkan nama, memilih karakter, dan memilih apakah ingin memutar musik latar (YouTube IFrame Player API resmi).

## Cara Mengedit Informasi Pribadi
Cukup edit 1 file saja: **`profile-data.js`** lalu simpan dan refresh browser.

## Deploy ke GitHub Pages
Upload seluruh file (`index.html`, `styles.css`, `profile-data.js`, folder `js/`, dan folder `assets/`) ke repositori GitHub Pages (misal `NurvyyMelon.github.io`), lalu aktifkan **Settings → Pages → Branch: `main`**.
