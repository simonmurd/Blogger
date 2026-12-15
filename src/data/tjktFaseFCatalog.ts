import type { ErlanggaCmsPost } from '../types/erlanggaCms';

export interface FaseFBookMeta {
  bookNumber: 1 | 2 | 3 | 4 | 5;
  id: string;
  title: string;
  shortTitle: string;
  gradeLabel: string;
  primaryLabel: string;
  extraLabels: string[];
  accentColor: string;
  summary: string;
  cpSummary: string;
}

export interface FaseFCatalogChapter {
  id: string;
  bookNumber: 1 | 2 | 3 | 4 | 5;
  bookTitle: string;
  chapterNumber: number;
  nomorBab: string;
  title: string;
  focus: string;
  mapel: string;
  primaryLabel: string;
  labels: string[];
  kdPengetahuan: string;
  kdKeterampilan: string;
  diagramHint: string;
  subBabOutline: [string, string, string];
  legacyMatchIds?: string[];
  matchKeywords: string[];
}

export const TJKT_FASE_F_BOOKS: FaseFBookMeta[] = [
  {
    bookNumber: 1,
    id: 'buku-1-perencanaan-pengalamatan',
    title: 'Perencanaan dan Pengalamatan Jaringan',
    shortTitle: 'Buku 1 · Perencanaan & Pengalamatan',
    gradeLabel: 'Fase F · Kelas XI TJKT',
    primaryLabel: 'Perencanaan dan Pengalamatan Jaringan',
    extraLabels: ['Fase F', 'TJKT', 'Kelas XI', 'Pengalamatan Jaringan'],
    accentColor: '#38bdf8',
    summary:
      'Analisis kebutuhan pengguna, site survey, RAB perangkat, desain topologi hierarkis 3 lapis, hingga pengalamatan IPv4/IPv6 dan VLSM.',
    cpSummary:
      'Peserta didik mampu merencanakan kebutuhan bandwidth, topologi fisik/logis, spesifikasi perangkat, serta pengalamatan jaringan IPv4/IPv6 dan subnetting lanjutan sesuai standar industri.',
  },
  {
    bookNumber: 2,
    id: 'buku-2-kabel-nirkabel',
    title: 'Teknologi Jaringan Kabel dan Nirkabel',
    shortTitle: 'Buku 2 · Kabel & Nirkabel',
    gradeLabel: 'Fase F · Kelas XI TJKT',
    primaryLabel: 'Teknologi Jaringan Kabel dan Nirkabel',
    extraLabels: ['Fase F', 'TJKT', 'Kelas XI', 'Fiber Optic', 'Nirkabel'],
    accentColor: '#22d3ee',
    summary:
      'Pengkabelan tembaga terstruktur, terminasi RJ45, instalasi dan penyambungan Fiber Optic (OPM/OTDR), Wi-Fi 5/6, tautan PtP/PtMP, hingga VoIP.',
    cpSummary:
      'Peserta didik mampu menginstalasi, menguji, dan memelihara media transmisi kabel tembaga, serat optik (FTTH/splicing/OTDR), jaringan nirkabel indoor/outdoor, serta layanan VoIP.',
  },
  {
    bookNumber: 3,
    id: 'buku-3-keamanan-jaringan',
    title: 'Keamanan Jaringan',
    shortTitle: 'Buku 3 · Keamanan Jaringan',
    gradeLabel: 'Fase F · Kelas XI–XII TJKT',
    primaryLabel: 'Keamanan Jaringan',
    extraLabels: ['Fase F', 'TJKT', 'Cyber Security', 'Firewall'],
    accentColor: '#fb7185',
    summary:
      'Ancaman siber, CIA Triad, ACL, firewall MikroTik & Linux (UFW/iptables), arsitektur DMZ, RADIUS/TACACS+, hardening server, SSL/TLS, dan Snort IDS.',
    cpSummary:
      'Peserta didik mampu menganalisis kerentanan jaringan, menerapkan kebijakan keamanan CIA Triad, mengonfigurasi firewall/ACL/DMZ/AAA, melakukan hardening host, serta mendeteksi intrusi.',
  },
  {
    bookNumber: 4,
    id: 'buku-4-konfigurasi-perangkat',
    title: 'Pemasangan dan Konfigurasi Perangkat Jaringan',
    shortTitle: 'Buku 4 · Konfigurasi Perangkat',
    gradeLabel: 'Fase F · Kelas XII TJKT',
    primaryLabel: 'Konfigurasi Perangkat Jaringan',
    extraLabels: [
      'Pemasangan dan Konfigurasi Perangkat Jaringan',
      'Fase F',
      'TJKT',
      'Kelas XII',
    ],
    accentColor: '#34d399',
    summary:
      'Switching L2 & STP, VLAN 802.1Q, Inter-VLAN Routing, Static/OSPF Routing, NAT & Port Forwarding, Proxy Squid, QoS Bandwidth, hingga Load Balancing & Failover.',
    cpSummary:
      'Peserta didik mampu memasang dan mengonfigurasi perangkat aktif jaringan (Manageable Switch & Router) meliputi VLAN, routing statis/dinamis OSPF, NAT, proxy, manajemen bandwidth, dan failover.',
  },
  {
    bookNumber: 5,
    id: 'buku-5-administrasi-sistem-jaringan',
    title: 'Administrasi Sistem Jaringan',
    shortTitle: 'Buku 5 · Administrasi Sistem (ASJ)',
    gradeLabel: 'Fase F · Kelas XII TJKT',
    primaryLabel: 'Administrasi Sistem Jaringan',
    extraLabels: ['Fase F', 'TJKT', 'Kelas XII', 'ASJ', 'Linux Server'],
    accentColor: '#a78bfa',
    summary:
      'Instalasi OS server CLI, partisi/LVM, SSH, DHCP, BIND9 DNS, Samba/SFTP, Web/DB LEMP/LAMP, Mail Server, Proxmox/Docker, Control Panel, VPN, dan Monitoring.',
    cpSummary:
      'Peserta didik mampu menginstalasi, mengonfigurasi, mengelola virtualisasi/kontainer, serta memantau layanan server jaringan produksi berbasis Linux CLI maupun VPS cloud secara aman.',
  },
];

interface RawChapterSeed {
  bookNumber: 1 | 2 | 3 | 4 | 5;
  chapterNumber: number;
  title: string;
  focus: string;
  diagramHint: string;
  subBabOutline: [string, string, string];
  extraLabels?: string[];
  legacyMatchIds?: string[];
  matchKeywords: string[];
}

