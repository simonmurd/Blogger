import type { ErlanggaCmsPost } from '../types/erlanggaCms';

const SVG_PROFESI_HERO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360" preserveAspectRatio="xMidYMid meet" role="img" style="width:100%;height:auto;display:block;">
  <rect x="8" y="8" width="784" height="344" rx="18" fill="var(--cov-bg-grad, #0f172a)" stroke="var(--cov-grid, rgba(148,163,184,0.34))" stroke-width="1.5"></rect>
  <text x="38" y="42" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-cyan, #22d3ee)">MODUL X TJKT (FASE E) · BAB 9 PROFESI &amp; KEWIRAUSAHAAN</text>
  <text x="38" y="70" font-family="'Outfit', 'Plus Jakarta Sans', sans-serif" font-size="20.5" font-weight="800" fill="var(--cov-text, #f8fafc)">Jalur Karier Industri &amp; Technopreneurship TJKT</text>
  <text x="38" y="92" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">Profil pekerjaan, sertifikasi kompetensi, peluang usaha legal, dan model bisnis (BMC)</text>
  <line x1="38" y1="108" x2="762" y2="108" stroke="var(--cov-grid, rgba(148,163,184,0.28))" stroke-width="1"></line>

  <rect x="38" y="130" width="228" height="170" rx="14" fill="var(--cov-card, #070b14)" stroke="var(--cov-blue, #38bdf8)" stroke-width="1.5"></rect>
  <text x="58" y="160" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-blue, #38bdf8)">JALUR 01 · BEKERJA</text>
  <text x="58" y="186" font-family="'Plus Jakarta Sans', sans-serif" font-size="14.5" font-weight="800" fill="var(--cov-text, #f8fafc)">Job-Profile Industri</text>
  <text x="58" y="214" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">&#8226; Network / FO Engineer</text>
  <text x="58" y="236" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">&#8226; SysAdmin &amp; Cloud Ops</text>
  <text x="58" y="258" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">&#8226; NOC &amp; SOC Analyst</text>
  <text x="58" y="280" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">&#8226; IT Support / Helpdesk</text>

  <rect x="286" y="130" width="228" height="170" rx="14" fill="var(--cov-card, #070b14)" stroke="var(--cov-emerald, #34d399)" stroke-width="1.5"></rect>
  <text x="306" y="160" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-emerald, #34d399)">JALUR 02 · WIRAUSAHA</text>
  <text x="306" y="186" font-family="'Plus Jakarta Sans', sans-serif" font-size="14.5" font-weight="800" fill="var(--cov-text, #f8fafc)">Technopreneur TJKT</text>
  <text x="306" y="214" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">&#8226; Jasa LAN, Wi-Fi &amp; CCTV</text>
  <text x="306" y="236" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">&#8226; Mitra / Reseller ISP Legal</text>
  <text x="306" y="258" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">&#8226; Servis PC &amp; Managed IT</text>
  <text x="306" y="280" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">&#8226; Solusi Smart Home / IoT</text>

  <rect x="534" y="130" width="228" height="170" rx="14" fill="var(--cov-card, #070b14)" stroke="var(--cov-amber, #fbbf24)" stroke-width="1.5"></rect>
  <text x="554" y="160" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-amber, #fbbf24)">BEKAL · KOMPETENSI</text>
  <text x="554" y="186" font-family="'Plus Jakarta Sans', sans-serif" font-size="14.5" font-weight="800" fill="var(--cov-text, #f8fafc)">Sertifikasi &amp; BMC</text>
  <text x="554" y="214" font-family="'Fira Code', monospace" font-size="11.5" fill="var(--cov-muted, #94a3b8)">LSP / BNSP &#183; KKNI II</text>
  <text x="554" y="236" font-family="'Fira Code', monospace" font-size="11.5" fill="var(--cov-muted, #94a3b8)">MTCNA &#183; CCNA &#183; HCIA</text>
  <text x="554" y="258" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">Business Model Canvas</text>
  <text x="554" y="280" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">Etika Profesi &amp; HAKI</text>

  <text x="400" y="332" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10.8" fill="var(--cov-muted, #94a3b8)">B &#183; M &#183; W SMK: BEKERJA &#183; MELANJUTKAN STUDI &#183; BERWIRAUSAHA (HARD SKILLS + SOFT SKILLS)</text>
</svg>`;

const SVG_TELKOM_HERO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360" preserveAspectRatio="xMidYMid meet" role="img" style="width:100%;height:auto;display:block;">
  <rect x="8" y="8" width="784" height="344" rx="18" fill="var(--cov-bg-grad, #0f172a)" stroke="var(--cov-grid, rgba(148,163,184,0.34))" stroke-width="1.5"></rect>
  <text x="38" y="42" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-cyan, #22d3ee)">MODUL X TJKT (FASE E) · BAB 10 MEDIA TELEKOMUNIKASI</text>
  <text x="38" y="70" font-family="'Outfit', 'Plus Jakarta Sans', sans-serif" font-size="20.5" font-weight="800" fill="var(--cov-text, #f8fafc)">Media &amp; Jaringan Telekomunikasi Modern</text>
  <text x="38" y="92" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">Seluler (BTS/gNodeB), Microwave Link, VSAT IP (Satelit), Serat Optik, WLAN &amp; K3LH Ketinggian</text>
  <line x1="38" y1="108" x2="762" y2="108" stroke="var(--cov-grid, rgba(148,163,184,0.28))" stroke-width="1"></line>

  <rect x="38" y="132" width="134" height="162" rx="12" fill="var(--cov-card, #070b14)" stroke="var(--cov-blue, #38bdf8)" stroke-width="1.4"></rect>
  <text x="105" y="164" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10.5" font-weight="700" fill="var(--cov-blue, #38bdf8)">SELULER</text>
  <text x="105" y="192" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-text, #f8fafc)">4G / 5G</text>
  <text x="105" y="218" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" fill="var(--cov-muted, #94a3b8)">eNodeB / gNodeB</text>
  <text x="105" y="238" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" fill="var(--cov-muted, #94a3b8)">Sel &amp; Handover</text>
  <text x="105" y="258" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" fill="var(--cov-muted, #94a3b8)">Mobilitas luas</text>

  <rect x="186" y="132" width="134" height="162" rx="12" fill="var(--cov-card, #070b14)" stroke="var(--cov-cyan, #22d3ee)" stroke-width="1.4"></rect>
  <text x="253" y="164" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10.5" font-weight="700" fill="var(--cov-cyan, #22d3ee)">MICROWAVE</text>
  <text x="253" y="192" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-text, #f8fafc)">Point-to-Point</text>
  <text x="253" y="218" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" fill="var(--cov-muted, #94a3b8)">IDU + ODU</text>
  <text x="253" y="238" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" fill="var(--cov-muted, #94a3b8)">Syarat LoS</text>
  <text x="253" y="258" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" fill="var(--cov-muted, #94a3b8)">Backhaul BTS</text>

  <rect x="334" y="132" width="134" height="162" rx="12" fill="var(--cov-card, #070b14)" stroke="var(--cov-violet, #a78bfa)" stroke-width="1.4"></rect>
  <text x="401" y="164" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10.5" font-weight="700" fill="var(--cov-violet, #a78bfa)">VSAT IP</text>
  <text x="401" y="192" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-text, #f8fafc)">Satelit GEO/LEO</text>
  <text x="401" y="218" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" fill="var(--cov-muted, #94a3b8)">Dish, BUC &amp; LNB</text>
  <text x="401" y="238" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" fill="var(--cov-muted, #94a3b8)">Area 3T &amp; laut</text>
  <text x="401" y="258" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" fill="var(--cov-muted, #94a3b8)">C / Ku / Ka-Band</text>

  <rect x="482" y="132" width="134" height="162" rx="12" fill="var(--cov-card, #070b14)" stroke="var(--cov-amber, #fbbf24)" stroke-width="1.4"></rect>
  <text x="549" y="164" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10.5" font-weight="700" fill="var(--cov-amber, #fbbf24)">OPTIK</text>
  <text x="549" y="192" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-text, #f8fafc)">SMF &amp; MMF</text>
  <text x="549" y="218" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" fill="var(--cov-muted, #94a3b8)">SC / LC / FC</text>
  <text x="549" y="238" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" fill="var(--cov-muted, #94a3b8)">OLT &#8594; ODP &#8594; ONT</text>
  <text x="549" y="258" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" fill="var(--cov-muted, #94a3b8)">Kebal EMI</text>

  <rect x="630" y="132" width="132" height="162" rx="12" fill="var(--cov-card, #070b14)" stroke="var(--cov-emerald, #34d399)" stroke-width="1.4"></rect>
  <text x="696" y="164" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10.5" font-weight="700" fill="var(--cov-emerald, #34d399)">WLAN</text>
  <text x="696" y="192" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-text, #f8fafc)">IEEE 802.11</text>
  <text x="696" y="218" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" fill="var(--cov-muted, #94a3b8)">2,4 / 5 / 6 GHz</text>
  <text x="696" y="238" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" fill="var(--cov-muted, #94a3b8)">Kanal 1, 6, 11</text>
  <text x="696" y="258" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" fill="var(--cov-muted, #94a3b8)">SSID &amp; Roaming</text>

  <text x="400" y="330" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10.5" fill="var(--cov-muted, #94a3b8)">K3LH KETINGGIAN (&#8805;1,8 M): FULL BODY HARNESS &#183; DOUBLE LANYARD &#183; HELM DAGU &#183; 3 TITIK TUMPU</text>
</svg>`;

const SVG_ALAT_UKUR_HERO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360" preserveAspectRatio="xMidYMid meet" role="img" style="width:100%;height:auto;display:block;">
  <rect x="8" y="8" width="784" height="344" rx="18" fill="var(--cov-bg-grad, #0f172a)" stroke="var(--cov-grid, rgba(148,163,184,0.34))" stroke-width="1.5"></rect>
  <text x="38" y="42" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-cyan, #22d3ee)">MODUL X TJKT (FASE E) · BAB 11 PENGGUNAAN ALAT UKUR</text>
  <text x="38" y="70" font-family="'Outfit', 'Plus Jakarta Sans', sans-serif" font-size="20.5" font-weight="800" fill="var(--cov-text, #f8fafc)">Alat Ukur Jaringan Komputer &amp; Telekomunikasi</text>
  <text x="38" y="92" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">Pengujian kelistrikan &amp; tembaga, pengukuran daya/redaman optik, serta analisis sinyal &amp; performa</text>
  <line x1="38" y1="108" x2="762" y2="108" stroke="var(--cov-grid, rgba(148,163,184,0.28))" stroke-width="1"></line>

  <rect x="38" y="130" width="228" height="170" rx="14" fill="var(--cov-card, #070b14)" stroke="var(--cov-blue, #38bdf8)" stroke-width="1.5"></rect>
  <text x="58" y="160" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-blue, #38bdf8)">01 // LISTRIK &amp; TEMBAGA</text>
  <text x="58" y="186" font-family="'Plus Jakarta Sans', sans-serif" font-size="14" font-weight="800" fill="var(--cov-text, #f8fafc)">Uji Kabel &amp; Daya</text>
  <text x="58" y="214" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">&#8226; LAN Cable Tester (1&#8211;8)</text>
  <text x="58" y="236" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">&#8226; Multimeter (V, A, &#937;)</text>
  <text x="58" y="258" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">&#8226; Earth Tester (Grounding)</text>
  <text x="58" y="280" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">&#8226; Tone Checker &amp; PoE</text>

  <rect x="286" y="130" width="228" height="170" rx="14" fill="var(--cov-card, #070b14)" stroke="var(--cov-amber, #fbbf24)" stroke-width="1.5"></rect>
  <text x="306" y="160" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-amber, #fbbf24)">02 // FIBER OPTIK</text>
  <text x="306" y="186" font-family="'Plus Jakarta Sans', sans-serif" font-size="14" font-weight="800" fill="var(--cov-text, #f8fafc)">Uji Cahaya &amp; Loss</text>
  <text x="306" y="214" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">&#8226; OPM (Daya dBm / dB)</text>
  <text x="306" y="236" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">&#8226; OLS (Sumber 1310/1550)</text>
  <text x="306" y="258" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">&#8226; VFL (Laser Merah 650 nm)</text>
  <text x="306" y="280" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">&#8226; OTDR (Jarak Putus)</text>

  <rect x="534" y="130" width="228" height="170" rx="14" fill="var(--cov-card, #070b14)" stroke="var(--cov-emerald, #34d399)" stroke-width="1.5"></rect>
  <text x="554" y="160" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-emerald, #34d399)">03 // RF &amp; PERFORMA</text>
  <text x="554" y="186" font-family="'Plus Jakarta Sans', sans-serif" font-size="14" font-weight="800" fill="var(--cov-text, #f8fafc)">Wi-Fi &amp; QoS</text>
  <text x="554" y="214" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">&#8226; Wi-Fi Analyzer (RSSI)</text>
  <text x="554" y="236" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">&#8226; Speedtest / iPerf3</text>
  <text x="554" y="258" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">&#8226; Wireshark (Paket)</text>
  <text x="554" y="280" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">&#8226; Latency, Jitter &amp; Loss</text>

  <text x="400" y="332" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10.6" fill="var(--cov-muted, #94a3b8)">PERINGATAN OPTIK: JANGAN PERNAH MENATAP LANGSUNG UJUNG KABEL FIBER ATAU SINAR LASER VFL / OTDR!</text>
</svg>`;

export const TJKT_FASE_E_EXTRA_B: ErlanggaCmsPost[] = [
  {
    id: 'bab-9-profesi-kewirausahaan-tjkt-x-tjkt',
    blogger_post_id: '',
    blogger_url: '',
    status: 'draft',
    updated_at: '2026-04-24T08:00:00.000Z',
    meta: {
      nomor_bab: 'Bab 9',
      judul_bab: 'Profesi & Kewirausahaan (Technopreneur) di Bidang TJKT',
      mapel: 'Dasar-Dasar TJKT (Kelas X)',
      kd_pengetahuan:
        'CP Fase E (Profesi & Kewirausahaan): Memahami jenis-jenis profesi dan kewirausahaan (job-profile dan technopreneurship), sertifikasi kompetensi, serta peluang usaha di bidang TJKT.',
      kd_keterampilan:
        'CP Fase E (Profesi & Kewirausahaan): Merancang peta karier pribadi dan proposal proyek kewirausahaan berbasis Business Model Canvas (BMC) di bidang TJKT.',
      labels: ['Dasar TJKT', 'Fase E', 'Kelas X', 'Profesi IT', 'Technopreneur', 'BMC', 'Kewirausahaan'],
      seo_description:
        'Modul TJKT Fase E Kelas X Bab 9: profil profesi jaringan (Network Engineer, NOC/SOC, SysAdmin, FO), sertifikasi BNSP/MTCNA/CCNA, peluang usaha & BMC.',
    },
    pendahuluan: {
      teks_pengantar:
        'Lulusan SMK program keahlian Teknik Jaringan Komputer dan Telekomunikasi memiliki tiga jalur masa depan utama yang dikenal dengan BMW: Bekerja di industri, Melanjutkan studi ke perguruan tinggi, atau Berwirausaha secara mandiri (technopreneur). Pada bab ini, Anda akan mengenal beragam profil pekerjaan strategis di dunia jaringan dan telekomunikasi, sertifikasi kompetensi yang diakui industri, peluang usaha lokal yang legal dan menjanjikan, serta cara menyusun model bisnis menggunakan Business Model Canvas (BMC).',
      pertanyaan_pemantik:
        'Selain menjadi teknisi servis komputer, profesi bergaji kompetitif atau usaha berbasis jaringan apa saja yang saat ini paling dibutuhkan di sekitar daerah tempat tinggal Anda?',
    },
    sub_bab: [
      {
        kode_sub: 'A',
        judul_sub: 'Profil Pekerjaan (Job-Profile) & Sertifikasi Industri TJKT',
        uraian_html:
          '<p>Pesatnya digitalisasi membuka beragam <strong>job-profile spesifik</strong> bagi lulusan TJKT sesuai minat dan spesialisasi keahlian: (1) <strong>IT Support / Helpdesk Technician</strong> (penanganan gangguan PC, OS, printer, dan jaringan tingkat awal); (2) <strong>Network Engineer / Administrator</strong> (merancang, mengonfigurasi, dan mengelola router, switch, VLAN, routing, dan Wi-Fi); (3) <strong>Fiber Optic Technician (Jointer/Teknisi FTTH)</strong> (penarikan kabel optik, penyambungan <em>fusion splicing</em>, dan pengukuran redaman OPM/OTDR); (4) <strong>System Administrator (SysAdmin) &amp; Cloud Engineer</strong> (mengelola server Linux/Windows, virtualisasi, backup, dan layanan cloud); (5) <strong>NOC (<em>Network Operations Center</em>) Engineer</strong> (memantau kesehatan jaringan ISP/operator 24/7); serta (6) <strong>SOC (<em>Security Operations Center</em>) Analyst</strong> (mendeteksi dan merespons insiden keamanan siber).</p><p>Untuk membuktikan kompetensi secara objektif di mata perusahaan, ijazah SMK perlu diperkuat dengan <strong>portofolio praktik</strong> dan <strong>sertifikasi kompetensi</strong>: tingkat nasional melalui <strong>LSP / BNSP</strong> (skema Teknisi Jaringan Komputer / KKNI Level II), serta sertifikasi vendor internasional seperti <strong>MikroTik (MTCNA)</strong>, <strong>Cisco (CCST / CCNA)</strong>, <strong>Huawei (HCIA-Datacom)</strong>, <strong>CompTIA (A+ / Network+)</strong>, maupun sertifikasi dasar cloud (Google Cloud / AWS). Selain <em>hard skills</em> teknis, industri sangat menilai <em>soft skills</em>: kejujuran, komunikasi jelas, kerja tim, disiplin K3LH, dan kemauan belajar mandiri.</p>',
        info_tik:
          'Membangun portofolio digital sejak kelas X—misalnya menulis dokumentasi tutorial praktik jaringan di blog pribadi, menyimpan topologi simulasi, dan mencatat proyek sekolah—membuat lulusan SMK jauh lebih menonjol saat melamar PKL maupun kerja.',
        arti_kata: [
          {
            istilah: 'NOC Engineer',
            definisi: 'Network Operations Center Engineer, teknisi yang memantau performa, trafik, dan gangguan jaringan secara real-time 24 jam di ruang kendali.',
          },
          {
            istilah: 'SOC Analyst',
            definisi: 'Security Operations Center Analyst, profesional keamanan siber yang memantau log, mendeteksi serangan, dan menangani insiden keamanan.',
          },
          {
            istilah: 'Sertifikasi BNSP',
            definisi: 'Pengakuan resmi negara melalui Badan Nasional Sertifikasi Profesi bahwa seseorang kompeten pada skema keahlian kerja tertentu.',
          },
        ],
        contoh_soal: {
          soal: 'Rani senang memantau log lalu lintas jaringan, menganalisis ancaman phishing, dan mempelajari firewall Linux. Jalur profesi TJKT apa yang paling sesuai bagi Rani, dan dua sertifikasi/bekal awal apa yang cocok ia persiapkan?',
          penyelesaian:
            'Profesi yang paling sesuai bagi Rani adalah SOC Analyst / Junior Cybersecurity Specialist. Dua bekal awal yang tepat: (1) Memperkuat dasar jaringan & Linux (mis. sertifikasi BNSP/MTCNA/Network+ serta administrasi firewall/SSH); (2) Mengikuti latihan keamanan dasar (mis. Cisco Introduction to Cybersecurity, CompTIA Security+, atau simulasi Capture The Flag / analisis paket Wireshark).',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Jelaskan perbedaan fokus tugas antara NOC Engineer dan SOC Analyst.',
            'Mengapa lulusan SMK perlu memadukan ijazah, sertifikasi kompetensi, dan soft skills saat memasuki dunia kerja?',
          ],
          praktikum: [
            'Carilah 2 lowongan kerja asli bidang TJKT/IT di portal karier daring, lalu catat jabatan, daftar keahlian teknis yang diminta, dan sertifikasi yang dianjurkan.',
          ],
          eksperimen: [],
        },
      },
      {
        kode_sub: 'B',
        judul_sub: 'Peluang Usaha & Technopreneurship Bidang TJKT',
        uraian_html:
          '<p><strong>Technopreneurship</strong> adalah kewirausahaan yang memanfaatkan penguasaan teknologi informasi/jaringan untuk menciptakan produk atau jasa bernilai ekonomi. Di lingkungan sekitar sekolah maupun perkotaan, banyak <strong>peluang usaha TJKT bermodal bertahap</strong> yang dibutuhkan masyarakat: (1) <strong>Jasa Instalasi &amp; Perawatan LAN, Wi-Fi, dan CCTV IP</strong> untuk rumah, ruko, masjid, kafe, dan sekolah; (2) <strong>Jasa Perakitan, Upgrade SSD/RAM &amp; Servis Komputer/Laptop</strong> beserta instalasi software legal; (3) <strong>Kemitraan / Reseller ISP Resmi</strong> (memperluas akses internet desa/perumahan secara <strong>legal</strong> bekerja sama dengan ISP berizin Komdigi, bukan menjual ulang internet rumahan secara ilegal); (4) <strong>Managed IT Service</strong> (kontrak perawatan bulanan jaringan/printer kantor kecil); (5) <strong>Solusi Smart Home &amp; IoT</strong> skala UMKM; serta (6) <strong>Kreator Konten / Blog Edukasi Teknologi</strong> dan penjualan komponen/kabel jaringan daring.</p><p>Pelaku usaha TJKT wajib memahami <strong>etika bisnis, legalitas, dan HAKI (Hak Atas Kekayaan Intelektual)</strong>: tidak memasang perangkat lunak bajakan (gunakan lisensi resmi atau alternatif <em>open-source</em> seperti Linux dan LibreOffice), menjaga kerahasiaan data pelanggan saat memperbaiki laptop/server, mengurus izin usaha dasar (NIB), serta mematuhi regulasi telekomunikasi bila menyediakan layanan akses internet berbayar.</p>',
        info_tik:
          'Menjual ulang layanan internet broadband rumahan tanpa izin atau perjanjian kemitraan resmi (PKS) dengan ISP berlisensi melanggar regulasi telekomunikasi (UU Telekomunikasi). Jalur aman dan profesional untuk membangun usaha internet desa adalah menjadi reseller/mitra resmi ISP.',
        arti_kata: [
          {
            istilah: 'Technopreneur',
            definisi: 'Wirausahawan yang membangun dan mengembangkan bisnis dengan memanfaatkan inovasi serta keterampilan teknologi.',
          },
          {
            istilah: 'Managed IT Service',
            definisi: 'Model bisnis jasa pemeliharaan, monitoring, dan dukungan teknis IT/jaringan secara berkala berbasis kontrak berlangganan bulanan.',
          },
          {
            istilah: 'HAKI',
            definisi: 'Hak Atas Kekayaan Intelektual, perlindungan hukum atas karya cipta termasuk perangkat lunak, desain, merek, dan konten digital.',
          },
        ],
        contoh_soal: {
          soal: 'Tim wirausaha siswa ingin membuka layanan instalasi ulang OS & aplikasi perkantoran untuk warga sekitar dengan biaya terjangkau tanpa melanggar HAKI. Langkah apa yang harus diambil?',
          penyelesaian:
            'Tawarkan dua pilihan legal: (1) Menggunakan sistem operasi dan aplikasi open-source gratis seperti Ubuntu/Linux Mint dan LibreOffice, atau (2) Memasang Windows/Microsoft Office hanya dengan lisensi resmi asli yang dibeli/sudah melekat (OEM digital license) pada laptop pelanggan—tanpa pernah memakai activator/crack bajakan.',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Sebutkan 4 contoh peluang usaha bidang TJKT yang cocok dimulai oleh lulusan baru SMK.',
            'Mengapa usaha jasa internet lingkungan (RT/RW Net) harus menjalin kemitraan resmi dengan ISP berizin?',
          ],
          praktikum: [
            'Lakukan observasi singkat di lingkungan sekitar rumah Anda dan identifikasi 2 kebutuhan jasa jaringan/komputer yang belum banyak dilayani secara profesional.',
          ],
          eksperimen: [],
        },
      },
      {
        kode_sub: 'C',
        judul_sub: 'Merancang Proyek Kewirausahaan dengan Business Model Canvas (BMC)',
        uraian_html:
          '<p>Sebelum mengeluarkan modal usaha, ide bisnis TJKT sebaiknya dipetakan secara ringkas dalam satu lembar menggunakan <strong>Business Model Canvas (BMC)</strong> yang memiliki <strong>9 blok kunci</strong>: (1) <strong>Customer Segments</strong> (siapa target pelanggan, mis. kafe, UMKM, pelajar); (2) <strong>Value Propositions</strong> (keunggulan unik yang ditawarkan, mis. instalasi rapi berlabel + garansi 30 hari + respons cepat); (3) <strong>Channels</strong> (cara menjangkau pelanggan: Instagram, WhatsApp Business, Google Maps, rekomendasi sekolah); (4) <strong>Customer Relationships</strong> (cara menjaga loyalitas: konsultasi gratis, promo servis berkala); (5) <strong>Revenue Streams</strong> (sumber pemasukan: jasa instalasi, margin perangkat, kontrak maintenance bulanan); (6) <strong>Key Resources</strong> (sumber daya utama: teknisi terampil, tang crimping, LAN tester, tangga, motor); (7) <strong>Key Activities</strong> (aktivitas inti: survei, instalasi, pemasaran, after-sales); (8) <strong>Key Partnerships</strong> (mitra kunci: distributor kabel/router, ISP berizin, bengkel lokal); dan (9) <strong>Cost Structure</strong> (komponen biaya: alat kerja, bahan habis pakai, transportasi, promosi).</p><p>Lengkapi BMC dengan <strong>perhitungan sederhana harga jual &amp; titik impas (BEP / Break-Even Point)</strong> serta pengujian ide skala kecil (<em>Teaching Factory / TeFa</em> di SMK) agar risiko kerugian minimal dan layanan terus disempurnakan berdasarkan masukan pelanggan nyata.</p>',
        info_tik:
          'Rumus sederhana menentukan harga jasa adalah menjumlahkan Biaya Bahan + Biaya Operasional/Transport + Nilai Jasa Teknisi + Margin Keuntungan wajar. Selalu pisahkan rekening kas usaha dari uang pribadi sejak transaksi pertama.',
        arti_kata: [
          {
            istilah: 'BMC (Business Model Canvas)',
            definisi: 'Kerangka manajemen strategis berupa satu lembar kanvas berisi 9 blok untuk merancang dan memvisualisasikan model bisnis.',
          },
          {
            istilah: 'Value Proposition',
            definisi: 'Nilai tambah atau alasan utama mengapa pelanggan memilih produk/jasa usaha kita dibandingkan pesaing.',
          },
          {
            istilah: 'BEP (Break-Even Point)',
            definisi: 'Titik impas di mana total pendapatan usaha sama persis dengan total biaya yang dikeluarkan (belum untung maupun rugi).',
          },
        ],
        contoh_soal: {
          soal: 'Sebuah tim TeFa SMK membuka jasa pembuatan kabel patch cord UTP Cat6 panjang 2 meter. Biaya bahan per kabel Rp14.000 (kabel + 2 RJ-45 + boot) dan dijual Rp22.000. Jika modal alat awal (tang crimping & LAN tester) sebesar Rp240.000, berapa buah kabel harus terjual untuk mencapai titik impas (BEP unit)?',
          penyelesaian:
            'Laba kotor (margin kontribusi) per kabel = Harga Jual − Biaya Variabel = Rp22.000 − Rp14.000 = Rp8.000. BEP (unit) = Biaya Tetap (modal alat) ÷ Margin per unit = Rp240.000 ÷ Rp8.000 = 30 kabel. Setelah kabel ke-31 terjual, usaha mulai mencetak keuntungan bersih.',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Sebutkan 9 blok penyusun Business Model Canvas (BMC).',
            'Tentukan contoh Value Proposition yang kuat untuk membedakan jasa servis laptop Anda dari toko servis biasa.',
          ],
          praktikum: [
            'Rancanglah 1 lembar BMC lengkap untuk ide usaha TJKT pilihan kelompok Anda (mis. jasa instalasi CCTV IP, perawatan Wi-Fi kos-kosan, atau servis & upgrade SSD).',
          ],
          eksperimen: [],
        },
      },
    ],
    rangkuman: [
      'Lulusan TJKT dapat menempuh jalur BMW (Bekerja, Melanjutkan, Berwirausaha) dengan beragam profesi seperti IT Support, Network Engineer, Teknisi FO, SysAdmin/Cloud, NOC Engineer, dan SOC Analyst.',
      'Kombinasi ijazah, portofolio praktik, sertifikasi kompetensi (BNSP/LSP, MTCNA, CCNA, HCIA, Cloud), dan soft skills memperkuat daya saing lulusan di industri.',
      'Peluang technopreneurship TJKT (instalasi LAN/Wi-Fi/CCTV, servis PC, kemitraan ISP legal, managed IT, IoT) wajib dijalankan sesuai etika profesi, privasi pelanggan, regulasi, dan HAKI.',
      'Business Model Canvas (9 blok) dan perhitungan titik impas (BEP) membantu merencanakan proyek kewirausahaan TJKT secara terukur sebelum mengeksekusi modal.',
    ],
    ulangan_akhir: {
      pilihan_ganda: [
        {
          nomor: 1,
          pertanyaan: 'Profesi di perusahaan ISP atau operator telekomunikasi yang bertugas memantau trafik, status link, dan gangguan jaringan secara real-time selama 24/7 disebut ....',
          opsi: ['NOC Engineer', 'Desainer Batik', 'Koki Restoran', 'Kasir Minimarket', 'Sopir Logistik'],
          kunci: 'a',
          pembahasan: 'NOC (Network Operations Center) Engineer bertanggung jawab atas pemantauan operasional dan penanganan awal gangguan jaringan 24/7.',
        },
        {
          nomor: 2,
          pertanyaan: 'Tenaga ahli lapangan TJKT yang memiliki spesialisasi penyambungan serat optik menggunakan fusion splicer dan pengukuran redaman OPM/OTDR adalah ....',
          opsi: ['Copywriter', 'Akuntan Pajak', 'Fiber Optic Technician (Jointer)', 'Illustrator Komik', 'Animator 3D'],
          kunci: 'c',
          pembahasan: 'Teknisi Fiber Optik (jointer/FTTH) menangani instalasi, splicing, terminasi, dan pengukuran kabel serat optik.',
        },
        {
          nomor: 3,
          pertanyaan: 'Lembaga resmi di Indonesia yang menerbitkan sertifikat pengakuan kompetensi profesi tingkat nasional melalui LSP di SMK adalah ....',
          opsi: ['FIFA', 'NASA', 'WHO', 'OPEC', 'BNSP'],
          kunci: 'e',
          pembahasan: 'BNSP (Badan Nasional Sertifikasi Profesi) mengeluarkan sertifikasi kompetensi kerja resmi berstandar nasional (SKKNI).',
        },
        {
          nomor: 4,
          pertanyaan: 'Sertifikasi vendor tingkat dasar yang paling banyak dikenal untuk membuktikan kemampuan konfigurasi router MikroTik adalah ....',
          opsi: ['TOEFL', 'MTCNA', 'SIM A', 'NPWP', 'ISO 14001'],
          kunci: 'b',
          pembahasan: 'MTCNA (MikroTik Certified Network Associate) adalah sertifikasi dasar resmi dari MikroTik.',
        },
        {
          nomor: 5,
          pertanyaan: 'Langkah legal dan profesional bagi seorang technopreneur muda yang ingin membuka usaha penyediaan internet di lingkungan desa/perumahan adalah ....',
          opsi: [
            'menjual ulang akun Wi-Fi rumahan secara sembunyi-sembunyi',
            'membajak jaringan internet milik kantor tetangga',
            'menggunakan perangkat radio tanpa memperhatikan aturan frekuensi',
            'menjalin perjanjian kemitraan/reseller resmi dengan ISP berizin',
            'mematikan seluruh fitur keamanan akun pelanggan',
          ],
          kunci: 'd',
          pembahasan: 'Menjadi mitra atau reseller resmi ISP berizin menjamin legalitas usaha sesuai regulasi telekomunikasi Indonesia.',
        },
        {
          nomor: 6,
          pertanyaan: 'Sikap seorang teknisi servis laptop yang mematuhi HAKI (Hak Atas Kekayaan Intelektual) adalah ....',
          opsi: [
            'memasang lisensi sistem operasi resmi atau alternatif open-source legal seperti Linux & LibreOffice',
            'menggunakan aplikasi crack/activator pada semua laptop pelanggan',
            'menyalin foto pribadi pelanggan tanpa izin untuk koleksi',
            'menjual perangkat bekas dengan label garansi baru palsu',
            'menggandakan ebook berbayar untuk dijual kembali',
          ],
          kunci: 'a',
          pembahasan: 'Menghormati HAKI berarti tidak menggunakan atau mendistribusikan perangkat lunak/karya bajakan.',
        },
        {
          nomor: 7,
          pertanyaan: 'Dalam Business Model Canvas (BMC), blok yang menjelaskan keunggulan unik atau nilai tambah jasa kita dibanding pesaing disebut ....',
          opsi: ['Cost Structure', 'Key Partnerships', 'Value Propositions', 'Subnet Mask', 'Broadcast ID'],
          kunci: 'c',
          pembahasan: 'Value Propositions merumuskan manfaat unik yang membuat pelanggan memilih produk/jasa usaha kita.',
        },
        {
          nomor: 8,
          pertanyaan: 'Biaya pembelian tang crimping, LAN tester, bahan kabel habis pakai, dan transportasi teknisi dalam BMC masuk ke dalam blok ....',
          opsi: ['Customer Segments', 'Channels', 'Customer Relationships', 'Revenue Streams', 'Cost Structure'],
          kunci: 'e',
          pembahasan: 'Cost Structure mencatat seluruh biaya tetap maupun variabel yang dikeluarkan untuk menjalankan bisnis.',
        },
        {
          nomor: 9,
          pertanyaan: 'Jika modal alat tetap sebuah usaha pembuatan kabel LAN sebesar Rp300.000, biaya bahan Rp15.000/kabel, dan harga jual Rp25.000/kabel, maka titik impas (BEP) tercapai pada penjualan ....',
          opsi: ['12 kabel', '30 kabel', '20 kabel', '45 kabel', '50 kabel'],
          kunci: 'b',
          pembahasan: 'Margin per kabel = Rp25.000 − Rp15.000 = Rp10.000. BEP unit = Rp300.000 ÷ Rp10.000 = 30 kabel.',
        },
        {
          nomor: 10,
          pertanyaan: 'Model bisnis jasa perawatan jaringan, monitoring perangkat, dan dukungan IT kantor dengan sistem kontrak langganan bulanan disebut ....',
          opsi: ['Jual putus sekali pakai', 'Crowdfunding sosial', 'Phishing service', 'Managed IT Service', 'Barter perangkat'],
          kunci: 'd',
          pembahasan: 'Managed IT Service memberikan pendapatan berulang (recurring revenue) melalui kontrak pemeliharaan IT berkala.',
        },
      ],
      esai: [
        {
          nomor: 1,
          pertanyaan: 'Pilih tiga profesi di bidang TJKT (mis. Network Engineer, SysAdmin, Teknisi FO, NOC, atau SOC) lalu jelaskan tugas utama masing-masing!',
          kunci_jawaban:
            'Network Engineer: merancang, mengonfigurasi, dan mengelola router, switch, VLAN, routing, serta keamanan konektivitas. SysAdmin: menginstal, memelihara, mengamankan, dan mencadangkan server (Linux/Windows) beserta layanannya. Teknisi Fiber Optik: menarik, menyambung (splicing), menterminasi, dan menguji kabel optik memakai OPM/OTDR. (Atau NOC: monitoring jaringan 24/7; SOC: deteksi & respons insiden keamanan siber.)',
          rubrik_penilaian:
            'Skor 4: 3 profesi + tugas utama dijelaskan akurat; Skor 3: 2 lengkap + 1 singkat; Skor 2: Hanya definisi umum; Skor 1: Tidak tepat.',
        },
        {
          nomor: 2,
          pertanyaan: 'Mengapa etika profesi—khususnya menjaga kerahasiaan data pelanggan—sangat penting bagi teknisi komputer dan administrator jaringan?',
          kunci_jawaban:
            'Teknisi dan admin jaringan sering memiliki akses langsung ke berkas pribadi, data keuangan, akun, dan sistem inti pelanggan. Membuka, menyalin, atau membocorkan data tersebut melanggar etika profesi serta hukum (UU PDP), menghancurkan kepercayaan pelanggan, dan dapat merugikan reputasi serta keberlangsungan karier/usaha secara permanen.',
          rubrik_penilaian:
            'Skor 4: Menjelaskan alasan teknis, dampak kepercayaan/bisnis, dan aspek etika/hukum; Skor 3: 2 aspek dijelaskan baik; Skor 2: Terlalu singkat; Skor 1: Tidak relevan.',
        },
        {
          nomor: 3,
          pertanyaan: 'Sebutkan tiga ide usaha technopreneurship bidang TJKT yang realistis dilakukan siswa/lulusan SMK, lengkap dengan target pelanggannya!',
          kunci_jawaban:
            '1) Jasa instalasi & perapian Wi-Fi/LAN (target: kafe, kos-kosan, UMKM, rumah); 2) Jasa pemasangan & setting CCTV IP terhubung ponsel (target: ruko, toko, gudang, rumah); 3) Jasa servis, pembersihan termal, & upgrade SSD/RAM laptop legal (target: pelajar, mahasiswa, guru, pekerja kantoran).',
          rubrik_penilaian:
            'Skor 4: 3 ide usaha realistis + target pelanggan spesifik; Skor 3: 3 ide, target umum; Skor 2: Hanya 2 ide; Skor 1: Kurang sesuai TJKT.',
        },
        {
          nomor: 4,
          pertanyaan: 'Jelaskan peran 4 blok sisi pelanggan dalam Business Model Canvas: Customer Segments, Value Propositions, Channels, dan Customer Relationships!',
          kunci_jawaban:
            'Customer Segments menentukan kelompok target pembeli utama. Value Propositions menjelaskan nilai tambah/keunggulan solusi dibanding pesaing. Channels adalah saluran komunikasi, promosi, dan penyampaian jasa ke pelanggan (mis. media sosial, WhatsApp, Google Maps). Customer Relationships adalah strategi menjaga hubungan dan loyalitas pelanggan agar kembali memesan (garansi, layanan responsif, promo member).',
          rubrik_penilaian:
            'Skor 4: Keempat blok dijelaskan akurat dan dibedakan dengan jelas; Skor 3: 3 blok akurat; Skor 2: Hanya 2 blok; Skor 1: Tidak tepat.',
        },
        {
          nomor: 5,
          pertanyaan: 'Sebuah kelompok TeFa membuka jasa pemasangan paket CCTV. Biaya tetap alat kerja Rp900.000. Untuk setiap proyek, biaya material/transport Rp1.200.000 dan tarif ke pelanggan Rp1.650.000. Berapa proyek yang harus diselesaikan agar balik modal (BEP)?',
          kunci_jawaban:
            'Margin keuntungan per proyek = Rp1.650.000 − Rp1.200.000 = Rp450.000. BEP = Biaya Tetap ÷ Margin per proyek = Rp900.000 ÷ Rp450.000 = 2 proyek. Jadi pada penyelesaian proyek ke-2 usaha sudah impas.',
          rubrik_penilaian:
            'Skor 4: Rumus, langkah perhitungan, dan hasil (2 proyek) tepat; Skor 3: Langkah tepat, sedikit salah hitung; Skor 2: Hanya angka; Skor 1: Salah.',
        },
      ],
      praktik:
        '1. Peta Jalan Karier Pribadi (Career Roadmap 3 Tahun): Buatlah diagram/dokumen rencana karier Anda mulai Kelas X, Kelas XI, Kelas XII, hingga 1 tahun pasca-lulus (pilih fokus Bekerja, Melanjutkan, atau Berwirausaha). Cantumkan target profesi/usaha, keahlian yang harus dikuasai, sertifikasi yang dibidik, serta minimal 3 proyek portofolio nyata.\n2. Kanvas Model Bisnis (BMC) & Pitching Usaha TJKT: Dalam kelompok 3–4 siswa, buat 1 lembar Business Model Canvas lengkap (9 blok) untuk proyek kewirausahaan TJKT beserta hitungan harga jual & BEP sederhana, lalu presentasikan (pitching) selama 3–5 menit di depan kelas.',
      praktik_detail: [
        {
          nomor: 1,
          judul: 'Peta Jalan Karier Pribadi (Career Roadmap 3 Tahun)',
          instruksi:
            'Buatlah diagram/dokumen rencana karier Anda mulai Kelas X, Kelas XI, Kelas XII, hingga 1 tahun pasca-lulus (pilih fokus Bekerja, Melanjutkan, atau Berwirausaha). Cantumkan target profesi/usaha, keahlian yang harus dikuasai, sertifikasi yang dibidik, serta minimal 3 proyek portofolio nyata.',
          panduan_kerja:
            '1) Kenali minat & kekuatan pribadi (hardware, jaringan, optik, server, keamanan, atau bisnis); 2) Tentukan 1 target utama pasca-lulus; 3) Pecah target keterampilan & sertifikasi per tahun; 4) Rencanakan 3 karya portofolio yang akan didokumentasikan.',
          rubrik_penilaian:
            'Kejelasan Target Karier BMW (25%), Realisme Tahapan Skill & Sertifikasi (30%), Kualitas Rencana Portofolio (25%), Kerapian & Kreativitas Visual (20%).',
        },
        {
          nomor: 2,
          judul: 'Kanvas Model Bisnis (BMC) & Pitching Usaha TJKT',
          instruksi:
            'Dalam kelompok 3–4 siswa, buat 1 lembar Business Model Canvas lengkap (9 blok) untuk proyek kewirausahaan TJKT beserta hitungan harga jual & BEP sederhana, lalu presentasikan (pitching) selama 3–5 menit di depan kelas.',
          panduan_kerja:
            '1) Tentukan nama brand dan jasa TJKT yang legal & sesuai HAKI; 2) Isi seluruh 9 blok BMC secara ringkas dan konsisten; 3) Hitung estimasi biaya tetap, biaya variabel, harga jual, dan BEP; 4) Latih presentasi singkat dan siapkan jawaban sesi tanya jawab.',
          rubrik_penilaian:
            'Kelengkapan & Koherensi 9 Blok BMC (35%), Kepatuhan Etika Bisnis/Legalitas & Akurasi BEP (25%), Kekuatan Value Proposition (20%), Penyampaian Pitching & Kerja Sama (20%).',
        },
      ],
    },
    visual_assets: [
      {
        id: 'vis-profesi-hero',
        placement: 'hero',
        target_sub_kode: 'hero',
        type: 'SVG',
        judul: 'Jalur Karier Industri & Technopreneurship TJKT',
        caption: 'Pemetaan jalur BMW SMK TJKT: profil pekerjaan industri, peluang wirausaha teknologi legal, serta bekal sertifikasi dan BMC.',
        svg_code: SVG_PROFESI_HERO,
        token_cost: 0,
        consistency_note: 'Selaras dengan Sub-bab A, B, dan C Bab 9 Dasar-Dasar TJKT (Fase E).',
      },
      {
        id: 'vis-profesi-role-table',
        placement: 'inline',
        target_sub_kode: 'A',
        type: 'MOCKUP_HTML',
        judul: 'Pemetaan Profesi Utama TJKT, Keahlian & Sertifikasi Rekomendasi',
        caption: 'Referensi jalur spesialisasi karier lulusan TJKT di dunia industri.',
        mockup_html:
          '<table style="width:100%;border-collapse:collapse;font-size:12.5px;line-height:1.5;color:#0f172a;background:#ffffff;border:1px solid #cbd5e1;"><thead><tr style="background:#0f172a;color:#f8fafc;"><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Profesi / Jabatan</th><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Keahlian Inti</th><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Sertifikasi Pendukung</th></tr></thead><tbody><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>IT Support / Helpdesk</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Hardware PC, OS, troubleshooting LAN, layanan prima</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">BNSP, CompTIA A+</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>Network Engineer</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Subnetting, VLAN, routing, Wi-Fi, firewall</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">MTCNA, CCNA, HCIA-Datacom</td></tr><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>Fiber Optic Technician</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">FTTH, splicing, terminasi, OPM/OTDR, K3 ketinggian</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">BNSP Teknisi Fiber Optik</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>SysAdmin / Cloud Ops</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Linux/Windows Server, Docker/VM, backup, cloud</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">RHCSA, Cloud Practitioner</td></tr><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>SOC Analyst</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Analisis log/paket, CIA Triad, respons insiden</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Security+, CyberOps</td></tr></tbody></table>',
        token_cost: 0,
        consistency_note: 'Mendukung uraian profil pekerjaan dan sertifikasi pada Sub-bab A.',
      },
      {
        id: 'vis-profesi-bmc-table',
        placement: 'inline',
        target_sub_kode: 'C',
        type: 'MOCKUP_HTML',
        judul: 'Ringkasan 9 Blok Business Model Canvas (Contoh: Jasa Wi-Fi & CCTV)',
        caption: 'Panduan cepat mengisi sembilan blok BMC untuk usaha jasa jaringan skala SMK/UMKM.',
        mockup_html:
          '<table style="width:100%;border-collapse:collapse;font-size:12px;line-height:1.45;color:#0f172a;background:#ffffff;border:1px solid #cbd5e1;"><thead><tr style="background:#0f172a;color:#f8fafc;"><th style="padding:6px 8px;border:1px solid #334155;">Key Partners</th><th style="padding:6px 8px;border:1px solid #334155;">Key Activities &amp; Resources</th><th style="padding:6px 8px;border:1px solid #334155;">Value Propositions</th><th style="padding:6px 8px;border:1px solid #334155;">Relationships &amp; Channels</th><th style="padding:6px 8px;border:1px solid #334155;">Customer Segments</th></tr></thead><tbody><tr><td style="padding:7px 8px;border:1px solid #cbd5e1;vertical-align:top;">Distributor router/CCTV, toko kabel, ISP berizin, lab TeFa SMK.</td><td style="padding:7px 8px;border:1px solid #cbd5e1;vertical-align:top;"><strong>Act:</strong> Survei, instalasi, garansi.<br/><strong>Res:</strong> Teknisi, crimper, bor, tester.</td><td style="padding:7px 8px;border:1px solid #cbd5e1;vertical-align:top;">Kabel rapi berlabel, harga transparan, garansi 30 hari, setting HP gratis.</td><td style="padding:7px 8px;border:1px solid #cbd5e1;vertical-align:top;"><strong>Rel:</strong> Konsultasi WA cepat.<br/><strong>Ch:</strong> IG, WA Business, Google Maps.</td><td style="padding:7px 8px;border:1px solid #cbd5e1;vertical-align:top;">Kafe, ruko/toko, kos-kosan, rumah tangga, kantor kecil.</td></tr><tr style="background:#f8fafc;"><td colspan="3" style="padding:7px 8px;border:1px solid #cbd5e1;"><strong>Cost Structure:</strong> Alat kerja, kabel/konektor, transport teknisi, iklan lokal, garansi.</td><td colspan="2" style="padding:7px 8px;border:1px solid #cbd5e1;"><strong>Revenue Streams:</strong> Jasa pasang per titik, margin perangkat, paket perawatan bulanan.</td></tr></tbody></table>',
        token_cost: 0,
        consistency_note: 'Mendukung perancangan BMC pada Sub-bab C dan tugas praktik.',
      },
    ],
    catatan_audit_ai: [],
  },
  {
    id: 'bab-10-media-telekomunikasi-x-tjkt',
    blogger_post_id: '',
    blogger_url: '',
    status: 'draft',
    updated_at: '2026-04-25T08:00:00.000Z',
    meta: {
      nomor_bab: 'Bab 10',
      judul_bab: 'Media & Jaringan Telekomunikasi (Seluler, Microwave, VSAT IP, Optik & WLAN)',
      mapel: 'Dasar-Dasar TJKT (Kelas X)',
      kd_pengetahuan:
        'CP Fase E (Media & Jaringan Telekomunikasi): Memahami prinsip dasar sistem jaringan telekomunikasi meliputi transmisi seluler, microwave link, VSAT IP, serat optik, dan WLAN beserta keselamatan kerja di ketinggian.',
      kd_keterampilan:
        'CP Fase E (Media & Jaringan Telekomunikasi): Mengidentifikasi komponen utama dan memilih media transmisi telekomunikasi yang tepat sesuai topografi serta menerapkan SOP K3LH kerja di tempat tinggi.',
      labels: ['Dasar TJKT', 'Fase E', 'Kelas X', 'Telekomunikasi', 'VSAT IP', 'Microwave', 'WLAN', 'Optik'],
      seo_description:
        'Modul TJKT Fase E Kelas X Bab 10: sistem jaringan seluler, Microwave Link (IDU/ODU/LoS), VSAT IP (satelit GEO/LEO), serat optik, WLAN & K3LH ketinggian.',
    },
    pendahuluan: {
      teks_pengantar:
        'Indonesia adalah negara kepulauan dengan lebih dari 17.000 pulau yang memiliki kontur perkotaan padat, pegunungan terjal, hingga wilayah 3T (Terdepan, Terluar, Tertinggal). Tidak ada satu media transmisi tunggal yang cocok untuk semua kondisi geografis. Oleh sebab itu, jaringan telekomunikasi nasional menggabungkan jaringan seluler, Microwave Link, satelit VSAT IP, serat optik darat/laut, dan WLAN. Bab ini melengkapi pemahaman kabel LAN sebelumnya dengan sistem telekomunikasi skala luas sekaligus prosedur K3LH wajib saat bekerja di ketinggian (tiang/menara/plafon).',
      pertanyaan_pemantik:
        'Bagaimana sebuah sekolah dasar di pulau terpencil yang belum dijangkau kabel serat optik maupun menara BTS seluler tetap bisa mengakses internet untuk ujian berbasis komputer?',
    },
    sub_bab: [
      {
        kode_sub: 'A',
        judul_sub: 'Transmisi Seluler & Microwave Link (Point-to-Point)',
        uraian_html:
          '<p><strong>Jaringan Telekomunikasi Seluler</strong> membagi wilayah geografis luas menjadi area cakupan kecil berbentuk heksagonal konseptual yang disebut <strong>sel (cell)</strong>, masing-masing dilayani menara pemancar (<strong>BTS</strong> pada 2G, <strong>NodeB</strong> pada 3G, <strong>eNodeB</strong> pada 4G LTE, dan <strong>gNodeB</strong> pada 5G). Ketika pengguna bergerak sambil menelepon atau membuka video dari satu sel ke sel tetangga, sistem menjalankan mekanisme <strong>Handover (Handoff)</strong> sehingga koneksi berpindah mulus tanpa terputus. Selain akses ke ponsel pengguna (<em>radio access network</em>), menara memerlukan koneksi pengangkut (<em>backhaul</em>) menuju jaringan inti (<em>core network</em>).</p><p>Salah satu media backhaul paling efisien selain fiber optik adalah <strong>Microwave Link</strong>, yaitu komunikasi radio <em>point-to-point</em> terarah menggunakan antena parabola (<em>dish</em>) pada rentang frekuensi gelombang mikro (umumnya <strong>6–38 GHz</strong> berlisensi, atau pita 5 GHz untuk jarak dekat). Perangkat intinya terdiri atas <strong>IDU (<em>Indoor Unit</em>)</strong> di dalam ruang shelter (modem/antarmuka Ethernet) dan <strong>ODU (<em>Outdoor Unit</em>)</strong> yang terpasang langsung di belakang antena menara. Instalasi Microwave Link menuntut presisi pengarahan antena (<em>pointing</em>), lintasan bebas hambatan (<strong>Line of Sight / LoS</strong>), serta perhitungan jarak aman <strong>Fresnel Zone</strong> dan potensi redaman hujan (<em>rain fade</em>) pada frekuensi tinggi.</p>',
        info_tik:
          'Semakin tinggi frekuensi Microwave Link (mis. 18–23 GHz vs 6–7 GHz), ukuran antena parabola bisa lebih kecil dan kapasitas bandwidth lebih besar, tetapi sinyalnya lebih sensitif terhadap redaman hujan deras (rain fade) sehingga jaraknya lebih pendek.',
        arti_kata: [
          {
            istilah: 'Handover (Handoff)',
            definisi: 'Proses pengalihan sesi panggilan atau data ponsel secara otomatis dari satu menara seluler ke menara lain saat pengguna berpindah lokasi.',
          },
          {
            istilah: 'IDU & ODU',
            definisi: 'Indoor Unit (unit pemroses/modem di ruang perangkat) dan Outdoor Unit (unit pemancar/penerima radio di menara tepat di belakang antena).',
          },
          {
            istilah: 'Rain Fade',
            definisi: 'Pelemahan kualitas sinyal gelombang mikro atau satelit akibat serapan dan hamburan gelombang radio oleh butiran hujan lebat.',
          },
        ],
        contoh_soal: {
          soal: 'Saat mengendarai kereta api antar-kota, panggilan suara 4G/VoLTE penumpang tetap tersambung meski melewati puluhan menara BTS. Mekanisme jaringan seluler apa yang bekerja, dan perangkat apa yang menghubungkan ponsel ke menara 4G?',
          penyelesaian:
            'Mekanisme yang bekerja adalah Handover (Handoff), yaitu pemindahan koneksi secara mulus dari satu sel menara ke sel berikutnya berdasarkan kekuatan sinyal (RSRP). Perangkat stasiun pemancar menara pada jaringan 4G LTE adalah eNodeB (Evolved Node B).',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Sebutkan perbedaan fungsi IDU dan ODU pada perangkat Microwave Link.',
            'Apa yang dimaksud dengan Fresnel Zone dan apa akibatnya jika sebagian besar terhalang gedung baru?',
          ],
          praktikum: [
            'Amati menara telekomunikasi di sekitar lingkungan Anda (dari jarak aman di tanah), lalu bedakan bentuk antena sektoral seluler (persegi panjang vertikal) dengan antena parabola Microwave Link (bulat drum).',
          ],
          eksperimen: [],
        },
      },
      {
        kode_sub: 'B',
        judul_sub: 'Jaringan Satelit VSAT IP (GEO vs LEO) & Komponen Utama',
        uraian_html:
          '<p><strong>VSAT IP (<em>Very Small Aperture Terminal</em> berbasis Internet Protocol)</strong> adalah stasiun bumi kecil dengan antena parabola (diameter umumnya ±0,75–2,4 meter) yang mengirim (<em>uplink</em>) dan menerima (<em>downlink</em>) data dua arah melalui satelit di orbit menuju stasiun pusat (<em>Hub/Gateway</em>). VSAT IP menjadi tulang punggung konektivitas untuk <strong>daerah 3T, kapal laut, pertambangan, anjungan lepas pantai, serta jaringan cadangan (backup) darurat saat bencana alam</strong> melumpuhkan kabel fiber dan BTS.</p><p>Komponen utama VSAT IP di sisi pelanggan meliputi: <strong>Antena Parabola (Dish/Reflector)</strong> beserta penyangga (<em>mounting</em>), <strong>Feedhorn</strong>, <strong>BUC (<em>Block Up Converter</em>)</strong> yang mengubah dan menguatkan sinyal modem untuk dipancarkan ke satelit (<em>uplink/TX</em>), <strong>LNB (<em>Low Noise Block</em>)</strong> yang menangkap dan menurunkan frekuensi sinyal lemah dari satelit (<em>downlink/RX</em>), serta <strong>Modem Satelit (IDU)</strong> di dalam ruangan. Berdasarkan pita frekuensi, umum dipakai <strong>C-Band</strong> (tahan hujan lebat, dish besar), <strong>Ku-Band</strong> (dish kecil, rentan hujan), dan <strong>Ka-Band</strong> (kapasitas tinggi). Berdasarkan orbitnya, <strong>Satelit GEO</strong> (~35.786 km, cakupan sangat luas namun latensi tinggi ~500–700 ms) kini bersanding dengan <strong>Satelit LEO</strong> (~500–1.200 km, latensi jauh lebih rendah ~25–60 ms seperti konstelasi satelit modern).</p>',
        info_tik:
          'Pada saat pointing (mengarahkan) antena parabola VSAT GEO, teknisi menyetel tiga sudut presisi: Azimuth (arah kompas horizontal 0°–360°), Elevation (kemiringan vertikal ke langit 0°–90°), dan Polarization/Skew (putaran feedhorn/LNB).',
        arti_kata: [
          {
            istilah: 'VSAT IP',
            definisi: 'Stasiun bumi berantena parabola kompak untuk komunikasi data/internet dua arah via satelit berbasis protokol IP.',
          },
          {
            istilah: 'BUC & LNB',
            definisi: 'BUC (Block Up Converter) berfungsi memancarkan sinyal uplink (TX) ke satelit; LNB (Low Noise Block) menerima sinyal downlink (RX) dari satelit.',
          },
          {
            istilah: 'Orbit GEO vs LEO',
            definisi: 'GEO berada di ketinggian ~35.786 km (tetap terhadap satu titik bumi, latensi tinggi); LEO berada di ~500–1.200 km (orbit rendah, latensi rendah).',
          },
        ],
        contoh_soal: {
          soal: 'Mengapa pita frekuensi C-Band sering dipilih untuk jaringan VSAT perbankan/ATM di wilayah bercurah hujan sangat tinggi seperti Kalimantan atau Papua dibandingkan Ku-Band?',
          penyelesaian:
            'Karena C-Band bekerja pada frekuensi lebih rendah (~4–6 GHz) sehingga panjang gelombangnya lebih besar dan jauh lebih tahan terhadap gangguan redaman hujan (rain fade) dibanding Ku-Band (~12–14 GHz). Meski antena parabola C-Band lebih besar, kestabilan koneksi saat badai jauh lebih terjaga.',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Sebutkan perbedaan fungsi BUC dan LNB pada unit outdoor antena VSAT.',
            'Jelaskan mengapa latensi (ping) satelit LEO jauh lebih rendah dibandingkan satelit GEO.',
          ],
          praktikum: [
            'Gambarkan diagram alur komunikasi 2 arah dari Laptop di sekolah 3T → Modem VSAT → BUC/Dish → Satelit → Hub Gateway → Internet.',
          ],
          eksperimen: [],
        },
      },
      {
        kode_sub: 'C',
        judul_sub: 'Jaringan Akses Optik, WLAN & K3LH Bekerja di Tempat Tinggi',
        uraian_html:
          '<p>Pada jaringan akses pelanggan tetap (<em>fixed network</em>), <strong>Serat Optik</strong> menjadi media utama berkapasitas terbesar dan kebal EMI. Bagian inti kabel optik terdiri atas <strong>Core</strong> (inti kaca penghantar cahaya), <strong>Cladding</strong> (lapisan kaca pemantul cahaya berdasarkan prinsip pemantulan sempurna), <strong>Coating</strong> (pelindung tipis), <strong>Strength Member</strong> (serat aramid/kawat baja penahan tarikan), dan <strong>Outer Jacket</strong>. Jenis konektor optik yang paling sering ditemui di lapangan adalah <strong>SC</strong> (kotak <em>push-pull</em>, standar FTTH/ONT — <strong>UPC</strong> biru rata &amp; <strong>APC</strong> hijau miring 8° untuk menekan pantulan balik), <strong>LC</strong> (kecil untuk modul SFP Switch/Router), dan <strong>FC</strong> (ulir bulat).</p><p>Di dalam ruangan, sinyal dari ONT/router disebarkan melalui <strong>WLAN (<em>Wireless Local Area Network</em>, IEEE 802.11 / Wi-Fi)</strong>. Pada pita <strong>2,4 GHz</strong>, hanya terdapat tiga kanal yang tidak saling tumpang tindih (<strong>non-overlapping channels: 1, 6, dan 11</strong>); membagi kanal AP berdekatan ke pola 1–6–11 mencegah interferensi dan koneksi lambat. Karena pemasangan antena Microwave, VSAT, kabel optik tiang, dan Access Point plafon sering dilakukan di ketinggian <strong>≥ 1,8 meter</strong>, teknisi wajib mematuhi <strong>SOP K3LH Bekerja di Tempat Tinggi (Working at Height)</strong>: mengenakan <strong>Full Body Harness</strong> dengan <strong>double lanyard &amp; shock absorber</strong> yang selalu dikaitkan pada titik jangkar kuat (100% tie-off), <strong>helm keselamatan bertali dagu (chin strap)</strong>, sepatu <em>safety</em> anti-slip, sarung tangan, menerapkan prinsip <strong>3 titik tumpu</strong> saat memanjat tangga/tower, memakai tas/tali pengerek alat (<em>tool bag</em>), serta menghentikan pekerjaan saat hujan deras, petir, atau angin kencang.</p>',
        info_tik:
          'Jangan pernah memasangkan konektor fiber optik hijau (SC/APC, ujung miring 8°) langsung ke adapter/konektor biru (SC/UPC, ujung datar)! Perbedaan sudut dapat menyebabkan redaman sangat tinggi (loss berat) sekaligus merusak permukaan kaca core.',
        arti_kata: [
          {
            istilah: 'SC/UPC vs SC/APC',
            definisi: 'Konektor optik SC dengan polesan ujung datar (UPC, warna biru) dan polesan miring 8° (APC, warna hijau, pantulan balik lebih kecil).',
          },
          {
            istilah: 'Non-Overlapping Channel',
            definisi: 'Kanal frekuensi Wi-Fi yang tidak saling bertumpukan (pada 2,4 GHz adalah kanal 1, 6, dan 11) untuk meminimalkan interferensi antar-AP.',
          },
          {
            istilah: 'Full Body Harness',
            definisi: 'Alat pelindung jatuh (APD) yang melingkari bahu, dada, pinggang, dan paha pekerja saat bekerja di ketinggian ≥ 1,8 meter.',
          },
        ],
        contoh_soal: {
          soal: 'Tiga Access Point 2,4 GHz dipasang berderet di lorong gedung sekolah (AP-1, AP-2, AP-3). Pengaturan kanal apa yang paling tepat untuk meminimalkan interferensi, dan sebutkan 3 APD wajib jika teknisi memasang AP di plafon setinggi 4 meter!',
          penyelesaian:
            'Atur kanal Wi-Fi 2,4 GHz menggunakan pola non-overlapping: AP-1 = Kanal 1, AP-2 = Kanal 6, dan AP-3 = Kanal 11 (dengan lebar kanal 20 MHz). Tiga APD wajib bekerja di ketinggian 4 meter: (1) Full body harness lengkap dengan lanyard terkait pada jangkar kuat (atau scaffolding stabil berpagar); (2) Helm keselamatan bertali dagu (chin strap); (3) Sepatu safety anti-slip (ditambah sarung tangan kerja).',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Sebutkan lima lapisan penyusun kabel serat optik dari dalam ke luar beserta fungsi singkatnya.',
            'Mengapa pekerjaan pemanjatan menara/tiang jaringan wajib dihentikan saat mendung pekat disertai petir dan angin kencang?',
          ],
          praktikum: [
            'Susun SOP ringkas 6 langkah K3LH Bekerja di Tempat Tinggi sebelum dan selama pemasangan Access Point outdoor di tiang setinggi 5 meter.',
          ],
          eksperimen: [],
        },
      },
    ],
    rangkuman: [
      'Jaringan seluler membagi area ke dalam sel (BTS/eNodeB/gNodeB) dengan mekanisme Handover, sementara Microwave Link (IDU + ODU) menyediakan backhaul point-to-point bersyarat Line of Sight (LoS).',
      'VSAT IP memanfaatkan satelit (GEO berlatensi tinggi vs LEO berlatensi rendah; C/Ku/Ka-Band) dengan komponen dish, BUC (TX), LNB (RX), dan modem untuk menjangkau wilayah 3T, laut, dan cadangan bencana.',
      'Kabel serat optik tersusun atas core, cladding, coating, strength member, dan jacket dengan konektor umum SC (UPC biru / APC hijau), LC, dan FC; sedangkan WLAN 2,4 GHz optimal memakai kanal non-overlapping 1, 6, dan 11.',
      'Pemasangan perangkat telekomunikasi di ketinggian (≥ 1,8 m) wajib mematuhi K3LH Working at Height: full body harness + double lanyard, helm bertali dagu, sepatu anti-slip, 3 titik tumpu, dan bebas kondisi cuaca ekstrem.',
    ],
    ulangan_akhir: {
      pilihan_ganda: [
        {
          nomor: 1,
          pertanyaan: 'Proses pemindahan otomatis koneksi panggilan atau data ponsel dari satu menara BTS ke menara BTS lain saat pengguna bergerak disebut ....',
          opsi: ['Crimping', 'Handover (Handoff)', 'Partitioning', 'Subnetting', 'Overheating'],
          kunci: 'b',
          pembahasan: 'Handover menjaga komunikasi seluler tetap tersambung mulus saat pengguna berpindah cakupan sel.',
        },
        {
          nomor: 2,
          pertanyaan: 'Pada sistem Microwave Link, unit radio pemancar dan penerima yang dipasang di luar ruangan tepat di belakang antena parabola menara disebut ....',
          opsi: ['UPS', 'BIOS', 'PSU', 'ODU (Outdoor Unit)', 'RAM'],
          kunci: 'd',
          pembahasan: 'ODU (Outdoor Unit) menangani transmisi/penerimaan sinyal RF langsung di antena menara, terhubung ke IDU di dalam ruang shelter.',
        },
        {
          nomor: 3,
          pertanyaan: 'Media transmisi telekomunikasi yang paling tepat untuk menyediakan internet dua arah di kapal laut, pertambangan pedalaman, atau lokasi bencana alam yang putus kabel/BTS adalah ....',
          opsi: ['VSAT IP (Satelit)', 'Kabel UTP Cat5e', 'Bluetooth 5.0', 'Kabel USB', 'Crossover LAN'],
          kunci: 'a',
          pembahasan: 'VSAT IP tidak bergantung pada infrastruktur kabel darat atau BTS sekitar sehingga ideal untuk area 3T, maritim, dan darurat bencana.',
        },
        {
          nomor: 4,
          pertanyaan: 'Komponen outdoor antena VSAT yang bertugas mengubah dan memancarkan sinyal uplink (TX) menuju satelit adalah ....',
          opsi: ['LNB', 'RJ-45', 'BUC (Block Up Converter)', 'Splitter TV', 'Switch Hub'],
          kunci: 'c',
          pembahasan: 'BUC (Block Up Converter) berada pada jalur kirim (TX/uplink), sedangkan LNB menangkap sinyal terima (RX/downlink).',
        },
        {
          nomor: 5,
          pertanyaan: 'Keunggulan utama layanan internet satelit orbit rendah (LEO, ~500–1.200 km) dibandingkan satelit geostasioner (GEO, ~35.786 km) adalah ....',
          opsi: [
            'hanya bisa mengirim pesan teks SMS',
            'memerlukan kabel optik menjuntai ke angkasa',
            'hanya berfungsi pada malam hari',
            'selalu memakai parabola berdiameter 15 meter',
            'latensi (delay/ping) jauh lebih rendah karena jarak tempuh sinyal lebih dekat',
          ],
          kunci: 'e',
          pembahasan: 'Jarak orbit LEO puluhan kali lebih dekat ke bumi sehingga latensinya sekitar 25–60 ms (dibanding GEO ~500–700 ms).',
        },
        {
          nomor: 6,
          pertanyaan: 'Pita frekuensi VSAT yang paling tahan terhadap redaman hujan lebat (rain fade) di wilayah tropis adalah ....',
          opsi: ['C-Band', 'Infrared', 'Visible Light', 'Ultrasonic', 'NFC'],
          kunci: 'a',
          pembahasan: 'C-Band beroperasi pada frekuensi lebih rendah (~4–6 GHz) sehingga paling tahan terhadap gangguan hujan lebat dibanding Ku/Ka-Band.',
        },
        {
          nomor: 7,
          pertanyaan: 'Lapisan pada kabel serat optik yang membungkus langsung inti kaca (core) dan berfungsi memantulkan cahaya agar tetap merambat di dalam core adalah ....',
          opsi: ['Outer jacket', 'Klip RJ-45', 'Cladding', 'Tembaga pilin', 'Lapisan foil STP'],
          kunci: 'c',
          pembahasan: 'Cladding memiliki indeks bias lebih rendah dari core sehingga menciptakan pemantulan internal sempurna.',
        },
        {
          nomor: 8,
          pertanyaan: 'Konektor serat optik SC yang memiliki permukaan polesan ujung miring 8° untuk mengurangi pantulan balik (return loss) ditandai dengan warna ....',
          opsi: ['merah muda', 'hitam polos', 'oranye neon', 'hijau (SC/APC)', 'putih transparan'],
          kunci: 'd',
          pembahasan: 'SC/APC (Angled Physical Contact) berwarna hijau dengan sudut poles 8°, sedangkan SC/UPC berwarna biru (datar).',
        },
        {
          nomor: 9,
          pertanyaan: 'Tiga kanal Wi-Fi pada pita frekuensi 2,4 GHz yang tidak saling tumpang tindih (non-overlapping channels) adalah ....',
          opsi: ['1, 2, dan 3', '1, 6, dan 11', '2, 4, dan 6', '5, 7, dan 9', '8, 10, dan 12'],
          kunci: 'b',
          pembahasan: 'Menggunakan kanal 1, 6, dan 11 (lebar 20 MHz) meminimalkan interferensi antar-Access Point 2,4 GHz yang berdekatan.',
        },
        {
          nomor: 10,
          pertanyaan: 'APD pelindung jatuh paling utama yang wajib dikenakan teknisi saat memasang antena telekomunikasi di menara atau ketinggian ≥ 1,8 meter adalah ....',
          opsi: [
            'sandal jepit karet',
            'gelang karet biasa',
            'kacamata hitam gaya',
            'apron kain dapur',
            'full body harness lengkap dengan double lanyard terkait pada jangkar kuat',
          ],
          kunci: 'e',
          pembahasan: 'Full body harness dengan double lanyard dan shock absorber menahan tubuh pekerja secara aman jika terpeleset saat bekerja di ketinggian.',
        },
      ],
      esai: [
        {
          nomor: 1,
          pertanyaan: 'Jelaskan mengapa jaringan telekomunikasi di Indonesia membutuhkan kombinasi berbagai media (seluler, Microwave Link, VSAT IP, serat optik, dan WLAN)!',
          kunci_jawaban:
            'Karena kondisi geografis Indonesia sangat beragam (kota padat, pegunungan, ribuan pulau, wilayah 3T) serta kebutuhan pengguna berbeda. Serat optik unggul untuk backbone & perkotaan berkapasitas raksasa, Microwave Link efisien menyambung titik antarbuki/pulau berjarak dekat–menengah, seluler melayani mobilitas pengguna, WLAN melayani akses lokal dalam gedung, dan VSAT IP menjangkau wilayah terpencil/laut/bencana yang tak terjangkau jaringan darat.',
          rubrik_penilaian:
            'Skor 4: Menjelaskan konteks geografis + peran 4–5 media tepat; Skor 3: Peran 3 media tepat; Skor 2: Terlalu umum; Skor 1: Tidak sesuai.',
        },
        {
          nomor: 2,
          pertanyaan: 'Jelaskan tiga sudut utama (Azimuth, Elevation, Polarization/Skew) yang harus disetel teknisi saat melakukan pointing antena parabola VSAT GEO!',
          kunci_jawaban:
            'Azimuth adalah arah hadap horizontal antena berdasarkan sudut kompas (0°–360° dari utara). Elevation adalah sudut kemiringan vertikal antena mendongak ke arah langit/satelit (0°–90°). Polarization (Skew) adalah sudut rotasi/putaran feedhorn/LNB agar sesuai dengan polarisasi gelombang (horizontal/vertikal) yang dipancarkan satelit.',
          rubrik_penilaian:
            'Skor 4: Ketiga sudut dijelaskan akurat beserta arah geraknya; Skor 3: 2 lengkap + 1 singkat; Skor 2: Tertukar definisi; Skor 1: Tidak tepat.',
        },
        {
          nomor: 3,
          pertanyaan: 'Bandingkan keunggulan dan keterbatasan pita VSAT C-Band versus Ku-Band, serta satelit GEO versus LEO!',
          kunci_jawaban:
            'C-Band tahan hujan lebat (rain fade rendah) tetapi butuh parabola besar; Ku-Band memakai parabola lebih kecil namun lebih rentan redaman hujan. Satelit GEO (±35.786 km) memiliki cakupan sangat luas (cukup 3 satelit untuk hampir seluruh bumi) tetapi latensi tinggi (±500–700 ms); Satelit LEO (±500–1.200 km) memiliki latensi rendah (±25–60 ms) dan kecepatan tinggi, tetapi membutuhkan konstelasi ratusan–ribuan satelit.',
          rubrik_penilaian:
            'Skor 4: Kedua pasangan (C vs Ku dan GEO vs LEO) dibandingkan akurat; Skor 3: Salah satu pasangan singkat; Skor 2: Hanya 1 pasangan; Skor 1: Tidak tepat.',
        },
        {
          nomor: 4,
          pertanyaan: 'Mengapa konektor serat optik SC/APC (hijau) tidak boleh langsung dipasangkan dengan konektor SC/UPC (biru)?',
          kunci_jawaban:
            'Karena SC/UPC memiliki permukaan ujung kaca datar (0°), sedangkan SC/APC dipoles miring 8°. Jika disambungkan langsung, kedua inti core tidak bertemu rapat (terjadi celah udara/air gap) yang menimbulkan redaman (insertion loss) serta pantulan sinyal tinggi, bahkan dapat menggores/memecahkan ujung ferrule kaca.',
          rubrik_penilaian:
            'Skor 4: Menyebut perbedaan sudut (0° vs 8°), dampak loss/pantulan, dan risiko kerusakan fisik; Skor 3: 2 poin tepat; Skor 2: Terlalu singkat; Skor 1: Tidak tepat.',
        },
        {
          nomor: 5,
          pertanyaan: 'Sebutkan lima aturan keselamatan kerja (K3LH) wajib yang harus dipatuhi teknisi sebelum dan saat bekerja di ketinggian (tiang/menara/plafon)!',
          kunci_jawaban:
            '1) Mengenakan APD lengkap: full body harness + double lanyard/shock absorber, helm bertali dagu, sepatu safety anti-slip, dan sarung tangan; 2) Memastikan titik jangkar kuat (prinsip 100% tie-off) serta memeriksa kondisi tangga/harness sebelum naik; 3) Menerapkan prinsip 3 titik tumpu (dua tangan satu kaki atau dua kaki satu tangan) saat memanjat; 4) Membawa perkakas dalam tool bag/tali pengaman agar tidak jatuh menimpa orang di bawah (pasang area steril/barikade); 5) Memastikan kondisi fisik fit dan menghentikan pekerjaan saat hujan, petir, atau angin kencang.',
          rubrik_penilaian:
            'Skor 4: 5 aturan lengkap dan relevan; Skor 3: 4 aturan tepat; Skor 2: 2–3 aturan; Skor 1: Kurang dari 2.',
        },
      ],
      praktik:
        '1. Pemetaan Pemilihan Media Telekomunikasi Berdasarkan Studi Topografi: Diberikan 4 lokasi (a. antargedung kampus 250 m, b. dua bukit berbeda 8 km tanpa kabel, c. puskesmas pulau terpencil 3T 120 km di laut, d. ruang aula rapat indoor). Pilih media transmisi paling tepat untuk tiap lokasi, sebutkan perangkat utamanya, jelaskan 2 alasan teknis, serta identifikasi potensi hambatannya (LoS/rain fade/interferensi).\n2. Perencanaan Kanal WLAN & Poster K3LH Working at Height: Gambar denah 1 lantai sekolah berisi 4 ruang kelas berderet yang masing-masing dipasangi Access Point 2,4 GHz, tentukan pembagian kanal non-overlapping (1, 6, 11) agar tidak saling mengganggu, lalu sertakan lembar checklist APD & SOP keselamatan pemasangan di ketinggian.',
      praktik_detail: [
        {
          nomor: 1,
          judul: 'Pemetaan Pemilihan Media Telekomunikasi Berdasarkan Topografi',
          instruksi:
            'Diberikan 4 lokasi (a. antargedung kampus 250 m, b. dua bukit berbeda 8 km tanpa kabel, c. puskesmas pulau terpencil 3T 120 km di laut, d. ruang aula rapat indoor). Pilih media transmisi paling tepat untuk tiap lokasi, sebutkan perangkat utamanya, jelaskan 2 alasan teknis, serta identifikasi potensi hambatannya (LoS/rain fade/interferensi).',
          panduan_kerja:
            '1) Buat tabel 4 baris (Lokasi, Media Terpilih, Perangkat Utama, Alasan Teknis, Risiko & Mitigasi); 2) Evaluasi jarak, hambatan fisik, kapasitas, dan biaya; 3) Cantumkan mitigasi (mis. C-Band untuk hujan, outdoor armor untuk optik).',
          rubrik_penilaian:
            'Ketepatan Pilihan Media 4 Lokasi (35%), Kelengkapan Daftar Perangkat Utama (25%), Ketajaman Alasan Teknis & Mitigasi (25%), Kerapian Tabel (15%).',
        },
        {
          nomor: 2,
          judul: 'Perencanaan Kanal WLAN & Checklist K3LH Working at Height',
          instruksi:
            'Gambar denah 1 lantai sekolah berisi 4 ruang kelas berderet yang masing-masing dipasangi Access Point 2,4 GHz, tentukan pembagian kanal non-overlapping (1, 6, 11) agar tidak saling mengganggu, lalu sertakan lembar checklist APD & SOP keselamatan pemasangan di ketinggian.',
          panduan_kerja:
            '1) Gambar 4 ruang berderet dan letakkan titik AP secara merata; 2) Tetapkan kanal 1–6–11–1 (lebar 20 MHz) beserta perkiraan cakupan; 3) Buat checklist 8 poin K3LH sebelum naik tangga/tower (harness, lanyard, helm, sepatu, cuaca, barikade, tool bag, kondisi fisik).',
          rubrik_penilaian:
            'Ketepatan Pola Kanal 1–6–11 & Posisi AP (35%), Kelengkapan 8 Poin Checklist K3LH Ketinggian (35%), Kejelasan Denah & Keterangan (30%).',
        },
      ],
    },
    visual_assets: [
      {
        id: 'vis-telkom-hero',
        placement: 'hero',
        target_sub_kode: 'hero',
        type: 'SVG',
        judul: 'Media & Jaringan Telekomunikasi Modern',
        caption: 'Lima media telekomunikasi utama (Seluler, Microwave, VSAT IP, Optik, WLAN) dan pengingat APD K3LH kerja di ketinggian.',
        svg_code: SVG_TELKOM_HERO,
        token_cost: 0,
        consistency_note: 'Selaras dengan Sub-bab A, B, dan C Bab 10 Dasar-Dasar TJKT (Fase E).',
      },
      {
        id: 'vis-telkom-compare-table',
        placement: 'inline',
        target_sub_kode: 'B',
        type: 'MOCKUP_HTML',
        judul: 'Perbandingan Media Transmisi Telekomunikasi (Seluler, Microwave, VSAT, Optik & WLAN)',
        caption: 'Acuan memilih teknologi telekomunikasi berdasarkan jarak jangkau, latensi, dan kondisi geografis.',
        mockup_html:
          '<table style="width:100%;border-collapse:collapse;font-size:12.5px;line-height:1.5;color:#0f172a;background:#ffffff;border:1px solid #cbd5e1;"><thead><tr style="background:#0f172a;color:#f8fafc;"><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Media / Sistem</th><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Jangkauan Khas</th><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Latensi</th><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Penerapan Utama</th></tr></thead><tbody><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>Seluler (4G/5G)</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">0,3–10+ km/sel</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">1–50 ms</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Ponsel, mobilitas tinggi, IoT luas</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>Microwave Link</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">1–50 km (LoS)</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Sangat rendah</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Backhaul antarmenara / antargedung</td></tr><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>VSAT IP (GEO / LEO)</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Global / nasional</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">25–60 ms (LEO)<br/>500–700 ms (GEO)</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Area 3T, kapal, tambang, darurat bencana</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>Serat Optik (SMF)</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">10–80+ km/span</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Sangat rendah</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Backbone antar-kota, kabel laut, FTTH</td></tr><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>WLAN (Wi-Fi)</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">15–100 m</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Rendah (1–10 ms)</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Akses lokal gedung, kelas, kantor, kafe</td></tr></tbody></table>',
        token_cost: 0,
        consistency_note: 'Mendukung perbandingan lima media transmisi telekomunikasi pada Sub-bab A–C.',
      },
      {
        id: 'vis-telkom-k3height-table',
        placement: 'inline',
        target_sub_kode: 'C',
        type: 'MOCKUP_HTML',
        judul: 'Checklist Wajib APD & K3LH Bekerja di Tempat Tinggi (≥ 1,8 Meter)',
        caption: 'Standar perlindungan diri sebelum memanjat tangga tinggi, plafon, tiang, atau menara telekomunikasi.',
        mockup_html:
          '<table style="width:100%;border-collapse:collapse;font-size:12.5px;line-height:1.5;color:#0f172a;background:#ffffff;border:1px solid #cbd5e1;"><thead><tr style="background:#0f172a;color:#f8fafc;"><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Perlengkapan / Prosedur</th><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Fungsi Keselamatan</th><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Pemeriksaan Awal</th></tr></thead><tbody><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>Full Body Harness</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Menahan tubuh merata bila terpeleset/jatuh</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Tali tidak robek, gesper mengunci kuat</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>Double Lanyard + Absorber</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Menjaga 100% tie-off saat berpindah pijakan</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Karabiner auto-lock berfungsi normal</td></tr><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>Helm Bertali Dagu</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Melindungi kepala &amp; tidak terlepas tertiup angin</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Cangkang utuh tanpa retak</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>Sepatu Safety &amp; Tool Bag</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Anti-slip &amp; mencegah perkakas jatuh ke bawah</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Sol kering, pasang barikade area bawah</td></tr></tbody></table>',
        token_cost: 0,
        consistency_note: 'Mendukung penerapan K3LH bekerja di tempat tinggi pada CP Fase E.',
      },
    ],
    catatan_audit_ai: [],
  },
  {
    id: 'bab-11-penggunaan-alat-ukur-tjkt-x-tjkt',
    blogger_post_id: '',
    blogger_url: '',
    status: 'draft',
    updated_at: '2026-04-26T08:00:00.000Z',
    meta: {
      nomor_bab: 'Bab 11',
      judul_bab: 'Penggunaan Alat Ukur Jaringan Komputer & Telekomunikasi',
      mapel: 'Dasar-Dasar TJKT (Kelas X)',
      kd_pengetahuan:
        'CP Fase E (Penggunaan Alat Ukur): Memahami jenis, fungsi, prinsip pembacaan, dan pemeliharaan alat ukur jaringan komputer serta telekomunikasi (Multimeter, Earth Tester, LAN Tester, OPM, OLS, VFL, OTDR, Wi-Fi Analyzer, dan QoS).',
      kd_keterampilan:
        'CP Fase E (Penggunaan Alat Ukur): Menggunakan alat ukur dasar secara tepat dan aman sesuai SOP untuk menguji kelistrikan, kabel tembaga, redaman serat optik, sinyal Wi-Fi, dan performa jaringan.',
      labels: ['Dasar TJKT', 'Fase E', 'Kelas X', 'Alat Ukur', 'OPM', 'OTDR', 'Multimeter', 'QoS'],
      seo_description:
        'Modul TJKT Fase E Kelas X Bab 11: fungsi & cara pakai alat ukur jaringan (Multimeter, Earth Tester, LAN Tester, OPM, OLS, VFL, OTDR, Wi-Fi Analyzer & iPerf3).',
    },
    pendahuluan: {
      teks_pengantar:
        'Teknisi jaringan yang andal tidak pernah menebak-nebak penyebab gangguan—semua keputusan troubleshooting harus berdasarkan data hasil pengukuran yang akurat. Mulai dari memeriksa tegangan listrik PLN/PSU dengan multimeter, mengecek kontinuitas kabel UTP dengan LAN tester, mengukur daya cahaya serat optik menggunakan OPM dan melacak titik putus dengan OTDR, hingga memetakan kekuatan sinyal Wi-Fi serta parameter kualitas layanan (QoS). Bab ini menguraikan fungsi, cara penggunaan aman, pembacaan standar nilai normal, serta perawatan alat ukur utama di bidang TJKT.',
      pertanyaan_pemantik:
        'Jika kabel serat optik sepanjang 4 kilometer di tepi jalan tiba-tiba putus (lampu LOS modem menyala merah), alat ukur apa yang memungkinkan teknisi mengetahui jarak titik putus secara presisi tanpa menggali seluruh jalur?',
    },
    sub_bab: [
      {
        kode_sub: 'A',
        judul_sub: 'Alat Ukur Kelistrikan & Media Kabel Tembaga (LAN)',
        uraian_html:
          '<p>Sebelum menghubungkan perangkat aktif mahal seperti Router, Switch, dan Server, teknisi wajib memastikan sumber daya dan kabel tembaga dalam kondisi aman menggunakan alat ukur berikut: (1) <strong>Multimeter (AVO Meter Digital/Analog)</strong> untuk mengukur <strong>Tegangan AC</strong> (<em>VAC</em>, listrik PLN ±220 V — probe dipasang <strong>paralel</strong>), <strong>Tegangan DC</strong> (<em>VDC</em>, adaptor router 12 V / 24 V atau baterai CMOS 3 V — perhatikan polaritas merah + dan hitam −), <strong>Arus Listrik</strong> (<em>Ampere</em> — dipasang <strong>seri</strong>), <strong>Hambatan/Resistansi</strong> (<em>Ohm / Ω</em> — daya wajib dimatikan!), serta uji <strong>kontinuitas (buzzer)</strong>; (2) <strong>Earth Tester (Grounding Tester)</strong> untuk mengukur tahanan pembumian rak server dan penangkal petir menara (standar aman ideal untuk perangkat telekomunikasi umumnya <strong>≤ 1 Ω hingga ≤ 5 Ω</strong> sesuai PUIL/standar operator).</p><p>Untuk kabel LAN tembaga (UTP/STP), tersedia: (3) <strong>LAN Cable Tester</strong> (menguji urutan koneksi pin 1–8 untuk mendeteksi <em>Open, Short,</em> dan <em>Miswired</em>); (4) <strong>Tone Generator &amp; Probe (Cable Tracker)</strong> untuk melacak satu jalur kabel tertentu di tengah tumpukan ratusan kabel pada rak/plafon menggunakan sinyal nada audio; (5) <strong>PoE Tester</strong> untuk memeriksa keberadaan tegangan <em>Power over Ethernet</em> (IEEE 802.3af/at, ~48 V) sebelum mencolokkan perangkat; serta (6) <strong>Cable Certifier</strong> (mis. Fluke) tingkat industri untuk sertifikasi penuh <em>crosstalk</em>, redaman, dan panjang kabel Cat6/Cat6a.</p>',
        info_tik:
          'Aturan emas memakai Multimeter: selalu mulai dari batas ukur (range) tertinggi bila tidak memakai tipe auto-range, jangan pernah mengukur hambatan (Ohm/buzzer) pada rangkaian yang masih dialiri listrik, dan kembalikan selektor ke posisi OFF setelah selesai.',
        arti_kata: [
          {
            istilah: 'Multimeter (AVO Meter)',
            definisi: 'Alat ukur elektronik serbaguna untuk mengukur arus (Ampere), tegangan AC/DC (Volt), hambatan (Ohm), dan kontinuitas jalur.',
          },
          {
            istilah: 'Earth Tester',
            definisi: 'Alat ukur tahanan sistem pentanahan (grounding) untuk memastikan lonjakan listrik/petir dapat dibuang aman ke tanah.',
          },
          {
            istilah: 'Tone Generator & Probe',
            definisi: 'Sepasang alat pelacak kabel yang menyuntikkan nada sinyal listrik ke satu ujung kabel agar mudah ditemukan di bundel kabel menggunakan probe suara.',
          },
        ],
        contoh_soal: {
          soal: 'Seorang siswa ingin mengukur tegangan adaptor router 12 V DC menggunakan multimeter digital. Pada posisi apa selektor harus diputar, bagaimana posisi probe merah dan hitam, serta apakah dipasang seri atau paralel?',
          penyelesaian:
            'Putar selektor ke mode DC Volt (V⎓) pada batas ukur di atas 12 V (mis. 20 V DC jika manual). Colokkan probe hitam ke lubang COM (tempelkan ke sisi negatif/luar konektor barrel) dan probe merah ke lubang VΩmA (tempelkan ke sisi positif/dalam lubang konektor). Pengukuran tegangan selalu dilakukan secara PARALEL.',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Mengapa pengukuran hambatan (Ohm) dengan multimeter dilarang dilakukan saat rangkaian masih bertegangan listrik?',
            'Sebutkan perbedaan fungsi LAN Cable Tester biasa dengan Tone Generator & Probe.',
          ],
          praktikum: [
            'Dengan bimbingan guru, ukurlah tegangan baterai CMOS CR2032 (normal ±3,0 V DC) atau adaptor router 12 V DC memakai multimeter digital, lalu catat hasil pembacaannya.',
          ],
          eksperimen: [],
        },
      },
      {
        kode_sub: 'B',
        judul_sub: 'Alat Ukur Serat Optik (VFL, OPM, OLS & OTDR)',
        uraian_html:
          '<p>Karena sinyal pada kabel fiber optik berupa pulsa cahaya inframerah yang tak kasatmata, pengujiannya memerlukan instrumen khusus optik:</p><ul><li><strong>VFL (<em>Visual Fault Locator</em> / Senter Laser Optik):</strong> Memancarkan sinar laser merah tampak (<code>650 nm</code>) untuk mengecek kontinuitas patch cord pendek (±1–10 km) dan melihat langsung kebocoran cahaya merah jika ada kabel patah, tertekuk tajam (<em>macrobending</em>), atau konektor rusak.</li><li><strong>OPM (<em>Optical Power Meter</em>):</strong> Mengukur kuat daya cahaya yang diterima di ujung kabel optik dalam satuan absolut <strong>dBm</strong> (atau redaman relatif <strong>dB</strong>). Sebelum mengukur, panjang gelombang (<em>wavelength</em>) OPM wajib disetel sesuai sumber (umumnya <strong>1310 nm</strong> untuk upstream/SMF, <strong>1490 nm</strong> untuk downstream FTTH GPON, atau <strong>1550 nm</strong> untuk jarak jauh/CATV). Nilai daya terima ONT FTTH yang baik umumnya berada di kisaran <strong>−8 dBm hingga −25 dBm</strong> (semakin mendekati 0 berarti semakin kuat; di bawah −27/−28 dBm rawan putus/LOS).</li><li><strong>OLS (<em>Optical Light Source</em>):</strong> Berpasangan dengan OPM sebagai pemancar cahaya stabil terkalibrasi (1310/1550 nm) untuk menghitung total redaman (<em>insertion loss</em> = <code>P_tx − P_rx</code> dalam dB).</li><li><strong>OTDR (<em>Optical Time-Domain Reflectometer</em>):</strong> Alat canggih berbasis pantulan cahaya balik (<em>Rayleigh backscattering</em>) yang menampilkan grafik jejak (<em>trace</em>) sepanjang kabel—mampu menentukan <strong>total panjang kabel, lokasi tepat titik putus, kualitas sambungan splice, dan redaman konektor (dB)</strong> hingga puluhan kilometer dari satu ujung saja.</li></ul><p><strong>Peringatan K3LH Optik:</strong> Jangan pernah mengarahkan atau menatap langsung ujung kabel fiber optik maupun lubang laser VFL/OLS/OTDR karena sinar laser inframerah/merah dapat merusak retina mata secara permanen. Bersihkan ujung konektor dengan tisu bebas serat/<em>one-click cleaner</em> sebelum dipasang ke port alat ukur.</p>',
        info_tik:
          'Ingat sifat angka negatif pada dBm! Daya terima optik −16 dBm LEBIH KUAT dibandingkan −24 dBm. Jika OLS memancarkan −5 dBm dan OPM menerima −19 dBm, maka total redaman (loss) jalurnya adalah (−5) − (−19) = 14 dB.',
        arti_kata: [
          {
            istilah: 'OPM (Optical Power Meter)',
            definisi: 'Alat ukur kekuatan daya sinyal cahaya pada kabel serat optik dengan satuan dBm (absolut) dan dB (relatif/loss).',
          },
          {
            istilah: 'VFL (Visual Fault Locator)',
            definisi: 'Pemancar laser merah tampak (650 nm) berbentuk pena untuk mendeteksi patahan, tekukan tajam, atau identifikasi core fiber jarak pendek.',
          },
          {
            istilah: 'OTDR',
            definisi: 'Optical Time-Domain Reflectometer, alat ukur optik untuk memetakan profil redaman dan menemukan jarak presisi titik putus kabel serat optik.',
          },
        ],
        contoh_soal: {
          soal: 'Saat mengukur link serat optik 1490 nm dari ODP ke rumah pelanggan, OLS memancarkan daya −3 dBm dan OPM di ujung ONT membaca −21 dBm. Berapa total redaman (loss) kabel tersebut, dan apakah daya terima −21 dBm masih tergolong layak untuk layanan FTTH?',
          penyelesaian:
            'Total redaman (loss) = P_kirim − P_terima = (−3 dBm) − (−21 dBm) = 18 dB. Karena rentang daya terima ideal ONT FTTH umumnya berada pada −8 dBm hingga −25 dBm, hasil pembacaan −21 dBm masih TERGOLONG LAYAK dan stabil untuk beroperasi.',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Manakah sinyal serat optik yang lebih kuat: −14 dBm atau −26 dBm? Jelaskan singkat!',
            'Kapan teknisi cukup memakai OPM/VFL, dan kapan harus membawa OTDR?',
          ],
          praktikum: [
            'Bersihkan konektor patch cord SC dengan benar (one-click cleaner/tisu alkohol) dan identifikasi tombol pengaturan panjang gelombang (λ: 1310/1490/1550 nm) pada OPM di laboratorium (atau gambar simulasi panel OPM).',
          ],
          eksperimen: [],
        },
      },
      {
        kode_sub: 'C',
        judul_sub: 'Alat Ukur Sinyal RF/Wi-Fi, Performa Jaringan (QoS) & Perawatan Alat',
        uraian_html:
          '<p>Pengukuran jaringan modern juga mencakup kualitas gelombang radio nirkabel dan performa transfer data perangkat lunak: (1) <strong>Wi-Fi Analyzer</strong> (aplikasi ponsel/laptop) untuk melihat kepadatan kanal, SSID sekitar, dan kekuatan sinyal terima <strong>RSSI (<em>Received Signal Strength Indicator</em>)</strong> dalam satuan <strong>dBm</strong>: <code>−30 s.d. −50 dBm</code> (sangat kuat/ideal), <code>−51 s.d. −67 dBm</code> (bagus untuk streaming/video call), <code>−68 s.d. −75 dBm</code> (cukup untuk browsing), dan <code>&lt; −80 dBm</code> (sangat lemah/rawan putus); (2) <strong>Speedtest &amp; iPerf3</strong> untuk mengukur <strong>Throughput/Bandwidth</strong> aktual (Mbps) baik ke server internet maupun antar-dua PC di LAN lokal; serta (3) <strong>Wireshark</strong> (<em>network protocol analyzer</em>) untuk menangkap dan menganalisis isi paket data secara mendalam saat troubleshooting atau audit keamanan.</p><p>Hasil pengukuran performa dinilai memakai empat parameter utama <strong>QoS (<em>Quality of Service</em>)</strong>: <strong>Throughput</strong> (kecepatan transfer efektif nyata), <strong>Delay / Latency</strong> (waktu tempuh paket pulang-pergi dalam ms), <strong>Jitter</strong> (variasi perubahan delay antar-paket—sangat berpengaruh pada kejernihan suara VoIP/video conference), dan <strong>Packet Loss</strong> (persentase paket yang hilang di jalan, idealnya <code>&lt; 1%</code>). Agar seluruh alat ukur tetap akurat dan awet, lakukan <strong>perawatan berkala</strong>: pasang selalu tutup pelindung debu (<em>dust cap</em>) pada port optik OPM/VFL/OTDR, simpan di tas empuk (<em>hardcase</em>) kering bersuhu ruang, lepas baterai jika tidak dipakai lama, dan lakukan <strong>kalibrasi berkala</strong>.</p>',
        info_tik:
          'Menurut standar TIPHON (ETSI), kualitas latency (delay) kategori "Sangat Bagus" adalah < 150 ms dengan Packet Loss 0%. Sementara untuk game kompetitif dan VoIP jernih, jaringan idealnya memiliki ping < 50 ms dan jitter < 30 ms.',
        arti_kata: [
          {
            istilah: 'RSSI (dBm)',
            definisi: 'Received Signal Strength Indicator, ukuran kekuatan sinyal radio Wi-Fi yang diterima perangkat dalam satuan dBm (makin mendekati 0 makin kuat).',
          },
          {
            istilah: 'QoS (Quality of Service)',
            definisi: 'Sekumpulan parameter pengukur kualitas layanan jaringan meliputi Throughput, Delay/Latency, Jitter, dan Packet Loss.',
          },
          {
            istilah: 'Jitter',
            definisi: 'Fluktuasi atau variasi waktu kedatangan (delay) antar-paket data yang dapat menyebabkan suara/video rapat daring putus-putus.',
          },
        ],
        contoh_soal: {
          soal: 'Hasil pengukuran Wi-Fi Analyzer di sudut ruang kelas menunjukkan RSSI −84 dBm pada kanal 6 yang dipakai bersamaan oleh 4 Access Point lain. Apa kesimpulan Anda dan dua perbaikan yang disarankan?',
          penyelesaian:
            'Kesimpulan: Sinyal Wi-Fi di sudut kelas sangat lemah (−84 dBm, di bawah ambang −75 dBm) sekaligus mengalami interferensi kanal berat (co-channel interference) karena 4 AP menumpuk di kanal 6. Perbaikan: (1) Pindahkan posisi AP lebih dekat ke tengah area atau tambahkan 1 AP baru; (2) Ubah kanal AP ke kanal non-overlapping yang lebih sepi (kanal 1 atau 11, atau manfaatkan pita 5 GHz).',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Sebutkan dan jelaskan empat parameter utama Quality of Service (QoS).',
            'Sebutkan tiga langkah perawatan wajib agar alat ukur optik (OPM/VFL/OTDR) tetap presisi.',
          ],
          praktikum: [
            'Ukur kekuatan sinyal Wi-Fi (RSSI dBm) pada 3 titik jarak berbeda (2 m, 8 m, dan 15 m terhalang dinding) memakai aplikasi Wi-Fi Analyzer, lalu bandingkan dengan hasil ping & kecepatan unduh (Speedtest) di ketiga titik tersebut.',
          ],
          eksperimen: [],
        },
      },
    ],
    rangkuman: [
      'Alat ukur kelistrikan dan tembaga utama meliputi Multimeter (V, A, Ω, kontinuitas), Earth Tester (grounding), LAN Cable Tester (pin 1–8), Tone Generator & Probe (pelacak kabel), serta PoE Tester.',
      'Alat ukur serat optik terdiri atas VFL (laser merah 650 nm), OPM (daya cahaya dBm), OLS (sumber cahaya stabil untuk hitung loss), dan OTDR (profil redaman & jarak titik putus); dilarang menatap langsung sinar laser optik.',
      'Kualitas nirkabel dan performa jaringan diukur memakai Wi-Fi Analyzer (RSSI dBm), Speedtest/iPerf3, dan Wireshark berdasarkan empat parameter QoS: Throughput, Latency/Delay, Jitter, dan Packet Loss.',
      'Keawetan dan akurasi alat ukur dijaga dengan menutup dust cap port optik, menyimpan di hardcase kering, melepas baterai bila disimpan lama, serta melakukan kalibrasi berkala.',
    ],
    ulangan_akhir: {
      pilihan_ganda: [
        {
          nomor: 1,
          pertanyaan: 'Cara pemasangan probe Multimeter yang benar saat mengukur tegangan adaptor router 12 V DC dan posisi selektornya adalah ....',
          opsi: [
            'dipasang seri pada mode Ohm (Ω)',
            'dipasang paralel pada mode Ohm (Ω)',
            'dipasang paralel pada mode DC Volt (V⎓)',
            'dipasang seri pada mode AC Volt (V~)',
            'dipasang tanpa menyentuh sumber daya',
          ],
          kunci: 'c',
          pembahasan: 'Tegangan listrik (Volt) selalu diukur secara paralel; untuk adaptor router 12 V gunakan mode DC Volt (V⎓).',
        },
        {
          nomor: 2,
          pertanyaan: 'Alat ukur yang digunakan untuk memastikan nilai tahanan sistem pentanahan (grounding) pada rak server atau menara telekomunikasi aman (≤ 1–5 Ω) adalah ....',
          opsi: ['Earth Tester', 'LAN Tester', 'Tang Crimping', 'Wi-Fi Analyzer', 'VFL'],
          kunci: 'a',
          pembahasan: 'Earth Tester (grounding tester) dirancang khusus mengukur resistansi pembumian ke tanah dalam satuan Ohm.',
        },
        {
          nomor: 3,
          pertanyaan: 'Alat bantu paling efektif untuk melacak satu kabel UTP tertentu di dalam bundel puluhan kabel tanpa label di atas plafon adalah ....',
          opsi: ['Optical Power Meter', 'Fusion Splicer', 'Speedtest', 'Tone Generator & Probe', 'Hard Disk Sentinel'],
          kunci: 'd',
          pembahasan: 'Tone Generator menyuntikkan nada audio elektrik ke kabel dan Probe menangkap bunyinya di ujung lain bundel.',
        },
        {
          nomor: 4,
          pertanyaan: 'Alat ukur serat optik berbentuk pena yang memancarkan laser merah tampak (650 nm) untuk mendeteksi patahan atau tekukan tajam pada patch cord adalah ....',
          opsi: ['Multimeter', 'VFL (Visual Fault Locator)', 'Earth Tester', 'PoE Tester', 'iPerf3'],
          kunci: 'b',
          pembahasan: 'VFL memancarkan cahaya laser merah 650 nm sehingga titik bocor atau patah pada serat optik tampak menyala merah.',
        },
        {
          nomor: 5,
          pertanyaan: 'Satuan absolut yang ditampilkan pada layar Optical Power Meter (OPM) saat mengukur kekuatan daya cahaya di ujung kabel serat optik adalah ....',
          opsi: ['Mbps', 'Volt', 'Hertz', 'Meter persegi', 'dBm'],
          kunci: 'e',
          pembahasan: 'OPM menampilkan daya optik absolut dalam dBm (desibel-miliwatt) dan selisih redaman relatif dalam dB.',
        },
        {
          nomor: 6,
          pertanyaan: 'Jika Optical Light Source (OLS) memancarkan daya −4 dBm dan OPM di ujung penerima membaca −20 dBm, maka besar total redaman (loss) jalur serat optik tersebut adalah ....',
          opsi: ['16 dB', '−24 dB', '24 dB', '5 dB', '80 dB'],
          kunci: 'a',
          pembahasan: 'Loss = P_tx − P_rx = (−4 dBm) − (−20 dBm) = 16 dB.',
        },
        {
          nomor: 7,
          pertanyaan: 'Di antara hasil pembacaan OPM pada instalasi FTTH berikut, sinyal cahaya yang paling KUAT adalah ....',
          opsi: ['−32 dBm', '−28 dBm', '−15 dBm', '−25 dBm', '−40 dBm'],
          kunci: 'c',
          pembahasan: 'Pada skala dBm negatif, nilai yang paling mendekati 0 (−15 dBm) menunjukkan daya sinyal optik yang paling kuat.',
        },
        {
          nomor: 8,
          pertanyaan: 'Alat ukur canggih yang mampu menampilkan grafik profil redaman dan menunjukkan jarak tepat titik putus kabel serat optik sepanjang beberapa kilometer dari satu ujung adalah ....',
          opsi: ['LAN Tester LED', 'Cable Stripper', 'Wireshark', 'OTDR', 'Tang Potong'],
          kunci: 'd',
          pembahasan: 'OTDR (Optical Time-Domain Reflectometer) memetakan pantulan balik cahaya untuk melokalisasi jarak splice, konektor, dan patahan fiber.',
        },
        {
          nomor: 9,
          pertanyaan: 'Parameter Quality of Service (QoS) yang menunjukkan variasi perubahan waktu kedatangan (delay) antar-paket data sehingga memengaruhi kejernihan suara VoIP disebut ....',
          opsi: ['SSID', 'Jitter', 'Subnet', 'MAC Address', 'BIOS'],
          kunci: 'b',
          pembahasan: 'Jitter mengukur fluktuasi delay antar-paket; jitter tinggi menyebabkan audio/video real-time terdengar patah-patah.',
        },
        {
          nomor: 10,
          pertanyaan: 'Kebiasaan perawatan dan keselamatan kerja yang BENAR saat menggunakan alat ukur serat optik (OPM/VFL/OTDR) adalah ....',
          opsi: [
            'menatap langsung lubang laser VFL untuk mengecek baterai',
            'membiarkan port optik terbuka terkena debu bengkel',
            'meniup konektor fiber memakai mulut secara langsung',
            'meletakkan OTDR di lantai lembap tanpa tas pelindung',
            'membersihkan konektor dengan cleaner khusus dan selalu memasang dust cap setelah dipakai',
          ],
          kunci: 'e',
          pembahasan: 'Membersihkan ferrule dengan cleaner bebas serat dan menutup dust cap mencegah debu yang menyebabkan redaman tinggi/goresan optik.',
        },
      ],
      esai: [
        {
          nomor: 1,
          pertanyaan: 'Jelaskan fungsi Multimeter saat digunakan pada mode VAC, VDC, Ohm (Ω), dan Continuity (buzzer), serta sebutkan dua aturan keselamatannya!',
          kunci_jawaban:
            'VAC mengukur tegangan listrik bolak-balik (mis. stopkontak PLN 220 V); VDC mengukur tegangan searah (mis. adaptor 12 V, baterai CMOS 3 V); Ohm mengukur nilai hambatan/resistor; Continuity (buzzer) memeriksa apakah jalur kabel tersambung tanpa putus. Dua aturan keselamatan: (1) Pastikan daya/listrik dimatikan sebelum mengukur Ohm atau buzzer; (2) Mulai dari batas ukur tertinggi jika manual dan jangan menyentuh ujung logam probe saat mengukur listrik AC 220 V.',
          rubrik_penilaian:
            'Skor 4: Keempat mode tepat + 2 aturan keselamatan jelas; Skor 3: 4 mode tepat, 1 aturan; Skor 2: Hanya 2–3 mode; Skor 1: Tidak tepat.',
        },
        {
          nomor: 2,
          pertanyaan: 'Bedakan fungsi keempat alat ukur serat optik berikut: VFL, OPM, OLS, dan OTDR!',
          kunci_jawaban:
            'VFL memancarkan laser merah tampak (650 nm) untuk cek kontinuitas/patahan visual jarak pendek. OPM mengukur kekuatan daya cahaya optik yang diterima (dBm/dB). OLS memancarkan cahaya laser stabil terkalibrasi (1310/1550 nm) sebagai pasangan OPM untuk mengukur total redaman (loss). OTDR memetakan grafik redaman sepanjang kabel dan menentukan jarak presisi lokasi sambungan/titik putus dari satu ujung.',
          rubrik_penilaian:
            'Skor 4: Keempat alat dibedakan akurat; Skor 3: 3 alat akurat; Skor 2: 2 alat akurat; Skor 1: Kurang dari 2.',
        },
        {
          nomor: 3,
          pertanyaan: 'Diketahui daya pancar dari port OLT sebesar +3 dBm dan melewati splitter serta kabel optik dengan total redaman 21 dB. Berapa perkiraan daya terima yang terbaca pada OPM di rumah pelanggan, dan apakah masih dalam batas aman FTTH (−8 s.d. −25 dBm)?',
          kunci_jawaban:
            'P_terima = P_kirim − Total Loss = (+3 dBm) − 21 dB = −18 dBm. Karena −18 dBm berada tepat di tengah rentang ideal −8 dBm hingga −25 dBm, link FTTH tersebut sangat baik dan layak beroperasi.',
          rubrik_penilaian:
            'Skor 4: Rumus, hasil (−18 dBm), dan kesimpulan kelayakan tepat; Skor 3: Hasil tepat, kesimpulan singkat; Skor 2: Salah tanda +/−; Skor 1: Salah.',
        },
        {
          nomor: 4,
          pertanyaan: 'Jelaskan kategori kualitas sinyal Wi-Fi (RSSI dBm) dan bagaimana Anda memanfaatkan aplikasi Wi-Fi Analyzer untuk memperbaiki jaringan Wi-Fi yang lambat!',
          kunci_jawaban:
            'Kategori umum RSSI: −30 s.d. −50 dBm (sangat kuat), −51 s.d. −67 dBm (bagus untuk streaming/video call), −68 s.d. −75 dBm (cukup), dan < −80 dBm (lemah/rawan putus). Wi-Fi Analyzer digunakan untuk berjalan memeriksa titik lemah sinyal (dead zone) sekaligus melihat grafik tumpukan kanal SSID sekitar sehingga teknisi dapat memindahkan AP ke kanal non-overlapping yang lebih sepi (1, 6, 11 pada 2,4 GHz atau pindah ke 5 GHz).',
          rubrik_penilaian:
            'Skor 4: Rentang RSSI tepat + langkah analisis/perbaikan kanal jelas; Skor 3: Rentang tepat, solusi singkat; Skor 2: Terlalu umum; Skor 1: Tidak tepat.',
        },
        {
          nomor: 5,
          pertanyaan: 'Sebutkan empat parameter QoS (Throughput, Delay/Latency, Jitter, Packet Loss) dan jelaskan mana yang paling sensitif saat melakukan rapat video / telepon VoIP!',
          kunci_jawaban:
            'Throughput: kecepatan transfer data efektif nyata (Mbps). Delay/Latency: waktu tempuh paket (ms). Jitter: variasi delay antar-paket (ms). Packet Loss: persentase paket yang hilang di perjalanan (%). Untuk rapat video/VoIP real-time, parameter yang paling sensitif adalah Delay/Latency, Jitter, dan Packet Loss karena sedikit saja lonjakan jitter atau kehilangan paket langsung menyebabkan suara putus-putus atau video membeku.',
          rubrik_penilaian:
            'Skor 4: 4 parameter akurat + analisis sensitivitas VoIP tepat; Skor 3: 4 parameter tepat, analisis singkat; Skor 2: Hanya 2–3 parameter; Skor 1: Tidak tepat.',
        },
      ],
      praktik:
        '1. Praktik Pengukuran Dasar Kelistrikan & Media Jaringan: Lakukan pengujian menggunakan minimal 2 alat ukur yang tersedia di lab (mis. Multimeter pada baterai CMOS/adaptor 12 V DC, LAN Cable Tester pada patch cord UTP, atau OPM/VFL pada patch cord fiber optik). Catat hasil pengukuran, bandingkan dengan standar nilai normal, dan simpulkan status Layak / Tidak Layak.\n2. Audit Sinyal Wi-Fi (Site Survey Heatmap Sederhana) & Uji QoS: Pilih 4 titik lokasi di area sekolah/rumah (dekat AP, ruang sebelah, sudut terjauh, dan luar ruangan). Pada tiap titik, ukur RSSI (dBm) & kanal dengan Wi-Fi Analyzer serta Download/Upload/Ping/Jitter dengan Speedtest/ping. Susun tabel hasil pengukuran, beri warna kategori kualitas, dan tuliskan 2 rekomendasi perbaikan posisi/kanal AP.',
      praktik_detail: [
        {
          nomor: 1,
          judul: 'Praktik Pengukuran Dasar Kelistrikan & Media Jaringan',
          instruksi:
            'Lakukan pengujian menggunakan minimal 2 alat ukur yang tersedia di lab (mis. Multimeter pada baterai CMOS/adaptor 12 V DC, LAN Cable Tester pada patch cord UTP, atau OPM/VFL pada patch cord fiber optik). Catat hasil pengukuran, bandingkan dengan standar nilai normal, dan simpulkan status Layak / Tidak Layak.',
          panduan_kerja:
            '1) Periksa kondisi fisik & baterai alat ukur sebelum dipakai; 2) Pilih mode/panjang gelombang yang tepat sesuai objek uji; 3) Catat hasil ukur beserta satuannya (V, LED 1–8, atau dBm/dB) dalam tabel laporan; 4) Bandingkan dengan ambang batas normal; 5) Matikan alat, pasang dust cap (untuk optik), dan kembalikan ke tempat semula.',
          rubrik_penilaian:
            'Ketepatan Pemilihan Mode & Pengoperasian Alat (35%), Akurasi Pembacaan & Satuan (25%), Analisis Layak/Tidak Layak (20%), K3LH & Perawatan Alat Pasca-Uji (20%).',
        },
        {
          nomor: 2,
          judul: 'Audit Sinyal Wi-Fi & Pengukuran Parameter QoS (4 Titik)',
          instruksi:
            'Pilih 4 titik lokasi di area sekolah/rumah (dekat AP, ruang sebelah, sudut terjauh, dan luar ruangan). Pada tiap titik, ukur RSSI (dBm) & kanal dengan Wi-Fi Analyzer serta Download/Upload/Ping/Jitter dengan Speedtest/ping. Susun tabel hasil pengukuran, beri warna kategori kualitas, dan tuliskan 2 rekomendasi perbaikan posisi/kanal AP.',
          panduan_kerja:
            '1) Tentukan 4 titik uji dan catat jarak serta jumlah halangan dinding; 2) Jalankan Wi-Fi Analyzer dan catat RSSI (dBm), pita (2,4/5 GHz), dan kanal; 3) Jalankan uji ping -n 20 dan Speedtest untuk mencatat throughput, latency, jitter, dan packet loss; 4) Buat kesimpulan kualitas QoS & 2 saran optimasi.',
          rubrik_penilaian:
            'Kelengkapan Data 4 Titik (RSSI, Kanal & QoS) (35%), Ketepatan Klasifikasi Kualitas Sinyal/QoS (25%), Relevansi Rekomendasi Optimasi (25%), Kerapian Tabel & Bukti Screenshot (15%).',
        },
      ],
    },
    visual_assets: [
      {
        id: 'vis-alat-ukur-hero',
        placement: 'hero',
        target_sub_kode: 'hero',
        type: 'SVG',
        judul: 'Alat Ukur Jaringan Komputer & Telekomunikasi',
        caption: 'Pengelompokan alat ukur kelistrikan/tembaga, serat optik (OPM/OLS/VFL/OTDR), serta RF/Wi-Fi dan performa QoS.',
        svg_code: SVG_ALAT_UKUR_HERO,
        token_cost: 0,
        consistency_note: 'Selaras dengan Sub-bab A, B, dan C Bab 11 Dasar-Dasar TJKT (Fase E).',
      },
      {
        id: 'vis-alat-ukur-optik-table',
        placement: 'inline',
        target_sub_kode: 'B',
        type: 'MOCKUP_HTML',
        judul: 'Ringkasan Fungsi & Ambang Nilai Alat Ukur Serat Optik',
        caption: 'Panduan cepat memilih alat ukur optik dan membaca status daya terima FTTH.',
        mockup_html:
          '<table style="width:100%;border-collapse:collapse;font-size:12.5px;line-height:1.5;color:#0f172a;background:#ffffff;border:1px solid #cbd5e1;"><thead><tr style="background:#0f172a;color:#f8fafc;"><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Alat Ukur</th><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Parameter / Satuan</th><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Panjang Gelombang</th><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Standar / Kegunaan Utama</th></tr></thead><tbody><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>VFL</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Cahaya visual (merah)</td><td style="padding:7px 10px;border:1px solid #cbd5e1;"><code>650 nm</code></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Cek patah/tekukan tajam patch cord</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>OPM</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Daya optik (<code>dBm</code> / <code>dB</code>)</td><td style="padding:7px 10px;border:1px solid #cbd5e1;"><code>1310 / 1490 / 1550 nm</code></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">FTTH ONT ideal: <strong>&#8722;8 s.d. &#8722;25 dBm</strong></td></tr><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>OLS</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Sumber cahaya stabil</td><td style="padding:7px 10px;border:1px solid #cbd5e1;"><code>1310 / 1550 nm</code></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Pasangan OPM ukur total loss (Ptx &#8722; Prx)</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>OTDR</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Grafik trace (km &amp; dB)</td><td style="padding:7px 10px;border:1px solid #cbd5e1;"><code>1310 / 1550 / 1625 nm</code></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Deteksi jarak presisi titik putus &amp; splice</td></tr></tbody></table>',
        token_cost: 0,
        consistency_note: 'Mendukung uraian alat ukur serat optik pada Sub-bab B.',
      },
      {
        id: 'vis-alat-ukur-rssi-table',
        placement: 'inline',
        target_sub_kode: 'C',
        type: 'MOCKUP_HTML',
        judul: 'Standar Kategori Kekuatan Sinyal Wi-Fi (RSSI dBm)',
        caption: 'Acuan membaca kualitas cakupan Access Point menggunakan aplikasi Wi-Fi Analyzer.',
        mockup_html:
          '<table style="width:100%;border-collapse:collapse;font-size:12.5px;line-height:1.5;color:#0f172a;background:#ffffff;border:1px solid #cbd5e1;"><thead><tr style="background:#0f172a;color:#f8fafc;"><th style="padding:7px 10px;border:1px solid #334155;text-align:center;">Rentang RSSI</th><th style="padding:7px 10px;border:1px solid #334155;text-align:center;">Kategori</th><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Kualitas Pengalaman Pengguna</th></tr></thead><tbody><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">&#8722;30 s.d. &#8722;50 dBm</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;color:#047857;">Sangat Kuat</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Optimal untuk semua layanan &amp; kecepatan maksimal</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">&#8722;51 s.d. &#8722;67 dBm</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;color:#0369a1;">Bagus</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Stabil untuk video conference, VoIP &amp; streaming HD</td></tr><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">&#8722;68 s.d. &#8722;75 dBm</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;color:#b45309;">Cukup</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Layak browsing/email, mulai melambat saat ramai</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">&lt; &#8722;80 dBm</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;color:#be123c;">Sangat Lemah</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Sering putus / butuh penyesuaian posisi atau AP baru</td></tr></tbody></table>',
        token_cost: 0,
        consistency_note: 'Mendukung praktik audit sinyal Wi-Fi dan QoS pada Sub-bab C.',
      },
    ],
    catatan_audit_ai: [],
  },
];
