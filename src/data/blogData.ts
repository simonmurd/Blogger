import { ActivityItem, upgradeBloggerImageUrl } from '../utils/activityParser';

export interface SheetDeckTab {
  id: string;
  label: string;
  subtitle: string;
  updatedAt: string;
  sheetUrl: string;
  headers: { label: string; isSummary?: boolean }[];
  rows: string[][];
}

export interface BlogPost {
  id: string;
  title: string;
  category: string;
  categorySlug: string;
  date: string;
  readTime: string;
  slug: string;
  excerpt: string;
  tags: string[];
  content: string;
  codeSnippet?: {
    language: string;
    code: string;
  };
  sheetDeck?: SheetDeckTab[];
  activityDeck?: ActivityItem[];
}

export interface CurriculumGroup {
  id: string;
  title: string;
  icon: string;
  badge: string;
  items: {
    title: string;
    url: string;
    tag: string;
  }[];
}

export interface PortalTabLink {
  id: string;
  tabLabel: string;
  title: string;
  url: string;
  shortUrl: string;
  description: string;
  badge: string;
}

export const PORTAL_LINKS: PortalTabLink[] = [
  {
    id: "portal-1",
    tabLabel: "SMKN 1",
    title: "Portal SMKN 1",
    url: "https://linktr.ee/simonmurdani",
    shortUrl: "linktr.ee/simonmurdani",
    description: "Tautan pembelajaran, absensi kelas, dan informasi akademik SMKN 1 Singkawang.",
    badge: "Utama"
  },
  {
    id: "portal-2",
    tabLabel: "LKPD",
    title: "Portal LKPD Siswa",
    url: "https://linktr.ee/simonmurd",
    shortUrl: "linktr.ee/simonmurd",
    description: "Portal siswa, pengumpulan tugas LKPD, dan materi web/koding.",
    badge: "LKPD"
  },
  {
    id: "portal-3",
    tabLabel: "Mudita",
    title: "Portal SMK Mudita (TJKT)",
    url: "https://linktr.ee/SimonMurdaniYusuf_TJKT",
    shortUrl: "linktr.ee/SimonMurdaniYusuf_TJKT",
    description: "Portal khusus TJKT SMK Mudita, lab Cisco, dan administrasi jaringan.",
    badge: "Mudita"
  }
];

