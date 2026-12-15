/**
 * Versi Pro yang sudah diaudit & diperbaiki dari sudut pandang siswa SMK Kelas X
 * untuk artikel: "KJD - Prinsip K3LH (BAB 1)(Kelas X)"
 * (https://www.simonmurd.com/2021/07/komputer-dan-jaringan-dasar-prinsip.html)
 */

export const K3LH_BAB1_PRO_META = {
  title: 'KJD - Prinsip K3LH (BAB 1)(Kelas X)',
  category: 'X DDPK TJKT',
  url: 'https://www.simonmurd.com/2021/07/komputer-dan-jaringan-dasar-prinsip.html',
  seoDescription:
    'Pelajari Prinsip K3LH Kelas X SMK TJKT: UU No. 1/1970, kesehatan kerja, tata ruang lab komputer 2 m²/siswa, rambu bahaya, dan kuis interaktif.',
  summaryOfFixes: [
    'Mengganti soal no. 3 yang salah tempat (sebelumnya membahas simbol "flowchart") dengan soal K3LH tentang rambu tegangan listrik tinggi.',
    'Memperbaiki typo buku/OCR: "intelegen" → "intelijen", "Resiko" → "Risiko", "pemakai jalan" → "pengguna area kerja", merapikan satuan m²/CO₂, serta memperhalus diksi "Tidak lupa ingatan (gila)".',
    'Mendesain ulang Denah Lab Komputer (APAR & MCB dipindah aman ke dalam dinding ruang + legenda rapi) dan Katalog Simbol K3LH (garis header tidak memotong judul, teks tidak keluar kartu, ikon vektor jelas).',
    'Merapikan pil vertikal "SOP & UU No 1/1970" agar tidak keluar kotak dan menggabungkan diagram berulang menjadi 7 diagram padat tanpa overlap.',
    'Menambahkan atribut kunci jawaban (data-answer & data-explain) pada 10 soal Pilihan Ganda agar bisa dikerjakan interaktif langsung oleh siswa.',
  ],
};

const SVG_HERO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360" preserveAspectRatio="xMidYMid meet" role="img" style="width:100%;height:auto;display:block;">
  <defs>
    <linearGradient id="k3lh-hero-g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="var(--cov-blue)" stop-opacity="0.18"></stop>
      <stop offset="100%" stop-color="var(--cov-cyan)" stop-opacity="0.06"></stop>
    </linearGradient>
  </defs>
  <rect x="8" y="8" width="784" height="344" rx="18" fill="var(--cov-bg-grad)"></rect>
  <rect x="8" y="8" width="784" height="344" rx="18" fill="url(#k3lh-hero-g)" stroke="var(--cov-border)" stroke-width="1.5"></rect>
  <text x="40" y="44" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-cyan)">MODUL X TJKT // BAB 1 K3LH</text>
  <text x="40" y="76" font-family="'Outfit', 'Plus Jakarta Sans', sans-serif" font-size="23" font-weight="800" fill="var(--cov-text)">Prinsip Keselamatan, Kesehatan &amp; Lingkungan Hidup</text>
  <text x="40" y="100" font-family="'Plus Jakarta Sans', sans-serif" font-size="12.5" fill="var(--cov-muted)">Fondasi standar kerja aman di laboratorium komputer, ruang server, dan praktik lapangan TJKT</text>

  <rect x="40" y="128" width="224" height="190" rx="14" fill="var(--cov-card)" stroke="var(--cov-blue)" stroke-width="1.5"></rect>
  <circle cx="80" cy="168" r="20" fill="var(--cov-blue)" fill-opacity="0.16" stroke="var(--cov-blue)" stroke-width="1.5"></circle>
  <path d="M80 156 L90 161 V169 C90 176 80 181 80 181 C80 181 70 176 70 169 V161 Z" fill="none" stroke="var(--cov-blue)" stroke-width="2"></path>
  <text x="112" y="165" font-family="'Plus Jakarta Sans', sans-serif" font-size="15" font-weight="800" fill="var(--cov-text)">1. Keselamatan</text>
  <text x="112" y="182" font-family="'Fira Code', monospace" font-size="11" fill="var(--cov-blue)">UU No. 1 / 1970</text>
  <text x="58" y="218" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted)">Pencegahan kecelakaan</text>
  <text x="58" y="238" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted)">listrik, alat bengkel,</text>
  <text x="58" y="258" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted)">kepatuhan SOP &amp; APD</text>
  <rect x="58" y="278" width="188" height="24" rx="6" fill="var(--cov-blue)" fill-opacity="0.14"></rect>
  <text x="152" y="294" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10.5" font-weight="700" fill="var(--cov-blue)">ZERO ACCIDENT</text>

  <rect x="288" y="128" width="224" height="190" rx="14" fill="var(--cov-card)" stroke="var(--cov-emerald)" stroke-width="1.5"></rect>
  <circle cx="328" cy="168" r="20" fill="var(--cov-emerald)" fill-opacity="0.16" stroke="var(--cov-emerald)" stroke-width="1.5"></circle>
  <path d="M328 158 V178 M318 168 H338" stroke="var(--cov-emerald)" stroke-width="3" stroke-linecap="round"></path>
  <text x="360" y="165" font-family="'Plus Jakarta Sans', sans-serif" font-size="15" font-weight="800" fill="var(--cov-text)">2. Kesehatan</text>
  <text x="360" y="182" font-family="'Fira Code', monospace" font-size="11" fill="var(--cov-emerald)">UU No. 23 / 1992</text>
  <text x="306" y="218" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted)">Kebugaran jasmani,</text>
  <text x="306" y="238" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted)">stabilitas rohani,</text>
  <text x="306" y="258" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted)">ekonomi &amp; sosial kerja</text>
  <rect x="306" y="278" width="188" height="24" rx="6" fill="var(--cov-emerald)" fill-opacity="0.14"></rect>
  <text x="400" y="294" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10.5" font-weight="700" fill="var(--cov-emerald)">4 PILAR SEHAT</text>

  <rect x="536" y="128" width="224" height="190" rx="14" fill="var(--cov-card)" stroke="var(--cov-amber)" stroke-width="1.5"></rect>
  <circle cx="576" cy="168" r="20" fill="var(--cov-amber)" fill-opacity="0.16" stroke="var(--cov-amber)" stroke-width="1.5"></circle>
  <path d="M566 176 C566 162 586 156 586 166 C586 176 574 178 566 176 Z" fill="none" stroke="var(--cov-amber)" stroke-width="2"></path>
  <text x="608" y="165" font-family="'Plus Jakarta Sans', sans-serif" font-size="15" font-weight="800" fill="var(--cov-text)">3. Lingkungan</text>
  <text x="608" y="182" font-family="'Fira Code', monospace" font-size="11" fill="var(--cov-amber)">Permendiknas 24/2007</text>
  <text x="554" y="218" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted)">Rasio ruang 2 m&#178;/siswa,</text>
  <text x="554" y="238" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted)">sirkulasi udara, panel MCB</text>
  <text x="554" y="258" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted)">&amp; rambu bahaya jelas</text>
  <rect x="554" y="278" width="188" height="24" rx="6" fill="var(--cov-amber)" fill-opacity="0.14"></rect>
  <text x="648" y="294" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10.5" font-weight="700" fill="var(--cov-amber)">LAB AMAN &amp; NYAMAN</text>