const RAW_FASE_F_CHAPTERS: RawChapterSeed[] = [
  // ================= BUKU 1: PERENCANAAN DAN PENGALAMATAN JARINGAN (8 BAB) =================
  {
    bookNumber: 1,
    chapterNumber: 1,
    title: 'Analisis Kebutuhan Pengguna dan Kapasitas Bandwidth',
    focus:
      'Menghitung rasio bandwidth per pengguna berdasarkan jenis aplikasi (web, streaming, cloud).',
    diagramHint:
      'Diagram perhitungan kapasitas bandwidth dari kelompok pengguna (web browsing, video conference, cloud sync) menuju total uplink ISP dan contention ratio.',
    subBabOutline: [
      'Identifikasi Profil Pengguna & Karakteristik Aplikasi',
      'Metode Perhitungan Rasio Bandwidth & Contention Ratio',
      'Penyusunan Rekomendasi Uplink ISP Skala Sekolah/Kantor',
    ],
    extraLabels: ['Bandwidth', 'Analisis Kebutuhan'],
    matchKeywords: ['kapasitas bandwidth', 'kebutuhan pengguna', 'rasio bandwidth'],
  },
  {
    bookNumber: 1,
    chapterNumber: 2,
    title: 'Teknik Site Survey Infrastruktur Jaringan',
    focus:
      'Pemeriksaan lokasi fisik, jalur kabel, sumber daya listrik, dan titik interferensi.',
    diagramHint:
      'Denah skematik site survey gedung yang menandai titik rak server, jalur tray kabel, panel MCB/UPS, dan sumber interferensi elektromagnetik.',
    subBabOutline: [
      'Persiapan Instrumen & Checklist Site Survey Lapangan',
      'Audit Jalur Kabel, Titik Perangkat & Kelistrikan (UPS/Grounding)',
      'Pemetaan Zona Interferensi & Laporan Hasil Survey',
    ],
    extraLabels: ['Site Survey', 'Infrastruktur Jaringan'],
    matchKeywords: ['site survey'],
  },
  {
    bookNumber: 1,
    chapterNumber: 3,
    title: 'Penyusunan Spesifikasi Perangkat dan RAB Jaringan',
    focus:
      'Memilih perangkat aktif/pasif sesuai standar serta menyusun Rencana Anggaran Biaya.',
    diagramHint:
      'Bagan alur seleksi perangkat aktif (Router, Switch, AP) & pasif (Kabel, Patch Panel, Rak) menuju tabel struktur RAB proyek jaringan.',
    subBabOutline: [
      'Klasifikasi Spesifikasi Perangkat Aktif dan Pasif Jaringan',
      'Analisis Kompatibilitas, Throughput & Skalabilitas Perangkat',
      'Teknik Penyusunan Bill of Materials (BoM) dan RAB Proyek',
    ],
    extraLabels: ['RAB Jaringan', 'Spesifikasi Perangkat'],
    matchKeywords: ['rab jaringan', 'spesifikasi perangkat'],
  },
  {
    bookNumber: 1,
    chapterNumber: 4,
    title: 'Desain Topologi Jaringan Fisik dan Logis',
    focus:
      'Penerapan topologi Star, Mesh, Hybrid, dan Tree dalam skenario nyata.',
    diagramHint:
      'Diagram perbandingan visual topologi Star, Mesh, Tree, dan Hybrid lengkap dengan perbedaan jalur fisik vs aliran data logis.',
    subBabOutline: [
      'Perbedaan Topologi Fisik dan Topologi Logis Jaringan',
      'Analisis Topologi Star, Mesh, Tree & Hybrid di Lingkungan Nyata',
      'Pemilihan Topologi Berdasarkan Redundansi & Efisiensi Biaya',
    ],
    extraLabels: ['Topologi Jaringan', 'Desain Jaringan'],
    matchKeywords: ['topologi jaringan fisik dan logis', 'star, mesh, hybrid'],
  },
  {
    bookNumber: 1,
    chapterNumber: 5,
    title: 'Arsitektur Jaringan Hierarkis Tiga Lapisan',
    focus:
      'Membedah fungsi dan perancangan Core Layer, Distribution Layer, dan Access Layer.',
    diagramHint:
      'Diagram arsitektur tiga lapisan Cisco/Enterprise: Core Layer di puncak, Distribution Layer (Policy & Routing) di tengah, dan Access Layer (Endpoint/PoE) di bawah.',
    subBabOutline: [
      'Prinsip Desain Jaringan Hierarkis & Fault Domain Isolation',
      'Peran Core Layer, Distribution Layer & Access Layer',
      'Studi Implementasi Tiga Lapisan pada Jaringan Kampus/SMK',
    ],
    extraLabels: ['Arsitektur Hierarkis', 'Core Distribution Access'],
    matchKeywords: ['hierarkis tiga lapisan', 'core layer, distribution layer'],
  },
  {
    bookNumber: 1,
    chapterNumber: 6,
    title: 'Dokumentasi dan Pembuatan Diagram Topologi Standar Industri',
    focus:
      'Standar simbol dan teknik menggambar topologi rapi menggunakan Draw.io / Visio.',
    diagramHint:
      'Infografik pustaka simbol jaringan standar industri (Router, Switch L2/L3, Firewall, Server, Cloud) beserta konvensi penamaan port dan IP.',
    subBabOutline: [
      'Standar Simbol Ikon Perangkat & Konvensi Label Topologi',
      'Teknik Tata Letak Diagram Fisik vs Logis di Draw.io / Visio',
      'Kelengkapan Dokumentasi Port Mapping & IP Addressing Table',
    ],
    extraLabels: ['Dokumentasi Jaringan', 'Draw.io', 'Diagram Topologi'],
    matchKeywords: ['diagram topologi standar industri', 'draw.io'],
  },
  {
    bookNumber: 1,
    chapterNumber: 7,
    title: 'Bedah Anatomi Pengalamatan IPv4 dan IPv6',
    focus:
      'Perbedaan IP Publik vs. Privat, kelas IP, serta struktur alamat IPv6 (Unicast, Multicast, Anycast).',
    diagramHint:
      'Diagram anatomi struktur 32-bit IPv4 (Network/Host bit, Privat RFC 1918 vs Publik) dibandingkan struktur 128-bit IPv6 (Global Routing Prefix, Subnet ID, Interface ID).',
    subBabOutline: [
      'Anatomi IPv4: Kelas A–E, IP Publik vs Privat (RFC 1918) & NAT',
      'Transisi ke IPv6: Format Heksadesimal 128-Bit & Aturan Kompresi',
      'Jenis Alamat IPv6: Unicast (GUA/LLA), Multicast & Anycast',
    ],
    extraLabels: ['IPv4', 'IPv6', 'Pengalamatan IP'],
    matchKeywords: ['anatomi pengalamatan ipv4 dan ipv6', 'unicast, multicast, anycast'],
  },
  {
    bookNumber: 1,
    chapterNumber: 8,
    title: 'Studi Kasus Subnetting Lanjutan (FLSM, CIDR, dan VLSM)',
    focus:
      'Langkah demi langkah memecah blok IP efisien untuk gedung bertingkat dan multi-divisi.',
    diagramHint:
      'Diagram blok alokasi subnet VLSM dari prefix /24 yang dipecah bertingkat menjadi /26, /27, /28, dan /30 untuk beberapa lantai dan link router.',
    subBabOutline: [
      'Perbedaan FLSM, Notasi Prefix CIDR & Efisiensi VLSM',
      'Alur Sistematis Perhitungan VLSM dari Host Terbesar ke Terkecil',
      'Studi Kasus Desain Alokasi IP Gedung Bertingkat & Multi-Divisi',
    ],
    extraLabels: ['Subnetting', 'VLSM', 'CIDR', 'FLSM'],
    matchKeywords: ['subnetting lanjutan', 'flsm, cidr, dan vlsm'],
  },

  // ================= BUKU 2: TEKNOLOGI JARINGAN KABEL DAN NIRKABEL (9 BAB) =================
  {
    bookNumber: 2,
    chapterNumber: 1,
    title: 'Standar Kabel Tembaga (Twisted Pair) dan Pengkabelan Terstruktur',
    focus:
      'Mengenal Cat5e, Cat6, Cat6A, patch panel, dan wall plate.',
    diagramHint:
      'Diagram anatomi sistem pengkabelan terstruktur TIA-568: Work Area (Wall Plate) -> Horizontal Cabling (Cat6) -> Telecom Closet (Patch Panel & Switch).',
    subBabOutline: [
      'Karakteristik Kabel Twisted Pair: UTP, FTP, STP & Kategori Cat5e–Cat6A',
      'Komponen Pengkabelan Terstruktur: Wall Plate, Keystone & Patch Panel',
      'Aturan Panjang Maksimum & Manajemen Jalur Kabel Gedung',
    ],
    extraLabels: ['Kabel Tembaga', 'Pengkabelan Terstruktur', 'Cat6'],
    matchKeywords: ['standar kabel tembaga', 'pengkabelan terstruktur'],
  },
  {
    bookNumber: 2,
    chapterNumber: 2,
    title: 'Teknik Terminasi RJ45 dan Pengujian Kualitas Kabel LAN',
    focus:
      'Praktik crimping standar TIA/EIA-568A/B serta pembacaan hasil LAN Tester dan Cable Analyzer.',
    diagramHint:
      'Diagram perbandingan pinout RJ45 TIA/EIA-568A dan 568B (pin 1–8) beserta indikator uji Wiremap, NEXT, dan Attenuation.',
    subBabOutline: [
      'Urutan Warna Kabel Standar TIA/EIA-568A, 568B & Straight vs Crossover',
      'Prosedur Presisi Pengupasan, Penjajaran & Crimping Konektor RJ45',
      'Interpretasi Hasil LAN Tester & Sertifikasi Cable Analyzer',
    ],
    extraLabels: ['Terminasi RJ45', 'Crimping', 'LAN Tester'],
    matchKeywords: ['terminasi rj45', 'pengujian kualitas kabel lan'],
  },
  {
    bookNumber: 2,
    chapterNumber: 3,
    title: 'Fundamental Serat Optik (Fiber Optic)',
    focus:
      'Prinsip perambatan cahaya, perbedaan Single-mode vs. Multi-mode, serta jenis konektor (SC, LC, FC).',
    diagramHint:
      'Diagram penampang serat optik (Core, Cladding, Coating) dengan prinsip Total Internal Reflection serta perbandingan Single-Mode (OS2) vs Multi-Mode (OM3/OM4) dan konektor SC/LC/FC.',
    subBabOutline: [
      'Struktur Serat Optik & Prinsip Pemantulan Sempurna Cahaya',
      'Perbandingan Serat Single-Mode (SMF) vs Multi-Mode (MMF)',
      'Pengenalan Konektor SC, LC, FC, ST & Jenis Polish UPC vs APC',
    ],
    extraLabels: ['Fiber Optic', 'Serat Optik', 'Single-mode'],
    matchKeywords: ['fundamental serat optik'],
  },
  {
    bookNumber: 2,
    chapterNumber: 4,
    title: 'Manajemen Kabel Fiber Optic (ODP, ODC, dan Patch Cord)',
    focus:
      'Mengenal alur distribusi kabel FO dari pusat ke pelanggan (FTTH).',
    diagramHint:
      'Diagram alur distribusi jaringan akses FTTH lengkap: OLT (CO) -> Kabel Feeder -> ODC -> Kabel Distribusi -> ODP -> Drop Core -> ONT Pelanggan.',
    subBabOutline: [
      'Arsitektur Jaringan Distribusi FTTH dari OLT hingga Pelanggan',
      'Fungsi & Manajemen Splitter di Dalam ODC dan ODP',
      'Pemilihan Pigtail, Patch Cord & Manajemen Bending Radius Kabel',
    ],
    extraLabels: ['FTTH', 'ODP', 'ODC', 'Manajemen Fiber Optic'],
    matchKeywords: ['manajemen kabel fiber optic', 'odp, odc'],
  },
  {
    bookNumber: 2,
    chapterNumber: 5,
    title: 'Teknik Penyambungan Fiber Optic (Fusion & Mechanical Splicing)',
    focus:
      'Prosedur pengupasan cladding, pemotongan dengan cleaver, dan penyambungan menggunakan fusion splicer.',
    diagramHint:
      'Timeline prosedur penyambungan FO 6 tahap: Stripper -> Cleaning Alkohol -> Precision Cleaver -> Fusion Splicer Alignment -> Arc Fusion -> Heat Shrink Protection Sleeve.',
    subBabOutline: [
      'Perbedaan Fusion Splicing vs Mechanical Splicing & Alat Kerja',
      'SOP K3LH Serat Kaca, Pengupasan Coating & Pemotongan Cleaver',
      'Eksekusi Fusion Splicer, Evaluasi Sudut Potong & Proteksi Sleeve',
    ],
    extraLabels: ['Fusion Splicing', 'Fiber Optic', 'Cleaver'],
    matchKeywords: ['penyambungan fiber optic', 'fusion & mechanical splicing'],
  },
  {
    bookNumber: 2,
    chapterNumber: 6,
    title: 'Pengukuran Redaman dan Troubleshooting FO (OPM & OTDR)',
    focus:
      'Cara membaca nilai loss (dBm) dan melacak titik putus kabel serat optik.',
    diagramHint:
      'Diagram pembacaan kurva jejak OTDR (Dead Zone, Splice Loss, Connector Reflection, End-of-Fiber) dan kalkulasi Link Power Budget dengan OPM.',
    subBabOutline: [
      'Perhitungan Link Power Budget & Ambang Batas Redaman (dB/dBm)',
      'Teknik Pengukuran Daya Terima Optik Menggunakan OPM & OLS',
      'Analisis Grafik Event OTDR untuk Melacak Titik Putus & Bending',
    ],
    extraLabels: ['OPM', 'OTDR', 'Troubleshooting FO'],
    matchKeywords: ['pengukuran redaman', 'opm & otdr'],
  },
  {
    bookNumber: 2,
    chapterNumber: 7,
    title: 'Arsitektur Jaringan Nirkabel Indoor (Wi-Fi 5 & Wi-Fi 6)',
    focus:
      'Manajemen spektrum 2.4 GHz vs. 5 GHz, pemilihan channel, dan pemetaan heatmap.',
    diagramHint:
      'Diagram pembagian channel non-overlapping 2.4 GHz (Ch 1, 6, 11) vs 5 GHz serta simulasi cakupan sinyal heatmap antar-Access Point di gedung.',
    subBabOutline: [
      'Evolusi Standar IEEE 802.11ac (Wi-Fi 5) dan 802.11ax (Wi-Fi 6)',
      'Manajemen Pita 2.4 GHz vs 5 GHz, Channel Width & Co-Channel Interference',
      'Perencanaan Penempatan Access Point & Pemetaan Heatmap Sinyal',
    ],
    extraLabels: ['Wi-Fi 6', 'Nirkabel Indoor', 'Heatmap'],
    matchKeywords: ['jaringan nirkabel indoor', 'wi-fi 5 & wi-fi 6'],
  },
  {
    bookNumber: 2,
    chapterNumber: 8,
    title: 'Perancangan Tautan Nirkabel Jarak Jauh (PtP & PtMP)',
    focus:
      'Menghitung Line of Sight (LoS), Fresnel Zone, serta konfigurasi antena outdoor.',
    diagramHint:
      'Diagram elevasi tautan Point-to-Point jarak jauh yang menunjukkan Tower Pemancar, Garis Line of Sight (LoS), elips Fresnel Zone 60% clearance, dan Tower Penerima.',
    subBabOutline: [
      'Konsep Topologi Point-to-Point (PtP) vs Point-to-Multipoint (PtMP)',
      'Perhitungan Line of Sight (LoS), Kelengkungan Bumi & Fresnel Zone',
      'Kalkulasi Link Budget Outdoor, Alignment Antena & Proteksi Petir',
    ],
    extraLabels: ['PtP', 'PtMP', 'Fresnel Zone', 'Wireless Outdoor'],
    matchKeywords: ['tautan nirkabel jarak jauh', 'ptp & ptmp'],
  },
  {
    bookNumber: 2,
    chapterNumber: 9,
    title: 'Instalasi dan Konfigurasi Layanan VoIP (Asterisk / Briker)',
    focus:
      'Mengenal protokol SIP/RTP, membuat dial plan, ekstensi, dan uji coba panggilan Softphone.',
    diagramHint:
      'Diagram alur pensinyalan VoIP: Softphone A -> SIP INVITE -> Server Asterisk/Briker -> Softphone B, diikuti aliran media suara RTP dua arah.',
    subBabOutline: [
      'Arsitektur VoIP & Peran Protokol Pensinyalan SIP serta Media RTP',
      'Instalasi Server PBX (Briker/Asterisk) & Registrasi Ekstensi SIP',
      'Konfigurasi Dial Plan, Codec Audio & Pengujian Panggilan Softphone',
    ],
    extraLabels: ['VoIP', 'Asterisk', 'Briker', 'SIP'],
    matchKeywords: ['layanan voip', 'asterisk / briker'],
  },

  // ================= BUKU 3: KEAMANAN JARINGAN (9 BAB) =================
  {
    bookNumber: 3,
    chapterNumber: 1,
    title: 'Anatomi Ancaman Siber dan Kerentanan Jaringan',
    focus:
      'Membedah cara kerja DDoS, Man-in-the-Middle, ARP Spoofing, dan SQL Injection.',
    diagramHint:
      'Diagram 4 kuadran anatomi serangan siber: DDoS Botnet Flooding, MitM / ARP Spoofing di tengah klien-gateway, dan injeksi payload SQL ke server basis data.',
    subBabOutline: [
      'Taksonomi Ancaman, Kerentanan (Vulnerability) & Permukaan Serangan',
      'Mekanisme Serangan Lapisan Jaringan: DDoS, ARP Spoofing & MitM',
      'Kerentanan Aplikasi & Sosial: SQL Injection, XSS & Phishing',
    ],
    extraLabels: ['Ancaman Siber', 'DDoS', 'ARP Spoofing'],
    matchKeywords: ['anatomi ancaman siber', 'kerentanan jaringan'],
  },
  {
    bookNumber: 3,
    chapterNumber: 2,
    title: 'Prinsip Dasar Keamanan Informasi (CIA Triad & Manajemen Risiko)',
    focus:
      'Penerapan Confidentiality, Integrity, Availability dalam kebijakan keamanan sekolah/kantor.',
    diagramHint:
      'Diagram segitiga CIA Triad (Confidentiality, Integrity, Availability) dikelilingi siklus manajemen risiko: Identifikasi Aset -> Analisis Ancaman -> Mitigasi -> Audit.',
    subBabOutline: [
      'Tiga Pilar CIA Triad: Confidentiality, Integrity & Availability',
      'Konsep Non-Repudiation, Authentication & Defense in Depth',
      'Penyusunan Matriks Manajemen Risiko & Kebijakan Keamanan Sekolah',
    ],
    extraLabels: ['CIA Triad', 'Manajemen Risiko', 'Kebijakan Keamanan'],
    matchKeywords: ['cia triad', 'manajemen risiko'],
  },
  {
    bookNumber: 3,
    chapterNumber: 3,
    title: 'Konsep Dasar Firewall dan Access Control List (ACL)',
    focus:
      'Memahami mekanisme packet filtering dan stateful inspection.',
    diagramHint:
      'Diagram perbandingan Stateless Packet Filtering ACL (periksa header per paket berurutan) vs Stateful Inspection Firewall (tabel state koneksi Established/Related).',
    subBabOutline: [
      'Peran Firewall Sebagai Penjaga Perimeter & Segmentasi Zona',
      'Mekanisme Stateless Packet Filtering vs Stateful Inspection',
      'Logika Evaluasi Top-Down Access Control List (Standard vs Extended)',
    ],
    extraLabels: ['Firewall', 'ACL', 'Stateful Inspection'],
    matchKeywords: ['konsep dasar firewall', 'access control list'],
  },
  {
    bookNumber: 3,
    chapterNumber: 4,
    title: 'Implementasi Firewall pada Router MikroTik',
    focus:
      'Praktik konfigurasi Filter Rules untuk memblokir port berbahaya, ping flood, dan akses ilegal.',
    diagramHint:
      'Diagram alur pemrosesan paket RouterOS MikroTik (Chain Input, Forward, Output) beserta urutan aturan Accept Established -> Drop Invalid -> Block Port Berbahaya.',
    subBabOutline: [
      'Arsitektur Chain Firewall RouterOS: Input, Forward dan Output',
      'Implementasi Connection Tracking & Perlindungan Layanan Router',
      'Pemblokiran Port Scan, Ping Flood (ICMP) & Trafik L7/Address List',
    ],
    extraLabels: ['MikroTik Firewall', 'Filter Rules', 'RouterOS'],
    matchKeywords: ['firewall pada router mikrotik'],
  },
  {
    bookNumber: 3,
    chapterNumber: 5,
    title: 'Konfigurasi Firewall Berbasis Host di Linux (UFW & iptables)',
    focus:
      'Mengamankan lalu lintas masuk dan keluar langsung pada sistem operasi server.',
    diagramHint:
      'Diagram lapisan Netfilter Linux yang menghubungkan hook iptables (INPUT, FORWARD, OUTPUT) dengan antarmuka UFW untuk mengatur port SSH, HTTP, dan HTTPS.',
    subBabOutline: [
      'Konsep Host-Based Firewall & Kerangka Netfilter Linux',
      'Konfigurasi Cepat Layanan & Default Policy Menggunakan UFW',
      'Penulisan Aturan Granular iptables & Penyimpanan Aturan Persisten',
    ],
    extraLabels: ['UFW', 'iptables', 'Linux Firewall'],
    matchKeywords: ['firewall berbasis host', 'ufw & iptables'],
  },
  {
    bookNumber: 3,
    chapterNumber: 6,
    title: 'Perancangan dan Isolasi Server dengan Arsitektur DMZ',
    focus:
      'Memisahkan jaringan lokal (LAN) dari server publik (Web/Mail Server) menggunakan Demilitarized Zone.',
    diagramHint:
      'Diagram topologi Dual-Homed / Three-Legged Firewall dengan 3 zona terpisah: Internet (WAN), DMZ (Web & Mail Server publik), dan LAN Internal (Client & DB Privat).',
    subBabOutline: [
      'Mengapa Server Publik Tidak Boleh Disatukan dengan LAN Internal',
      'Desain Topologi Three-Legged Firewall & Dual-Firewall DMZ',
      'Kebijakan Aturan Lalu Lintas Internet -> DMZ -> LAN yang Aman',
    ],
    extraLabels: ['DMZ', 'Isolasi Server', 'Perimeter'],
    matchKeywords: ['arsitektur dmz', 'demilitarized zone'],
  },
  {
    bookNumber: 3,
    chapterNumber: 7,
    title: 'Sistem Autentikasi Terpusat (AAA, RADIUS, dan TACACS+)',
    focus:
      'Mengelola otentikasi, otorisasi, dan pencatatan aktivitas pengguna jaringan secara terpusat.',
    diagramHint:
      'Diagram alur kerja AAA (Authentication, Authorization, Accounting) antara Pengguna/Admin -> NAS (Router/Switch/AP) -> Server FreeRADIUS/TACACS+.',
    subBabOutline: [
      'Kerangka AAA: Authentication, Authorization & Accounting',
      'Perbandingan Protokol RADIUS (UDP/Akses User) vs TACACS+ (TCP/Perangkat)',
      'Integrasi Autentikasi Terpusat pada Perangkat Router/Hotspot',
    ],
    extraLabels: ['AAA', 'RADIUS', 'TACACS+'],
    matchKeywords: ['autentikasi terpusat', 'aaa, radius'],
  },
  {
    bookNumber: 3,
    chapterNumber: 8,
    title: 'Teknik Host Hardening pada Server Linux',
    focus:
      'Mengamankan SSH, menonaktifkan layanan tidak terpakai, manajemen hak akses (sudoers), dan pembaruan patch.',
    diagramHint:
      'Infografik daftar lapis pengamanan Host Hardening Linux: Nonaktifkan Root Login SSH + Key Auth -> Minimalisasi Service -> Sudoers Least Privilege -> Fail2Ban & Auto-Patch.',
    subBabOutline: [
      'Prinsip Least Privilege & Minimalisasi Attack Surface Server',
      'Hardening Layanan SSH (Key-Based, Port, Non-Root) & Fail2Ban',
      'Audit Port Terbuka, Konfigurasi sudoers & Manajemen Patch Keamanan',
    ],
    extraLabels: ['Host Hardening', 'SSH Security', 'Linux Server'],
    matchKeywords: ['host hardening pada server linux'],
  },
  {
    bookNumber: 3,
    chapterNumber: 9,
    title: 'Penerapan Kriptografi (SSL/TLS) dan Deteksi Intrusi (Snort)',
    focus:
      'Mengamankan pertukaran data dengan sertifikat digital serta menulis rules IDS untuk mendeteksi serangan real-time.',
    diagramHint:
      'Diagram jabat tangan TLS 1.3 (Public Key Certificate CA + Session Key) berdampingan dengan arsitektur Sensor IDS Snort membaca mirror trafik & memicu Alert Log.',
    subBabOutline: [
      'Kriptografi Simetris, Asimetris & Alur TLS Handshake Sertifikat SSL',
      'Implementasi HTTPS (Let’s Encrypt / Self-Signed CA) pada Web Server',
      'Konsep IDS vs IPS & Penulisan Rules Deteksi Serangan pada Snort',
    ],
    extraLabels: ['SSL/TLS', 'Kriptografi', 'Snort IDS'],
    matchKeywords: ['kriptografi (ssl/tls)', 'deteksi intrusi (snort)'],
  },

  // ================= BUKU 4: PEMASANGAN DAN KONFIGURASI PERANGKAT JARINGAN (9 BAB) =================
  {
    bookNumber: 4,
    chapterNumber: 1,
    title: 'Fundamental Switching Layer 2 dan Spanning Tree Protocol (STP)',
    focus:
      'Cara kerja MAC Address Table dan pencegahan network loop pada jaringan berskala besar.',
    diagramHint:
      'Diagram topologi segitiga 3 Switch redundan yang memperlihatkan Root Bridge STP, Designated Port, dan satu Alternate/Blocked Port untuk memutus Broadcast Storm.',
    subBabOutline: [
      'Mekanisme Learning, Forwarding & Aging pada MAC Address Table Switch',
      'Bahaya Layer 2 Loop: Broadcast Storm & MAC Table Instability',
      'Pemilihan Root Bridge, Peran Port STP/RSTP & Verifikasi Jalur Redundan',
    ],
    extraLabels: ['Switching Layer 2', 'Spanning Tree Protocol', 'STP'],
    matchKeywords: ['switching layer 2', 'spanning tree protocol'],
  },
  {
    bookNumber: 4,
    chapterNumber: 2,
    title: 'Segmentasi Jaringan dengan Virtual LAN (VLAN)',
    focus:
      'Konsep Access Port, Trunk Port (IEEE 802.1Q), dan konfigurasi VLAN pada Manageable Switch.',
    diagramHint:
      'Diagram topologi 2 Switch dihubungkan kabel Trunk IEEE 802.1Q (Tag 4-Byte VID 10 & VID 20) yang memisahkan segmen Access Port Lab Siswa dan Ruang Guru.',
    subBabOutline: [
      'Konsep Broadcast Domain & Manfaat Segmentasi VLAN',
      'Mekanisme Access Port, Native VLAN & Tagging Trunk IEEE 802.1Q',
      'Konfigurasi & Verifikasi VLAN pada Switch Manageable (Cisco/MikroTik)',
    ],
    extraLabels: ['VLAN', 'Trunk 802.1Q', 'Manageable Switch'],
    legacyMatchIds: ['bab-2-vlan-xi-tjkt'],
    matchKeywords: ['virtual lan (vlan)', 'arsitektur vlan & port trunk'],
  },
  {
    bookNumber: 4,
    chapterNumber: 3,
    title: 'Implementasi Inter-VLAN Routing (Router-on-a-Stick & Switch L3)',
    focus:
      'Menghubungkan antar-VLAN yang berbeda segmen IP agar dapat saling berkomunikasi.',
    diagramHint:
      'Diagram perbandingan dua metode Inter-VLAN Routing: Router-on-a-Stick (sub-interface dot1Q lewat satu link Trunk) vs Switch Layer 3 menggunakan SVI.',
    subBabOutline: [
      'Alasan Mengapa Antar-VLAN Membutuhkan Router Layer 3',
      'Konfigurasi Router-on-a-Stick dengan Sub-Interface & Encapsulation 802.1Q',
      'Implementasi Switch Virtual Interface (SVI) pada Multilayer Switch L3',
    ],
    extraLabels: ['Inter-VLAN Routing', 'Router-on-a-Stick', 'Switch L3'],
    matchKeywords: ['inter-vlan routing', 'router-on-a-stick'],
  },
  {
    bookNumber: 4,
    chapterNumber: 4,
    title: 'Konfigurasi Static Routing dan Default Route',
    focus:
      'Memahami tabel routing, Administrative Distance, dan penentuan jalur manual antar-router.',
    diagramHint:
      'Diagram multi-router 3 segmen menampilkan isi Routing Table (Destination, Netmask, Next-Hop/Gateway, Administrative Distance) serta alur Default Route 0.0.0.0/0 ke ISP.',
    subBabOutline: [
      'Anatomi Routing Table, Longest Prefix Match & Administrative Distance',
      'Konfigurasi Static Route (Next-Hop vs Exit-Interface) Antar-Router',
      'Penerapan Default Route (0.0.0.0/0) & Floating Static Route Backup',
    ],
    extraLabels: ['Static Routing', 'Default Route', 'Routing Table'],
    matchKeywords: ['static routing dan default route'],
  },
  {
    bookNumber: 4,
    chapterNumber: 5,
    title: 'Implementasi Dynamic Routing dengan OSPF',
    focus:
      'Konsep Link-State Routing, pembagian Area, dan konfigurasi OSPF pada jaringan multi-router.',
    diagramHint:
      'Diagram topologi OSPF Multi-Area yang menampilkan Backbone Area 0 (ABR Router) terhubung ke Area 1 dan Area 2 lengkap dengan Router ID dan pertukaran LSA.',
    subBabOutline: [
      'Cara Kerja Link-State Routing OSPF, Algoritma SPF & Neighbor Adjacency',
      'Hierarki Area Backbone (Area 0), Router ID & Cost Bandwidth',
      'Konfigurasi & Troubleshooting OSPF pada Jaringan Multi-Router',
    ],
    extraLabels: ['OSPF', 'Dynamic Routing', 'Link-State'],
    matchKeywords: ['dynamic routing dengan ospf', 'implementasi ospf'],
  },
  {
    bookNumber: 4,
    chapterNumber: 6,
    title: 'Network Address Translation (Source NAT & Port Forwarding)',
    focus:
      'Menghubungkan jaringan lokal ke internet (Masquerade) serta membuka akses server lokal ke publik (Destination NAT).',
    diagramHint:
      'Diagram translasi paket dua arah pada Router NAT: alur keluar LAN Privat -> Source NAT Masquerade ke IP Publik, serta alur masuk Publik:80/443 -> Destination NAT Port Forwarding ke Web Server LAN.',
    subBabOutline: [
      'Konsep Translasi Alamat IP Privat ke Publik & Tabel NAT',
      'Konfigurasi Source NAT / Masquerade agar Klien LAN Terhubung Internet',
      'Implementasi Destination NAT (Port Forwarding) untuk Server Lokal',
    ],
    extraLabels: ['NAT', 'Masquerade', 'Port Forwarding'],
    matchKeywords: ['network address translation', 'source nat & port forwarding'],
  },
  {
    bookNumber: 4,
    chapterNumber: 7,
    title: 'Instalasi dan Konfigurasi Proxy Server (Squid)',
    focus:
      'Implementasi web caching untuk efisiensi bandwidth dan pemblokiran situs berbasis kata kunci/domain.',
    diagramHint:
      'Diagram alur Proxy Server Squid (Port 3128): Klien -> Cek ACL Blokir Domain/Keyword -> Cache Hit (layani lokal cepat) vs Cache Miss (ambil dari Internet & simpan ke cache disk).',
    subBabOutline: [
      'Cara Kerja Forward Proxy, Transparent Proxy & Mekanisme Web Caching',
      'Instalasi Squid Proxy & Penyetelan Parameter Cache Memory/Disk',
      'Penerapan ACL Pemblokiran Situs, Ekstensi Berkas & Log Akses',
    ],
    extraLabels: ['Proxy Server', 'Squid', 'Web Caching'],
    matchKeywords: ['proxy server (squid)'],
  },
  {
    bookNumber: 4,
    chapterNumber: 8,
    title: 'Manajemen Bandwidth (Simple Queue, Queue Tree, dan PCQ)',
    focus:
      'Mengatur pembagian kecepatan internet secara adil menggunakan parameter CIR/MIR.',
    diagramHint:
      'Diagram pembagian pipa bandwidth QoS: Parent Limit 100 Mbps -> Child Queue Prioritas 1 (VoIP/Ujian), Prioritas 4 (Browsing/CIR-MIR), dan algoritma PCQ membagi rata ke setiap klien.',
    subBabOutline: [
      'Konsep QoS, CIR (Limit-At), MIR (Max-Limit), Burst & Priority',
      'Konfigurasi Simple Queue vs Queue Tree Berbasis Packet Mark Mangle',
      'Pemerataan Kecepatan Otomatis Menggunakan Per Connection Queue (PCQ)',
    ],
    extraLabels: ['Manajemen Bandwidth', 'Simple Queue', 'PCQ'],
    matchKeywords: ['manajemen bandwidth', 'simple queue, queue tree'],
  },
  {
    bookNumber: 4,
    chapterNumber: 9,
    title: 'Penggabungan Jalur Internet (Load Balancing PCC/NTH & Failover)',
    focus:
      'Menggabungkan dua atau lebih sumber ISP agar beban lalu lintas seimbang dan otomatis berpindah saat satu jalur putus.',
    diagramHint:
      'Diagram Router Dual-WAN terhubung ke ISP-A dan ISP-B dengan classifier PCC (Per Connection Classifier), Routing Mark, serta mekanisme Check-Gateway Failover otomatis.',
    subBabOutline: [
      'Perbedaan Load Balancing PCC vs NTH & Risiko Asymmetric Routing',
      'Konfigurasi Mangle PCC, Routing Table & NAT Multi-WAN Gateway',
      'Mekanisme Recursive Routing Failover agar Jalur Otomatis Berpindah',
    ],
    extraLabels: ['Load Balancing', 'PCC', 'Failover Dual ISP'],
    matchKeywords: ['load balancing pcc', 'penggabungan jalur internet'],
  },

  // ================= BUKU 5: ADMINISTRASI SISTEM JARINGAN (10 BAB) =================
  {
    bookNumber: 5,
    chapterNumber: 1,
    title: 'Instalasi Sistem Operasi Server Berbasis CLI (Debian/Ubuntu)',
    focus:
      'Persiapan instalasi bersih, skema partisi disk, serta pengenalan struktur direktori Linux.',
    diagramHint:
      'Diagram hierarki Filesystem Hierarchy Standard Linux (/, /etc, /var, /home, /usr, /boot) berdampingan dengan alur instalasi server CLI bersih tanpa GUI.',
    subBabOutline: [
      'Persiapan Media Instalasi ISO Server, BIOS/UEFI & Skema Partisi Dasar',
      'Langkah Instalasi Debian/Ubuntu Server Berbasis Text Mode (CLI)',
      'Navigasi Struktur Direktori Linux (FHS), Manajemen Paket APT & User',
    ],
    extraLabels: ['Debian Server', 'Ubuntu Server', 'Linux CLI'],
    matchKeywords: ['instalasi sistem operasi server berbasis cli', 'debian/ubuntu'],
  },
  {
    bookNumber: 5,
    chapterNumber: 2,
    title: 'Manajemen Penyimpanan Disk, Partisi & LVM/RAID',
    focus:
      'Pengelolaan partisi disk, format filesystem, mount point /etc/fstab, serta fleksibilitas LVM dan RAID.',
    diagramHint:
      'Diagram lapisan arsitektur LVM: Physical Volume (PV disk fisik) -> Volume Group (VG) -> Logical Volume (LV /var, /home) yang fleksibel diperluas tanpa kehilangan data.',
    subBabOutline: [
      'Skema Partisi MBR/GPT, Filesystem ext4/XFS & Konfigurasi /etc/fstab',
      'Arsitektur Logical Volume Manager (PV, VG, LV) & Resize Kapasitas',
      'Konsep Redundansi & Kinerja RAID 0, RAID 1, RAID 5 serta Disk Monitoring',
    ],
    extraLabels: ['Manajemen Disk', 'LVM', 'RAID'],
    matchKeywords: ['manajemen penyimpanan disk', 'lvm/raid'],
  },
  {
    bookNumber: 5,
    chapterNumber: 3,
    title: 'Konfigurasi Jaringan Server, systemd & Remote Access (SSH)',
    focus:
      'Pengaturan IP statis Netplan/interfaces, manajemen layanan systemd, dan remote akses aman SSH Key.',
    diagramHint:
      'Diagram alur administrasi jarak jauh server Linux: Admin Workstation -> Terowongan Terenkripsi SSH Port Non-Standar (Public/Private Key) -> Layanan systemd pada Server.',
    subBabOutline: [
      'Konfigurasi IP Statis Permanen via Netplan (/etc/netplan) & interfaces',
      'Manajemen Daemon Layanan & Troubleshooting Log via systemctl/journalctl',
      'Implementasi OpenSSH Server dengan Autentikasi Kunci Publik (Ed25519)',
    ],
    extraLabels: ['SSH Server', 'Netplan', 'systemd'],
    matchKeywords: ['jaringan server, systemd & remote access', 'remote server'],
  },
  {
    bookNumber: 5,
    chapterNumber: 4,
    title: 'Instalasi dan Konfigurasi DHCP Server (ISC-DHCP / Kea)',
    focus:
      'Distribusi otomatis IP address, subnet mask, gateway, DNS, serta IP reservation berbasis MAC.',
    diagramHint:
      'Diagram 4 langkah proses DHCP DORA (Discover -> Offer -> Request -> Acknowledge) antara Klien LAN dan Server DHCP lengkap dengan Lease Pool & Static MAC Reservation.',
    subBabOutline: [
      'Mekanisme DHCP DORA (Discover, Offer, Request, Acknowledge) & Lease Time',
      'Instalasi & Pengaturan Subnet, Range Pool, Gateway dan DNS pada dhcpd.conf',
      'Konfigurasi Fixed-Address Reservation & Verifikasi Tabel Lease Klien',
    ],
    extraLabels: ['DHCP Server', 'ISC-DHCP', 'DORA'],
    matchKeywords: ['dhcp server'],
  },
  {
    bookNumber: 5,
    chapterNumber: 5,
    title: 'Instalasi dan Konfigurasi DNS Server (BIND9)',
    focus:
      'Perancangan Forward Zone, Reverse Zone, record A, CNAME, MX, serta pengujian resolusi dengan dig/nslookup.',
    diagramHint:
      'Diagram alur resolusi DNS hierarkis (Client -> Resolver BIND9 -> Root/TLD/Authoritative) dan struktur file Forward Zone (Nama -> IP) vs Reverse Zone (IP -> PTR Nama).',
    subBabOutline: [
      'Hierarki Sistem Penamaan Domain & Jenis Resource Record (A, AAAA, CNAME, MX, PTR)',
      'Konfigurasi Forward Zone & Reverse Zone pada BIND9 (/etc/bind)',
      'Validasi Sintaks named-checkconf/named-checkzone & Pengujian dig/nslookup',
    ],
    extraLabels: ['DNS Server', 'BIND9', 'Forward Reverse Zone'],
    matchKeywords: ['dns server (bind9)', 'instalasi dan konfigurasi dns'],
  },
  {
    bookNumber: 5,
    chapterNumber: 6,
    title: 'Konfigurasi File Sharing Server (Samba & FTP/SFTP)',
    focus:
      'Berbagi berkas lintas platform Windows–Linux, manajemen hak akses grup, dan transfer file aman.',
    diagramHint:
      'Diagram perbandingan layanan berbagi berkas: Samba (SMB/CIFS port 445 ke Windows Explorer) vs SFTP (Port 22 terenkripsi SSH) lengkap dengan izin chmod/chown direktori.',
    subBabOutline: [
      'Perbandingan Protokol Berbagi Berkas: SMB/Samba vs FTP vs SFTP',
      'Instalasi Samba Server, Konfigurasi Share Directory & Hak Akses User/Grup',
      'Konfigurasi Layanan FTP/SFTP Terenkripsi & Uji Akses dari Klien',
    ],
    extraLabels: ['File Server', 'Samba', 'SFTP'],
    matchKeywords: ['file sharing server', 'samba & ftp/sftp'],
  },
  {
    bookNumber: 5,
    chapterNumber: 7,
    title: 'Instalasi Web Server & Basis Data (Nginx/Apache, PHP & MariaDB)',
    focus:
      'Pembangunan stack web server lokal (LEMP/LAMP), Virtual Host, dan manajemen basis data.',
    diagramHint:
      'Diagram arsitektur request LEMP/LAMP Stack: Browser -> Nginx/Apache (Virtual Host Port 80/443) -> PHP-FPM Processor -> MariaDB Database Server.',
    subBabOutline: [
      'Arsitektur HTTP/HTTPS Server & Perbandingan Apache2 vs Nginx',
      'Konfigurasi Multi-Domain Virtual Host / Server Block & Runtime PHP-FPM',
      'Instalasi MariaDB, Hardening Basis Data & Pengujian Aplikasi Web Dinamis',
    ],
    extraLabels: ['Web Server', 'Nginx', 'Apache', 'MariaDB'],
    matchKeywords: ['web server & basis data', 'nginx/apache'],
  },
  {
    bookNumber: 5,
    chapterNumber: 8,
    title: 'Instalasi dan Konfigurasi Mail Server & Webmail (Postfix, Dovecot, Roundcube)',
    focus:
      'Pengelolaan layanan surat elektronik SMTP/IMAP lokal beserta integrasi MX record DNS.',
    diagramHint:
      'Diagram alur pengiriman & penerimaan email lengkap: Webmail Roundcube -> SMTP Postfix (Port 587/25) -> DNS MX Lookup -> IMAP Dovecot (Port 993/143) -> Kotak Masuk.',
    subBabOutline: [
      'Peran Protokol Email: SMTP (Kirim), IMAP vs POP3 (Ambil) & Record DNS MX',
      'Integrasi MTA Postfix & MDA Dovecot dengan Direktori Maildir Lokal',
      'Pemasangan Antarmuka Webmail Roundcube & Uji Kirim Antar-Pengguna',
    ],
    extraLabels: ['Mail Server', 'Postfix', 'Dovecot', 'Roundcube'],
    matchKeywords: ['mail server & webmail', 'postfix, dovecot'],
  },
  {
    bookNumber: 5,
    chapterNumber: 9,
    title: 'Virtualisasi Server & Containerization (Proxmox VE & Docker)',
    focus:
      'Konsep hypervisor, pembuatan Virtual Machine (VM), container LXC/Docker, serta snapshot sistem.',
    diagramHint:
      'Diagram perbandingan arsitektur Hypervisor VM (Hardware -> Proxmox KVM -> Guest OS Penuh per VM) vs Containerization (Host Kernel -> Docker Engine -> App Terisolasi Ringan).',
    subBabOutline: [
      'Perbedaan Virtual Machine (KVM/Type-1 Hypervisor) vs Container (LXC/Docker)',
      'Manajemen Resource CPU, RAM, Bridge Network & Snapshot di Proxmox VE',
      'Dasar Pembuatan Kontainer Aplikasi Menggunakan Docker & Docker Compose',
    ],
    extraLabels: ['Virtualisasi', 'Proxmox VE', 'Docker'],
    matchKeywords: ['virtualisasi server', 'proxmox ve & docker'],
  },
  {
    bookNumber: 5,
    chapterNumber: 10,
    title: 'Manajemen VPS/Control Panel (aaPanel), VPN (WireGuard/OpenVPN) & Monitoring (Zabbix/SNMP)',
    focus:
      'Pengelolaan server cloud, terowongan VPN terenkripsi, dan pemantauan resource real-time.',
    diagramHint:
      'Diagram ekosistem operasi server produksi: Admin -> Terowongan VPN WireGuard/OpenVPN -> Control Panel VPS (aaPanel) + Agen Monitoring Zabbix/SNMP membaca grafik CPU/RAM/Traffic.',
    subBabOutline: [
      'Pengelolaan Layanan Cloud VPS Menggunakan Web Control Panel (aaPanel)',
      'Membangun Akses Remote Privat Aman Menggunakan WireGuard / OpenVPN',
      'Implementasi Monitoring Jaringan & Server Real-Time dengan Zabbix & SNMP',
    ],
    extraLabels: ['VPS', 'aaPanel', 'WireGuard VPN', 'Zabbix'],
    matchKeywords: ['manajemen vps', 'aapanel', 'zabbix/snmp'],
  },
];