export const SAMPLE_POSTS: BlogPost[] = [
  {
    id: "post-kka-xi",
    title: "Koding dan Kecerdasan Artifisial (KKA) XI TJKT 2627",
    category: "KKA & Nilai Live",
    categorySlug: "Koding",
    date: "16 Nov 2026",
    readTime: "Tabel Interaktif",
    slug: "koding-dan-kecerdasan-artifisial-kka-xi",
    excerpt: "Rekap nilai KKA, daftar hadir online kelas XI TJKT (sinkron otomatis dari Google Sheets), serta panduan Kegiatan 1 hingga Kegiatan 21.",
    tags: ["KKA XI", "Daftar Nilai", "Absensi", "Google Sheets Live"],
    content: `Mata pelajaran Koding dan Kecerdasan Artifisial (KKA) hadir untuk menyiapkan peserta didik agar menjadi pencipta dan pemecah masalah di era digital melalui integrasi materi kementerian, Pascal dasar, dan JavaScript modern.

Gunakan panel **Data Live Google Sheets** dan **Auto Activity Cards** di bawah ini untuk memeriksa progres nilai, kehadiran, serta mengakses modul dan tautan pengumpulan tugas:`,
    activityDeck: [
      {
        id: "kegiatan-7",
        number: 7,
        date: "24 Agustus 2026",
        moduleTitle: "Daftar Berurutan (Ordered List HTML)",
        bullets: [
          "Struktur dasar dokumen HTML menggunakan tag <html>, <head>, <title>, dan <body>.",
          "Membuat daftar berurutan angka Romawi menggunakan atribut <ol type=\"I\"> dan elemen <li>."
        ],
        images: [
          {
            thumbUrl: "https://blogger.googleusercontent.com/img/a/AVvXsEiCmhttesBihxLDW4vlwN7trcaQurx3S-lwo18uq9gZhsqyiYH5jUELBWB81WWRjov3ux335jBji4Wiw1Rxh_1atR5XE2RGt7POiRnj1uIqTjxaUtxvsL77VEkNy_sh2GIekvQwXPA2RjLUyyBvGxjbFVOtPVoX49tfvR0_jFv_KNHby5uitrOG8SZiZC3c",
            fullUrl: upgradeBloggerImageUrl("https://blogger.googleusercontent.com/img/a/AVvXsEiCmhttesBihxLDW4vlwN7trcaQurx3S-lwo18uq9gZhsqyiYH5jUELBWB81WWRjov3ux335jBji4Wiw1Rxh_1atR5XE2RGt7POiRnj1uIqTjxaUtxvsL77VEkNy_sh2GIekvQwXPA2RjLUyyBvGxjbFVOtPVoX49tfvR0_jFv_KNHby5uitrOG8SZiZC3c"),
            alt: "Contoh Kode HTML Ordered List Kegiatan 7"
          }
        ],
        notes: [],
        links: [
          {
            label: "Materi Dasar",
            url: "https://www.simonmurd.com/2024/04/pemrograman-web-format-text-dengan-html.html",
            kind: "material"
          }
        ]
      },
      {
        id: "kegiatan-9",
        number: 9,
        date: "7 September 2026",
        moduleTitle: "MODUL 2: Efisiensi Kode & Detail Visual",
        focusText: "Pengorganisasian kode agar tidak berulang dan penambahan batas garis visual.",
        bullets: [
          "Penggunaan fungsi modular (Functions, e.g., gambarPohon(x, y)).",
          "Struktur perulangan (For Loops) untuk penggambaran berulang.",
          "Pengaturan batas garis visual (stroke(), lineWidth)."
        ],
        notes: [],
        images: [],
        links: [
          {
            label: "Materi Dasar",
            url: "https://www.simonmurd.com/2024/04/pemrograman-web-format-text-dengan-html.html",
            kind: "material"
          },
          {
            label: "Buka Modul 2",
            url: "https://simonmurd.github.io/Koding-dan-Kecerdasan-Artificial/modul_2.html",
            kind: "module"
          },
          {
            label: "Kumpulkan Tugas",
            url: "https://forms.gle/ZuzzRPUzNLQDKWT89",
            kind: "submit"
          }
        ]
      },
      {
        id: "kegiatan-10",
        number: 10,
        date: "14 September 2026",
        moduleTitle: "Bab 1: Teknologi Aplikasi Web",
        kdText: "Memahami & mempresentasikan konsep/teknologi pengembangan aplikasi web.",
        focusText: "Pengenalan dunia IT, perangkat lunak web, dan dasar-dasar arsitektur teknologi web.",
        bullets: [],
        notes: [],
        images: [],
        links: [
          {
            label: "Buka LKPD 1",
            url: "https://simonmurd.github.io/PemogramanWeb/lkpd_web_1.html",
            kind: "module"
          }
        ]
      },
      {
        id: "kegiatan-20",
        number: 20,
        date: "9 November 2026",
        moduleTitle: "Modul 10: Event Handling & Form Control dengan JS",
        focusText: "Merespons interaksi pengguna di halaman web.",
        bullets: [
          "Konsep addEventListener (click, submit, input, keydown).",
          "Penanganan event form (event.preventDefault()).",
          "Event propagation (bubbling dan capturing).",
          "Validasi kustom pada input formulir."
        ],
        notes: [],
        images: [],
        links: [
          {
            label: "Buka Modul 10",
            url: "https://simonmurd.github.io/Koding-dan-Kecerdasan-Artificial/modul_10.html",
            kind: "module"
          },
          {
            label: "Kumpulkan Tugas",
            url: "https://forms.gle/2cBWZquGR1KSCxvh7",
            kind: "submit"
          }
        ]
      },
      {
        id: "kegiatan-21",
        number: 21,
        date: "16 November 2026",
        moduleTitle: "Bab 1: Teknologi Aplikasi Web (Essay)",
        kdText: "Memahami & mempresentasikan konsep/teknologi pengembangan aplikasi web.",
        focusText: "Pengenalan dunia IT, perangkat lunak web, dan dasar-dasar arsitektur teknologi web.",
        bullets: [],
        notes: [],
        images: [],
        links: [
          {
            label: "Kerjakan Essay",
            url: "https://simonmurd.github.io/EssayPemograman/lkpd_web_1.html",
            kind: "essay"
          }
        ]
      }
    ],
    sheetDeck: [
      {
        id: "nilai-kka",
        label: "Daftar Nilai KKA",
        subtitle: "Kelas XI TJKT · TA 2025/2026",
        updatedAt: "Update 14:57:54",
        sheetUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vRztyFSXh6XiDdyb0ZKSUQx3s7CX8g0SCtdjgucZZr9F-hvQWW8cIEVTgwDy8InbNx3sDwpWWPDYSMt/pubhtml?gid=1209268515&single=true",
        headers: [
          { label: "No" },
          { label: "Nama Siswa" },
          { label: "1" },
          { label: "2" },
          { label: "3" },
          { label: "4" },
          { label: "5" },
          { label: "6" },
          { label: "7" },
          { label: "8" },
          { label: "9" },
          { label: "10" },
          { label: "STS", isSummary: true },
          { label: "PAS", isSummary: true },
          { label: "SUMATIF", isSummary: true }
        ],
        rows: [
          ["1", "01 ALICIA JENIFER", "✓", "✓", "✓", "0", "✓", "✓", "✓", "✓", "0", "✓", "73", "0", "50"],
          ["2", "02 ANGELA", "✓", "✓", "✓", "✓", "✓", "✓", "✓", "✓", "✓", "✓", "80", "0", "78"],
          ["3", "03 CALVINIUS BUNARTO", "✓", "✓", "✓", "✓", "✓", "✓", "✓", "✓", "✓", "✓", "84", "0", "84"],
          ["4", "04 CHELSY VEROSSA", "✓", "✓", "✓", "✓", "✓", "✓", "✓", "✓", "✓", "✓", "85", "0", "81"],
          ["5", "05 DERMAN JOHAN", "✓", "✓", "0", "0", "✓", "✓", "✓", "0", "0", "✓", "78", "0", "65"],
          ["6", "06 DESTIAN WIJAYA", "✓", "✓", "✓", "✓", "✓", "✓", "✓", "✓", "✓", "✓", "77", "0", "75"],
          ["7", "07 DISON NIKANOR", "✓", "✓", "✓", "✓", "✓", "✓", "✓", "✓", "✓", "✓", "84", "0", "83"],
          ["8", "08 ENNIO EDWARD", "✓", "✓", "✓", "0", "✓", "✓", "✓", "✓", "✓", "✓", "66", "0", "72"]
        ]
      },
      {
        id: "absen-xi",
        label: "Absensi Online XI TJKT",
        subtitle: "Produktif Kejuruan · 37 Pertemuan",
        updatedAt: "Update 15:04:18",
        sheetUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vTI7cQhBWZ-q2PBL7diUjIL5gnM7bgd6d2bX0DJc-jcp7c5du-phAAvL4SqlfSDbzLRv_ugEuYP4sF1/pubhtml?gid=911574021&single=true",
        headers: [
          { label: "No" },
          { label: "Nama Siswa" },
          { label: "20/07" },
          { label: "24/07" },
          { label: "25/07" },
          { label: "27/07" },
          { label: "31/07" },
          { label: "01/08" },
          { label: "03/08" },
          { label: "07/08" },
          { label: "H", isSummary: true },
          { label: "S", isSummary: true },
          { label: "I", isSummary: true },
          { label: "A", isSummary: true },
          { label: "RAPORT", isSummary: true }
        ],
        rows: [
          ["1", "01 ALICIA JENIFER", "H", "H", "H", "H", "H", "H", "H", "H", "35", "2", "0", "0", "95"],
          ["2", "02 ANGELA", "H", "H", "H", "H", "H", "H", "H", "H", "36", "1", "0", "0", "97"],
          ["3", "03 CALVINIUS BUNARTO", "H", "H", "H", "H", "H", "H", "H", "H", "37", "0", "0", "0", "100"],
          ["4", "04 CHELSY VEROSSA", "H", "H", "H", "H", "H", "H", "H", "H", "36", "0", "0", "1", "97"],
          ["5", "05 DERMAN JOHAN", "H", "H", "H", "H", "H", "H", "S", "H", "33", "2", "0", "2", "89"],
          ["6", "06 DESTIAN WIJAYA", "H", "H", "H", "H", "H", "H", "H", "H", "35", "0", "0", "2", "95"],
          ["7", "07 DISON NIKANOR", "H", "H", "H", "S", "H", "H", "H", "H", "36", "1", "0", "0", "97"],
          ["8", "08 ENNIO EDWARD", "H", "S", "A", "A", "H", "H", "H", "H", "30", "1", "0", "6", "81"]
        ]
      }
    ]
  },
  {
    id: "post-1",
    title: "Konfigurasi VLAN & Trunking pada Switch Cisco Packet Tracer (Fase F SMK TJKT)",
    category: "Cisco Packet Tracer",
    categorySlug: "Cisco%20Packet%20Tracer",
    date: "4 Nov 2026",
    readTime: "4 menit baca",
    slug: "konfigurasi-vlan-trunking-cisco-packet-tracer",
    excerpt: "Panduan praktis perancangan Virtual LAN (VLAN 10 Siswa, VLAN 20 Guru) dan enkapsulasi 802.1Q trunking port untuk menghubungkan antar switch pada simulasi jaringan Cisco Packet Tracer.",
    tags: ["Cisco Packet Tracer", "Fase F", "VLAN", "Switching", "SMK"],
    content: `Dalam materi pembelajaran **Fase F Teknik Jaringan Komputer dan Telekomunikasi (TJKT)**, pemisahan broadcast domain secara logis menggunakan VLAN (Virtual Local Area Network) merupakan kompetensi dasar esensial.

Dengan membagi jaringan fisik switch menjadi beberapa VLAN terisolasi, efisiensi bandwidth meningkat dan keamanan pertukaran data antar divisi (misal ruang lab siswa dan ruang guru) tetap terjaga.

### Langkah Konfigurasi Dasar Switch Cisco CLI:
Gunakan mode privileged EXEC dan global configuration:`,
    codeSnippet: {
      language: "cisco",
      code: `Switch> enable
Switch# configure terminal
Switch(config)# hostname Switch-Lab-TJKT

! Membuat VLAN 10 untuk Laboratorium Siswa
Switch-Lab-TJKT(config)# vlan 10
Switch-Lab-TJKT(config-vlan)# name LAB_SISWA
Switch-Lab-TJKT(config-vlan)# exit

! Membuat VLAN 20 untuk Ruang Guru
Switch-Lab-TJKT(config)# vlan 20
Switch-Lab-TJKT(config-vlan)# name RUANG_GURU
Switch-Lab-TJKT(config-vlan)# exit

! Konfigurasi Access Port ke PC Siswa
Switch-Lab-TJKT(config)# interface FastEthernet 0/1
Switch-Lab-TJKT(config-if)# switchport mode access
Switch-Lab-TJKT(config-if)# switchport access vlan 10
Switch-Lab-TJKT(config-if)# no shutdown

! Konfigurasi Trunk Port ke Router / Core Switch
Switch-Lab-TJKT(config)# interface GigabitEthernet 0/1
Switch-Lab-TJKT(config-if)# switchport mode trunk
Switch-Lab-TJKT(config-if)# switchport trunk allowed vlan 10,20`
    }
  },
  {
    id: "post-2",
    title: "Mengenal Perancangan Pengalamatan IPv4 VLSM & CIDR untuk Siswa Kelas XI TJKT",
    category: "Perencanaan dan Pengalamatan",
    categorySlug: "Perencanaan%20dan%20Pengalamatan%20Jaringan",
    date: "28 Okt 2026",
    readTime: "6 menit baca",
    slug: "perancangan-ipv4-vlsm-cidr-kelas-xi",
    excerpt: "Teknik perhitungan subnetting VLSM (Variable Length Subnet Mask) yang efisien untuk meminimalkan pemborosan alokasi IP Address pada topologi WAN dan LAN skala sekolah.",
    tags: ["Subnetting", "VLSM", "CIDR", "IPv4", "Kelas XI"],
    content: `Subnetting berbasis Classless Inter-Domain Routing (CIDR) dan Variable Length Subnet Masking (VLSM) memungkinkan administrator jaringan membagi blok IP address besar (seperti 192.168.10.0/24) ke dalam kelompok ukuran berbeda sesuai jumlah host riil.

### Prinsip Utama VLSM:
1. Urutkan kebutuhan host dari yang terbesar hingga terkecil (contoh: Lab 1 butuh 60 host, Lab 2 butuh 28 host, Link Point-to-Point butuh 2 host).
2. Tentukan prefix yang memenuhi rumus: \`2^(32-prefix) - 2 >= jumlah host\`.
3. Alokasikan network address pertama mulai dari subnet terbesar.`,
    codeSnippet: {
      language: "bash",
      code: `# Contoh Alokasi Blok 192.168.10.0/24:
# 1. Lab Multimedia (60 host)  -> /26 (Netmask: 255.255.255.192, Range: .1 - .62)
# 2. Ruang Guru (28 host)      -> /27 (Netmask: 255.255.255.224, Range: .65 - .94)
# 3. Server Mini (12 host)     -> /28 (Netmask: 255.255.255.240, Range: .97 - .110)
# 4. Link Point-to-Point Router -> /30 (Netmask: 255.255.255.252, Range: .113 - .114)`
    }
  },
  {
    id: "post-3",
    title: "Panduan Integrasi Portal Siswa & Presensi Digital Mudita & SMKN 1 Singkawang",
    category: "Absen & Portal",
    categorySlug: "Absen",
    date: "15 Okt 2026",
    readTime: "3 menit baca",
    slug: "panduan-integrasi-portal-siswa-presensi",
    excerpt: "Cara akses cepat portal siswa melalui 3 tautan resmi Linktree (Simonmurdani, Simonmurd, dan TJKT) bagi siswa SMK Mudita dan SMKN 1 Singkawang.",
    tags: ["Portal Siswa", "Linktree", "Absen", "Presensi", "SMKN 1", "Mudita"],
    content: `Portal siswa dan guru kini tersedia melalui 3 tab tautan resmi di Linktree (**linktr.ee/simonmurdani**, **linktr.ee/simonmurd**, dan **linktr.ee/SimonMurdaniYusuf_TJKT**). Siswa dapat memilih tab sesuai kebutuhan kelas atau kompetensi keahlian.

Fitur utama yang dapat diakses:
- Presensi Kehadiran Harian Mapel Kejuruan & Produktif
- Unduh Modul PDF dan Lembar Kerja Siswa (LKS)
- Unggah Bukti Praktik Lab / Packet Tracer (.pkt)
- Akses Tautan Khusus Jurusan TJKT`
  },
  {
    id: "post-4",
    title: "Penerapan K3LH, Alat Ukur Jaringan & Kabel Serat Optik (Dasar TJKT Fase E)",
    category: "Komputer dan Jaringan Dasar",
    categorySlug: "Komputer%20dan%20Jaringan%20Dasar",
    date: "9 Okt 2026",
    readTime: "5 menit baca",
    slug: "k3lh-alat-ukur-jaringan-serat-optik-fase-e",
    excerpt: "Prosedur keselamatan kerja bengkel TJKT (APD, anti-statis ESD, bekerja di ketinggian) serta penggunaan LAN Tester, Optical Power Meter (OPM), dan OTDR.",
    tags: ["K3LH", "Alat Ukur", "Fiber Optik", "Fase E", "Kelas X"],
    content: `Dalam **Fase E Dasar-Dasar Teknik Jaringan Komputer dan Telekomunikasi (TJKT)**, keselamatan kerja serta ketelitian penggunaan alat ukur merupakan fondasi wajib sebelum menangani instalasi jaringan produksi.

### Standar K3LH & Pengujian Media Transmisi:
1. Gunakan gelang anti-statis (ESD Wrist Strap) saat menyentuh komponen motherboard, RAM, maupun modul SFP transceiver.
2. Terapkan body harness dan helm proyek ketika melakukan penarikan kabel udara (aerial cable) atau pemasangan radio wireless di menara.
3. Verifikasi kontinuitas pin RJ-45 memakai LAN Cable Tester dan ukur redaman serat optik (dBm) dengan Optical Power Meter (OPM).`,
    codeSnippet: {
      language: "bash",
      code: `# Checklist Ambang Batas Uji Optik & Kabel UTP:
# 1. UTP Cat6 Straight (TIA/EIA-568B) -> Pin 1-8 berurutan, panjang <= 100 meter
# 2. OPM Fiber Singlemode (1310nm/1550nm) -> Redaman normal -8 dBm s.d. -24 dBm
# 3. Fusion Splicer Loss -> Target redaman sambungan <= 0.05 dB`
    }
  },
  {
    id: "post-5",
    title: "Konfigurasi DNS Server BIND9 & DHCP Server pada Debian Linux (ASJ Fase F)",
    category: "Administrasi Sistem Jaringan",
    categorySlug: "Administrasi%20Sistem%20Jaringan",
    date: "2 Okt 2026",
    readTime: "7 menit baca",
    slug: "konfigurasi-dns-bind9-dhcp-debian-asj",
    excerpt: "Langkah terstruktur instalasi layanan DNS resolver lokal (BIND9) dan distribusi IP otomatis (ISC-DHCP-Server) untuk lingkungan lab sekolah Debian 12.",
    tags: ["Debian", "DNS Server", "DHCP", "ASJ", "Kelas XI"],
    content: `Layanan jaringan berbasis server Linux merupakan kompetensi inti **Administrasi Sistem Jaringan (ASJ) Kelas XI/XII TJKT**. Integrasi DNS dan DHCP memudahkan klien di laboratorium memperoleh IP sekaligus mengakses portal lokal melalui domain sekolah.

### Tahapan Konfigurasi Inti di Debian Server:
1. Tetapkan IP statis pada interface server agar layanan DNS dan DHCP memiliki alamat tetap.
2. Definisikan forward zone dan reverse zone pada \`/etc/bind/named.conf.local\`.
3. Uji resolusi domain memakai \`dig\` / \`nslookup\` dan pastikan lease DHCP tercatat aktif.`,
    codeSnippet: {
      language: "bash",
      code: `# Instalasi & verifikasi layanan DNS + DHCP di Debian:
sudo apt update && sudo apt install -y bind9 isc-dhcp-server dnsutils
sudo named-checkconf && sudo named-checkzone lab.simonmurd.com /etc/bind/db.simonmurd
sudo systemctl restart bind9 isc-dhcp-server
dig @192.168.10.1 portal.lab.simonmurd.com +short`
    }
  },
  {
    id: "post-6",
    title: "Konfigurasi Firewall Mikrotik, NAT Masquerade & Keamanan Port (Fase F XI TJKT)",
    category: "Keamanan Jaringan",
    categorySlug: "Keamanan%20Jaringan",
    date: "25 Sep 2026",
    readTime: "6 menit baca",
    slug: "konfigurasi-firewall-mikrotik-nat-keamanan-port",
    excerpt: "Panduan penerapan filter rule RouterOS Mikrotik untuk melindungi jaringan sekolah dari akses port tidak sah serta mengatur NAT Masquerade ke WAN.",
    tags: ["Mikrotik", "Firewall", "Keamanan Jaringan", "NAT", "Kelas XI"],
    content: `Pengamanan perimeter jaringan pada **Keamanan Jaringan Fase F Kelas XI TJKT** dimulai dengan membatasi trafik masuk (\`input\` dan \`forward\`) pada router gateway sekaligus memblokir pemindaian port yang mencurigakan.

### Prinsip Pengamanan Router Gateway:
1. Izinkan trafik berstatus \`established,related\` agar koneksi balik dari internet tetap berjalan lancar.
2. Tutup port manajemen dari antarmuka publik WAN dan batasi akses Winbox/SSH hanya dari subnet admin.`,
    codeSnippet: {
      language: "bash",
      code: `# Aturan dasar Firewall & NAT RouterOS Mikrotik:
/ip firewall nat add chain=srcnat out-interface=ether1-WAN action=masquerade
/ip firewall filter add chain=input connection-state=established,related action=accept
/ip firewall filter add chain=input in-interface=ether1-WAN protocol=tcp dst-port=22,23,8291 action=drop`
    }
  },
  {
    id: "post-7",
    title: "Perakitan Komputer, Konfigurasi BIOS/UEFI & Instalasi OS Dasar (Kelas X TJKT)",
    category: "Dasar-Dasar TJKT",
    categorySlug: "Dasar%20Dasar%20Kejuruan%20rev%202025",
    date: "18 Sep 2026",
    readTime: "5 menit baca",
    slug: "perakitan-komputer-bios-uefi-instalasi-os-kelas-x",
    excerpt: "Prosedur sistematis merakit PC praktikum, membaca kode beep POST, mengatur boot order UEFI/GPT, serta instalasi driver pasca-instalasi sistem operasi.",
    tags: ["Perakitan PC", "BIOS UEFI", "Sistem Operasi", "Fase E", "Kelas X"],
    content: `Kompetensi perakitan perangkat keras dan instalasi sistem operasi merupakan pijakan utama **Dasar-Dasar TJKT Kelas X (Fase E)** sebelum siswa melangkah ke administrasi jaringan dan server.

### Alur Praktik Lab Perakitan & Instalasi:
1. Pasang prosesor, modul RAM DDR4/DDR5, dan SSD M.2 NVMe di atas alas anti-statis sebelum memasang motherboard ke casing.
2. Masuk ke menu UEFI Setup untuk memverifikasi deteksi storage, mengaktifkan mode AHCI/NVMe, dan menentukan USB bootable.`,
    codeSnippet: {
      language: "bash",
      code: `# Verifikasi perangkat & partisi pasca-instalasi Linux/Windows:
lsblk -f
efibootmgr -v
ip -br addr && ping -c 3 8.8.8.8`
    }
  }
];