</svg>`;

const SVG_RISIKO_APD = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 380" preserveAspectRatio="xMidYMid meet" role="img" style="width:100%;height:auto;display:block;">
  <rect x="8" y="8" width="784" height="364" rx="16" fill="var(--cov-bg-grad)" stroke="var(--cov-border)" stroke-width="1.5"></rect>
  <text x="36" y="42" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-cyan)">ANALISIS RISIKO &amp; MITIGASI</text>
  <text x="36" y="68" font-family="'Outfit', 'Plus Jakarta Sans', sans-serif" font-size="19" font-weight="800" fill="var(--cov-text)">Risiko Kecelakaan Kerja vs Perlindungan APD</text>

  <rect x="36" y="92" width="320" height="248" rx="14" fill="var(--cov-card)" stroke="var(--cov-rose)" stroke-width="1.5"></rect>
  <text x="56" y="122" font-family="'Plus Jakarta Sans', sans-serif" font-size="15" font-weight="800" fill="var(--cov-rose)">Potensi Risiko Kerja</text>
  <line x1="56" y1="136" x2="336" y2="136" stroke="var(--cov-border)" stroke-width="1"></line>
  <rect x="56" y="152" width="280" height="44" rx="8" fill="var(--cov-rose)" fill-opacity="0.10"></rect>
  <text x="72" y="178" font-family="'Plus Jakarta Sans', sans-serif" font-size="13" font-weight="600" fill="var(--cov-text)">1. Terjatuh dari tangga / tower</text>
  <rect x="56" y="206" width="280" height="44" rx="8" fill="var(--cov-rose)" fill-opacity="0.10"></rect>
  <text x="72" y="232" font-family="'Plus Jakarta Sans', sans-serif" font-size="13" font-weight="600" fill="var(--cov-text)">2. Tertimpa alat / komponen berat</text>
  <rect x="56" y="260" width="280" height="44" rx="8" fill="var(--cov-rose)" fill-opacity="0.10"></rect>
  <text x="72" y="286" font-family="'Plus Jakarta Sans', sans-serif" font-size="13" font-weight="600" fill="var(--cov-text)">3. Tersengat listrik &amp; terpeleset</text>

  <rect x="374" y="122" width="52" height="190" rx="26" fill="var(--cov-blue)" fill-opacity="0.15" stroke="var(--cov-blue)" stroke-width="1.5"></rect>
  <text x="400" y="217" text-anchor="middle" dominant-baseline="central" font-family="'Fira Code', monospace" font-size="11.5" font-weight="700" fill="var(--cov-blue)" transform="rotate(-90 400 217)">SOP &amp; UU NO. 1/1970</text>

  <rect x="444" y="92" width="320" height="248" rx="14" fill="var(--cov-card)" stroke="var(--cov-emerald)" stroke-width="1.5"></rect>
  <text x="464" y="122" font-family="'Plus Jakarta Sans', sans-serif" font-size="15" font-weight="800" fill="var(--cov-emerald)">Perlindungan APD &amp; SOP</text>
  <line x1="464" y1="136" x2="744" y2="136" stroke="var(--cov-border)" stroke-width="1"></line>
  <rect x="464" y="152" width="280" height="44" rx="8" fill="var(--cov-emerald)" fill-opacity="0.10"></rect>
  <text x="480" y="178" font-family="'Plus Jakarta Sans', sans-serif" font-size="13" font-weight="600" fill="var(--cov-text)">Helm Pengaman &amp; Safety Belt</text>
  <rect x="464" y="206" width="280" height="44" rx="8" fill="var(--cov-emerald)" fill-opacity="0.10"></rect>
  <text x="480" y="232" font-family="'Plus Jakarta Sans', sans-serif" font-size="13" font-weight="600" fill="var(--cov-text)">Sepatu Boots Antiselip &amp; Kacamata</text>
  <rect x="464" y="260" width="280" height="44" rx="8" fill="var(--cov-emerald)" fill-opacity="0.10"></rect>
  <text x="480" y="286" font-family="'Plus Jakarta Sans', sans-serif" font-size="13" font-weight="600" fill="var(--cov-text)">Gelang Antistatik &amp; Sarung Tangan</text>
</svg>`;

const SVG_PILAR_KESEHATAN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 410" preserveAspectRatio="xMidYMid meet" role="img" style="width:100%;height:auto;display:block;">
  <rect x="8" y="8" width="784" height="394" rx="16" fill="var(--cov-bg-grad)" stroke="var(--cov-border)" stroke-width="1.5"></rect>
  <text x="36" y="42" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-cyan)">KESEHATAN KERJA // UU NO. 23 TAHUN 1992</text>
  <text x="36" y="68" font-family="'Outfit', 'Plus Jakarta Sans', sans-serif" font-size="19" font-weight="800" fill="var(--cov-text)">4 Pilar Kesehatan Kerja &amp; Dampak Kerugian Kecelakaan</text>

  <rect x="36" y="92" width="170" height="154" rx="12" fill="var(--cov-card)" stroke="var(--cov-blue)" stroke-width="1.5"></rect>
  <text x="52" y="120" font-family="'Fira Code', monospace" font-size="10.5" font-weight="700" fill="var(--cov-blue)">PILAR 01</text>
  <text x="52" y="144" font-family="'Plus Jakarta Sans', sans-serif" font-size="15" font-weight="800" fill="var(--cov-text)">Jasmani</text>
  <text x="52" y="172" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted)">Tidak sakit, fisik</text>
  <text x="52" y="190" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted)">bugar, &amp; mampu</text>
  <text x="52" y="208" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted)">memakai APD SOP</text>

  <rect x="222" y="92" width="170" height="154" rx="12" fill="var(--cov-card)" stroke="var(--cov-cyan)" stroke-width="1.5"></rect>
  <text x="238" y="120" font-family="'Fira Code', monospace" font-size="10.5" font-weight="700" fill="var(--cov-cyan)">PILAR 02</text>
  <text x="238" y="144" font-family="'Plus Jakarta Sans', sans-serif" font-size="15" font-weight="800" fill="var(--cov-text)">Rohani</text>
  <text x="238" y="172" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted)">Sehat akal, fokus</text>
  <text x="238" y="190" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted)">berpikir, stabil</text>
  <text x="238" y="208" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted)">emosi &amp; beribadah</text>

  <rect x="408" y="92" width="170" height="154" rx="12" fill="var(--cov-card)" stroke="var(--cov-emerald)" stroke-width="1.5"></rect>
  <text x="424" y="120" font-family="'Fira Code', monospace" font-size="10.5" font-weight="700" fill="var(--cov-emerald)">PILAR 03</text>
  <text x="424" y="144" font-family="'Plus Jakarta Sans', sans-serif" font-size="15" font-weight="800" fill="var(--cov-text)">Ekonomi</text>
  <text x="424" y="172" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted)">Kerja produktif</text>
  <text x="424" y="190" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted)">menghasilkan nafkah</text>
  <text x="424" y="208" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted)">secara layak</text>

  <rect x="594" y="92" width="170" height="154" rx="12" fill="var(--cov-card)" stroke="var(--cov-amber)" stroke-width="1.5"></rect>
  <text x="610" y="120" font-family="'Fira Code', monospace" font-size="10.5" font-weight="700" fill="var(--cov-amber)">PILAR 04</text>
  <text x="610" y="144" font-family="'Plus Jakarta Sans', sans-serif" font-size="15" font-weight="800" fill="var(--cov-text)">Sosial</text>
  <text x="610" y="172" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted)">Bahasa santun,</text>
  <text x="610" y="190" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted)">hindari konflik,</text>
  <text x="610" y="208" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted)">rukun di tim kerja</text>

  <rect x="36" y="268" width="356" height="112" rx="12" fill="var(--cov-card)" stroke="var(--cov-rose)" stroke-width="1.5"></rect>
  <text x="56" y="296" font-family="'Plus Jakarta Sans', sans-serif" font-size="14" font-weight="800" fill="var(--cov-rose)">Kerugian Ekonomi (Jika Lalai K3)</text>
  <text x="56" y="320" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted)">• Mesin/alat rusak &amp; biaya pengobatan</text>
  <text x="56" y="342" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted)">• Kualitas &amp; jumlah produksi menurun</text>
  <text x="56" y="364" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted)">• Berkurangnya tenaga kerja aktif</text>

  <rect x="408" y="268" width="356" height="112" rx="12" fill="var(--cov-card)" stroke="var(--cov-amber)" stroke-width="1.5"></rect>
  <text x="428" y="296" font-family="'Plus Jakarta Sans', sans-serif" font-size="14" font-weight="800" fill="var(--cov-amber)">Kerugian Nonekonomi (Jika Lalai K3)</text>
  <text x="428" y="322" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted)">• Kehilangan waktu produktif saat sakit</text>
  <text x="428" y="346" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted)">• Terbatas beraktivitas seperti hari biasa</text>
  <text x="428" y="368" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted)">• Sulit berkumpul dengan rekan &amp; keluarga</text>
