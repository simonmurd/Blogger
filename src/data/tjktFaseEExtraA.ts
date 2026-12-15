import type { ErlanggaCmsPost } from '../types/erlanggaCms';

const SVG_BISNIS_TJKT_HERO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360" preserveAspectRatio="xMidYMid meet" role="img" style="width:100%;height:auto;display:block;">
  <defs>
    <marker id="biz-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
      <path d="M0 0 L8 4 L0 8 z" fill="var(--cov-cyan, #22d3ee)"></path>
    </marker>
  </defs>
  <rect x="8" y="8" width="784" height="344" rx="18" fill="var(--cov-bg-grad, #0f172a)" stroke="var(--cov-grid, rgba(148,163,184,0.34))" stroke-width="1.5"></rect>
  <text x="38" y="42" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-cyan, #22d3ee)">MODUL X TJKT (FASE E) · BAB 7 PROSES BISNIS</text>
  <text x="38" y="70" font-family="'Outfit', 'Plus Jakarta Sans', sans-serif" font-size="20.5" font-weight="800" fill="var(--cov-text, #f8fafc)">Alur Proses Bisnis TJKT &amp; Budaya Mutu Pelanggan</text>
  <text x="38" y="92" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">Siklus layanan dari analisis kebutuhan pelanggan, instalasi, hingga penjaminan SLA &amp; evaluasi mutu</text>
  <line x1="38" y1="108" x2="762" y2="108" stroke="var(--cov-grid, rgba(148,163,184,0.28))" stroke-width="1"></line>

  <rect x="38" y="132" width="156" height="168" rx="12" fill="var(--cov-card, #070b14)" stroke="var(--cov-blue, #38bdf8)" stroke-width="1.5"></rect>
  <text x="116" y="162" text-anchor="middle" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-blue, #38bdf8)">PLAN · 01</text>
  <text x="116" y="188" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="13.5" font-weight="800" fill="var(--cov-text, #f8fafc)">Analisis</text>
  <text x="116" y="206" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="13.5" font-weight="800" fill="var(--cov-text, #f8fafc)">Kebutuhan</text>
  <text x="116" y="236" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">Survei lokasi</text>
  <text x="116" y="254" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">Bandwidth &amp; user</text>
  <text x="116" y="272" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">BoQ &amp; RAB proyek</text>

  <line x1="194" y1="216" x2="222" y2="216" stroke="var(--cov-cyan, #22d3ee)" stroke-width="2" marker-end="url(#biz-arrow)"></line>

  <rect x="226" y="132" width="156" height="168" rx="12" fill="var(--cov-card, #070b14)" stroke="var(--cov-emerald, #34d399)" stroke-width="1.5"></rect>
  <text x="304" y="162" text-anchor="middle" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-emerald, #34d399)">DO · 02</text>
  <text x="304" y="188" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="13.5" font-weight="800" fill="var(--cov-text, #f8fafc)">Instalasi &amp;</text>
  <text x="304" y="206" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="13.5" font-weight="800" fill="var(--cov-text, #f8fafc)">Konfigurasi</text>
  <text x="304" y="236" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">Jadwal &amp; K3LH</text>
  <text x="304" y="254" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">Pemasangan SOP</text>
  <text x="304" y="272" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">Label &amp; topologi</text>

  <line x1="382" y1="216" x2="410" y2="216" stroke="var(--cov-cyan, #22d3ee)" stroke-width="2" marker-end="url(#biz-arrow)"></line>

  <rect x="414" y="132" width="156" height="168" rx="12" fill="var(--cov-card, #070b14)" stroke="var(--cov-amber, #fbbf24)" stroke-width="1.5"></rect>
  <text x="492" y="162" text-anchor="middle" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-amber, #fbbf24)">CHECK · 03</text>
  <text x="492" y="188" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="13.5" font-weight="800" fill="var(--cov-text, #f8fafc)">Uji Terima</text>
  <text x="492" y="206" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="13.5" font-weight="800" fill="var(--cov-text, #f8fafc)">(UAT &amp; QC)</text>
  <text x="492" y="236" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">Speed &amp; redaman</text>
  <text x="492" y="254" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">Checklist 5R/5S</text>
  <text x="492" y="272" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">BAST pelanggan</text>

  <line x1="570" y1="216" x2="598" y2="216" stroke="var(--cov-cyan, #22d3ee)" stroke-width="2" marker-end="url(#biz-arrow)"></line>

  <rect x="602" y="132" width="160" height="168" rx="12" fill="var(--cov-card, #070b14)" stroke="var(--cov-violet, #a78bfa)" stroke-width="1.5"></rect>
  <text x="682" y="162" text-anchor="middle" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-violet, #a78bfa)">ACT · 04</text>
  <text x="682" y="188" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="13.5" font-weight="800" fill="var(--cov-text, #f8fafc)">Kepuasan &amp;</text>
  <text x="682" y="206" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="13.5" font-weight="800" fill="var(--cov-text, #f8fafc)">Pemeliharaan</text>
  <text x="682" y="236" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">Helpdesk &amp; tiket</text>
  <text x="682" y="254" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">Monitoring SLA</text>
  <text x="682" y="272" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">Survei CSAT/NPS</text>

  <text x="400" y="330" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10.8" fill="var(--cov-muted, #94a3b8)">BUDAYA MUTU 5R: RINGKAS &#183; RAPI &#183; RESIK &#183; RAWAT &#183; RAJIN &#183; SIKLUS PDCA &amp; KAIZEN</text>
</svg>`;

const SVG_TREN_TJKT_HERO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360" preserveAspectRatio="xMidYMid meet" role="img" style="width:100%;height:auto;display:block;">
  <rect x="8" y="8" width="784" height="344" rx="18" fill="var(--cov-bg-grad, #0f172a)" stroke="var(--cov-grid, rgba(148,163,184,0.34))" stroke-width="1.5"></rect>
  <text x="38" y="42" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-cyan, #22d3ee)">MODUL X TJKT (FASE E) · BAB 8 PERKEMBANGAN TEKNOLOGI</text>
  <text x="38" y="70" font-family="'Outfit', 'Plus Jakarta Sans', sans-serif" font-size="20.5" font-weight="800" fill="var(--cov-text, #f8fafc)">Ekosistem Teknologi TJKT Modern &amp; Transformasi Digital</text>
  <text x="38" y="92" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">5G, Microwave Link, IPv6, FTTH/GPON, IoT, Smart City, Cloud Computing, Data Centre &amp; Keamanan Informasi</text>
  <line x1="38" y1="108" x2="762" y2="108" stroke="var(--cov-grid, rgba(148,163,184,0.28))" stroke-width="1"></line>

  <rect x="38" y="128" width="228" height="84" rx="12" fill="var(--cov-card, #070b14)" stroke="var(--cov-blue, #38bdf8)" stroke-width="1.4"></rect>
  <text x="56" y="154" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-blue, #38bdf8)">5G &amp; MICROWAVE</text>
  <text x="56" y="176" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-text, #f8fafc)">eMBB · URLLC · mMTC</text>
  <text x="56" y="196" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" fill="var(--cov-muted, #94a3b8)">Backhaul LoS berkapasitas tinggi</text>

  <rect x="286" y="128" width="228" height="84" rx="12" fill="var(--cov-card, #070b14)" stroke="var(--cov-cyan, #22d3ee)" stroke-width="1.4"></rect>
  <text x="304" y="154" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-cyan, #22d3ee)">IPv6 &amp; SERAT OPTIK</text>
  <text x="304" y="176" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-text, #f8fafc)">128-bit · FTTH / XGS-PON</text>
  <text x="304" y="196" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" fill="var(--cov-muted, #94a3b8)">Kapasitas multi-gigabit stabil</text>

  <rect x="534" y="128" width="228" height="84" rx="12" fill="var(--cov-card, #070b14)" stroke="var(--cov-emerald, #34d399)" stroke-width="1.4"></rect>
  <text x="552" y="154" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-emerald, #34d399)">IoT &amp; SMART LIVING</text>
  <text x="552" y="176" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-text, #f8fafc)">Smart Device · Home · City</text>
  <text x="552" y="196" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" fill="var(--cov-muted, #94a3b8)">Sensor, MQTT, otomasi real-time</text>

  <rect x="38" y="226" width="352" height="82" rx="12" fill="var(--cov-card, #070b14)" stroke="var(--cov-violet, #a78bfa)" stroke-width="1.4"></rect>
  <text x="58" y="252" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-violet, #a78bfa)">CLOUD COMPUTING &amp; DATA CENTRE</text>
  <text x="58" y="274" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-text, #f8fafc)">Klasifikasi Uptime Institute: Tier I s.d. Tier IV</text>
  <text x="58" y="294" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" fill="var(--cov-muted, #94a3b8)">Pendingin presisi, UPS/genset redundan &amp; virtualisasi</text>

  <rect x="410" y="226" width="352" height="82" rx="12" fill="var(--cov-card, #070b14)" stroke="var(--cov-rose, #fb7185)" stroke-width="1.4"></rect>
  <text x="430" y="252" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-rose, #fb7185)">ISU KEAMANAN INFORMASI &amp; PRIVASI</text>
  <text x="430" y="274" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-text, #f8fafc)">UU PDP (No. 27/2022) · Zero Trust · AI Threats</text>
  <text x="430" y="294" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" fill="var(--cov-muted, #94a3b8)">Proteksi perangkat IoT, kebocoran data &amp; deepfake</text>

  <text x="400" y="334" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10.8" fill="var(--cov-muted, #94a3b8)">EDGE / SENSOR IoT &#8594; AKSES 5G / FTTH (IPv6) &#8594; BACKHAUL MICROWAVE / OPTIK &#8594; DATA CENTRE &amp; CLOUD</text>
</svg>`;

export const TJKT_FASE_E_EXTRA_A: ErlanggaCmsPost[] = [
  {
    id: 'bab-7-proses-bisnis-tjkt-x-tjkt',
    blogger_post_id: '',
    blogger_url: '',
    status: 'draft',
    updated_at: '2026-04-22T08:00:00.000Z',
    meta: {
      nomor_bab: 'Bab 7',
      judul_bab: 'Proses Bisnis di Bidang TJKT & Budaya Mutu Pelanggan',
      mapel: 'Dasar-Dasar TJKT (Kelas X)',
      kd_pengetahuan:
        'CP Fase E (Proses Bisnis): Memahami proses bisnis pada bidang TJKT meliputi perencanaan, analisis kebutuhan pelanggan, strategi implementasi (instalasi dan konfigurasi), perancangan, dan budaya mutu.',
      kd_keterampilan:
        'CP Fase E (Proses Bisnis): Menyusun dokumen analisis kebutuhan pelanggan, estimasi BoQ/RAB sederhana, serta prosedur pelayanan dan kepuasan pelanggan di bidang TJKT.',
      labels: ['Dasar TJKT', 'Fase E', 'Kelas X', 'Proses Bisnis', 'Budaya Mutu', 'SLA', '5R'],
      seo_description:
        'Modul TJKT Fase E Kelas X Bab 7: proses bisnis jaringan & telekomunikasi, analisis kebutuhan pelanggan, BoQ/RAB, strategi instalasi, budaya mutu 5R, PDCA & SLA.',
    },
    pendahuluan: {
      teks_pengantar:
        'Di dunia industri jaringan dan telekomunikasi—seperti ISP, operator seluler, sistem integrator, maupun penyedia jasa instalasi LAN/CCTV—keahlian teknis saja tidak cukup. Setiap proyek harus mengikuti proses bisnis yang terstruktur mulai dari memahami masalah pelanggan, merancang solusi beserta anggaran, melaksanakan instalasi dan konfigurasi sesuai SOP, hingga memastikan pelanggan puas melalui budaya mutu dan pemeliharaan berkelanjutan. Bab ini membekali siswa Fase E untuk berpikir profesional layaknya teknisi dan project planner industri.',
      pertanyaan_pemantik:
        'Mengapa dua vendor jaringan yang memasang kabel dan router bermerek sama bisa menghasilkan tingkat kepuasan pelanggan dan kepercayaan bisnis yang jauh berbeda?',
    },
    sub_bab: [
      {
        kode_sub: 'A',
        judul_sub: 'Perencanaan & Analisis Kebutuhan Pelanggan (Requirement Analysis)',
        uraian_html:
          '<p><strong>Proses bisnis di bidang TJKT</strong> adalah rangkaian aktivitas terkoordinasi yang mengubah permintaan pelanggan menjadi layanan jaringan atau telekomunikasi yang bernilai guna, andal, dan menguntungkan secara berkelanjutan. Tahap paling krusial adalah <strong>perencanaan dan analisis kebutuhan pelanggan</strong> karena kesalahan di awal akan memicu pembengkakan biaya (<em>cost overrun</em>) serta revisi berulang di lapangan.</p><p>Dalam melakukan <em>requirement analysis</em> dan <strong>site survey (survei lokasi)</strong>, tim teknis mengumpulkan dua jenis data utama: (1) <strong>Kebutuhan Fungsional</strong> (jumlah pengguna/perangkat, layanan yang dijalankan seperti Wi-Fi publik, CCTV IP, VoIP, atau server CBT, serta estimasi <strong>kebutuhan bandwidth</strong> dan rencana ekspansi 2–3 tahun ke depan); dan (2) <strong>Kebutuhan Non-Fungsional</strong> (target keandalan/<em>uptime</em>, tingkat keamanan/segmentasi tamu vs karyawan, kondisi fisik bangunan/jalur kabel/listrik, batas waktu pengerjaan, dan pagu anggaran pelanggan). Hasil survei dituangkan ke dalam dokumen proposal teknis, sketsa topologi, jadwal kerja (<em>timeline</em>), serta <strong>BoQ (<em>Bill of Quantities</em>)</strong> dan <strong>RAB (Rencana Anggaran Biaya)</strong>.</p>',
        info_tik:
          'Dalam proyek jaringan profesional, selalu tambahkan margin pertumbuhan (scalability buffer) sekitar 20–30% pada kapasitas port Switch, panjang kabel (slack 10–15%), dan kapasitas bandwidth agar jaringan tidak langsung penuh saat pelanggan menambah perangkat baru.',
        arti_kata: [
          {
            istilah: 'Site Survey',
            definisi: 'Kunjungan inspeksi langsung ke lokasi pelanggan untuk mengukur jarak kabel, memeriksa struktur dinding, interferensi sinyal, sumber listrik, dan penempatan rak perangkat.',
          },
          {
            istilah: 'BoQ (Bill of Quantities)',
            definisi: 'Daftar rinci jenis, spesifikasi teknis, satuan, dan jumlah seluruh material serta perangkat yang dibutuhkan dalam suatu proyek.',
          },
          {
            istilah: 'RAB',
            definisi: 'Rencana Anggaran Biaya, dokumen perhitungan total perkiraan biaya proyek meliputi perangkat keras, material habis pakai, jasa instalasi, dan cadangan tak terduga.',
          },
        ],
        contoh_soal: {
          soal: 'Sebuah klinik kesehatan meminta pemasangan jaringan untuk 12 PC administrasi, 2 printer jaringan, 3 Access Point, dan 1 server lokal. Jika perusahaan menetapkan cadangan port minimal 25% untuk ekspansi, apakah cukup membeli 1 unit Switch 16-port? Jelaskan!',
          penyelesaian:
            'Total port aktif awal = 12 PC + 2 printer + 3 AP + 1 server = 18 port (belum termasuk 1 port uplink ke router = 19 port). Dengan cadangan 25%, kebutuhan ≈ 19 × 1,25 = 23,75 → 24 port. Jadi 1 unit Switch 16-port TIDAK cukup; solusi paling tepat adalah memilih 1 unit Switch 24-port Gigabit (atau 24-port dengan port SFP uplink terpisah) agar seluruh perangkat dan ekspansi aman tertampung.',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Bedakan antara kebutuhan fungsional dan kebutuhan non-fungsional pada proyek pemasangan Wi-Fi kafe.',
            'Apa risiko bisnis yang terjadi jika teknisi langsung memasang perangkat tanpa membuat site survey dan BoQ?',
          ],
          praktikum: [
            'Lakukan simulasi wawancara kebutuhan jaringan kepada seorang teman yang berperan sebagai pemilik toko/kafe, lalu susun daftar 8 poin hasil analisis kebutuhannya.',
          ],
          eksperimen: [],
        },
      },
      {
        kode_sub: 'B',
        judul_sub: 'Strategi Implementasi: Instalasi, Konfigurasi & Uji Terima (UAT)',
        uraian_html:
          '<p>Setelah proposal dan RAB disetujui (<em>kick-off meeting</em>), proyek masuk ke tahap <strong>strategi implementasi</strong>. Agar instalasi berjalan tepat waktu tanpa mengganggu operasional pelanggan (misalnya jam belajar sekolah atau jam transaksi bank), digunakan strategi penjadwalan seperti <strong>cut-over di luar jam sibuk</strong> (malam/akhir pekan) atau <strong>migrasi bertahap (phased rollout)</strong> per lantai/ruangan. Seluruh material diperiksa terlebih dahulu melalui <em>staging/pre-configuration</em> di workshop (update firmware, konfigurasi dasar router/AP, penomoran label) sebelum dibawa ke lokasi.</p><p>Tahap pelaksanaan meliputi penarikan dan terminasi kabel rapi (mematuhi standar K3LH), pemasangan perangkat di rak/dinding, konfigurasi IP/keamanan/routing, serta <strong>pelabelan &amp; dokumentasi As-Built Drawing</strong> (peta topologi final, daftar IP, dan lokasi port yang benar-benar terpasang). Sebelum proyek dinyatakan selesai, teknisi dan perwakilan pelanggan melaksanakan <strong>UAT (<em>User Acceptance Test</em>) / Uji Terima</strong> berupa pengujian menyeluruh (LAN tester/OTDR, uji kecepatan internet, uji isolasi Wi-Fi tamu, dan uji cetak printer). Jika semua poin lulus, kedua pihak menandatangani <strong>BAST (Berita Acara Serah Terima)</strong> sebagai dasar garansi dan penagihan.</p>',
        info_tik:
          'Staging (prakonfigurasi) di ruang kerja sebelum turun ke lapangan dapat memangkas waktu downtime jaringan pelanggan hingga lebih dari 50% sekaligus mendeteksi perangkat cacat pabrik (DOA — Dead on Arrival) lebih awal.',
        arti_kata: [
          {
            istilah: 'Staging',
            definisi: 'Proses perakitan awal, pembaruan firmware, konfigurasi dasar, dan uji coba perangkat di workshop sebelum dipasang di lokasi pelanggan.',
          },
          {
            istilah: 'UAT (User Acceptance Test)',
            definisi: 'Pengujian akhir bersama pelanggan untuk membuktikan bahwa seluruh fitur dan performa jaringan telah memenuhi kesepakatan awal.',
          },
          {
            istilah: 'As-Built Drawing',
            definisi: 'Dokumentasi gambar topologi, jalur kabel, dan daftar konfigurasi final yang mencerminkan kondisi aktual hasil pemasangan di lapangan.',
          },
        ],
        contoh_soal: {
          soal: 'Sekolah akan mengganti router utama dan seluruh Switch ruang tata usaha yang aktif melayani siswa pukul 07.00–15.00. Strategi implementasi apa yang paling tepat agar pelayanan administrasi tidak lumpuh?',
          penyelesaian:
            'Lakukan staging & prakonfigurasi router serta Switch baru terlebih dahulu di ruang lab TJKT (mencadangkan konfigurasi lama untuk rollback plan). Jadwalkan proses pemasangan fisik dan pergantian koneksi (cut-over) di luar jam layanan—misalnya sore hari setelah pukul 15.30 atau hari Sabtu—lalu selesaikan uji terima (UAT) sebelum hari Senin pagi.',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Mengapa dokumen As-Built Drawing dan pelabelan kabel sangat membantu proses perawatan jaringan 1 tahun kemudian?',
            'Apa fungsi Berita Acara Serah Terima (BAST) bagi vendor maupun pelanggan?',
          ],
          praktikum: [
            'Susun daftar 6 poin checklist Uji Terima (UAT) untuk proyek pemasangan 1 titik Access Point Wi-Fi di ruang kelas.',
          ],
          eksperimen: [],
        },
      },
      {
        kode_sub: 'C',
        judul_sub: 'Budaya Mutu Industri (5R/5S, PDCA) & Prosedur Kepuasan Pelanggan',
        uraian_html:
          '<p>Di lingkungan kerja profesional TJKT, kualitas hasil kerja dijaga melalui <strong>budaya mutu industri</strong>. Dua praktik standar yang paling luas diterapkan adalah <strong>5R / 5S</strong> (<strong>Ringkas</strong>/<em>Seiri</em>: pisahkan barang perlu &amp; tidak perlu; <strong>Rapi</strong>/<em>Seiton</em>: tata alat/kabel berlabel sesuai tempatnya; <strong>Resik</strong>/<em>Seiso</em>: bersihkan meja &amp; sisa potongan kabel; <strong>Rawat</strong>/<em>Seiketsu</em>: jadikan standar kerja rutin; <strong>Rajin</strong>/<em>Shitsuke</em>: biasakan disiplin konsisten) serta siklus perbaikan berkelanjutan <strong>PDCA (<em>Plan – Do – Check – Act</em>)</strong> yang mendukung prinsip <strong>Kaizen</strong>.</p><p>Setelah jaringan beroperasi (purna jual), kualitas layanan diukur melalui <strong>SLA (<em>Service Level Agreement</em>)</strong>, yaitu kontrak komitmen tingkat layanan antara penyedia dan pelanggan—misalnya jaminan <em>uptime</em> <strong>99,5%</strong>, waktu respons awal tiket gangguan (<em>response time</em>) maksimal 30 menit, dan waktu pemulihan (<em>MTTR / Mean Time To Repair</em>) maksimal 4 jam. Penanganan keluhan pelanggan dijalankan melalui <strong>Helpdesk / Ticketing System</strong> (mencatat tiket, eskalasi Tier 1 → Tier 2 → Tier 3, komunikasi empatik dan transparan hingga selesai), lalu diukur secara berkala dengan survei <strong>CSAT (<em>Customer Satisfaction Score</em>)</strong> atau <strong>NPS (<em>Net Promoter Score</em>)</strong> sebagai bahan evaluasi peningkatan mutu.</p>',
        info_tik:
          'Sebagai gambaran nyata SLA bulanan (30 hari = 720 jam): jaminan uptime 99% masih memperbolehkan gangguan hingga 7,2 jam/bulan, 99,9% maksimal ~43 menit/bulan, sedangkan 99,99% hanya ~4,3 menit/bulan!',
        arti_kata: [
          {
            istilah: 'SLA (Service Level Agreement)',
            definisi: 'Kesepakatan resmi tertulis yang menetapkan standar kualitas layanan seperti persentase uptime, waktu respons, dan batas waktu perbaikan gangguan.',
          },
          {
            istilah: 'Budaya 5R / 5S',
            definisi: 'Metode penataan dan pemeliharaan area kerja industri: Ringkas, Rapi, Resik, Rawat, dan Rajin.',
          },
          {
            istilah: 'MTTR',
            definisi: 'Mean Time To Repair, rata-rata waktu yang dibutuhkan tim teknis untuk memperbaiki dan memulihkan layanan sejak gangguan terjadi.',
          },
        ],
        contoh_soal: {
          soal: 'Seorang pelanggan ISP menelepon dengan nada kesal karena koneksi internet kantornya mati saat rapat daring. Urutkan langkah komunikasi dan prosedur kepuasan pelanggan yang profesional bagi petugas Helpdesk!',
          penyelesaian:
            '1) Dengarkan keluhan dengan tenang, empati, dan sampaikan permohonan maaf atas ketidaknyamanan tanpa menyalahkan pelanggan; 2) Catat identitas/ID pelanggan serta gejala gangguan (status lampu LOS/PON modem) ke dalam sistem tiket dan berikan nomor tiket; 3) Lakukan pengecekan awal (Tier 1) atau eskalasi cepat ke teknisi lapangan (Tier 2) sesuai SLA; 4) Berikan pembaruan estimasi waktu perbaikan secara berkala; 5) Setelah koneksi normal, konfirmasi kembali ke pelanggan, tutup tiket, dan kirimkan survei singkat kepuasan (CSAT).',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Berikan masing-masing 1 contoh penerapan nyata Ringkas, Rapi, Resik, Rawat, dan Rajin di laboratorium TJKT.',
            'Hitung batas maksimal downtime dalam 1 bulan (720 jam) jika sebuah ISP menjanjikan SLA uptime 99,5%.',
          ],
          praktikum: [
            'Buatlah simulasi formulir tiket gangguan (Troubleshooting Ticket Form) berisi minimal 8 kolom penting dari penerimaan laporan hingga konfirmasi selesai.',
          ],
          eksperimen: [],
        },
      },
    ],
    rangkuman: [
      'Proses bisnis TJKT dimulai dari site survey dan analisis kebutuhan pelanggan (fungsional & non-fungsional) yang dituangkan menjadi desain topologi, jadwal, BoQ, dan RAB.',
      'Strategi implementasi profesional mengutamakan staging di workshop, jadwal cut-over di luar jam sibuk, pelabelan, dokumentasi As-Built Drawing, uji terima (UAT), dan penandatanganan BAST.',
      'Budaya mutu industri dibangun melalui disiplin 5R/5S (Ringkas, Rapi, Resik, Rawat, Rajin) serta siklus perbaikan berkelanjutan PDCA (Plan–Do–Check–Act).',
      'Kepuasan pelanggan purna jual dijaga dengan kontrak SLA (uptime, response time, MTTR), sistem tiket helpdesk yang transparan dan empatik, serta evaluasi survei CSAT/NPS.',
    ],
    ulangan_akhir: {
      pilihan_ganda: [
        {
          nomor: 1,
          pertanyaan: 'Kegiatan mengunjungi langsung lokasi pelanggan untuk mengukur jarak kabel, posisi rak, sumber listrik, dan potensi hambatan dinding sebelum menyusun RAB disebut ....',
          opsi: ['Decommissioning', 'Site survey', 'Overclocking', 'Defragmentasi', 'Phishing test'],
          kunci: 'b',
          pembahasan: 'Site survey adalah inspeksi awal lokasi proyek untuk memastikan desain topologi dan kebutuhan material sesuai kondisi nyata.',
        },
        {
          nomor: 2,
          pertanyaan: 'Dokumen yang memuat daftar rinci jenis, spesifikasi, satuan, dan jumlah seluruh perangkat serta material yang diperlukan dalam proyek instalasi jaringan disebut ....',
          opsi: ['MAC Table', 'Blue Screen Log', 'BIOS Setup', 'BoQ (Bill of Quantities)', 'Loopback Report'],
          kunci: 'd',
          pembahasan: 'BoQ (Bill of Quantities) merinci spesifikasi dan kuantitas material sebagai dasar perhitungan harga pada RAB.',
        },
        {
          nomor: 3,
          pertanyaan: 'Kebutuhan seperti target uptime 99,9%, keamanan pemisahan Wi-Fi tamu, dan batas anggaran proyek termasuk kategori ....',
          opsi: ['kebutuhan non-fungsional', 'kesalahan crimping', 'gangguan EMI', 'alamat broadcast', 'malware jaringan'],
          kunci: 'a',
          pembahasan: 'Kebutuhan non-fungsional mendefinisikan standar kualitas, keandalan, keamanan, anggaran, dan batasan waktu sistem.',
        },
        {
          nomor: 4,
          pertanyaan: 'Tujuan utama melakukan prakonfigurasi dan pengujian perangkat di workshop (staging) sebelum dibawa ke lokasi pelanggan adalah ....',
          opsi: [
            'menambah biaya lembur teknisi lapangan',
            'menghindari pembuatan dokumentasi topologi',
            'mempersingkat waktu downtime di lokasi dan mendeteksi perangkat cacat lebih awal',
            'menghapus kebutuhan uji terima bersama pelanggan',
            'menggantikan fungsi garansi pabrik perangkat',
          ],
          kunci: 'c',
          pembahasan: 'Staging memastikan firmware dan konfigurasi dasar siap serta perangkat normal sebelum cut-over sehingga gangguan di lokasi minimal.',
        },
        {
          nomor: 5,
          pertanyaan: 'Pengujian menyeluruh yang dilakukan bersama perwakilan pelanggan sebelum proyek dinyatakan selesai untuk memverifikasi hasil sesuai kesepakatan disebut ....',
          opsi: ['POST', 'DHCP Offer', 'ARP Request', 'Brute Force', 'UAT (User Acceptance Test)'],
          kunci: 'e',
          pembahasan: 'UAT (User Acceptance Test) adalah tahap uji terima resmi bersama pelanggan sebelum penandatanganan BAST.',
        },
        {
          nomor: 6,
          pertanyaan: 'Dokumentasi gambar topologi, jalur kabel, dan alamat IP yang benar-benar sesuai dengan kondisi akhir terpasang di lapangan adalah ....',
          opsi: ['As-Built Drawing', 'Draft Brosur', 'Iklan Promo', 'Invoice Listrik', 'Kode Beep'],
          kunci: 'a',
          pembahasan: 'As-Built Drawing merekam kondisi aktual hasil instalasi agar mudah dirawat atau dikembangkan di masa depan.',
        },
        {
          nomor: 7,
          pertanyaan: 'Dalam budaya kerja industri 5R, aktivitas menyapu sisa potongan isolasi kabel UTP dan membersihkan debu rak server setelah praktik termasuk prinsip ....',
          opsi: ['Ringkas', 'Rapi', 'Resik', 'Rawat', 'Rajin'],
          kunci: 'c',
          pembahasan: 'Resik (Seiso) berarti menjaga kebersihan area kerja, alat, dan perangkat dari kotoran maupun limbah praktik.',
        },
        {
          nomor: 8,
          pertanyaan: 'Urutan tahapan yang benar dalam siklus manajemen mutu PDCA adalah ....',
          opsi: [
            'Ping – Debug – Connect – Apply',
            'Plan – Do – Check – Act',
            'Prepare – Delete – Copy – Archive',
            'Print – Deliver – Call – Agree',
            'Plan – Delay – Cancel – Avoid',
          ],
          kunci: 'b',
          pembahasan: 'PDCA merupakan singkatan dari Plan (rencanakan), Do (laksanakan), Check (periksa/evaluasi), dan Act (tindak lanjuti/perbaiki).',
        },
        {
          nomor: 9,
          pertanyaan: 'Dokumen kesepakatan resmi antara penyedia layanan (ISP) dan pelanggan yang mencantumkan jaminan persentase uptime, waktu respons, dan batas waktu perbaikan disebut ....',
          opsi: ['DNS', 'URL', 'RAM', 'USB', 'SLA (Service Level Agreement)'],
          kunci: 'e',
          pembahasan: 'SLA menetapkan metrik komitmen kualitas layanan yang disepakati bersama antara penyedia dan pelanggan.',
        },
        {
          nomor: 10,
          pertanyaan: 'Sikap awal paling profesional saat petugas Helpdesk menerima keluhan pelanggan yang emosional karena internet mati adalah ....',
          opsi: [
            'langsung memutus sambungan telepon agar tidak berdebat',
            'menyalahkan pelanggan karena memakai terlalu banyak perangkat',
            'mengabaikan tiket hingga keesokan harinya',
            'mendengarkan dengan empati, meminta maaf, mencatat tiket, dan memberi estimasi penanganan jelas',
            'memberikan kata sandi root router utama kepada pelanggan',
          ],
          kunci: 'd',
          pembahasan: 'Komunikasi empatik, pencatatan tiket terstruktur, dan transparansi estimasi pemulihan adalah inti layanan kepuasan pelanggan.',
        },
      ],
      esai: [
        {
          nomor: 1,
          pertanyaan: 'Jelaskan empat tahapan utama proses bisnis proyek instalasi jaringan komputer dari permintaan pelanggan hingga layanan beroperasi normal!',
          kunci_jawaban:
            '1) Perencanaan & Analisis Kebutuhan (wawancara, site survey, identifikasi kebutuhan fungsional/non-fungsional, desain topologi, BoQ & RAB); 2) Instalasi & Konfigurasi (staging di workshop, penarikan kabel sesuai K3LH, pemasangan & konfigurasi perangkat, pelabelan); 3) Uji Terima & Serah Terima (UAT bersama pelanggan, menyerahkan As-Built Drawing, penandatanganan BAST); 4) Operasional, Pemeliharaan & Kepuasan Pelanggan (monitoring SLA, layanan helpdesk/ticketing, perbaikan berkala, survei CSAT).',
          rubrik_penilaian:
            'Skor 4: Keempat tahap berurutan dan dijelaskan rinci; Skor 3: 4 tahap benar namun singkat; Skor 2: Hanya 2–3 tahap; Skor 1: Tidak sesuai.',
        },
        {
          nomor: 2,
          pertanyaan: 'Mengapa sebuah vendor jaringan perlu membedakan antara BoQ dan RAB, serta menyertakan margin cadangan (buffer) pada kapasitas port dan panjang kabel?',
          kunci_jawaban:
            'BoQ fokus merinci spesifikasi dan jumlah material tanpa harus menonjolkan harga (memudahkan verifikasi teknis), sedangkan RAB mengalikan BoQ dengan harga satuan, ongkos jasa, dan biaya operasional untuk menentukan total anggaran proyek. Margin cadangan (mis. 10–15% kabel & 20–30% port Switch) mencegah kekurangan bahan akibat belokan jalur, pemotongan ulang crimping, serta memberi ruang ekspansi perangkat baru tanpa membeli Switch ulang.',
          rubrik_penilaian:
            'Skor 4: Perbedaan BoQ vs RAB jelas + alasan buffer kabel & port tepat; Skor 3: Salah satu aspek singkat; Skor 2: Kurang tepat; Skor 1: Tidak relevan.',
        },
        {
          nomor: 3,
          pertanyaan: 'Jelaskan lima prinsip budaya kerja 5R (Ringkas, Rapi, Resik, Rawat, Rajin) beserta contoh penerapannya di ruang praktik TJKT!',
          kunci_jawaban:
            'Ringkas: menyingkirkan kabel rusak/alat tidak terpakai dari meja kerja. Rapi: menata tang crimping, LAN tester, dan patch cord pada rak berlabel. Resik: membersihkan potongan jaket kabel dan debu perangkat setelah praktik. Rawat: memasang poster SOP dan jadwal piket agar kondisi 3R pertama terjaga. Rajin: membiasakan seluruh siswa disiplin mematuhi 5R setiap hari tanpa perlu selalu ditegur.',
          rubrik_penilaian:
            'Skor 4: Kelima R benar lengkap dengan contoh lab konkret; Skor 3: 4 R lengkap; Skor 2: Hanya menyebutkan kepanjangan tanpa contoh; Skor 1: Banyak salah.',
        },
        {
          nomor: 4,
          pertanyaan: 'Sebuah ISP korporat menjanjikan SLA uptime 99,5% dalam satu bulan (30 hari = 720 jam). Hitung berapa jam maksimal toleransi downtime dalam sebulan!',
          kunci_jawaban:
            'Persentase toleransi downtime = 100% − 99,5% = 0,5% = 0,005. Batas maksimal downtime = 0,005 × 720 jam = 3,6 jam (3 jam 36 menit) dalam satu bulan.',
          rubrik_penilaian:
            'Skor 4: Rumus, langkah hitung, dan hasil akhir (3,6 jam / 3 jam 36 menit) tepat; Skor 3: Rumus benar, sedikit keliru konversi menit; Skor 2: Hanya hasil tanpa cara; Skor 1: Salah.',
        },
        {
          nomor: 5,
          pertanyaan: 'Jelaskan bagaimana siklus PDCA (Plan–Do–Check–Act) dapat diterapkan oleh tim IT sekolah untuk menekan keluhan Wi-Fi lambat di ruang kelas!',
          kunci_jawaban:
            'Plan: menganalisis lokasi blank spot, jumlah siswa aktif, dan merencanakan penambahan AP/pembatasan bandwidth. Do: memasang AP tambahan dan menerapkan manajemen bandwidth sesuai rencana. Check: mengukur kekuatan sinyal, kecepatan akses, dan mengumpulkan survei kepuasan siswa/guru (CSAT). Act: membakukan konfigurasi yang berhasil sebagai SOP baru atau melakukan penyesuaian kanal jika masih ada interferensi.',
          rubrik_penilaian:
            'Skor 4: Keempat tahap PDCA diterapkan konkret ke studi kasus Wi-Fi; Skor 3: 3 tahap konkret; Skor 2: Hanya definisi umum PDCA; Skor 1: Tidak tepat.',
        },
      ],
      praktik:
        '1. Penyusunan Proposal Mini, BoQ & RAB Jaringan Kafe/Kantor Kecil: Pilih skenario pelanggan nyata (mis. kafe 20 pengunjung + 2 kasir, atau kantor 8 PC). Susun dokumen 1–2 halaman berisi profil kebutuhan (fungsional & non-fungsional), sketsa topologi Star, tabel BoQ (perangkat + material + buffer kabel 15%), serta estimasi RAB sederhana lengkap dengan perkiraan jadwal kerja.\n2. Simulasi Role-Play Helpdesk, Ticketing & Checklist 5R: Secara berpasangan (1 pelanggan, 1 petugas helpdesk/teknisi), simulasikan penanganan 1 laporan gangguan jaringan mulai dari penerimaan telepon empatik, pengisian formulir tiket gangguan sesuai SLA, penyusunan checklist uji terima (UAT), hingga lembar inspeksi budaya mutu 5R.',
      praktik_detail: [
        {
          nomor: 1,
          judul: 'Penyusunan Proposal Mini, BoQ & RAB Jaringan Kafe/Kantor Kecil',
          instruksi:
            'Pilih skenario pelanggan nyata (mis. kafe 20 pengunjung + 2 kasir, atau kantor 8 PC). Susun dokumen 1–2 halaman berisi profil kebutuhan (fungsional & non-fungsional), sketsa topologi Star, tabel BoQ (perangkat + material + buffer kabel 15%), serta estimasi RAB sederhana lengkap dengan perkiraan jadwal kerja.',
          panduan_kerja:
            '1) Tentukan skenario pelanggan dan daftar kebutuhannya; 2) Gambar topologi jaringan sederhana; 3) Susun tabel BoQ (No, Nama Barang, Spesifikasi, Qty, Satuan); 4) Tambahkan kolom estimasi harga satuan & subtotal pada RAB termasuk jasa instalasi; 5) Tulis jadwal pengerjaan (survei, staging, instalasi, UAT/BAST).',
          rubrik_penilaian:
            'Kelengkapan Analisis Kebutuhan (25%), Kesesuaian Topologi & Spesifikasi BoQ (30%), Ketepatan Perhitungan RAB + Buffer (25%), Kerapian & Profesionalitas Proposal (20%).',
        },
        {
          nomor: 2,
          judul: 'Simulasi Role-Play Helpdesk, Ticketing & Checklist 5R',
          instruksi:
            'Secara berpasangan (1 pelanggan, 1 petugas helpdesk/teknisi), simulasikan penanganan 1 laporan gangguan jaringan mulai dari penerimaan telepon empatik, pengisian formulir tiket gangguan sesuai SLA, penyusunan checklist uji terima (UAT), hingga lembar inspeksi budaya mutu 5R.',
          panduan_kerja:
            '1) Siapkan skenario gangguan (mis. lampu modem berkedip LOS merah atau Wi-Fi kasir putus); 2) Praktikkan dialog 3–5 menit dengan etika layanan prima; 3) Isi lengkap formulir tiket (ID tiket, waktu lapor, gejala, prioritas SLA, solusi, waktu selesai); 4) Lengkapi 5 poin checklist 5R pasca-kunjungan teknisi.',
          rubrik_penilaian:
            'Etika Komunikasi & Empati Helpdesk (30%), Kelengkapan Data Tiket & Eskalasi SLA (30%), Akurasi Checklist UAT & 5R (25%), Kerja Sama Tim & Ketepatan Waktu (15%).',
        },
      ],
    },
    visual_assets: [
      {
        id: 'vis-bisnis-tjkt-hero',
        placement: 'hero',
        target_sub_kode: 'hero',
        type: 'SVG',
        judul: 'Alur Proses Bisnis TJKT & Siklus PDCA',
        caption: 'Empat fase layanan proyek TJKT dari analisis kebutuhan pelanggan, instalasi, uji terima UAT/BAST, hingga pemeliharaan berbasis SLA.',
        svg_code: SVG_BISNIS_TJKT_HERO,
        token_cost: 0,
        consistency_note: 'Selaras dengan Sub-bab A, B, dan C Bab 7 Dasar-Dasar TJKT (Fase E).',
      },
      {
        id: 'vis-bisnis-boq-table',
        placement: 'inline',
        target_sub_kode: 'A',
        type: 'MOCKUP_HTML',
        judul: 'Contoh Ringkas Dokumen BoQ Proyek LAN Kantor Kecil (8 PC)',
        caption: 'Ilustrasi struktur kolom standar Bill of Quantities lengkap dengan spesifikasi dan cadangan (buffer).',
        mockup_html:
          '<table style="width:100%;border-collapse:collapse;font-size:12.5px;line-height:1.5;color:#0f172a;background:#ffffff;border:1px solid #cbd5e1;"><thead><tr style="background:#0f172a;color:#f8fafc;"><th style="padding:7px 10px;border:1px solid #334155;text-align:center;">No</th><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Item / Perangkat</th><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Spesifikasi Ringkas</th><th style="padding:7px 10px;border:1px solid #334155;text-align:center;">Qty</th><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Satuan / Catatan</th></tr></thead><tbody><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">1</td><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>Router Gateway</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">5-port Gigabit, NAT, Firewall</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">1</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Unit</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">2</td><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>Switch Layer 2</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">16-port Gigabit (cadangan ekspansi)</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">1</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Unit</td></tr><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">3</td><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>Access Point Wi-Fi</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Dual-Band 2,4/5 GHz, WPA3, PoE</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">1</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Unit</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">4</td><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>Kabel UTP Cat6</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Pure Copper 23 AWG (incl. slack 15%)</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">140</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Meter</td></tr><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">5</td><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>Konektor RJ-45 &amp; Label</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Cat6 + plug boot + stiker port</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">30</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Pcs (incl. cadangan)</td></tr></tbody></table>',
        token_cost: 0,
        consistency_note: 'Mendukung uraian site survey, BoQ, dan RAB pada Sub-bab A.',
      },
      {
        id: 'vis-bisnis-sla-table',
        placement: 'inline',
        target_sub_kode: 'C',
        type: 'MOCKUP_HTML',
        judul: 'Konversi Tingkat Uptime SLA & Batas Maksimal Downtime',
        caption: 'Acuan umum perjanjian tingkat layanan (SLA) dalam industri ISP dan pusat data.',
        mockup_html:
          '<table style="width:100%;border-collapse:collapse;font-size:12.5px;line-height:1.5;color:#0f172a;background:#ffffff;border:1px solid #cbd5e1;"><thead><tr style="background:#0f172a;color:#f8fafc;"><th style="padding:7px 10px;border:1px solid #334155;text-align:center;">Target Uptime SLA</th><th style="padding:7px 10px;border:1px solid #334155;text-align:center;">Downtime / Bulan (30 hr)</th><th style="padding:7px 10px;border:1px solid #334155;text-align:center;">Downtime / Tahun</th><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Kelas Layanan Umum</th></tr></thead><tbody><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">99,0%</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">7 jam 12 menit</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">3,65 hari</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Broadband standar / UKM</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">99,5%</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">3 jam 36 menit</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">1,83 hari</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Dedicated kantor / sekolah</td></tr><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">99,9%</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">43 menit 12 detik</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">8,76 jam</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Korporat / cloud bisnis</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">99,99%</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">4 menit 19 detik</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">52,6 menit</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Data Centre / perbankan</td></tr></tbody></table>',
        token_cost: 0,
        consistency_note: 'Mendukung pembahasan SLA dan contoh soal perhitungan pada Sub-bab C.',
      },
    ],
    catatan_audit_ai: [],
  },
  {
    id: 'bab-8-perkembangan-teknologi-tjkt-x-tjkt',
    blogger_post_id: '',
    blogger_url: '',
    status: 'draft',
    updated_at: '2026-04-23T08:00:00.000Z',
    meta: {
      nomor_bab: 'Bab 8',
      judul_bab: 'Perkembangan Teknologi TJKT: 5G, IPv6, IoT, Data Centre & Keamanan',
      mapel: 'Dasar-Dasar TJKT (Kelas X)',
      kd_pengetahuan:
        'CP Fase E (Perkembangan Teknologi): Memahami perkembangan teknologi pada perangkat TJKT termasuk 5G, Microwave Link, IPv6, serat optik terkini, IoT, smart device/home/city, cloud computing, data centre, serta isu keamanan informasi.',
      kd_keterampilan:
        'CP Fase E (Perkembangan Teknologi): Menganalisis penerapan teknologi TJKT terkini untuk memecahkan permasalahan nyata di sekolah/masyarakat beserta risiko keamanan informasinya.',
      labels: ['Dasar TJKT', 'Fase E', 'Kelas X', '5G', 'IPv6', 'IoT', 'Data Centre', 'Smart City'],
      seo_description:
        'Modul TJKT Fase E Kelas X Bab 8: teknologi 5G, Microwave Link, IPv6, serat optik FTTH/XGS-PON, IoT, smart home/city, data centre Tier I–IV & UU PDP.',
    },
    pendahuluan: {
      teks_pengantar:
        'Industri jaringan komputer dan telekomunikasi berkembang sangat pesat. Dari telepon seluler 2G yang hanya bisa mengirim SMS, kini masyarakat memasuki era 5G berlatensi milidetik, internet rumah berbasis serat optik multi-gigabit, miliaran perangkat Internet of Things (IoT) pada smart home dan smart city, hingga mega data centre penopang komputasi awan dan kecerdasan artifisial. Bab ini memberikan wawasan menyeluruh tentang teknologi TJKT mutakhir sekaligus isu keamanan informasi dan privasi data yang menyertainya.',
      pertanyaan_pemantik:
        'Mengapa teknologi kendaraan otonom dan operasi medis jarak jauh membutuhkan jaringan 5G berlatensi sangat rendah (URLLC) dan tidak cukup mengandalkan jaringan 3G atau 4G biasa?',
    },
    sub_bab: [
      {
        kode_sub: 'A',
        judul_sub: 'Jaringan 5G, Microwave Link, IPv6 & Serat Optik Terkini',
        uraian_html:
          '<p>Evolusi jaringan seluler melaju dari <strong>1G</strong> (suara analog), <strong>2G</strong> (GSM/SMS), <strong>3G</strong> (internet mobile), <strong>4G LTE</strong> (broadband <em>all-IP</em> &amp; video HD), menuju <strong>5G</strong>. Teknologi 5G dirancang dengan tiga pilar utama: <strong>eMBB</strong> (<em>Enhanced Mobile Broadband</em>, kecepatan puncak hingga multi-Gbps), <strong>URLLC</strong> (<em>Ultra-Reliable Low-Latency Communications</em>, latensi hingga ~1 ms untuk robotika industri &amp; telemedisin), dan <strong>mMTC</strong> (<em>Massive Machine-Type Communications</em>, mampu menampung hingga ±1 juta perangkat sensor IoT per km²). Untuk menghubungkan menara BTS di wilayah yang sulit ditarik kabel (seperti pegunungan atau antarpulau), operator memanfaatkan <strong>Microwave Link</strong>—transmisi gelombang mikro <em>point-to-point</em> frekuensi tinggi yang menuntut lintasan pandang bebas hambatan (<strong>Line of Sight / LoS</strong>).</p><p>Pada sisi pengalamatan dan jaringan kabel modern, keterbatasan 4,29 miliar alamat IPv4 dijawab oleh <strong>IPv6</strong> sepanjang <strong>128 bit</strong> yang ditulis dalam 8 blok heksadesimal dipisahkan titik dua (contoh: <code>2001:0db8:85a3::8a2e:0370:7334</code>), menyediakan sekitar <strong>3,4 × 10³⁸ alamat</strong> unik serta fitur <em>auto-configuration</em> (SLAAC) dan dukungan enkripsi IPsec bawaan. Sementara di media kabel, <strong>serat optik terkini</strong> berbasis <strong>PON (<em>Passive Optical Network</em>)</strong> seperti <strong>FTTH GPON</strong> (2,5 Gbps downstream / 1,25 Gbps upstream) dan <strong>XGS-PON</strong> (10 Gbps simetris) memungkinkan satu helai fiber melayani puluhan rumah memakai <em>splitter</em> pasif tanpa listrik di tiang jalan.</p>',
        info_tik:
          'Penulisan alamat IPv6 dapat dipersingkat dengan dua aturan: (1) hapus angka nol di awal tiap blok (0db8 → db8), dan (2) ganti satu rangkaian blok nol berturut-turut dengan tanda titik dua ganda "::" (hanya boleh dipakai satu kali dalam satu alamat).',
        arti_kata: [
          {
            istilah: 'URLLC (5G)',
            definisi: 'Ultra-Reliable Low-Latency Communications, fitur 5G dengan keandalan sangat tinggi dan jeda (latensi) ultra-rendah (~1 ms).',
          },
          {
            istilah: 'IPv6',
            definisi: 'Protokol pengalamatan internet generasi penerus IPv4 sepanjang 128-bit berbasis heksadesimal untuk mengatasi kelangkaan alamat IP.',
          },
          {
            istilah: 'FTTH / GPON',
            definisi: 'Fiber To The Home berbasis Gigabit Passive Optical Network, arsitektur pengiriman internet serat optik langsung ke rumah/sekolah menggunakan splitter pasif.',
          },
        ],
        contoh_soal: {
          soal: 'Sebuah daerah kepulauan perlu menyambungkan BTS baru di pulau kecil berjarak 12 km dari menara induk di daratan utama tanpa biaya kabel laut yang mahal. Teknologi backhaul apa yang tepat dan syarat fisik utamanya?',
          penyelesaian:
            'Teknologi backhaul yang paling tepat adalah Microwave Link point-to-point. Syarat fisik utamanya adalah terpenuhinya lintasan Line of Sight (LoS) serta zona Fresnel yang bebas hambatan (bukit, gedung tinggi, pepohonan lebat) antara kedua antena parabola pada ketinggian menara yang diperhitungkan, termasuk antisipasi redaman hujan (rain fade).',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Sebutkan tiga pilar keunggulan 5G (eMBB, URLLC, mMTC) beserta masing-masing 1 contoh penerapannya.',
            'Sederhanakan alamat IPv6 berikut: 2001:0db8:0000:0000:0000:00ff:0042:8329.',
          ],
          praktikum: [
            'Amati kotak ODP (Optical Distribution Point) fiber optik di sekitar sekolah/rumah Anda, lalu gambarkan alur singkat dari OLT ISP → ODC → ODP → ONT di dalam ruangan.',
          ],
          eksperimen: [],
        },
      },
      {
        kode_sub: 'B',
        judul_sub: 'Internet of Things (IoT), Smart Device, Smart Home & Smart City',
        uraian_html:
          '<p><strong>Internet of Things (IoT)</strong> adalah ekosistem perangkat fisik sehari-hari yang ditanami <strong>sensor, aktuator, mikrokontroler/prosesor</strong> (seperti ESP32, Arduino, Raspberry Pi), dan modul konektivitas jaringan (Wi-Fi, Bluetooth, Zigbee, LoRaWAN, atau seluler 4G/5G/NB-IoT) sehingga mampu mengumpulkan, mengirim, dan menindaklanjuti data secara otomatis melalui internet menggunakan protokol ringan seperti <strong>MQTT</strong> atau HTTP/REST.</p><p>Penerapan IoT berkembang dalam tiga skala utama: (1) <strong>Smart Device</strong> (perangkat pintar individual seperti <em>smartwatch</em> pemantau detak jantung, CCTV Wi-Fi, dan mesin absensi RFID/biometrik); (2) <strong>Smart Home / Smart Classroom</strong> (otomasi lampu, AC, kunci pintu pintar, dan penyiram tanaman otomatis berbasis jadwal, sensor gerak PIR, atau perintah suara untuk menghemat energi); serta (3) <strong>Smart City</strong> (integrasi IoT berskala kota meliputi lampu jalan pintar hemat daya, manajemen lalu lintas CCTV adaptif/ETLE, sensor kualitas udara &amp; peringatan dini banjir, serta layanan publik digital terpadu).</p>',
        info_tik:
          'Protokol MQTT (Message Queuing Telemetry Transport) menjadi favorit di dunia IoT karena memakai pola Publish–Subscribe yang sangat hemat bandwidth dan daya baterai—cocok untuk sensor ESP32 di lahan pertanian pintar (smart farming).',
        arti_kata: [
          {
            istilah: 'IoT (Internet of Things)',
            definisi: 'Konsep interkoneksi benda fisik berbasis sensor dan perangkat lunak ke internet untuk pemantauan serta kendali otomatis.',
          },
          {
            istilah: 'Sensor & Aktuator',
            definisi: 'Sensor membaca besaran fisik lingkungan (suhu, cahaya, gerak), sedangkan aktuator menjalankan aksi fisik (relay lampu, motor servo, pompa air).',
          },
          {
            istilah: 'MQTT',
            definisi: 'Protokol komunikasi ringan berbasis publish–subscribe yang banyak dipakai untuk pertukaran data antarperangkat IoT.',
          },
        ],
        contoh_soal: {
          soal: 'Rancanglah alur kerja sederhana (Input Sensor → Proses → Konektivitas → Output Aktuator) untuk sistem Smart Classroom penyala AC & lampu otomatis di lab TJKT!',
          penyelesaian:
            'Input Sensor: Sensor gerak PIR mendeteksi kehadiran siswa dan sensor suhu DHT22 membaca suhu ruang (mis. >27 °C). Proses: Mikrokontroler ESP32 mengevaluasi logika ("ada orang DAN suhu >27 °C"). Konektivitas: ESP32 mengirim status ke dashboard cloud/HP guru lewat Wi-Fi/MQTT. Output Aktuator: Modul relay menyalakan lampu dan pemancar IR menghidupkan AC; jika ruangan kosong >15 menit, keduanya dimatikan otomatis.',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Bedakan contoh penerapan Smart Device, Smart Home, dan Smart City.',
            'Mengapa perangkat IoT pertanian jarak jauh sering memilih LoRaWAN dibandingkan Wi-Fi biasa?',
          ],
          praktikum: [
            'Buatlah sketsa diagram blok 1 ide proyek Smart School / Smart Lab sederhana di SMK Anda menggunakan sensor, ESP32, jaringan, dan dashboard pemantau.',
          ],
          eksperimen: [],
        },
      },
      {
        kode_sub: 'C',
        judul_sub: 'Data Centre, Cloud Modern & Isu Keamanan Informasi Terkini',
        uraian_html:
          '<p>Di balik layanan 5G, IoT, perbankan digital, dan aplikasi AI terdapat <strong>Data Centre (Pusat Data)</strong>—fasilitas fisik khusus berisi ratusan hingga puluhan ribu rak server, sistem penyimpanan, dan perangkat jaringan inti. Agar beroperasi non-stop, data centre dirancang memakai standar <strong>Uptime Institute (Tier I sampai Tier IV)</strong>: <strong>Tier I</strong> (dasar, tanpa redundansi, uptime ~99,671%), <strong>Tier II</strong> (komponen daya/pendingin redundan, ~99,741%), <strong>Tier III</strong> (<em>concurrently maintainable</em>—bisa perawatan tanpa mematikan layanan, ~99,982%), dan <strong>Tier IV</strong> (<em>fault tolerant</em>—jalur aktif ganda tahan gangguan tunggal, ~99,995%). Tren terkininya adalah <strong>Green Data Centre</strong> (hemat energi, rendah nilai <em>PUE / Power Usage Effectiveness</em>) dan <strong>Edge Computing</strong> (mengolah data dekat sumber IoT untuk menekan latensi).</p><p>Semakin luas konektivitas, semakin kompleks pula <strong>isu keamanan informasi terkini</strong>: (1) <strong>Keamanan perangkat IoT</strong> (banyak CCTV/lampu pintar masih memakai <em>password default</em> sehingga mudah dibajak menjadi <em>botnet</em> DDoS); (2) <strong>Kebocoran data pribadi</strong> yang kini diatur tegas di Indonesia oleh <strong>UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP)</strong>; (3) <strong>Serangan berbasis AI</strong> seperti <em>phishing</em> otomatis yang sangat meyakinkan dan <em>deepfake</em> suara/video; serta (4) <strong>Arsitektur Zero Trust</strong> (<em>"Never trust, always verify"</em>) yang memverifikasi setiap pengguna dan perangkat meski sudah berada di dalam jaringan lokal.</p>',
        info_tik:
          'PUE (Power Usage Effectiveness) mengukur efisiensi energi Data Centre dengan rumus: Total Daya Fasilitas ÷ Daya Perangkat IT. Semakin mendekati angka 1,0, semakin hijau dan efisien pusat data tersebut (rata-rata modern ~1,2–1,5).',
        arti_kata: [
          {
            istilah: 'Data Centre',
            definisi: 'Fasilitas gedung/ruang terpusat berkeamanan tinggi dengan daya, pendingin presisi, dan jaringan redundan untuk menampung server dan data.',
          },
          {
            istilah: 'Edge Computing',
            definisi: 'Pemrosesan data yang dilakukan lebih dekat ke perangkat/sensor sumber (tepi jaringan) alih-alih mengirim semuanya ke cloud pusat.',
          },
          {
            istilah: 'Zero Trust',
            definisi: 'Model keamanan modern berprinsip "jangan pernah percaya otomatis, selalu verifikasi" pada setiap permintaan akses baik dari dalam maupun luar LAN.',
          },
        ],
        contoh_soal: {
          soal: 'Mengapa ratusan ribu CCTV pintar rumahan sering menjadi target peretas untuk melancarkan serangan DDoS berskala besar, dan bagaimana cara sederhana pemilik mencegahnya?',
          penyelesaian:
            'Banyak perangkat IoT/CCTV dibiarkan memakai username/password bawaan pabrik (mis. admin/admin), jarang diperbarui firmware-nya, dan terbuka langsung ke internet sehingga mudah diambil alih menjadi pasukan botnet. Pencegahannya: segera ganti password default dengan sandi kuat, lakukan update firmware rutin, tempatkan perangkat IoT pada SSID/VLAN terpisah dari jaringan utama, dan matikan port forwarding yang tidak perlu.',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Jelaskan perbedaan utama Data Centre Tier III dan Tier IV menurut Uptime Institute.',
            'Apa inti prinsip Zero Trust dan mengapa relevan pada era kerja jarak jauh serta cloud?',
          ],
          praktikum: [
            'Diskusikan dalam kelompok 1 kasus nyata kebocoran data pribadi di Indonesia, analisis dampaknya berdasarkan UU PDP, dan rumuskan 3 pelajaran teknis bagi admin TJKT.',
          ],
          eksperimen: [],
        },
      },
    ],
    rangkuman: [
      'Jaringan 5G bertumpu pada tiga pilar (eMBB, URLLC, mMTC), Microwave Link menyediakan backhaul LoS untuk area sulit kabel, IPv6 (128-bit) mengatasi kelangkaan IPv4, dan FTTH GPON/XGS-PON menghadirkan internet optik multi-gigabit.',
      'Internet of Things (IoT) memadukan sensor, mikrokontroler, konektivitas, dan aktuator (sering memakai MQTT) pada skala Smart Device, Smart Home, hingga Smart City.',
      'Data Centre modern diklasifikasikan ke dalam Tier I–IV (Uptime Institute) berdasarkan tingkat redundansi dan ketersediaan, serta terus berkembang menuju Green Data Centre dan Edge Computing.',
      'Isu keamanan informasi modern mencakup kerentanan IoT/botnet, serangan AI/deepfake, kepatuhan UU PDP (No. 27 Tahun 2022), dan penerapan arsitektur Zero Trust.',
    ],
    ulangan_akhir: {
      pilihan_ganda: [
        {
          nomor: 1,
          pertanyaan: 'Pilar teknologi 5G yang dirancang khusus untuk menghadirkan latensi sangat rendah (~1 ms) dan keandalan ultra-tinggi bagi operasi medis jarak jauh atau kendaraan otonom adalah ....',
          opsi: ['URLLC', 'GPRS', 'Dial-Up', 'WEP', 'POP3'],
          kunci: 'a',
          pembahasan: 'URLLC (Ultra-Reliable Low-Latency Communications) melayani aplikasi kritis yang memerlukan respons nyaris seketika (~1 ms).',
        },
        {
          nomor: 2,
          pertanyaan: 'Syarat fisik terpenting agar komunikasi point-to-point pada Microwave Link antarmenara BTS berjalan optimal adalah ....',
          opsi: [
            'kedua menara dihubungkan kabel UTP Cat5e sepanjang 10 km',
            'menggunakan konektor RJ-11 telepon rumah',
            'terpenuhinya lintasan bebas hambatan (Line of Sight / LoS)',
            'antena dipasang di dalam ruang bawah tanah tertutup beton',
            'beroperasi tanpa daya listrik sama sekali',
          ],
          kunci: 'c',
          pembahasan: 'Gelombang mikro frekuensi tinggi merambat lurus sehingga membutuhkan Line of Sight (LoS) dan zona Fresnel bebas halangan.',
        },
        {
          nomor: 3,
          pertanyaan: 'Panjang alamat IPv6 dan sistem bilangan yang digunakan dalam penulisannya adalah ....',
          opsi: [
            '32 bit — desimal',
            '64 bit — oktal',
            '48 bit — biner saja',
            '256 bit — romawi',
            '128 bit — heksadesimal',
          ],
          kunci: 'e',
          pembahasan: 'IPv6 memiliki panjang 128 bit yang ditulis dalam 8 blok heksadesimal (0–9, a–f) dipisahkan tanda titik dua (:).',
        },
        {
          nomor: 4,
          pertanyaan: 'Penulisan ringkas yang valid untuk alamat IPv6 2001:0db8:0000:0000:0000:0000:0000:0001 adalah ....',
          opsi: ['2001:db8::1', '2001::db8::1', '201:db8:1', '192.168.0.1', '2001:db8:0:1'],
          kunci: 'a',
          pembahasan: 'Nol di awal blok dihapus (0db8 → db8, 0001 → 1) dan satu deretan blok nol berturut-turut disingkat menjadi "::".',
        },
        {
          nomor: 5,
          pertanyaan: 'Teknologi akses serat optik pasif yang menghantarkan internet kecepatan gigabit langsung hingga ke rumah pelanggan disebut ....',
          opsi: ['Bluetooth PAN', 'FTTH / GPON', 'Coaxial 10BASE2', 'Infrared IrDA', 'Hub Ethernet'],
          kunci: 'b',
          pembahasan: 'FTTH (Fiber To The Home) umumnya memakai teknologi GPON atau XGS-PON dengan optical splitter pasif.',
        },
        {
          nomor: 6,
          pertanyaan: 'Dalam sistem penyiram tanaman pintar berbasis IoT, pompa air yang menyala saat tanah kering berperan sebagai ....',
          opsi: ['sensor suhu', 'protocol DNS', 'kabel crossover', 'aktuator', 'subnet mask'],
          kunci: 'd',
          pembahasan: 'Aktuator adalah komponen keluaran yang melakukan tindakan fisik (menyalakan pompa, membuka katup, menggerakkan motor).',
        },
        {
          nomor: 7,
          pertanyaan: 'Protokol komunikasi ringan berbasis publish–subscribe yang sangat populer untuk pertukaran data antarperangkat IoT hemat baterai adalah ....',
          opsi: ['Telnet', 'FTP', 'MQTT', 'POP3', 'BIOS'],
          kunci: 'c',
          pembahasan: 'MQTT dirancang dengan overhead header sangat kecil sehingga hemat bandwidth dan daya untuk sensor IoT.',
        },
        {
          nomor: 8,
          pertanyaan: 'Tingkatan Data Centre tertinggi menurut Uptime Institute yang memiliki sifat fault tolerant (jalur daya & pendingin aktif ganda, uptime ~99,995%) adalah ....',
          opsi: ['Tier I', 'Tier II', 'Tier 0', 'Tier Alfa', 'Tier IV'],
          kunci: 'e',
          pembahasan: 'Tier IV adalah klasifikasi tertinggi Uptime Institute dengan toleransi gangguan tunggal tanpa menghentikan operasi server.',
        },
        {
          nomor: 9,
          pertanyaan: 'Undang-Undang di Indonesia yang mengatur secara khusus tentang Pelindungan Data Pribadi di era digital adalah ....',
          opsi: [
            'UU No. 1 Tahun 1970',
            'UU No. 27 Tahun 2022',
            'UU No. 23 Tahun 1992',
            'Permendiknas No. 24 Tahun 2007',
            'IEEE 802.3u',
          ],
          kunci: 'b',
          pembahasan: 'UU No. 27 Tahun 2022 (UU PDP) menjadi payung hukum utama pelindungan data pribadi warga negara Indonesia.',
        },
        {
          nomor: 10,
          pertanyaan: 'Prinsip utama dari arsitektur keamanan siber modern Zero Trust adalah ....',
          opsi: [
            'mempercayai semua perangkat otomatis selama berada di dalam Wi-Fi kantor',
            'menonaktifkan kata sandi untuk mempercepat akses',
            'mengizinkan seluruh port firewall terbuka',
            'tidak pernah percaya secara otomatis dan selalu memverifikasi setiap akses',
            'menyimpan seluruh password di papan pengumuman ruang server',
          ],
          kunci: 'd',
          pembahasan: 'Zero Trust menerapkan prinsip "Never trust, always verify" untuk setiap pengguna, perangkat, dan aplikasi.',
        },
      ],
      esai: [
        {
          nomor: 1,
          pertanyaan: 'Jelaskan tiga pilar utama teknologi 5G (eMBB, URLLC, dan mMTC) beserta contoh manfaat nyatanya di masyarakat atau industri!',
          kunci_jawaban:
            '1) eMBB (Enhanced Mobile Broadband): kecepatan transfer sangat tinggi (multi-Gbps) untuk streaming 4K/8K, AR/VR, dan unduh data besar; 2) URLLC (Ultra-Reliable Low-Latency Communications): latensi ultra-rendah (~1 ms) & keandalan tinggi untuk kendaraan otonom, otomasi pabrik presisi, dan telemedisin; 3) mMTC (Massive Machine-Type Communications): konektivitas masif hingga jutaan sensor/km² untuk ekosistem IoT Smart City dan Smart Farming.',
          rubrik_penilaian:
            'Skor 4: Ketiga pilar tepat + masing-masing contoh nyata relevan; Skor 3: 3 pilar tepat, 1 contoh singkat; Skor 2: Hanya 2 pilar; Skor 1: Tidak tepat.',
        },
        {
          nomor: 2,
          pertanyaan: 'Mengapa dunia internet harus mulai bermigrasi dari IPv4 ke IPv6? Sebutkan minimal tiga keunggulan teknis IPv6!',
          kunci_jawaban:
            'Karena ruang alamat IPv4 (32-bit, ±4,29 miliar) sudah habis di tengah ledakan smartphone, cloud, dan IoT. Keunggulan IPv6: (1) Ruang alamat sangat luas (128-bit, ~3,4 × 10³⁸ alamat) sehingga tidak bergantung penuh pada NAT; (2) Mendukung konfigurasi otomatis alamat tanpa DHCP (SLAAC); (3) Format header lebih sederhana untuk efisiensi routing serta dukungan keamanan IPsec bawaan.',
          rubrik_penilaian:
            'Skor 4: Alasan migrasi tepat + 3 keunggulan teknis benar; Skor 3: Alasan + 2 keunggulan; Skor 2: Hanya menyebut lebih panjang; Skor 1: Tidak tepat.',
        },
        {
          nomor: 3,
          pertanyaan: 'Uraikan komponen utama pembentuk sebuah sistem Internet of Things (IoT) dan berikan contoh penerapannya untuk mewujudkan Smart Home hemat listrik!',
          kunci_jawaban:
            'Komponen utama IoT: Sensor (membaca lingkungan), Mikrokontroler/Prosesor (pengolah data, mis. ESP32), Konektivitas jaringan (Wi-Fi/MQTT), Platform Cloud/Aplikasi (monitoring & kontrol), dan Aktuator (eksekusi fisik). Contoh Smart Home: sensor cahaya LDR dan sensor gerak PIR mengatur relay lampu teras/kamar agar otomatis menyala saat gelap/ada orang dan padam saat siang/kosong, serta dipantau lewat ponsel.',
          rubrik_penilaian:
            'Skor 4: Minimal 4–5 komponen lengkap + contoh Smart Home logis; Skor 3: 3 komponen + contoh; Skor 2: Terlalu umum; Skor 1: Tidak relevan.',
        },
        {
          nomor: 4,
          pertanyaan: 'Jelaskan perbedaan konsep Cloud Computing terpusat dengan Edge Computing, lalu sebutkan kapan Edge Computing lebih dibutuhkan!',
          kunci_jawaban:
            'Pada Cloud Computing terpusat, seluruh data dikirim melalui internet ke Data Centre pusat untuk diproses. Pada Edge Computing, pemrosesan dilakukan dekat dengan sumber data (mis. gateway lokal di pabrik atau kamera pintar) sehingga hanya ringkasan data penting yang dikirim ke cloud. Edge Computing sangat dibutuhkan saat aplikasi menuntut latensi ultra-rendah, koneksi internet terbatas, atau volume data mentah sangat besar (mis. deteksi cacat produk real-time dan kendaraan otonom).',
          rubrik_penilaian:
            'Skor 4: Perbedaan akurat + contoh skenario tepat; Skor 3: Perbedaan tepat, contoh singkat; Skor 2: Kurang jelas; Skor 1: Tidak sesuai.',
        },
        {
          nomor: 5,
          pertanyaan: 'Sebutkan tiga isu keamanan informasi paling menonjol pada era IoT & Cloud serta langkah mitigasi dasar yang dapat dilakukan pengguna maupun sekolah!',
          kunci_jawaban:
            '1) Perangkat IoT rentan dibajak jadi botnet (mitigasi: ganti password default, update firmware, pisahkan VLAN IoT); 2) Kebocoran data pribadi di cloud/aplikasi (mitigasi: aktifkan 2FA, enkripsi data, patuhi prinsip minimasi data UU PDP); 3) Serangan phishing/deepfake berbasis AI (mitigasi: literasi digital warga sekolah, verifikasi ulang kanal resmi sebelum mengirim OTP/dana, gunakan Zero Trust).',
          rubrik_penilaian:
            'Skor 4: 3 isu terkini + mitigasi konkret untuk masing-masing; Skor 3: 3 isu, 2 mitigasi; Skor 2: Hanya 2 isu tanpa mitigasi; Skor 1: Tidak tepat.',
        },
      ],
      praktik:
        '1. Poster/Infografik Konsep Smart School Berbasis IoT & 5G/FTTH: Buatlah rancangan visual 1 halaman untuk 1 solusi pintar di lingkungan SMK Anda (mis. Smart Lab, Smart Parking, atau Smart Garden). Cantumkan masalah yang diselesaikan, diagram blok (sensor, kontroler, jaringan, aktuator, dashboard), serta minimal 2 langkah pengamanan datanya.\n2. Studi Kasus Analisis Tren Teknologi & UU PDP: Pilih 1 artikel berita teknologi terkini (peluncuran 5G/XGS-PON, pembangunan Data Centre di Indonesia, atau insiden kebocoran data). Buat ringkasan analisis terstruktur: teknologi yang terlibat, manfaat bisnis/sosial, potensi risiko keamanan informasi, dan rekomendasi penerapan prinsip Zero Trust / UU PDP.',
      praktik_detail: [
        {
          nomor: 1,
          judul: 'Rancangan Konsep Smart School Berbasis IoT & 5G/FTTH',
          instruksi:
            'Buatlah rancangan visual 1 halaman untuk 1 solusi pintar di lingkungan SMK Anda (mis. Smart Lab, Smart Parking, atau Smart Garden). Cantumkan masalah yang diselesaikan, diagram blok (sensor, kontroler, jaringan, aktuator, dashboard), serta minimal 2 langkah pengamanan datanya.',
          panduan_kerja:
            '1) Identifikasi 1 masalah nyata di sekolah (boros listrik, antrean absen, penyiraman tanaman); 2) Pilih sensor, mikrokontroler (ESP32), protokol (Wi-Fi/MQTT), dan aktuator; 3) Gambar alur kerja sistem secara rapi; 4) Tambahkan 2–3 kontrol keamanan IoT (password unik, VLAN khusus, TLS).',
          rubrik_penilaian:
            'Relevansi Masalah & Solusi (25%), Kelengkapan Diagram Blok IoT (30%), Akurasi Aspek Keamanan & Jaringan (25%), Kreativitas & Keterbacaan Visual (20%).',
        },
        {
          nomor: 2,
          judul: 'Studi Kasus Analisis Tren Teknologi & UU PDP',
          instruksi:
            'Pilih 1 artikel berita teknologi terkini (peluncuran 5G/XGS-PON, pembangunan Data Centre di Indonesia, atau insiden kebocoran data). Buat ringkasan analisis terstruktur: teknologi yang terlibat, manfaat bisnis/sosial, potensi risiko keamanan informasi, dan rekomendasi penerapan prinsip Zero Trust / UU PDP.',
          panduan_kerja:
            '1) Cari 1 sumber berita kredibel dan cantumkan tautan/tanggalnya; 2) Identifikasi elemen TJKT terkait (5G/optik/cloud/data centre/IoT); 3) Analisis dampak positif dan risiko keamanannya; 4) Tuliskan 3 rekomendasi teknis dan kebijakan bagi organisasi.',
          rubrik_penilaian:
            'Kredibilitas & Ketepatan Ringkasan Kasus (25%), Kedalaman Analisis Teknis TJKT (30%), Ketajaman Evaluasi Risiko & UU PDP (30%), Struktur Bahasa & Sitasi (15%).',
        },
      ],
    },
    visual_assets: [
      {
        id: 'vis-tren-tjkt-hero',
        placement: 'hero',
        target_sub_kode: 'hero',
        type: 'SVG',
        judul: 'Ekosistem Teknologi TJKT Modern & Transformasi Digital',
        caption: 'Peta konektivitas 5G, Microwave Link, IPv6, serat optik FTTH, IoT, Data Centre, dan isu keamanan informasi.',
        svg_code: SVG_TREN_TJKT_HERO,
        token_cost: 0,
        consistency_note: 'Selaras dengan Sub-bab A, B, dan C Bab 8 Dasar-Dasar TJKT (Fase E).',
      },
      {
        id: 'vis-tren-5g-table',
        placement: 'inline',
        target_sub_kode: 'A',
        type: 'MOCKUP_HTML',
        judul: 'Perbandingan Ringkas Evolusi Jaringan Seluler (2G hingga 5G)',
        caption: 'Perubahan kecepatan, latensi, dan layanan utama dari generasi ke generasi jaringan seluler.',
        mockup_html:
          '<table style="width:100%;border-collapse:collapse;font-size:12.5px;line-height:1.5;color:#0f172a;background:#ffffff;border:1px solid #cbd5e1;"><thead><tr style="background:#0f172a;color:#f8fafc;"><th style="padding:7px 10px;border:1px solid #334155;text-align:center;">Generasi</th><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Kecepatan Puncak</th><th style="padding:7px 10px;border:1px solid #334155;text-align:center;">Latensi Khas</th><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Layanan &amp; Teknologi Ikonik</th></tr></thead><tbody><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">2G</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">&#177;64–384 kbps</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">300–600 ms</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">GSM, suara digital, SMS, GPRS/EDGE</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">3G</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">2–42 Mbps</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">50–100 ms</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">UMTS/HSPA+, web mobile &amp; video call awal</td></tr><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">4G LTE</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">100 Mbps–1 Gbps</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">20–50 ms</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">All-IP broadband, streaming HD, VoLTE, ojek online</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">5G NR</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">1–10+ Gbps</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">&#177;1–10 ms</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">eMBB, URLLC (otomasi/robot), mMTC (IoT masif)</td></tr></tbody></table>',
        token_cost: 0,
        consistency_note: 'Mendukung uraian evolusi seluler & 5G pada Sub-bab A.',
      },
      {
        id: 'vis-tren-dc-table',
        placement: 'inline',
        target_sub_kode: 'C',
        type: 'MOCKUP_HTML',
        judul: 'Klasifikasi Standar Data Centre (Uptime Institute Tier I–IV)',
        caption: 'Ringkasan tingkat redundansi daya/pendingin dan ketersediaan tahunan pusat data.',
        mockup_html:
          '<table style="width:100%;border-collapse:collapse;font-size:12.5px;line-height:1.5;color:#0f172a;background:#ffffff;border:1px solid #cbd5e1;"><thead><tr style="background:#0f172a;color:#f8fafc;"><th style="padding:7px 10px;border:1px solid #334155;text-align:center;">Tier</th><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Karakteristik Utama</th><th style="padding:7px 10px;border:1px solid #334155;text-align:center;">Uptime / Tahun</th><th style="padding:7px 10px;border:1px solid #334155;text-align:center;">Downtime Maks.</th></tr></thead><tbody><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">Tier I</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Kapasitas dasar, 1 jalur distribusi (tanpa redundansi)</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">99,671%</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">28,8 jam/thn</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">Tier II</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Komponen daya &amp; pendingin cadangan (N+1)</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">99,741%</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">22,0 jam/thn</td></tr><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">Tier III</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Concurrently maintainable (rawat tanpa mati layanan)</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">99,982%</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">1,6 jam/thn</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">Tier IV</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Fault tolerant (jalur aktif ganda tahan gangguan)</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">99,995%</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">26,3 menit/thn</td></tr></tbody></table>',
        token_cost: 0,
        consistency_note: 'Mendukung uraian klasifikasi Data Centre pada Sub-bab C.',
      },
    ],
    catatan_audit_ai: [],
  },
];