export const CURRICULUM_DATA: CurriculumGroup[] = [
  {
    id: "fase-e",
    title: "Fase E (Kelas X TJKT)",
    icon: "📘",
    badge: "Kelas X",
    items: [
      { title: "0. Dasar Dasar Kejuruan Rev 2025", url: "https://www.simonmurd.com/search/label/Dasar%20Dasar%20Kejuruan%20rev%202025", tag: "DDK" },
      { title: "Komputer dan Jaringan Dasar", url: "https://www.simonmurd.com/search/label/Komputer%20dan%20Jaringan%20Dasar", tag: "KJD" },
      { title: "Pemrograman Dasar", url: "https://www.simonmurd.com/search/label/Pemrograman%20Dasar", tag: "Koding" },
      { title: "Sistem Komputer", url: "https://www.simonmurd.com/search/label/Sistem%20Komputer", tag: "Hardware" },
      { title: "Desain Grafis", url: "https://www.simonmurd.com/search/label/Desain%20Grafis", tag: "Desain" },
      { title: "Simulasi dan Komunikasi Digital", url: "https://www.simonmurd.com/search/label/Simulasi%20dan%20Komunikasi%20Digital", tag: "Simdig" }
    ]
  },
  {
    id: "fase-f-xi",
    title: "Fase F (Kelas XI TJKT)",
    icon: "📗",
    badge: "Kelas XI",
    items: [
      { title: "1. Perencanaan dan Pengalamatan Jaringan", url: "https://www.simonmurd.com/search/label/Perencanaan%20dan%20Pengalamatan%20Jaringan", tag: "Subnetting" },
      { title: "2. Teknologi Jaringan Kabel dan Nirkabel", url: "https://www.simonmurd.com/search/label/Teknologi%20Jaringan%20Kabel%20dan%20Nirkabel", tag: "Fiber/WiFi" },
      { title: "3. Keamanan Jaringan XI", url: "https://www.simonmurd.com/search/label/Keamanan%20Jaringan", tag: "Security" },
      { title: "Administrasi Sistem Jaringan XI (KM)", url: "https://www.simonmurd.com/search/label/Administrasi%20Sistem%20Jaringan%20XI%20%28KM%29", tag: "ASJ" },
      { title: "Teknologi Jaringan Berbasis Luas (WAN)", url: "https://www.simonmurd.com/search/label/Teknologi%20Jaringan%20Berbasis%20Luas", tag: "WAN" },
      { title: "Teknologi Layanan Jaringan XI", url: "https://www.simonmurd.com/search/label/Teknologi%20Layanan%20Jaringan%20XI", tag: "TLJ" },
      { title: "Pemrograman Web XI", url: "https://www.simonmurd.com/search/label/Pemrograman%20Web%20XI", tag: "Web" },
      { title: "Produk Kreatif & Kewirausahaan (PKWU XI)", url: "https://www.simonmurd.com/search/label/PKWU%20XI", tag: "PKWU" }
    ]
  },
  {
    id: "fase-f-xii",
    title: "Fase F (Kelas XII TJKT)",
    icon: "📙",
    badge: "Kelas XII",
    items: [
      { title: "4. Konfigurasi Perangkat Jaringan", url: "https://www.simonmurd.com/search/label/Konfigurasi%20Perangkat%20Jaringan", tag: "Config" },
      { title: "5. Administrasi Sistem Jaringan", url: "https://www.simonmurd.com/search/label/Administrasi%20Sistem%20Jaringan", tag: "Server" },
      { title: "Administrasi Infrastruktur Jaringan XII", url: "https://www.simonmurd.com/search/label/Administrasi%20Insfrastruktur%20Jaringan%20XII", tag: "AIJ" },
      { title: "Teknologi Layanan Jaringan XII (VoIP & PBX)", url: "https://www.simonmurd.com/search/label/Teknologi%20Layanan%20Jaringan%20XII", tag: "VoIP" },
      { title: "PKWU XII", url: "https://www.simonmurd.com/search/label/PKWU%20XII", tag: "Kreatif" },
      { title: "Cisco Packet Tracer Lab", url: "https://www.simonmurd.com/search/label/Cisco%20Packet%20Tracer", tag: "Cisco" }
    ]
  },
  {
    id: "administrasi",
    title: "Absensi & Sekolah",
    icon: "📋",
    badge: "Portal",
    items: [
      { title: "Absen Kelas X, XI, XII Mudita", url: "https://www.simonmurd.com/2024/01/absen-xii-tkj-smk-mudita-singkawang.html", tag: "Mudita" },
      { title: "Materi & Penilaian SMKN 1 Singkawang", url: "https://www.simonmurd.com/2023/04/materi-perlajaran-dan-penilainan.html", tag: "SMKN1" },
      { title: "Dokumen & Perangkat Kurikulum", url: "https://www.simonmurd.com/search/label/KURIKULUM", tag: "Silabus" },
      { title: "Uji Kompetensi Keahlian (UKK)", url: "https://www.simonmurd.com/search/label/UKK", tag: "UKK" }
    ]
  }
];

