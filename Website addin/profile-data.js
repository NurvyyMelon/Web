/**
 * ============================================================================
 *  DATA PRIBADI WEBSITE PIXEL-ART (EDIT FILE INI SAJA!)
 * ============================================================================
 *  Semua teks, biodata, skill, proyek, perjalanan kuliah, hobi, kontak, dan
 *  dialog NPC di website ini diambil dari file ini.
 *
 *  Tips: Kamu bisa pakai {name} di dalam teks dialog agar otomatis diganti
 *  dengan nama pengunjung yang masuk!
 * ============================================================================
 */

window.PROFILE_DATA = {
  // === PENGATURAN UMUM DUNIA ===
  siteTitle: "Addin's Pixel World — Lalu Muhammad Naufal Farid Addin",
  hubTitle: "ADDIN'S HUB",
  boardNotice: {
    line1: "NETWORK",
    line2: "STUDENT",
    badge: "2026"
  },
  playerDefaultName: "Tamu",
  levelStat: "MHS",
  coinStat: "PING 1ms",
  coinLabel: "",

  // === PLAYLIST MUSIK LATAR (YOUTUBE IFRAME PLAYER RESMI) ===
  // Cukup isi YouTube Video ID (bagian setelah youtu.be/ atau watch?v=)
  music: {
    defaultVolume: 55,
    tracks: [
      {
        id: "_5vLDyfb4m8",
        title: "Pigstep (Minecraft) Jazz",
        artist: "insaneintherainmusic"
      },
      {
        id: "SSkL-n8zZ2U",
        title: "PLAYFUL MASSACRE",
        artist: "AZALI"
      },
      {
        id: "BLJ_o7urUVc",
        title: "Harvest Moon: Back to Nature",
        artist: "Main Theme"
      }
    ]
  },

  // === 1. TENTANG SAYA & BIO (NPC di Api Unggun Tengah) ===
  about: {
    npcName: "Addin",
    npcTitle: "Mahasiswa & Pembelajar Networking",
    badgeNumber: "42",
    fullName: "Lalu Muhammad Naufal Farid Addin",
    role: "Mahasiswa Aktif • Fokus Belajar Networking",
    location: "Yogyakarta, Indonesia",
    availability: "Mahasiswa Aktif • Sedang Mendalami Networking",
    avatarQuote: "\"Pelan-pelan mendalami dunia jaringan sambil terus belajar hal baru di dunia teknologi!\"",
    bio: [
      "Halo! Namaku Lalu Muhammad Naufal Farid Addin, biasanya dipanggil Addin (atau NurvyyMelon di GitHub). Saat ini aku masih menjalani masa kuliah dan belum lulus S1.",
      "Bidang yang sedang aku tekuni dan dalami adalah Networking — mulai dari dasar jaringan komputer, TCP/IP, subnetting, routing & switching, hingga praktikum konfigurasi router. Di sisi lain, aku juga terus belajar dasar pemrograman sedikit demi sedikit."
    ],
    stats: [
      { label: "Status", value: "Kuliah" },
      { label: "Fokus", value: "Network" },
      { label: "Level Net", value: "LV.5" },
      { label: "GitHub", value: "Aktif" }
    ],
    dialogues: [
      "Hei {name}! Selamat datang di desa kecilku! Kenalin, aku Addin — duduk santai dulu dekat api unggun.",
      "Saat ini aku masih kuliah dan sedang mendalami dunia Networking, sambil pelan-pelan belajar pemrograman juga, {name}!",
      "Coba ajak ngobrol 5 penjaga stan lainnya di sekitar alun-alun ini untuk lihat skill, proyek, kuliah, hobi, sampai LinkedIn & GitHub-ku!"
    ]
  },

  // === 2. SKILL & KEAHLIAN (NPC Mechanic di Stan UPGRADES) ===
  skills: {
    npcName: "Mechanic",
    npcTitle: "Teknisi Jaringan & Skill Meter",
    stationLabel: "UPGRADES",
    dialogues: [
      "Selamat datang di bengkel UPGRADES, {name}! Saat ini Addin sedang mendalami jalur Networking — semua skill jaringannya sekarang ada di Level 5 dan terus naik!",
      "Untuk bahasa pemrograman juga masih tahap dasar dan terus latihan pelan-pelan. Setiap hari kumpul EXP baru!"
    ],
    categories: [
      {
        name: "Networking (Fokus Utama)",
        badgeLabel: "SEDANG DIDALAMI",
        icon: "network",
        tier: "pro",
        items: [
          { name: "Jaringan Komputer (TCP/IP, LAN/WAN)", level: 50, rank: "LV.5" },
          { name: "Subnetting, Routing & Switching", level: 50, rank: "LV.5" },
          { name: "Network Troubleshooting & Monitoring", level: 50, rank: "LV.5" },
          { name: "Konfigurasi Router / Lab (MikroTik & Cisco)", level: 50, rank: "LV.5" }
        ]
      },
      {
        name: "Pemrograman (Masih Belajar)",
        badgeLabel: "TAHAP DASAR",
        icon: "code",
        tier: "learning",
        items: [
          { name: "HTML & CSS Dasar", level: 40, rank: "LV.4" },
          { name: "JavaScript Dasar", level: 30, rank: "LV.3" },
          { name: "Python / Scripting Dasar", level: 30, rank: "LV.3" },
          { name: "Git & GitHub (@NurvyyMelon)", level: 40, rank: "LV.4" }
        ]
      }
    ],
    badges: [
      "TCP/IP & Subnetting",
      "Routing & Switching",
      "VLAN & LAN Setup",
      "Troubleshooting Jaringan",
      "Simulasi Topologi",
      "Dasar Web & GitHub",
      "Sedang Mendalami Networking"
    ]
  },

  // === 3. PROYEK & PORTOFOLIO (NPC Instructor di Gedung PROJECTS) ===
  projects: {
    npcName: "Instructor",
    npcTitle: "Arsip Repo GitHub Terbaru",
    stationLabel: "PROJECTS",
    githubUsername: "NurvyyMelon",   // Otomatis sinkron repo terbaru dari GitHub!
    dialogues: [
      "Halo {name}, masuk ke gedung PROJECTS! Di sini tersimpan repositori GitHub terbaru milik @NurvyyMelon.",
      "Klik tombol BUKA REPO untuk langsung melihat kodenya di GitHub ya, {name}!"
    ],
    items: [
      {
        title: "FirstFlask_045",
        year: "Nov 2026",
        tag: "CSS • Flask",
        color: "#22c55e",
        summary: "Proyek web pertamaku menggunakan Python Flask dan styling CSS — repositori paling baru di GitHub @NurvyyMelon.",
        tech: ["CSS", "Python", "Flask"],
        demoUrl: "#",
        repoUrl: "https://github.com/NurvyyMelon/FirstFlask_045"
      },
      {
        title: "Neko-Brick-Game",
        year: "Nov 2026",
        tag: "Game Project",
        color: "#f59e0b",
        summary: "Eksperimen mini-game bertema kucing penghancur balok (Brick Game) yang seru dan ringan.",
        tech: ["Game Dev", "GitHub"],
        demoUrl: "#",
        repoUrl: "https://github.com/NurvyyMelon/Neko-Brick-Game"
      },
      {
        title: "ModifyGameBrickBreaker_045",
        year: "Nov 2026",
        tag: "Python Game",
        color: "#38bdf8",
        summary: "Modifikasi game klasik Brick Breaker dengan Python untuk latihan logika game, kolisi, dan struktur kode.",
        tech: ["Python", "Brick Breaker", "Latihan"],
        demoUrl: "#",
        repoUrl: "https://github.com/NurvyyMelon/ModifyGameBrickBreaker_045"
      },
      {
        title: "TkinterSQLite_0045",
        year: "Okt 2026",
        tag: "Python GUI",
        color: "#a855f7",
        summary: "Aplikasi desktop GUI menggunakan Python Tkinter yang terhubung dengan database lokal SQLite.",
        tech: ["Python", "Tkinter", "SQLite"],
        demoUrl: "#",
        repoUrl: "https://github.com/NurvyyMelon/TkinterSQLite_0045"
      },
      {
        title: "Tkinter_045",
        year: "Okt 2026",
        tag: "Python GUI",
        color: "#ec4899",
        summary: "Latihan pembuatan antarmuka aplikasi desktop sederhana menggunakan modul Tkinter di Python.",
        tech: ["Python", "Tkinter", "GUI"],
        demoUrl: "#",
        repoUrl: "https://github.com/NurvyyMelon/Tkinter_045"
      },
      {
        title: "ClassPython_0045",
        year: "Okt 2026",
        tag: "Python OOP",
        color: "#14b8a6",
        summary: "Latihan pemrograman berorientasi objek (Class & Object) menggunakan bahasa Python.",
        tech: ["Python", "OOP", "Class"],
        demoUrl: "#",
        repoUrl: "https://github.com/NurvyyMelon/ClassPython_0045"
      }
    ]
  },

  // === 4. PENGALAMAN & PENDIDIKAN (NPC Archivist di Stan JOURNEY) ===
  journey: {
    npcName: "Archivist",
    npcTitle: "Catatan Kuliah & Perjalanan",
    stationLabel: "JOURNEY",
    dialogues: [
      "Halo {name}! Di ruang arsip JOURNEY ini tersimpan catatan perjalanan kuliah dan proses belajar Networking Addin saat ini.",
      "Masih menempuh pendidikan kuliah (belum S1), dan terus mengumpulkan EXP dari praktikum jaringan serta belajar mandiri!"
    ],
    experience: [
      {
        period: "Sekarang",
        role: "Belajar Mandiri — Networking & Lab Simulasi",
        org: "Eksplorasi Mandiri",
        details: "Rutin belajar mandiri mendalami topologi jaringan, latihan konfigurasi router/switch, pembagian subnet, dan menyelesaikan kasus troubleshooting koneksi."
      },
      {
        period: "Sekarang",
        role: "Belajar Mandiri — Pemrograman & Eksperimen Proyek",
        org: "GitHub (@NurvyyMelon)",
        details: "Pelan-pelan belajar pemrograman dasar (Python, Tkinter, Flask, HTML/CSS) lewat latihan mandiri dan mendokumentasikan progresnya di GitHub."
      },
      {
        period: "Sehari-hari",
        role: "Eksplorasi Mandiri Dunia IT",
        org: "Otodidak & Praktik Langsung",
        details: "Lebih banyak belajar secara mandiri dari dokumentasi, video tutorial, dan uji coba langsung tanpa terikat organisasi kampus."
      }
    ],
    education: [
      {
        period: "Sedang Berjalan",
        degree: "Mahasiswa Aktif (Menjalani Kuliah — Belum Lulus S1)",
        school: "Universitas Muhammadiyah Yogyakarta",
        details: "Saat ini masih fokus menempuh perkuliahan di Universitas Muhammadiyah Yogyakarta sambil terus mendalami Networking dan dasar pemrograman."
      },
      {
        period: "Sedang Dijalani",
        degree: "Pendalaman Jaringan Komputer & Infrastruktur",
        school: "Lab Simulasi & Sumber Belajar Online",
        details: "Sedang memperdalam konsep TCP/IP, subnetting, routing-switching, keamanan jaringan dasar, serta praktik langsung lewat simulator."
      }
    ]
  },

  // === 5. HOBI, PET & FUN FACTS (NPC Pet Keeper di Area PETS) ===
  hobbies: {
    npcName: "Pet Keeper",
    npcTitle: "Penjaga Hobi & Fun Facts",
    stationLabel: "PETS",
    dialogues: [
      "Pssst, {name}! Di luar urusan kuliah dan latihan jaringan, ini dia hal-hal seru yang disukai Addin di waktu santai!",
      "Hewan-hewan pixel lucu di desa ini juga terinspirasi dari dunia game santai yang sering dimainkan."
    ],
    items: [
      {
        icon: "gamepad",
        title: "Main Game Pixel & Co-op",
        desc: "Suka main game santai dan co-op bareng teman (termasuk game bergaya pixel-art dan survival di Roblox!)."
      },
      {
        icon: "network",
        title: "Ngoprek Jaringan & Perangkat",
        desc: "Paling seru kalau lagi belajar topologi jaringan, latihan setting router, atau nyari penyebab koneksi bermasalah."
      },
      {
        icon: "music",
        title: "Dengerin Musik & Santai",
        desc: "Teman wajib waktu ngerjain tugas kuliah atau latihan ngoprek lab jaringan."
      },
      {
        icon: "coffee",
        title: "Nongkrong & Cari Ilmu Baru",
        desc: "Suka bertukar pikiran soal teknologi, jaringan, dan mencoba hal baru walaupun mulai dari nol."
      }
    ],
    funFacts: [
      "Lebih senang ngoprek kabel LAN, IP address, dan router dibanding disuruh bikin algoritma pemrograman rumit.",
      "Punya username GitHub @NurvyyMelon — unik dan gampang diingat!",
      "Masih terus semangat belajar Networking dan dunia IT dari dasar sambil kuliah."
    ]
  },

  // === 6. KONTAK & SOSIAL MEDIA (NPC Crate Keeper di Pojok Kanan Bawah) ===
  contact: {
    npcName: "Crate Keeper",
    npcTitle: "Kurir Tautan & Sosial Media",
    stationLabel: "CONTACT",
    dialogues: [
      "Halo {name}! Mau terhubung dengan Lalu Muhammad Naufal Farid Addin? Tautan LinkedIn dan GitHub resminya tersimpan rapi di peti ini!",
      "Jangan sungkan buat say hi atau diskusi soal networking dan kuliah ya, {name}!"
    ],
    email: "adinnaufal9@gmail.com",
    statusNote: "Silakan salin email atau kirim pesan langsung — senang banget kalau mau kenalan, diskusi networking, belajar bareng, atau kolaborasi!",
    socials: [
      {
        name: "LinkedIn",
        handle: "Lalu Muhammad Naufal Farid Addin",
        url: "https://www.linkedin.com/in/lalu-muhammad-naufal-farid-addin-45a78b39a/",
        color: "#0284c7",
        tag: "PROFIL"
      },
      {
        name: "GitHub",
        handle: "@NurvyyMelon",
        url: "https://github.com/NurvyyMelon",
        color: "#334155",
        tag: "KODE"
      }
    ]
  },

  // === 7. PAPAN PENGUMUMAN POJOK KANAN ATAS (TARGET & ROADMAP 2026) ===
  noticeBoard: {
    title: "PAPAN PENGUMUMAN DESA — TARGET 2026",
    subtitle: "Catatan target belajar mandiri & perjalanan kuliah Addin di UMY",
    items: [
      {
        done: true,
        tag: "NETWORKING",
        title: "Memperkuat Fundamental TCP/IP, Subnetting & VLAN",
        note: "Sudah mencapai LV.5 lewat latihan mandiri & simulasi topologi jaringan."
      },
      {
        done: false,
        tag: "LAB",
        title: "Pendalaman Routing, Switching & Lab MikroTik / Cisco",
        note: "Sedang berjalan — rutin latihan konfigurasi router, firewall dasar, dan troubleshooting."
      },
      {
        done: false,
        tag: "SERTIFIKASI",
        title: "Persiapan Sertifikasi Dasar Networking (MTCNA / CCNA)",
        note: "Target jangka menengah selama masa perkuliahan untuk memvalidasi skill jaringan."
      },
      {
        done: false,
        tag: "CODING",
        title: "Terus Update Eksperimen & Repo Baru di GitHub @NurvyyMelon",
        note: "Pelan-pelan mengasah Python, Flask, dan dasar web sambil mendokumentasikan progres."
      }
    ]
  }
};