</svg>`;

const SVG_ASPEK_SEKOLAH = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 370" preserveAspectRatio="xMidYMid meet" role="img" style="width:100%;height:auto;display:block;">
  <rect x="8" y="8" width="784" height="354" rx="16" fill="var(--cov-bg-grad)" stroke="var(--cov-border)" stroke-width="1.5"></rect>
  <text x="36" y="42" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-cyan)">IMPLEMENTASI SMK // TIGA ASPEK K3LH SEKOLAH</text>
  <text x="36" y="68" font-family="'Outfit', 'Plus Jakarta Sans', sans-serif" font-size="19" font-weight="800" fill="var(--cov-text)">3 Aspek K3LH dalam Praktikum &amp; Bengkel SMK TJKT</text>

  <rect x="36" y="92" width="728" height="76" rx="12" fill="var(--cov-card)" stroke="var(--cov-blue)" stroke-width="1.5"></rect>
  <rect x="52" y="108" width="110" height="44" rx="8" fill="var(--cov-blue)" fill-opacity="0.16"></rect>
  <text x="107" y="134" text-anchor="middle" font-family="'Fira Code', monospace" font-size="12" font-weight="700" fill="var(--cov-blue)">LAPISAN 1</text>
  <text x="182" y="124" font-family="'Plus Jakarta Sans', sans-serif" font-size="15" font-weight="800" fill="var(--cov-text)">Aspek Pekerjaan / Praktikum (SOP Baku)</text>
  <text x="182" y="148" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted)">SOP praktik bengkel, bongkar PC, &amp; pointing wireless agar hasil aman.</text>

  <rect x="36" y="182" width="728" height="76" rx="12" fill="var(--cov-card)" stroke="var(--cov-emerald)" stroke-width="1.5"></rect>
  <rect x="52" y="198" width="110" height="44" rx="8" fill="var(--cov-emerald)" fill-opacity="0.16"></rect>
  <text x="107" y="224" text-anchor="middle" font-family="'Fira Code', monospace" font-size="12" font-weight="700" fill="var(--cov-emerald)">LAPISAN 2</text>
  <text x="182" y="214" font-family="'Plus Jakarta Sans', sans-serif" font-size="15" font-weight="800" fill="var(--cov-text)">Aspek Siswa &amp; Guru (Kesiapan SDM)</text>
  <text x="182" y="238" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted)">Fisik bugar, konsentrasi penuh (tower 50 m), dan disiplin pakai APD.</text>

  <rect x="36" y="272" width="728" height="76" rx="12" fill="var(--cov-card)" stroke="var(--cov-amber)" stroke-width="1.5"></rect>
  <rect x="52" y="288" width="110" height="44" rx="8" fill="var(--cov-amber)" fill-opacity="0.16"></rect>
  <text x="107" y="314" text-anchor="middle" font-family="'Fira Code', monospace" font-size="12" font-weight="700" fill="var(--cov-amber)">LAPISAN 3</text>
  <text x="182" y="304" font-family="'Plus Jakarta Sans', sans-serif" font-size="15" font-weight="800" fill="var(--cov-text)">Aspek Lingkungan &amp; 7 Fasilitas Wajib Lab</text>
  <text x="182" y="328" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted)">P3K, APAR, gelang antistatik, masker, sarung tangan &amp; tempat sampah.</text>
</svg>`;

const SVG_FUNGSI_LAB = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 320" preserveAspectRatio="xMidYMid meet" role="img" style="width:100%;height:auto;display:block;">
  <rect x="8" y="8" width="784" height="304" rx="16" fill="var(--cov-bg-grad)" stroke="var(--cov-border)" stroke-width="1.5"></rect>
  <text x="36" y="42" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-cyan)">LAB KOMPUTER // PERAN STRATEGIS TJKT</text>
  <text x="36" y="68" font-family="'Outfit', 'Plus Jakarta Sans', sans-serif" font-size="19" font-weight="800" fill="var(--cov-text)">3 Fungsi Utama Laboratorium Komputer Sekolah</text>

  <rect x="36" y="94" width="228" height="188" rx="12" fill="var(--cov-card)" stroke="var(--cov-blue)" stroke-width="1.5"></rect>
  <text x="56" y="124" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-blue)">01 // RISET &amp; PRAKTIK</text>
  <text x="56" y="150" font-family="'Plus Jakarta Sans', sans-serif" font-size="14.5" font-weight="800" fill="var(--cov-text)">Implementasi Teori</text>
  <text x="56" y="180" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted)">Menguji materi kelas ke</text>
  <text x="56" y="200" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted)">praktik nyata seperti</text>
  <text x="56" y="220" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted)">routing jaringan &amp; coding.</text>

  <rect x="286" y="94" width="228" height="188" rx="12" fill="var(--cov-card)" stroke="var(--cov-cyan)" stroke-width="1.5"></rect>
  <text x="306" y="124" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-cyan)">02 // POLA PIKIR</text>
  <text x="306" y="150" font-family="'Plus Jakarta Sans', sans-serif" font-size="14.5" font-weight="800" fill="var(--cov-text)">Berpikir Kritis</text>
  <text x="306" y="180" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted)">Melatih troubleshooting</text>
  <text x="306" y="200" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted)">sistem &amp; pemecahan</text>
  <text x="306" y="220" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted)">masalah perangkat keras.</text>

  <rect x="536" y="94" width="228" height="188" rx="12" fill="var(--cov-card)" stroke="var(--cov-emerald)" stroke-width="1.5"></rect>
  <text x="556" y="124" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-emerald)">03 // INDUSTRI</text>
  <text x="556" y="150" font-family="'Plus Jakarta Sans', sans-serif" font-size="14.5" font-weight="800" fill="var(--cov-text)">Siap Dunia Kerja</text>
  <text x="556" y="180" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted)">Terbiasa konfigurasi</text>
  <text x="556" y="200" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted)">Cisco Router &amp; koneksi</text>
  <text x="556" y="220" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted)">ODBC ke server MySQL.</text>
</svg>`;

const SVG_DENAH_LAB = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 440" preserveAspectRatio="xMidYMid meet" role="img" style="width:100%;height:auto;display:block;">
  <rect x="8" y="8" width="784" height="424" rx="16" fill="var(--cov-bg-grad)" stroke="var(--cov-border)" stroke-width="1.5"></rect>
  <text x="36" y="40" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-cyan)">DENAH LAB // PERMENDIKNAS NO. 24 TAHUN 2007</text>
  <text x="36" y="64" font-family="'Outfit', 'Plus Jakarta Sans', sans-serif" font-size="18.5" font-weight="800" fill="var(--cov-text)">Tata Ruang Lab Komputer Ideal (Lebar Min. 5 m · Rasio 2 m&#178;/Siswa)</text>

  <rect x="36" y="82" width="728" height="292" rx="14" fill="var(--cov-card)" stroke="var(--cov-blue)" stroke-width="2"></rect>

  <rect x="60" y="96" width="210" height="32" rx="8" fill="var(--cov-cyan)" fill-opacity="0.16" stroke="var(--cov-cyan)" stroke-width="1.2"></rect>
  <text x="165" y="116" text-anchor="middle" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-cyan)">AC (PEMBUANGAN KE LUAR)</text>

  <rect x="295" y="96" width="210" height="32" rx="8" fill="var(--cov-emerald)" fill-opacity="0.14" stroke="var(--cov-emerald)" stroke-width="1.2"></rect>
  <text x="400" y="116" text-anchor="middle" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-emerald)">SIRKULASI UDARA &amp; CAHAYA</text>

  <rect x="530" y="96" width="210" height="32" rx="8" fill="var(--cov-blue)" fill-opacity="0.14" stroke="var(--cov-blue)" stroke-width="1.2"></rect>
  <text x="635" y="116" text-anchor="middle" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-blue)">GUDANG ALAT &amp; BAHAN PISAH</text>

  <rect x="60" y="150" width="480" height="128" rx="10" fill="var(--cov-blue)" fill-opacity="0.06" stroke="var(--cov-border)" stroke-width="1.2"></rect>
  <text x="300" y="172" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="12.5" font-weight="800" fill="var(--cov-text)">Zona Meja Praktik Siswa (Rasio &gt;= 2 m&#178; per Siswa)</text>
  <rect x="84" y="188" width="128" height="34" rx="6" fill="var(--cov-card)" stroke="var(--cov-blue)" stroke-width="1.2"></rect>
  <text x="148" y="209" text-anchor="middle" font-family="'Fira Code', monospace" font-size="11" fill="var(--cov-text)">Meja PC 01–08</text>
  <rect x="236" y="188" width="128" height="34" rx="6" fill="var(--cov-card)" stroke="var(--cov-blue)" stroke-width="1.2"></rect>
  <text x="300" y="209" text-anchor="middle" font-family="'Fira Code', monospace" font-size="11" fill="var(--cov-text)">Meja PC 09–16</text>
  <rect x="388" y="188" width="128" height="34" rx="6" fill="var(--cov-card)" stroke="var(--cov-blue)" stroke-width="1.2"></rect>
  <text x="452" y="209" text-anchor="middle" font-family="'Fira Code', monospace" font-size="11" fill="var(--cov-text)">Meja PC 17–24</text>
  <text x="300" y="254" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted)">Kabel UTP &amp; daya terbungkus rapi, jauh dari stop kontak longgar</text>

  <rect x="560" y="150" width="180" height="128" rx="10" fill="var(--cov-cyan)" fill-opacity="0.10" stroke="var(--cov-cyan)" stroke-width="1.5"></rect>
  <text x="650" y="176" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="13" font-weight="800" fill="var(--cov-cyan)">Ruang Server</text>
  <text x="650" y="198" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted)">Switch · Router · UPS</text>
  <text x="650" y="218" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted)">Berpendingin Khusus</text>
  <rect x="582" y="234" width="136" height="24" rx="6" fill="var(--cov-cyan)" fill-opacity="0.16"></rect>
  <text x="650" y="250" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10.5" font-weight="700" fill="var(--cov-cyan)">SUHU TERKONTROL</text>

  <rect x="60" y="294" width="215" height="62" rx="10" fill="var(--cov-rose)" fill-opacity="0.12" stroke="var(--cov-rose)" stroke-width="1.5"></rect>
  <text x="168" y="320" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="13" font-weight="800" fill="var(--cov-rose)">APAR &amp; Kotak P3K</text>
  <text x="168" y="340" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" fill="var(--cov-muted)">Dekat pintu &amp; mudah dijangkau</text>

  <rect x="292" y="294" width="230" height="62" rx="10" fill="var(--cov-amber)" fill-opacity="0.12" stroke="var(--cov-amber)" stroke-width="1.5"></rect>
  <text x="407" y="320" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="13" font-weight="800" fill="var(--cov-amber)">Panel MCB 3-Fasa</text>
  <text x="407" y="340" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" fill="var(--cov-muted)">Dalam boks, jauh dari air &amp; meja</text>

  <rect x="538" y="294" width="202" height="62" rx="10" fill="var(--cov-emerald)" fill-opacity="0.12" stroke="var(--cov-emerald)" stroke-width="1.5"></rect>
  <text x="639" y="320" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="13" font-weight="800" fill="var(--cov-emerald)">Bak Sampah Terpilah</text>
  <text x="639" y="340" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" fill="var(--cov-muted)">Organik &amp; Nonorganik terpisah</text>

  <text x="400" y="408" text-anchor="middle" font-family="'Fira Code', monospace" font-size="11.5" font-weight="600" fill="var(--cov-muted)">LEGENDA: BIRU = ZONA BELAJAR · CYAN = SERVER · MERAH = TANGGAP DARURAT · KUNING = KELISTRIKAN</text>
</svg>`;