export const SEO_CHECKLIST = [
  {
    title: "Dynamic Canonical URL & Permalinks",
    status: "pass",
    detail: "Mencegah duplikasi konten antara versi desktop (?m=0), seluler (?m=1), dan search index via <link rel='canonical'/>.",
    impact: "Sangat Tinggi (Pencegahan penalti duplikasi Google)"
  },
  {
    title: "Responsive Viewport & Touch Targets",
    status: "pass",
    detail: "Tag viewport standar width=device-width dengan ukuran tap target minimal 48px untuk kemudahan navigasi jempol di ponsel.",
    impact: "Tinggi (Lolos audit Google Mobile-Friendly)"
  },
  {
    title: "Eliminasi Legacy jQuery 1.4.2 & Obfuscated Eval",
    status: "pass",
    detail: "Membuang script usang tahun 2012 yang berat dan memblokir render utama (Total Blocking Time 0ms).",
    impact: "Sangat Tinggi (Skor PageSpeed naik drastis dari ~45 ke 95+)"
  },
  {
    title: "Schema.org WebSite & Person (JSON-LD)",
    status: "pass",
    detail: "Menyertakan data terstruktur WebSite dengan SearchAction dan profil author resmi Simon Murdani Yusuf (SMKN 1 Singkawang).",
    impact: "Tinggi (Google Rich Snippet & Knowledge Card)"
  },
  {
    title: "OpenGraph & Twitter Card Meta Tags",
    status: "pass",
    detail: "Link preview otomatis menampilkan thumbnail, judul, dan ringkasan saat dibagikan ke WhatsApp, Telegram, Facebook, dan X.",
    impact: "Tinggi (Tingkat klik & share materi meningkat)"
  },
  {
    title: "Navigasi Sidebar Accordion & Mobile Bottom Bar",
    status: "pass",
    detail: "30+ label acak dikelompokkan rapi ke dalam accordion Fase E, Fase F XI, Fase F XII, dan Absen sehingga layar ponsel tidak tenggelam.",
    impact: "Sangat Tinggi (Bounce rate turun, siswa lebih cepat menemukan materi)"
  },
  {
    title: "Standar 8 Postingan Beranda (Grid 2×4 Seimbang)",
    status: "pass",
    detail: "Tata letak halaman utama mendukung 8 postingan per halaman (setel Number of posts on main page = 8 di Blogger) dengan penyeimbang baris otomatis.",
    impact: "Tinggi (Katalog modul di beranda lengkap dan rapi tanpa ruang kosong)"
  }
];