export const TJKT_FASE_F_CATALOG: FaseFCatalogChapter[] = RAW_FASE_F_CHAPTERS.map((seed) => {
  const book = TJKT_FASE_F_BOOKS.find((b) => b.bookNumber === seed.bookNumber)!;
  return {
    id: `fase-f-b${seed.bookNumber}-bab-${seed.chapterNumber}`,
    bookNumber: seed.bookNumber,
    bookTitle: book.title,
    chapterNumber: seed.chapterNumber,
    nomorBab: `Bab ${seed.chapterNumber}`,
    title: seed.title,
    focus: seed.focus,
    mapel: `${book.title} (Fase F ${book.gradeLabel.replace('Fase F · ', '')})`,
    primaryLabel: book.primaryLabel,
    labels: Array.from(
      new Set([book.primaryLabel, ...book.extraLabels, ...(seed.extraLabels || [])])
    ),
    kdPengetahuan: `Memahami konsep, prinsip kerja, dan standar teknis ${seed.title.toLowerCase()} pada fase F TJKT.`,
    kdKeterampilan: `Merancang, mengonfigurasi, menguji, serta mendokumentasikan praktik ${seed.title.toLowerCase()} sesuai SOP industri.`,
    diagramHint: seed.diagramHint,
    subBabOutline: seed.subBabOutline,
    legacyMatchIds: seed.legacyMatchIds,
    matchKeywords: seed.matchKeywords,
  };
});