const SVG_KATALOG_SIMBOL = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid meet" role="img" style="width:100%;height:auto;display:block;">
  <rect x="8" y="8" width="784" height="484" rx="16" fill="var(--cov-bg-grad)" stroke="var(--cov-border)" stroke-width="1.5"></rect>
  <text x="36" y="40" font-family="'Fira Code', monospace" font-size="12" font-weight="700" fill="var(--cov-cyan)">KATALOG SIMBOL &amp; RAMBU K3LH // LAB-TJKT</text>
  <line x1="36" y1="54" x2="764" y2="54" stroke="var(--cov-border)" stroke-width="1.5"></line>

  <rect x="36" y="74" width="228" height="188" rx="14" fill="var(--cov-card)" stroke="var(--cov-rose)" stroke-width="1.5"></rect>
  <circle cx="150" cy="126" r="30" fill="var(--cov-rose)" fill-opacity="0.16" stroke="var(--cov-rose)" stroke-width="2"></circle>
  <path d="M150 104 C156 114 162 120 162 130 C162 139 156 144 150 144 C144 144 138 139 138 130 C138 122 144 114 150 104 Z" fill="var(--cov-rose)"></path>
  <text x="150" y="182" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="14" font-weight="800" fill="var(--cov-text)">Mudah Terbakar</text>
  <text x="150" y="206" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted)">Peringatan risiko kebakaran</text>
  <text x="150" y="224" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted)">(gas, alkohol, bahan kimia)</text>
  <rect x="74" y="236" width="152" height="18" rx="5" fill="var(--cov-rose)" fill-opacity="0.14"></rect>
  <text x="150" y="249" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10" font-weight="700" fill="var(--cov-rose)">RISIKO KEBAKARAN</text>

  <rect x="286" y="74" width="228" height="188" rx="14" fill="var(--cov-card)" stroke="var(--cov-amber)" stroke-width="1.5"></rect>
  <polygon points="400,96 432,150 368,150" fill="var(--cov-amber)" fill-opacity="0.18" stroke="var(--cov-amber)" stroke-width="2.5"></polygon>
  <path d="M402 114 L394 128 H402 L397 143" fill="none" stroke="var(--cov-amber)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"></path>
  <text x="400" y="182" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="14" font-weight="800" fill="var(--cov-text)">Tegangan Listrik Tinggi</text>
  <text x="400" y="206" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted)">Peringatan panel MCB &amp;</text>
  <text x="400" y="224" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted)">tegangan listrik berbahaya</text>
  <rect x="324" y="236" width="152" height="18" rx="5" fill="var(--cov-amber)" fill-opacity="0.14"></rect>
  <text x="400" y="249" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10" font-weight="700" fill="var(--cov-amber)">PERINGATAN LISTRIK</text>

  <rect x="536" y="74" width="228" height="188" rx="14" fill="var(--cov-card)" stroke="var(--cov-rose)" stroke-width="1.5"></rect>
  <circle cx="650" cy="126" r="28" fill="none" stroke="var(--cov-rose)" stroke-width="3.5"></circle>
  <rect x="634" y="122" width="32" height="8" rx="2" fill="var(--cov-text)"></rect>
  <text x="650" y="182" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="14" font-weight="800" fill="var(--cov-text)">Dilarang Masuk / HP</text>
  <text x="650" y="206" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted)">Merah berarti larangan keras</text>
  <text x="650" y="224" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted)">(ruang server / area terbatas)</text>
  <rect x="574" y="236" width="152" height="18" rx="5" fill="var(--cov-rose)" fill-opacity="0.14"></rect>
  <text x="650" y="249" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10" font-weight="700" fill="var(--cov-rose)">LARANGAN KERAS</text>

  <rect x="36" y="282" width="228" height="188" rx="14" fill="var(--cov-card)" stroke="var(--cov-blue)" stroke-width="1.5"></rect>
  <circle cx="150" cy="334" r="30" fill="var(--cov-blue)" fill-opacity="0.16" stroke="var(--cov-blue)" stroke-width="2"></circle>
  <path d="M132 340 C132 325 140 318 150 318 C160 318 168 325 168 340 Z" fill="var(--cov-blue)"></path>
  <rect x="128" y="340" width="44" height="5" rx="2" fill="var(--cov-text)"></rect>
  <text x="150" y="390" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="14" font-weight="800" fill="var(--cov-text)">Wajib Helm Pengaman</text>
  <text x="150" y="414" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted)">Biru berarti imbauan / wajib</text>
  <text x="150" y="432" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted)">APD di area bengkel / tower</text>
  <rect x="74" y="444" width="152" height="18" rx="5" fill="var(--cov-blue)" fill-opacity="0.14"></rect>
  <text x="150" y="457" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10" font-weight="700" fill="var(--cov-blue)">WAJIB APD KEPALA</text>

  <rect x="286" y="282" width="228" height="188" rx="14" fill="var(--cov-card)" stroke="var(--cov-blue)" stroke-width="1.5"></rect>
  <circle cx="400" cy="334" r="30" fill="var(--cov-blue)" fill-opacity="0.16" stroke="var(--cov-blue)" stroke-width="2"></circle>
  <path d="M386 318 V342 H418 V348 H382 V318 Z" fill="var(--cov-blue)"></path>
  <text x="400" y="390" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="14" font-weight="800" fill="var(--cov-text)">Wajib Safety Boots</text>
  <text x="400" y="414" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted)">Pelindung kaki antiselip &amp;</text>
  <text x="400" y="432" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted)">isolator saat pasang jaringan</text>
  <rect x="324" y="444" width="152" height="18" rx="5" fill="var(--cov-blue)" fill-opacity="0.14"></rect>
  <text x="400" y="457" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10" font-weight="700" fill="var(--cov-blue)">WAJIB ALAS KAKI</text>

  <rect x="536" y="282" width="228" height="188" rx="14" fill="var(--cov-card)" stroke="var(--cov-emerald)" stroke-width="1.5"></rect>
  <circle cx="650" cy="334" r="30" fill="var(--cov-emerald)" fill-opacity="0.16" stroke="var(--cov-emerald)" stroke-width="2"></circle>
  <rect x="641" y="320" width="18" height="28" rx="4" fill="var(--cov-rose)"></rect>
  <path d="M645 316 H655 V320 H645 Z" fill="var(--cov-text)"></path>
  <text x="650" y="390" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="14" font-weight="800" fill="var(--cov-text)">APAR &amp; Jalur Aman</text>
  <text x="650" y="414" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted)">Pemadam listrik CO&#8322; &amp;</text>
  <text x="650" y="432" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted)">lokasi kotak P3K darurat</text>
  <rect x="574" y="444" width="152" height="18" rx="5" fill="var(--cov-emerald)" fill-opacity="0.14"></rect>
  <text x="650" y="457" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10" font-weight="700" fill="var(--cov-emerald)">KESELAMATAN DARURAT</text>