export function getBookMeta(bookNumber: 1 | 2 | 3 | 4 | 5): FaseFBookMeta {
  return TJKT_FASE_F_BOOKS.find((b) => b.bookNumber === bookNumber) || TJKT_FASE_F_BOOKS[0];
}

export function matchCatalogItemToPost(
  item: FaseFCatalogChapter,
  posts: ErlanggaCmsPost[]
): ErlanggaCmsPost | null {
  const directById = posts.find(
    (p) => p.id === item.id || (item.legacyMatchIds && item.legacyMatchIds.includes(p.id))
  );
  if (directById) return directById;

  const targetTitle = item.title.toLowerCase().trim();
  const byTitle = posts.find((p) => {
    const postTitle = String(p.meta.judul_bab || '').toLowerCase().trim();
    if (!postTitle) return false;
    if (postTitle === targetTitle || postTitle.includes(targetTitle) || targetTitle.includes(postTitle)) {
      return true;
    }
    return item.matchKeywords.some((kw) => postTitle.includes(kw.toLowerCase()));
  });
  return byTitle || null;
}

function escapeXmlText(val: string): string {
  return String(val || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildCatalogBlueprintSvg(item: FaseFCatalogChapter): string {
  const book = getBookMeta(item.bookNumber);
  const safeTitle = escapeXmlText(item.title.slice(0, 62));
  const safeBook = escapeXmlText(`BUKU ${item.bookNumber} // ${item.bookTitle.toUpperCase()}`);
  const safeSubA = escapeXmlText(item.subBabOutline[0].slice(0, 32));
  const safeSubB = escapeXmlText(item.subBabOutline[1].slice(0, 32));
  const safeSubC = escapeXmlText(item.subBabOutline[2].slice(0, 32));
  const accent = book.accentColor;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360" width="100%" height="auto">
  <defs>
    <marker id="arrow-f-${item.bookNumber}-${item.chapterNumber}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${accent}"></path>
    </marker>
  </defs>
  <rect x="14" y="14" width="772" height="332" rx="14" fill="var(--cov-card, #0f172a)" stroke="var(--cov-grid, rgba(148,163,184,0.34))" stroke-width="1.2"></rect>
  <text x="34" y="34" fill="${accent}" font-family="'Fira Code', monospace" font-size="11" font-weight="700">${safeBook} · ${escapeXmlText(item.nomorBab.toUpperCase())}</text>
  <text x="34" y="54" fill="var(--cov-text, #f8fafc)" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="16" font-weight="700">${safeTitle}</text>
  <line x1="34" y1="68" x2="766" y2="68" stroke="var(--cov-grid, rgba(148,163,184,0.3))" stroke-width="1"></line>

  <rect x="40" y="102" width="210" height="142" rx="10" fill="var(--cov-card, #0f172a)" stroke="${accent}" stroke-opacity="0.85" stroke-width="1.5"></rect>
  <rect x="54" y="114" width="84" height="22" rx="6" fill="${accent}" fill-opacity="0.14" stroke="${accent}" stroke-width="1"></rect>
  <text x="96" y="129" text-anchor="middle" fill="${accent}" font-family="'Fira Code', monospace" font-size="11" font-weight="700">SUB-BAB A</text>
  <text x="54" y="160" fill="var(--cov-text, #f8fafc)" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="12.5" font-weight="700">Fondasi Konsep</text>
  <text x="54" y="182" fill="var(--cov-muted, #94a3b8)" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="11">${safeSubA}</text>

  <line x1="252" y1="173" x2="288" y2="173" stroke="${accent}" stroke-width="2" marker-end="url(#arrow-f-${item.bookNumber}-${item.chapterNumber})"></line>

  <rect x="295" y="102" width="210" height="142" rx="10" fill="var(--cov-card, #0f172a)" stroke="var(--cov-cyan, #22d3ee)" stroke-opacity="0.85" stroke-width="1.5"></rect>
  <rect x="309" y="114" width="84" height="22" rx="6" fill="var(--cov-cyan, #22d3ee)" fill-opacity="0.14" stroke="var(--cov-cyan, #22d3ee)" stroke-width="1"></rect>
  <text x="351" y="129" text-anchor="middle" fill="var(--cov-cyan, #22d3ee)" font-family="'Fira Code', monospace" font-size="11" font-weight="700">SUB-BAB B</text>
  <text x="309" y="160" fill="var(--cov-text, #f8fafc)" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="12.5" font-weight="700">Implementasi Lab</text>
  <text x="309" y="182" fill="var(--cov-muted, #94a3b8)" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="11">${safeSubB}</text>

  <line x1="507" y1="173" x2="543" y2="173" stroke="${accent}" stroke-width="2" marker-end="url(#arrow-f-${item.bookNumber}-${item.chapterNumber})"></line>

  <rect x="550" y="102" width="210" height="142" rx="10" fill="var(--cov-card, #0f172a)" stroke="var(--cov-emerald, #34d399)" stroke-opacity="0.85" stroke-width="1.5"></rect>
  <rect x="564" y="114" width="84" height="22" rx="6" fill="var(--cov-emerald, #34d399)" fill-opacity="0.14" stroke="var(--cov-emerald, #34d399)" stroke-width="1"></rect>
  <text x="606" y="129" text-anchor="middle" fill="var(--cov-emerald, #34d399)" font-family="'Fira Code', monospace" font-size="11" font-weight="700">SUB-BAB C</text>
  <text x="564" y="160" fill="var(--cov-text, #f8fafc)" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="12.5" font-weight="700">Uji &amp; Verifikasi</text>
  <text x="564" y="182" fill="var(--cov-muted, #94a3b8)" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="11">${safeSubC}</text>

  <rect x="40" y="268" width="720" height="54" rx="8" fill="${accent}" fill-opacity="0.08" stroke="var(--cov-grid, rgba(148,163,184,0.3))" stroke-width="1"></rect>
  <text x="56" y="290" fill="var(--cov-text, #f8fafc)" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="12" font-weight="700">Fokus Kompetensi Fase F TJKT:</text>
  <text x="56" y="308" fill="var(--cov-muted, #94a3b8)" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="11">${escapeXmlText(item.focus.slice(0, 95))}</text>
</svg>`;
}

export function buildStarterPostFromCatalogItem(item: FaseFCatalogChapter): ErlanggaCmsPost {
  return {
    id: item.id,
    blogger_post_id: '',
    blogger_url: '',
    status: 'draft',
    updated_at: new Date().toISOString(),
    meta: {
      nomor_bab: item.nomorBab,
      judul_bab: item.title,
      mapel: item.mapel,
      kd_pengetahuan: item.kdPengetahuan,
      kd_keterampilan: item.kdKeterampilan,
      labels: item.labels,
      seo_description: `${item.title} (${item.bookTitle} Fase F TJKT): ${item.focus}`,
    },
    pendahuluan: {
      teks_pengantar: `Pada ${item.nomorBab} mata pelajaran ${item.bookTitle} (Fase F TJKT), peserta didik mempelajari topik "${item.title}" dengan fokus utama: ${item.focus}`,
      pertanyaan_pemantik: `Mengapa penguasaan ${item.title.toLowerCase()} sangat krusial saat merancang atau mengoperasikan jaringan komputer berskala produksi?`,
    },
    sub_bab: item.subBabOutline.map((judulSub, idx) => ({
      kode_sub: String.fromCharCode(65 + idx),
      judul_sub: judulSub,
      uraian_html: `<p><strong>${judulSub}</strong> membahas aspek teknis inti dari <em>${item.title}</em> (${item.focus}). Uraikan prosedur, parameter standar, serta contoh implementasi nyata di bengkel TJKT maupun industri.</p>`,
      info_tik: `Standar industri TJKT mewajibkan dokumentasi parameter konfigurasi dan pengujian berulang sebelum sistem diaktifkan di jaringan produksi.`,
      arti_kata: [
        {
          istilah: item.title.split(' ')[0] || 'Parameter',
          definisi: `Konsep teknis utama yang dipelajari pada ${item.nomorBab} (${item.bookTitle}).`,
        },
      ],
      contoh_soal: {
        soal: `Jelaskan langkah verifikasi utama pada tahap "${judulSub}" dalam proyek ${item.title}.`,
        penyelesaian: `Lakukan pengecekan kondisi awal, terapkan konfigurasi sesuai standar SOP, lalu uji konektivitas dan catat hasilnya pada log praktik.`,
      },
      zona_aktivitas: {
        uji_pengetahuan: [`Ringkas kembali konsep utama ${judulSub} dengan bahasa teknis Anda sendiri.`],
        praktikum: [`Praktikkan skenario ${judulSub} di laboratorium TJKT atau simulator sesuai panduan guru.`],
        eksperimen: [],
      },
    })),
    rangkuman: [
      `${item.title} merupakan bagian inti dari ${item.bookTitle} pada Kurikulum Merdeka Fase F TJKT.`,
      `Fokus kompetensi bab ini meliputi: ${item.focus}`,
      `Pengujian terukur dan dokumentasi rapi menjadi syarat kelulusan praktik di lingkungan industri.`,
    ],
    ulangan_akhir: {
      pilihan_ganda: [
        {
          nomor: 1,
          pertanyaan: `Tujuan utama mempelajari ${item.title} pada kompetensi keahlian TJKT Fase F adalah...`,
          opsi: [
            item.focus,
            'Mengganti seluruh kabel jaringan dengan kabel listrik bertegangan tinggi',
            'Menghapus catatan topologi agar jaringan tidak terdokumentasi',
            'Menonaktifkan seluruh mekanisme verifikasi pengujian sistem',
            'Menghindari penerapan standar keselamatan dan SOP industri',
          ],
          kunci: 'a',
          pembahasan: `Bab ini berfokus pada kompetensi: ${item.focus}`,
        },
      ],
      esai: [
        {
          nomor: 1,
          pertanyaan: `Uraikan keterkaitan antara "${item.subBabOutline[0]}" dan "${item.subBabOutline[2]}" pada materi ${item.title}!`,
          kunci_jawaban: `Pemahaman konsep dan perencanaan di awal memastikan implementasi serta pengujian akhir berjalan akurat, efisien, dan minim kesalahan teknis.`,
        },
      ],
      praktik: `Laksanakan proyek praktikum "${item.title}" sesuai lembar kerja siswa (LKPD) dan sertakan tabel/tangkapan hasil pengujian.`,
    },
    visual_assets: [
      {
        id: `vis-${item.id}-hero`,
        placement: 'hero',
        target_sub_kode: 'hero',
        type: 'SVG',
        judul: `Peta Konsep ${item.title}`,
        caption: `Ringkasan alur belajar Sub-Bab A–C pada ${item.nomorBab}: ${item.title}.`,
        svg_code: buildCatalogBlueprintSvg(item),
        token_cost: 0,
        consistency_note: `Draf peta konsep awal untuk ${item.bookTitle} ${item.nomorBab}.`,
      },
    ],
    catatan_audit_ai: [],
  };
}