</svg>`;

export const K3LH_BAB1_PRO_HTML = `<div class="sm-ai-diagram sm-ai-hero" data-sm-role="hero" aria-label="Prinsip Dasar K3LH Kelas X TJKT">
${SVG_HERO}
</div>

<h3>Kompetensi Dasar</h3>
<p>3.1 Menerapkan K3LH disesuaikan dengan lingkungan kerja.</p>
<p>4.1 Melaksanakan K3LH di lingkungan kerja.</p>

<h2>Pendahuluan</h2>
<p>Sebelum melakukan suatu pekerjaan, alangkah baiknya Anda dapat mengenali hal-hal berikut di antaranya lingkungan kerja sekitar, jenis pekerjaan yang ditangani, dan kemungkinan bahaya yang dapat mengancam keselamatan Anda. Tujuannya adalah mempersiapkan diri dan memberikan pengetahuan serta keterampilan tentang cara melakukan pekerjaan yang aman sesuai dengan Standar Operasional Prosedur (SOP) serta sesuai dengan kebutuhan dan sasaran pekerjaan. Oleh karena itu, Anda sebaiknya terlebih dahulu mengetahui tentang Keselamatan, Kesehatan, dan Lingkungan Hidup atau yang lebih dikenal dengan K3LH. Kompetensi dasar yang nantinya dapat dimiliki yaitu deskripsi keselamatan kesehatan kerja, mekanisme dan prosedur keselamatan kesehatan kerja, konsep lingkungan hidup, serta memberikan pertolongan pertama pada kecelakaan.</p>

<h2>A. Definisi Keselamatan dan Kesehatan Kerja</h2>
<p>Setiap pekerjaan yang dilakukan tentunya memiliki sasaran kerja, jadwal pengerjaan, standar operasional, dan risiko akibat pekerjaan tersebut. Sebagai contoh, proyek pembangunan rumah oleh kontraktor memiliki sasaran utama membangun rumah dua lantai dengan luas 128 m<sup>2</sup>, dan jadwal pengerjaan mulai Juli sampai dengan Agustus 2017.</p>
<p>Pekerjaan pembangunan rumah tersebut memiliki beberapa standar operasional, yaitu para pekerja diwajibkan menggunakan helm pengaman kepala dan mengenakan sepatu boots sebagai alat perlindungan diri. Ketika sedang melakukan pembangunan rumah, para pekerja memiliki risiko yang cukup tinggi, seperti terjatuh dari tangga, tertimpa material, tersengat listrik, hingga terpeleset. Dengan demikian, keselamatan dari tiap pekerja harus diperhatikan sesuai dengan aturan.</p>

<figure class="sm-ai-diagram" data-sm-role="inline" aria-label="Risiko Kecelakaan Kerja vs Perlindungan APD">
${SVG_RISIKO_APD}
  <figcaption class="sm-ai-caption">Penerapan SOP dan penggunaan APD yang tepat untuk meminimalisir risiko kerja di lingkungan teknis.</figcaption>
</figure>

<p>Keselamatan memiliki kata dasar "selamat" yang artinya mencakup kondisi seseorang terhindar dari bahaya dengan tujuan meminimalkan terjadinya kecelakaan yang menyebabkan sakit, cacat, atau kematian. Angka kecelakaan di Indonesia harus ditekan dan dikurangi sedemikian rupa dengan melakukan berbagai macam upaya. Contohnya seperti regulasi aturan perundang-undangan dan sosialisasi, serta pembinaan tenaga kerja.</p>
<p>Kesehatan kerja mencakup kondisi fisik (jasmani), psikologis (mental/rohani), serta hubungan sosial para pekerja yang dinyatakan dalam taraf normal dan baik. Oleh karena itu, tujuan utama dari keselamatan dan kesehatan kerja (K3) adalah menciptakan kondisi kerja yang dapat menjamin tenaga kerja dapat bekerja dalam lingkungan yang aman dan sehat. Pengaturan tentang kesehatan telah ditetapkan dan dijelaskan dalam UU No. 23 Tahun 1992 yang menyatakan bahwa kesehatan seseorang meliputi beberapa aspek sebagai berikut.</p>

<p>Kesehatan secara jasmani, memiliki ciri secara fisik sebagai berikut:</p>
<ol>
  <li>Tidak sedang dalam kondisi sakit atau memiliki riwayat penyakit yang dapat menghalangi aktivitasnya dalam pekerjaan rutin.</li>
  <li>Mampu beraktivitas dengan baik seperti makan, minum, berjalan, berbicara, berpikir, memahami aturan yang ada pada SOP, dan bekerja ketika dalam area kerja.</li>
  <li>Mampu memahami dan dapat menggunakan pakaian kerja dan alat keselamatan kerja sesuai SOP.</li>
</ol>

<p>Kesehatan secara rohani dalam keseharian seseorang dapat dilihat sebagai berikut:</p>
<ol>
  <li>Sehat akal dan daya ingat (tidak mengalami gangguan kejiwaan).</li>
  <li>Memiliki tanggung jawab dan kesadaran utuh tentang diri pribadi dan lingkungan masyarakatnya.</li>
  <li>Dapat berpikir dengan baik ketika mengerjakan sesuatu pekerjaan.</li>
  <li>Mampu mengatur tingkat emosi dalam pergaulan dengan sesama.</li>
  <li>Memiliki kepercayaan serta melakukan ibadah kepada Tuhan Yang Maha Esa sesuai dengan keyakinannya.</li>
</ol>

<p>Kesehatan dalam aspek ekonomi dapat dilihat jika seseorang memiliki pekerjaan produktif yang dapat menghasilkan nafkah untuk menghidupi diri sendiri dan keluarganya.</p>

<p>Kesehatan dalam hubungan sosial yaitu sebagai berikut:</p>
<ol>
  <li>Tidak berkata-kata kasar yang dapat menimbulkan pertengkaran dan perselisihan antartenaga kerja.</li>
  <li>Dapat bergaul dan bersosialisasi dalam hubungan kemasyarakatan.</li>
</ol>

<p>Menurut UU No. 1 Tahun 1970 Pasal 2 ayat 1, keselamatan kerja mencakup kegiatan pekerjaan di berbagai tempat kerja, baik di darat, di dalam tanah, di permukaan air, di dalam air maupun di udara, yang berada di dalam wilayah kekuasaan hukum Republik Indonesia. Berdasarkan peraturan perundangan tersebut, regulasi aturan mengenai keselamatan kerja memiliki beberapa tujuan, yaitu sebagai berikut:</p>
<ol>
  <li>Melindungi tenaga kerja dari kemungkinan terjadinya kecelakaan akibat kesalahan sikap kerja maupun lingkungan kerjanya.</li>
  <li>Memperhatikan dan menjamin kondisi kesehatan tenaga kerja dalam proses pekerjaannya untuk memperoleh hasil yang baik.</li>
  <li>Menghindari dan menurunkan tingkat probabilitas persentase kecelakaan dan kematian di area kerja.</li>
  <li>Melindungi pekerja dari penyakit yang ditimbulkan akibat kondisi lingkungan kerja yang tidak sehat maupun tertularnya penyakit dari tenaga kerja lainnya.</li>
  <li>Memberikan pengarahan, pembinaan dalam rangka meningkatkan kesehatan fisik maupun mental para pekerja.</li>
  <li>Terjaganya setiap aset perusahaan dari kecelakaan dan kelalaian yang menyebabkan kerugian.</li>
  <li>Ikut berpartisipasi menjaga kelestarian lingkungan hidup di sekitarnya.</li>
</ol>

<p>Kecelakaan kerja terjadi akibat kelalaian pekerja atau dikarenakan kondisi lingkungan yang tidak nyaman dan aman. Adapun hal yang ditimbulkan berupa tenaga kerja menjadi sakit, cacat tetap, hingga kematian. Penyakit yang ditimbulkan adalah efek samping atau dampak negatif dari alat, bahan, proses pekerjaan, dan kondisi lingkungan kerja. Penyakit tersebut dapat berupa sesak napas, penyakit kulit, dan pencernaan. Kecelakaan dan penyakit tersebut dapat menimbulkan kerugian yang dapat dibedakan menjadi dua jenis, yaitu sebagai berikut:</p>
<ol>
  <li>Kerugian di sektor ekonomi di antaranya: alat, bahan, mesin, ruangan yang menjadi rusak atau tidak berfungsi sebagaimana mestinya; pengusaha atau pekerja harus mengeluarkan biaya untuk pengobatan dan perawatan; menurunnya tingkat kualitas dan jumlah hasil produksi; dan berkurangnya tenaga kerja akibat kecelakaan.</li>
  <li>Kerugian di bidang nonekonomi di antaranya: kerugian waktu bagi korban yang diharuskan istirahat di rumah, yaitu tidak dapat bekerja; dan kerugian tidak dapat beraktivitas seperti hari-hari biasa.</li>
</ol>

<figure class="sm-ai-diagram" data-sm-role="inline" aria-label="4 Pilar Kesehatan Kerja dan Dampak Kerugian K3">
${SVG_PILAR_KESEHATAN}
  <figcaption class="sm-ai-caption">Empat pilar kesehatan kerja menurut UU No. 23 Tahun 1992 serta perbandingan dampak kerugian ekonomi dan nonekonomi akibat kelalaian K3.</figcaption>
</figure>

<h2>B. K3LH Di Lingkungan Sekolah</h2>
<p>SMK sebagai sebuah sekolah kejuruan yang cenderung melakukan riset dan praktik dengan melibatkan siswa secara aktif dalam pembelajarannya, wajib menerapkan prosedur K3LH sebagai syarat mutlak pada kegiatan belajar mengajar. Ada tiga aspek K3LH yang harus diperhatikan dalam sekolah ketika melakukan pembelajaran praktik, yaitu sebagai berikut.</p>

<h3>1. Aspek Pekerjaan atau Praktikum</h3>
<p>Faktor utama yang harus diperhatikan adalah jenis dan karakteristik pekerjaan yang dijalankan oleh siswa dan guru ketika melakukan praktik. Contohnya praktik membuat roda gigi dengan mesin bubut pada kejuruan Mesin Produksi, bongkar pasang (overhaul) mesin mobil di jurusan Teknik Kendaraan Ringan Otomotif, memasang dan pointing antena wireless pada Jurusan Teknik Komputer Jaringan (TKJ). Dengan demikian, harus dibuat aturan baku yang dapat dijadikan SOP sebagai acuan dalam melakukan pekerjaan. Tujuannya, yaitu menghindari terjadinya kecelakaan, menjaga kualitas hasil pekerjaan, dan meningkatkan produktivitas hasil pekerjaan.</p>

<h3>2. Aspek Siswa dan Guru</h3>
<p>Kesehatan menjadi nilai penting yang harus diperhatikan sebelum memulai sebuah aktivitas. Jika kesehatan siswa atau guru tidak dalam kondisi baik, kemungkinan muncul gangguan dan kecelakaan menjadi rentan. Seperti halnya ketika siswa melakukan praktik pointing antena grid dengan memanjat tower antena setinggi 50 m, apabila sedang sakit, akan sangat berbahaya. Oleh sebab itu, siswa dan guru mempunyai peran dan tanggung jawab di antaranya sebagai berikut:</p>
<ol>
  <li>Memahami dan melaksanakan secara sungguh-sungguh setiap aturan dan instruksi tentang keselamatan kerja.</li>
  <li>Menerapkan peralatan dan pakaian kerja sesuai SOP untuk menjamin keselamatan dan kesehatan kerja.</li>
  <li>Memastikan kesehatan dan konsentrasi, serta konsistensi dalam melakukan pekerjaan atau praktik di lapangan untuk menghindari terjadinya kecelakaan.</li>
</ol>

<h3>3. Aspek Lingkungan Kerja</h3>
<p>Lingkungan tempat bekerja atau melakukan praktik pada saat kegiatan belajar mengajar sangat memengaruhi kenyamanan, kesehatan, keamanan, dan keselamatan serta kesenangan siswa dalam belajar. Oleh karena itu, kita harus memperhatikan beberapa hal, seperti intensitas cahaya dalam ruang kerja/bengkel/laboratorium, suhu ruangan, tekanan udara, dan sumber tegangan. Di dalam lingkungan pendidikan Sekolah Menengah Kejuruan, harus dilengkapi dengan beberapa fasilitas K3LH, antara lain sebagai berikut:</p>
<ol>
  <li>Pedoman dan petunjuk standar dalam melakukan pekerjaan atau praktik.</li>
  <li>Kotak P3K (Pertolongan Pertama Pada Kecelakaan) yang berguna memberikan bantuan medis sementara dan darurat ketika terjadi kecelakaan, seperti siswa terjatuh, tertimpa benda berat, tersengat aliran listrik, dan pingsan.</li>
  <li>Pakaian kerja yang mendukung keselamatan dan keamanan dalam melakukan praktik di sekolah.</li>
  <li>Alat-alat keamanan dan keselamatan kerja seperti masker, sarung tangan, kacamata, dan gelang antistatik.</li>
  <li>Menyediakan tempat sampah agar bengkel tidak kotor.</li>
  <li>Alat pemadam kebakaran yang diletakkan pada area mudah dijangkau sehingga memudahkan pengoperasiannya jika sewaktu-waktu terjadi kebakaran.</li>
  <li>Alat kebersihan yang dapat digunakan untuk membersihkan ruangan kerja sebelum dan sesudah melakukan pekerjaan.</li>
</ol>

<figure class="sm-ai-diagram" data-sm-role="inline" aria-label="Tiga Aspek K3LH di Lingkungan Sekolah SMK">
${SVG_ASPEK_SEKOLAH}
  <figcaption class="sm-ai-caption">Hierarki tiga lapisan K3LH SMK: standar SOP praktikum, kesiapan siswa/guru, dan tujuh fasilitas wajib laboratorium.</figcaption>
</figure>

<h2>C. Menerapkan Prosedur K3LH di Laboratorium Komputer</h2>
<p>Dalam program keahlian Teknik Komputer dan Informatika, laboratorium merupakan sarana penting bagi siswa dan guru untuk melakukan praktik dan riset. Biasanya dalam sebuah laboratorium terdapat perangkat jaringan yang menghubungkan komputer satu dengan komputer lainnya sehingga siswa dapat saling terkoneksi satu sama lainnya. Di dalam laboratorium ini, siswa mempunyai waktu untuk mengeksplor setiap kegiatan pembelajaran yang sedang berlangsung. Jadi, laboratorium merupakan tempat untuk melaksanakan kegiatan pembelajaran dalam sekolah, menyelesaikan pekerjaan yang berhubungan dengan komputer, dan memecahkan setiap masalah.</p>

<figure class="sm-ai-diagram" data-sm-role="inline" aria-label="Fungsi Utama Laboratorium Komputer Sekolah">
${SVG_FUNGSI_LAB}
  <figcaption class="sm-ai-caption">Peta fungsi laboratorium komputer sebagai pusat riset, simulasi problem-solving, dan kesiapan dunia kerja teknologi.</figcaption>
</figure>

<p>Fungsi laboratorium komputer dalam sekolah adalah sebagai berikut:</p>
<ol>
  <li>Tempat untuk melakukan penelitian dan mengimplementasikan tentang teori sebuah ilmu ke dalam kegiatan praktik, seperti melakukan routing jaringan dan membuat program aplikasi.</li>
  <li>Mendorong siswa untuk berpikir kritis dan meningkatkan pola pikir siswa untuk memecahkan masalah.</li>
  <li>Meningkatkan pengetahuan dan tingkat keterampilan siswa dan guru ketika mengoperasikan peralatan dalam laboratorium yang mewakili dunia kerja. Contohnya mengonfigurasi routing dengan Cisco Router serta mengatur ODBC ketika membangun aplikasi berbasis desktop ke database server MySQL.</li>
</ol>
<p>Untuk mewujudkan lingkungan dan suasana kerja di laboratorium yang memenuhi persyaratan K3, perlu dipahami beberapa tahapan penting dalam menerapkan prosedur K3LH, yaitu sebagai berikut.</p>

<h3>1. Penataan Ruang Kerja</h3>
<p>Dalam menyediakan ruangan kerja, hendaknya memperhatikan beberapa hal sebagai berikut:</p>
<ol>
  <li>Sirkulasi udara luar dengan ruangan terjadi dengan baik.</li>
  <li>Luas dan tinggi ruangan memenuhi standar operasional bengkel atau ruang praktik.</li>
  <li>Penempatan peralatan dan bahan praktik terletak dalam ruangan yang terpisah untuk menghindari terjadinya kecelakaan. Contohnya oli tumpah, bahan mudah terbakar seperti kayu, dan bahan bakar.</li>
  <li>Pemasangan alat pemadam kebakaran seperti APAR, pasir, selang air sebaiknya diletakkan dekat dengan area kerja dan mudah dijangkau sehingga jika terjadi kebakaran dapat segera digunakan.</li>
  <li>Tersedianya bak atau ember tempat penampungan sampah yang dapat dibedakan menjadi sampah organik dan sampah nonorganik.</li>
  <li>Pemasangan instalasi listrik sebaiknya diletakkan dalam sebuah boks sakelar yang posisinya jauh dari meja kerja dan saluran air yang memungkinkan kebocoran dan korsleting.</li>
</ol>

<h3>2. Peralatan Keselamatan Kerja</h3>
<p>Laboratorium harus menyediakan peralatan yang memenuhi standar kelayakan pakai, seperti obeng yang tidak aus dan karatan, gelang antistatik yang masih berfungsi meredam getaran aliran listrik ketika melakukan bongkar pasang komputer, kacamata, dan sarung tangan ketika melakukan pengelasan. Sesuai dengan Permendiknas No. 24 Tahun 2007 tentang fungsi laboratorium komputer sebagai sarana dalam memperbaiki dan meningkatkan keterampilan di bidang teknologi informasi dan komunikasi, laboratorium yang dibangun harus memenuhi beberapa persyaratan, yaitu sebagai berikut:</p>
<ol>
  <li>Sebuah ruangan laboratorium mempunyai rasio luas 2 m<sup>2</sup> untuk setiap peserta. Jika lebih lebar, akan lebih baik.</li>
  <li>Lebar ruang laboratorium komputer minimal 5 meter. Semakin lebar, akan semakin baik.</li>
  <li>Lokasi penyimpanan peralatan dan bahan praktik seperti obeng, tang crimping, kabel tester, prosesor, memori RAM, dan kabel Unshielded Twisted Pair (UTP) sebaiknya diletakkan dalam ruangan tersendiri.</li>
  <li>Jika dalam laboratorium memiliki peralatan network yang terhubung dengan internet seperti switch, server, router, kabel UPS, dan lainnya, sebaiknya ditata dan diletakkan dalam ruangan khusus dan memiliki mesin pendingin. Selain itu, atur kabel agar tersusun dengan baik dan hindari stop kontak (sumber listrik) dalam keadaan longgar. Hal tersebut dapat berpotensi merusak perangkat mesin komputer dan menimbulkan korsleting akibat aliran listrik yang tidak stabil.</li>
  <li>Pada sistem pengaturan aliran udara, jika ruangan menggunakan mesin pendingin ruangan seperti AC, pembuangan air freezer diletakkan di luar dan dipastikan tidak terdapat air yang menetes ke dalam ruangan apalagi dekat instalasi kabel listrik.</li>
  <li>Instalasi kabel listrik atau sumber tegangan sebaiknya menggunakan MCB (Mini Circuit Breaker) dengan kabel tiga fase untuk mengurangi terjadinya korsleting.</li>
</ol>

<figure class="sm-ai-diagram" data-sm-role="inline" aria-label="Denah Tata Ruang Laboratorium Komputer Ideal">
${SVG_DENAH_LAB}
  <figcaption class="sm-ai-caption">Arsitektur tata ruang K3LH laboratorium komputer sesuai standar Permendiknas No. 24 Tahun 2007.</figcaption>
</figure>

<h2>D. Simbol dan Tanda Bahaya</h2>
<p>Simbol atau tanda bahaya dapat memberikan petunjuk arah, imbauan, atau larangan tertentu bagi pekerja, siswa, maupun pengguna area kerja. Beberapa simbol dan tanda bahaya antara lain sebagai berikut:</p>
<ol>
  <li>Larangan tanda masuk ke area atau ruangan tertentu disimbolkan tanda garis putih horizontal pada lingkaran berwarna merah.</li>
  <li>Bahan yang mudah terbakar seperti gas, bahan bakar, bahan kimia, dan lainnya biasanya diberikan simbol seperti gambar api.</li>
  <li>Area yang mewajibkan pekerja menggunakan safety boot disimbolkan dengan tanda sepatu boots.</li>
  <li>Dilarang mengoperasikan ponsel genggam di area tertentu seperti ruang server, ruang telekomunikasi, ruang khusus intelijen, atau pada saat sedang menyetir. Biasanya disimbolkan dengan gambar ponsel genggam yang dicoret dengan garis merah dalam sebuah lingkaran.</li>
  <li>Area yang mewajibkan untuk menggunakan peralatan climbing secara benar ketika melakukan praktik atau pekerjaan memasang antena wireless di tower.</li>
</ol>

<figure class="sm-ai-diagram" data-sm-role="inline" aria-label="Katalog Simbol dan Rambu K3LH Laboratorium">
${SVG_KATALOG_SIMBOL}
  <figcaption class="sm-ai-caption">Simbol K3LH esensial untuk menjaga keselamatan, kesehatan, dan lingkungan kerja di laboratorium komputer.</figcaption>
</figure>

<p>Tanda bahaya yang berisi peringatan, imbauan, dan larangan, sering kali dibuat dengan bentuk gambar dan simbol agar mudah dimengerti dan mudah diingat. Berikut beberapa mekanisme pembuatan tanda instruksi dan cara penempatannya:</p>
<ol>
  <li>Tanda atau simbol dibuat dengan gambar ilustrasi yang memudahkan untuk dilihat, dibaca, dan dipahami. Biasanya menggunakan gambar isyarat yang sering dipergunakan setiap hari, seperti simbol api untuk area mudah terbakar, simbol petir untuk menggambarkan tegangan listrik tinggi, dan lainnya.</li>
  <li>Menambahkan beberapa kalimat imbauan, larangan, atau peringatan dalam ukuran yang besar, singkat, jelas, dan mudah diingat. Contohnya kalimat "Utamakan Keselamatan", "Selain Petugas Dilarang Masuk", dan "Dilarang Mengoperasikan HP".</li>
  <li>Pemasangan simbol atau tanda peringatan tersebut biasanya diletakkan di tempat terbuka, di depan pintu masuk, area tangga, terowongan, lantai atau area berlubang, dan area pekerjaan yang sedang aktif untuk menghindari terjadinya kecelakaan.</li>
  <li>Jika terdapat ruangan khusus yang menyimpan bahan-bahan kimia berbahaya, bahan mudah terbakar seperti gas, bensin, kain, dan lainnya, simbol atau tanda peringatan dapat dipasang di luar ruangan atau minimal di depan area tersebut. Hal tersebut untuk menghindari terjadinya kelalaian yang menyebabkan kecelakaan kerja, kebakaran, dan lainnya.</li>
  <li>Penggunaan kombinasi warna merah biasanya digunakan sebagai larangan atau peringatan keras bagi orang yang melihatnya, sedangkan warna biru atau putih memberikan isyarat tanda atau simbol yang berupa imbauan.</li>
</ol>

<h2>Zona Aktivitas</h2>
<h3>A. Uji Pengetahuan</h3>
<ol>
  <li>Jelaskan konsep Keselamatan dan Kesehatan Kerja Lingkungan Hidup (K3LH) dalam lingkungan sekolah.</li>
  <li>Tuliskan kerugian yang ditimbulkan ketika terjadi kecelakaan kerja, serta penyakit yang ditimbulkan dalam lingkungan kerja yang tidak sehat.</li>
</ol>

<h3>B. Praktikum</h3>
<p>Buat kelompok dengan anggota maksimal tiga siswa, kemudian lakukan pengamatan pada lingkungan sekitar laboratorium sekolah Anda. Apakah terdapat tanda atau simbol yang memberikan peringatan, imbauan, dan larangan tentang sesuatu hal yang berkaitan dengan K3LH? Presentasikan hasil pengamatan kelompokmu di depan kelas.</p>

<h3>C. Eksperimen</h3>
<p>Buat tanda atau simbol yang memberikan peringatan atau larangan atau imbauan bagi siswa atau guru ketika melakukan kegiatan pembelajaran dalam laboratorium komputer.</p>

<h2>Rangkuman</h2>
<ol>
  <li>K3LH merupakan singkatan dari Keselamatan dan Kesehatan Kerja Lingkungan Hidup.</li>
  <li>Prosedur Keselamatan dan Kesehatan Kerja memberikan pengaturan tentang mekanisme melakukan pekerjaan yang sesuai standar operasional prosedur dalam bekerja untuk meminimalkan terjadinya kecelakaan yang diatur dalam UU No. 1 Tahun 1970.</li>
  <li>Kesehatan kerja berkaitan dengan kondisi lingkungan kerja yang nyaman, aman, dan disiplin. Tujuannya menghindarkan para pekerja terhadap potensi menularnya penyakit tertentu hingga stres.</li>
</ol>

<h2>Ulangan Akhir Bab 1</h2>
<h3>A. Pilihlah salah satu jawaban yang tepat.</h3>
<ol>
  <li data-answer="b" data-explain="UU No. 1 Tahun 1970 adalah peraturan pokok keselamatan kerja di seluruh wilayah hukum Indonesia.">
    Peraturan perundangan yang mengatur tentang keselamatan kerja dalam sebuah perusahaan adalah ....
    <ol type="a">
      <li>Pancasila</li>
      <li>UU No. 1 Tahun 1970</li>
      <li>UU No. 1 Tahun 1971</li>
      <li>UU No. 7 Tahun 1990</li>
      <li>UU No. 70 Tahun 1970</li>
    </ol>
  </li>
  <li data-answer="c" data-explain="Mengalami sesak napas menunjukkan kondisi kesehatan jasmani tidak layak berada di area berisiko.">
    Berikut yang bukan kriteria seseorang dikatakan dalam kondisi sehat dan dapat dinyatakan mengikuti aktivitas pekerjaan dalam sebuah perusahaan adalah ....
    <ol type="a">
      <li>tidak buta warna</li>
      <li>sehat akal dan daya ingat</li>
      <li>mengalami sesak napas ketika berada di area gas beracun</li>
      <li>mampu membaca pedoman dan tanda-tanda bahaya di lingkungan perusahaan</li>
      <li>memiliki emosional yang stabil dan dapat bersosialisasi dengan lingkungan sekitar</li>
    </ol>
  </li>
  <li data-answer="b" data-explain="Gambar petir pada tanda peringatan K3LH berfungsi memperingatkan adanya tegangan listrik tinggi atau panel berbahaya.">
    Simbol segitiga kuning bergambar petir pada panel kelistrikan laboratorium komputer berfungsi untuk memberikan ....
    <ol type="a">
      <li>imbauan menjaga kebersihan meja kerja</li>
      <li>peringatan bahaya tegangan listrik tinggi</li>
      <li>larangan membawa tas ke dalam ruangan</li>
      <li>petunjuk arah menuju ruang administrasi</li>
      <li>kewajiban menggunakan masker kain</li>
    </ol>
  </li>
  <li data-answer="a" data-explain="Sesuai Permendiknas No. 24 Tahun 2007 pada Sub-bab C, lebar ruang laboratorium komputer minimal adalah 5 meter.">
    Lebar minimum yang harus disediakan ketika membangun sebuah laboratorium komputer di sekolah adalah ....
    <ol type="a">
      <li>5 m</li>
      <li>7 m</li>
      <li>10 m</li>
      <li>20 m</li>
      <li>menyesuaikan kondisi</li>
    </ol>
  </li>
  <li data-answer="b" data-explain="Sesuai Permendiknas No. 24 Tahun 2007, rasio luas ruang laboratorium komputer adalah minimal 2 m² untuk setiap siswa.">
    Ukuran standar luas yang harus disediakan untuk seorang siswa melakukan praktik di dalam laboratorium komputer adalah ....
    <ol type="a">
      <li>1 m<sup>2</sup></li>
      <li>2 m<sup>2</sup></li>
      <li>2,5 m<sup>2</sup></li>
      <li>3 m<sup>2</sup></li>
      <li>4 m<sup>2</sup></li>
    </ol>
  </li>
  <li data-answer="a" data-explain="APAR (alat pemadam kebakaran) dan kotak P3K wajib tersedia di laboratorium agar keadaan darurat dapat ditangani cepat.">
    Peralatan wajib K3LH yang harus disediakan dalam laboratorium komputer untuk penanganan kondisi darurat adalah ....
    <ol type="a">
      <li>alat pemadam api ringan (APAR) dan kotak P3K</li>
      <li>mesin pendingin ruangan</li>
      <li>lampu dengan pencahayaan yang tinggi</li>
      <li>lampu LCD proyektor masih dalam kondisi baik</li>
      <li>poster jadwal piket harian ruangan</li>
    </ol>
  </li>
  <li data-answer="a" data-explain="Sulit berkumpul bersama keluarga dan rekan termasuk kerugian sosial/nonekonomi, bukan kerugian finansial/ekonomi.">
    Berikut yang bukan jenis kerugian di sektor ekonomi yang diakibatkan kecelakaan kerja adalah ....
    <ol type="a">
      <li>korban sulit berkumpul dengan keluarga dan teman-teman perusahaan</li>
      <li>terpotongnya gaji akibat sakit tidak masuk kerja</li>
      <li>pengusaha mengeluarkan biaya santunan kecelakaan</li>
      <li>berkurangnya jumlah hasil produksi</li>
      <li>pembayaran premi kecelakaan</li>
    </ol>
  </li>
  <li data-answer="a" data-explain="UU No. 23 Tahun 1992 mengatur aspek kesehatan jasmani, rohani, ekonomi, dan sosial pekerja.">
    Peraturan perundangan yang memberikan regulasi kebijakan tentang kesehatan kerja dalam sebuah perusahaan adalah ....
    <ol type="a">
      <li>UU No. 23 Tahun 1992</li>
      <li>UU No. 7 Tahun 1990</li>
      <li>UU No. 1 Tahun 1971</li>
      <li>UU No. 1 Tahun 1970</li>
      <li>UU No. 70 Tahun 1970</li>
    </ol>
  </li>
  <li data-answer="b" data-explain="Sarung tangan melindungi tangan siswa TJKT dari goresan komponen maupun bahaya listrik saat praktik perakitan dan instalasi.">
    Alat pelindung diri yang tepat digunakan untuk melindungi tangan sekaligus membantu pekerjaan praktik siswa jurusan TKJ adalah ....
    <ol type="a">
      <li>obeng multifungsi</li>
      <li>sarung tangan</li>
      <li>safety belt</li>
      <li>kacamata</li>
      <li>masker</li>
    </ol>
  </li>
  <li data-answer="e" data-explain="Suhu ruangan server berkaitan dengan manajemen perangkat jaringan khusus (Sub-bab C), bukan daftar kewajiban umum keselamatan kerja UU No. 1 Tahun 1970.">
    Berikut hal-hal yang tidak termasuk syarat umum keselamatan kerja perusahaan menurut regulasi keselamatan kerja adalah ....
    <ol type="a">
      <li>mencegah dan mengurangi peledakan</li>
      <li>mencegah dan mengurangi kecelakaan kerja</li>
      <li>memberi pertolongan pasca kecelakaan</li>
      <li>mencegah, mengurangi, dan memadamkan kebakaran</li>
      <li>memastikan suhu dan lembap udara yang dingin di ruangan server</li>
    </ol>
  </li>
</ol>

<h3>B. Jawablah pertanyaan-pertanyaan berikut dengan benar.</h3>
<ol>
  <li>Jelaskan perbedaan keselamatan kerja dan kesehatan kerja.</li>
  <li>Jelaskan tata cara membuat tanda atau simbol peringatan tentang potensi bahaya dalam area kerja tertentu di perusahaan.</li>
  <li>Tuliskan peranan siswa dalam menjaga keselamatan kerja ketika melakukan proses kegiatan pembelajaran praktik di laboratorium.</li>
  <li>Apa perbedaan dari kerugian secara ekonomi dan nonekonomi ketika terjadi kecelakaan? Jelaskan.</li>
  <li>Mengapa program kesehatan kerja wajib digalakkan dalam perusahaan? Jelaskan alasan Anda.</li>
</ol>`;
