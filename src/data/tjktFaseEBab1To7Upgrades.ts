import type {
  ErlanggaCmsPost,
  ErlanggaPilihanGanda,
  ErlanggaSubBab,
  ErlanggaTugasPraktik,
  ErlanggaVisualAsset,
} from '../types/erlanggaCms';

interface ChapterUpgradePatch {
  title?: string;
  seoDescription?: string;
  extraLabels: string[];
  extraSubBab: ErlanggaSubBab;
  extraRangkuman: string[];
  extraVisualAssets: ErlanggaVisualAsset[];
  extraMcqQuestions: ErlanggaPilihanGanda[];
  praktikDetail: ErlanggaTugasPraktik[];
  ensureTableInSubA?: string;
  ensureCliInSubA?: string;
}

function makeResponsiveDiagramSvg(params: {
  idPrefix: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  boxes: Array<{ tag: string; heading: string; line1: string; line2: string; stroke: string }>;
  footer: string;
}): string {
  const boxWidth = 228;
  const gap = 20;
  const startX = 38;
  const boxesSvg = params.boxes
    .slice(0, 3)
    .map((b, idx) => {
      const x = startX + idx * (boxWidth + gap);
      const arrow =
        idx < 2
          ? `<line x1="${x + boxWidth}" y1="205" x2="${x + boxWidth + gap - 4}" y2="205" stroke="var(--cov-cyan, #22d3ee)" stroke-width="2" marker-end="url(#${params.idPrefix}-arr)"></line>`
          : '';
      return `
  <rect x="${x}" y="126" width="${boxWidth}" height="158" rx="12" fill="var(--cov-card, #070b14)" stroke="${b.stroke}" stroke-width="1.5"></rect>
  <text x="${x + 18}" y="156" font-family="'Fira Code', monospace" font-size="10.5" font-weight="700" fill="${b.stroke}">${b.tag}</text>
  <text x="${x + 18}" y="184" font-family="'Plus Jakarta Sans', sans-serif" font-size="14" font-weight="800" fill="var(--cov-text, #f8fafc)">${b.heading}</text>
  <text x="${x + 18}" y="216" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">${b.line1}</text>
  <text x="${x + 18}" y="238" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">${b.line2}</text>${arrow}`;
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 350" preserveAspectRatio="xMidYMid meet" role="img" style="width:100%;height:auto;display:block;">
  <defs>
    <marker id="${params.idPrefix}-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
      <path d="M0 0 L8 4 L0 8 z" fill="var(--cov-cyan, #22d3ee)"></path>
    </marker>
  </defs>
  <rect x="8" y="8" width="784" height="334" rx="16" fill="var(--cov-bg-grad, #0f172a)" stroke="var(--cov-grid, rgba(148,163,184,0.34))" stroke-width="1.5"></rect>
  <text x="38" y="40" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-cyan, #22d3ee)">${params.eyebrow}</text>
  <text x="38" y="68" font-family="'Outfit', 'Plus Jakarta Sans', sans-serif" font-size="19" font-weight="800" fill="var(--cov-text, #f8fafc)">${params.title}</text>
  <text x="38" y="92" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">${params.subtitle}</text>
  <line x1="38" y1="108" x2="762" y2="108" stroke="var(--cov-grid, rgba(148,163,184,0.28))" stroke-width="1"></line>${boxesSvg}
  <text x="400" y="320" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10.5" fill="var(--cov-muted, #94a3b8)">${params.footer}</text>
</svg>`;
}

const CHAPTER_UPGRADES: Record<string, ChapterUpgradePatch> = {
  // ================= BAB 1: K3LH & BUDAYA KERJA 5R =================
  'bab-1-k3lh-x-tjkt': {
    title: 'Prinsip K3LH, Keselamatan Kerja Ketinggian & Budaya Kerja 5R (Bab 1)',
    seoDescription:
      'Modul Dasar TJKT Fase E Bab 1: prinsip K3LH UU No. 1/1970, ESD, keselamatan kerja di ketinggian, rambu K3, APAR CO2, dan budaya 5R.',
    extraLabels: ['Budaya Kerja 5R', 'K3LH Ketinggian', 'Fase E', 'Dasar TJKT'],
    extraSubBab: {
      kode_sub: 'D',
      judul_sub: 'Keselamatan Kerja di Ketinggian, Budaya Kerja 5R & Audit Inspeksi Bengkel',
      uraian_html: `<h3>1. Pencegahan Risiko Kerja di Ketinggian pada Instalasi TJKT</h3>
<p>Teknisi Teknik Jaringan Komputer dan Telekomunikasi tidak hanya bekerja di dalam laboratorium komputer atau ruang server, tetapi juga sering memasang antena nirkabel, <em>microwave link</em>, perangkat <em>access point outdoor</em>, maupun penarikan kabel udara di atas atap atau menara (<em>tower</em>). Berdasarkan standar K3 nasional, setiap pekerjaan yang dilakukan pada elevasi <strong>1,8 meter atau lebih</strong> dikategorikan sebagai <strong>kerja di ketinggian (<em>working at height</em>)</strong> dan wajib dilengkapi izin kerja aman serta perlengkapan pelindung jatuh pribadi.</p>
<p>Risiko utama saat bekerja di ketinggian mencakup terjatuh akibat pijakan licin, tersengat listrik saluran udara, terhempas angin kencang, serta alat kerja jatuh menimpa rekan di bawah. Oleh karena itu, teknisi wajib menerapkan prinsip <strong>tiga titik tumpu (<em>three-point contact</em>)</strong> ketika menaiki tangga atau menara—yaitu dua tangan dan satu kaki, atau dua kaki dan satu tangan selalu menempel kuat pada struktur pijakan.</p>
<ul>
  <li><strong>Full Body Harness &amp; Double Lanyard:</strong> Sabuk pengaman tubuh penuh dengan dua kait (<em>double hook</em>) yang dilengkapi <em>shock absorber</em> agar teknisi tetap terikat saat berpindah titik tambat (<em>anchor point</em>).</li>
  <li><strong>Helm Keselamatan Bertali Dagu (Chin Strap):</strong> Melindungi kepala dari benturan besi menara dan mencegah helm terlepas akibat hembusan angin.</li>
  <li><strong>Tool Bag &amp; Tool Lanyard:</strong> Kunci pas, tang crimping, dan obeng wajib dimasukkan ke tas pinggang atau diikat tali pengaman agar tidak jatuh ke area kerja bawah yang sudah dipasangi garis pembatas (<em>safety line</em>).</li>
  <li><strong>Pemeriksaan Cuaca &amp; Jarak Aman Listrik:</strong> Pekerjaan menara wajib ditunda saat hujan, petir, atau kecepatan angin berlebih serta menjaga jarak aman minimal 3 meter dari jaringan kabel listrik tegangan menengah.</li>
</ul>

<h3>2. Budaya Kerja 5R (Ringkas, Rapi, Resik, Rawat, Rajin) di Bengkel TJKT</h3>
<p>Selain keselamatan fisik, kedisiplinan bengkel diwujudkan melalui budaya kerja industri <strong>5R</strong> (adaptasi 5S Jepang: <em>Seiri, Seiton, Seiso, Seiketsu, Shitsuke</em>). Bengkel jaringan yang berantakan—penuh potongan kabel UTP, konektor RJ45 berserakan, dan rak server tanpa label—secara langsung meningkatkan risiko tersandung, salah cabut kabel produksi, hingga korsleting.</p>
<table>
  <thead>
    <tr>
      <th>Tahap 5R</th>
      <th>Istilah 5S</th>
      <th>Penerapan Nyata di Bengkel &amp; Ruang Server TJKT</th>
      <th>Indikator Keberhasilan</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Ringkas</strong></td>
      <td><em>Seiri</em></td>
      <td>Memilah alat dan bahan praktik; memisahkan kabel rusak, komponen bekas, serta barang tidak terpakai dari meja kerja.</td>
      <td>Meja praktik hanya berisi alat sesuai lembar kerja aktif.</td>
    </tr>
    <tr>
      <td><strong>Rapi</strong></td>
      <td><em>Seiton</em></td>
      <td>Menata tang crimping, LAN tester, patch cord, dan perangkat rak sesuai tempat berlabel serta jalur <em>cable management</em>.</td>
      <td>Alat ditemukan &lt; 30 detik dan semua port berlabel jelas.</td>
    </tr>
    <tr>
      <td><strong>Resik</strong></td>
      <td><em>Seiso</em></td>
      <td>Membersihkan debu pada kipas PC, rak server, lantai bengkel, dan sisa potongan jaket kabel/serat optik setiap selesai praktik.</td>
      <td>Ruang bebas debu konduktif, cairan, dan serpihan kaca optik.</td>
    </tr>
    <tr>
      <td><strong>Rawat</strong></td>
      <td><em>Seiketsu</em></td>
      <td>Membakukan SOP pengecekan harian (suhu ruang server 18–24 °C, kondisi MCB, masa berlaku APAR CO₂, dan kalibrasi alat).</td>
      <td>Checklist inspeksi mingguan terisi konsisten tanpa celah.</td>
    </tr>
    <tr>
      <td><strong>Rajin</strong></td>
      <td><em>Shitsuke</em></td>
      <td>Membiasakan disiplin APD, gelang ESD, dan pengembalian alat tepat waktu sebagai karakter kerja profesional siswa SMK.</td>
      <td>Nol kecelakaan kerja (<em>zero accident</em>) sepanjang semester.</td>
    </tr>
  </tbody>
</table>

<h3>3. Klasifikasi APAR &amp; Skrip Checklist Inspeksi K3LH Bengkel</h3>
<p>Untuk memudahkan pencatatan audit K3LH harian di laboratorium TJKT, tim teknisi dapat mencatat hasil pemeriksaan kondisi listrik, suhu rak, dan kepatuhan 5R secara terstruktur melalui perintah CLI atau log inspeksi berikut:</p>
<pre><code># Contoh pencatatan log inspeksi K3LH &amp; 5R harian Lab TJKT (Linux/Git Bash)
export LAB_AUDIT_ENDPOINT="https://internal-lab.sekolah.sch.id/api/k3lh"
export LAB_NAME="LAB-TJKT-01"

cat &lt;&lt;EOF &gt; k3lh_audit_$(date +%F).log
TANGGAL=$(date +"%Y-%m-%d %H:%M")
RUANG=$LAB_NAME
MCB_DAN_GROUNDING=OK_UNDER_5_OHM
APAR_CO2_TEKANAN=HIJAU_VALID
GELANG_ESD_1MOHM=TERSEDIA_30_UNIT
STATUS_5R=RINGKAS_RAPI_RESIK_TERPENUHI
K3_KETINGGIAN_HARNESS=LULUS_INSPEKSI
EOF
cat k3lh_audit_$(date +%F).log</code></pre>`,
      info_tik:
        'Standar industri telekomunikasi mewajibkan inspeksi visual Full Body Harness dan pengujian grounding panel listrik (< 5 Ohm) sebelum teknisi naik ke tower atau menyalakan rak server.',
      arti_kata: [
        {
          istilah: 'Full Body Harness',
          definisi:
            'Alat pelindung jatuh yang melingkupi bahu, dada, pinggang, dan paha untuk mendistribusikan gaya hentakan secara aman saat teknisi bekerja di ketinggian.',
        },
        {
          istilah: 'Budaya Kerja 5R',
          definisi:
            'Metode penataan dan kedisiplinan tempat kerja industri meliputi Ringkas, Rapi, Resik, Rawat, dan Rajin untuk mencegah kecelakaan serta meningkatkan efisiensi.',
        },
      ],
      contoh_soal: {
        soal: 'Seorang siswa ditugaskan membantu pemasangan antena access point outdoor pada tiang setinggi 4 meter di samping bengkel TJKT. Jelaskan 3 prosedur K3LH ketinggian dan 2 langkah 5R yang wajib diterapkan!',
        penyelesaian:
          'Prosedur K3LH ketinggian: (1) kenakan Full Body Harness dengan double lanyard yang dikaitkan ke anchor point kokoh serta helm bertali dagu; (2) terapkan tiga titik tumpu saat memanjat dan simpan alat di tool bag bertali; (3) pasang safety line di bawah tiang dan pastikan cuaca cerah bebas petir. Langkah 5R: (1) Ringkas & Rapi dengan hanya membawa peralatan yang dibutuhkan serta merapikan kabel outdoor menggunakan cable tie UV-resistant; (2) Resik dengan membersihkan sisa potongan kabel dan mengembalikan alat ke rak berlabel setelah selesai.',
      },
      zona_aktivitas: {
        uji_pengetahuan: [
          'Bandingkan fungsi APAR CO₂ dengan APAR air dalam penanganan kebakaran panel listrik ruang server.',
          'Jelaskan hubungan langsung antara penerapan 5R (Ringkas, Rapi, Resik) dengan penurunan risiko kecelakaan kerja di bengkel TJKT.',
        ],
        praktikum: [
          'Lakukan simulasi inspeksi kelayakan APD (gelang ESD, sepatu isolasi, helm dagu, dan full body harness) menggunakan formulir checklist bengkel.',
        ],
        eksperimen: [
          'Audit meja praktik kelompok lain berdasarkan 5 indikator 5R lalu berikan skor dan rekomendasi perbaikan.',
        ],
      },
    },
    extraRangkuman: [
      'Pekerjaan instalasi pada elevasi ≥ 1,8 meter wajib menerapkan K3LH ketinggian: full body harness, double lanyard, helm bertali dagu, tiga titik tumpu, dan zona steril di bawah area kerja.',
      'Budaya kerja 5R (Ringkas, Rapi, Resik, Rawat, Rajin) membentuk lingkungan bengkel TJKT yang aman, efisien, bebas bahaya tersandung, dan siap diaudit standar industri.',
    ],
    extraVisualAssets: [
      {
        id: 'vis-k3lh-rambu-5r-svg',
        placement: 'inline',
        target_sub_kode: 'C',
        type: 'SVG',
        judul: 'Matriks Rambu K3LH, Ketinggian & Siklus 5R Bengkel TJKT',
        caption:
          'Panduan visual kode warna rambu K3LH (Merah, Kuning, Biru, Hijau), protokol kerja ketinggian ≥ 1,8 m, dan budaya kerja 5R.',
        svg_code: makeResponsiveDiagramSvg({
          idPrefix: 'k3lh5r',
          eyebrow: 'MODUL X TJKT · BAB 1 SUB-BAB C & D',
          title: 'Rambu K3LH, Keselamatan Ketinggian &amp; Budaya 5R',
          subtitle: 'Integrasi pencegahan bahaya laboratorium, tower telekomunikasi, dan disiplin bengkel',
          boxes: [
            {
              tag: 'RAMBU K3',
              heading: '4 Warna Standar',
              line1: 'Merah: Larangan &amp; APAR CO2',
              line2: 'Kuning: Bahaya · Biru: APD · Hijau: Aman',
              stroke: 'var(--cov-amber, #fbbf24)',
            },
            {
              tag: 'KETINGGIAN ≥1,8M',
              heading: 'Proteksi Jatuh',
              line1: 'Full Body Harness + Double Hook',
              line2: '3 Titik Tumpu &amp; Tool Lanyard',
              stroke: 'var(--cov-rose, #fb7185)',
            },
            {
              tag: 'BUDAYA 5R',
              heading: 'Disiplin Bengkel',
              line1: 'Ringkas · Rapi · Resik',
              line2: 'Rawat (SOP) · Rajin (Zero Accident)',
              stroke: 'var(--cov-emerald, #34d399)',
            },
          ],
          footer: 'ZERO ACCIDENT TJKT · KEPATUHAN UU NO. 1/1970 · ESD 1 MΩ · APAR CO2 KELAS C',
        }),
        token_cost: 0,
        consistency_note: 'Mendukung Sub-Bab C (Simbol Rambu K3LH) dan Sub-Bab D (Ketinggian & 5R).',
      },
    ],
    extraMcqQuestions: [
      {
        nomor: 11,
        pertanyaan:
          '[C3] Saat melaksanakan praktik penataan ulang kabel di bengkel TJKT, siswa memisahkan kabel patch cord yang masih baik dari potongan kabel rusak serta mengeluarkan barang pribadi yang tidak diperlukan dari meja kerja. Tahap budaya kerja 5R yang sedang diterapkan adalah ....',
        opsi: ['Ringkas (Seiri)', 'Rawat (Seiketsu)', 'Rajin (Shitsuke)', 'Resik (Seiso)', 'Rapi (Seiton)'],
        kunci: 'a',
        pembahasan:
          'Ringkas (Seiri) adalah tahap memilah barang yang diperlukan dan menyingkirkan barang rusak atau tidak relevan dari area kerja agar meja bebas hambatan.',
      },
      {
        nomor: 12,
        pertanyaan:
          '[C4] Seorang teknisi jaringan akan memanjat menara setinggi 6 meter untuk mengarahkan antena radio outdoor. Jika ia hanya membawa tali tambang biasa tanpa Full Body Harness dan mulai turun hujan gerimis, keputusan paling tepat berdasarkan analisis risiko K3LH ketinggian adalah ....',
        opsi: [
          'menunda pekerjaan hingga cuaca aman serta melengkapi Full Body Harness ber-double lanyard dan helm bertali dagu',
          'tetap memanjat cepat agar pekerjaan selesai sebelum hujan deras',
          'mengikat pinggang dengan kabel UTP agar tidak mudah tergelincir',
          'meminta teman memegangi tangga dari bawah tanpa APD jatuh',
          'melepas sepatu keselamatan supaya pijakan kaki lebih terasa di besi menara',
        ],
        kunci: 'a',
        pembahasan:
          'Pekerjaan pada ketinggian ≥ 1,8 m dilarang dilakukan tanpa Full Body Harness serta wajib ditunda saat hujan/cuaca buruk karena risiko tergelincir dan sambaran petir sangat tinggi.',
      },
      {
        nomor: 13,
        pertanyaan:
          '[C5] Dalam audit laboratorium komputer berukuran 8 m × 6 m yang diisi 32 siswa, ditemukan kabel ekstensi melintang di lorong pintu keluar dan APAR yang tersedia berjenis air bertekanan. Evaluasi paling tepat untuk memperbaiki kondisi darurat laboratorium tersebut adalah ....',
        opsi: [
          'mengurangi kapasitas sesi menjadi maksimal 24 siswa (rasio 2 m²/siswa), merapikan jalur kabel ke tray dinding, dan mengganti APAR menjadi tipe CO₂ untuk kebakaran listrik kelas C',
          'menambah dua meja lagi di dekat pintu darurat agar seluruh 32 siswa mendapat tempat duduk',
          'membiarkan APAR air tetap dipakai selama tidak ada percikan api besar di panel MCB',
          'menutup kabel ekstensi dengan kardus agar tidak terlihat dari pintu masuk',
          'mematikan seluruh ventilasi ruangan agar debu dari luar tidak masuk ke casing PC',
        ],
        kunci: 'a',
        pembahasan:
          'Luas 48 m² sesuai Permendiknas 24/2007 (2 m²/siswa) ideal untuk maks 24 siswa; kabel harus masuk tray agar lorong evakuasi bebas, dan kebakaran listrik wajib memakai APAR CO₂ non-konduktif.',
      },
      {
        nomor: 14,
        pertanyaan:
          '[C5] Setelah insiden kerusakan dua modul RAM baru akibat teknisi menyentuh pin emas di atas lantai berkarpet tanpa pelindung, kebijakan SOP K3LH & 5R jangka panjang yang paling efektif diterapkan di bengkel TJKT adalah ....',
        opsi: [
          'mewajibkan alas kerja anti-statis, gelang ESD 1 MΩ terhubung ground, pemeriksaan grounding berkala (Rawat), serta pembiasaan audit pra-praktik (Rajin)',
          'melarang siswa menyentuh RAM selamanya dan hanya belajar melalui video',
          'menyiram lantai karpet dengan air setiap pagi untuk menghilangkan listrik statis',
          'membungkus modul RAM dengan kertas koran saat akan dipasang ke slot DIMM',
          'membiarkan PSU tetap tersambung ke listrik AC 220V saat mengganti RAM',
        ],
        kunci: 'a',
        pembahasan:
          'Kerusakan dipicu Electrostatic Discharge (ESD). Solusi terukur adalah mengombinasikan kontrol teknis (alas ESD + gelang 1 MΩ ter-ground) dan pembakuan 5R (Rawat & Rajin).',
      },
      {
        nomor: 15,
        pertanyaan:
          '[C5] Seorang kepala bengkel ingin memilih indikator audit bulanan terbaik untuk membuktikan bahwa budaya kerja 5R (hingga tahap Rajin) dan keselamatan kerja benar-benar berjalan efektif di laboratorium TJKT. Kombinasi metrik evaluasi yang paling valid adalah ....',
        opsi: [
          'catatan nol kecelakaan/nyaris celaka, waktu pencarian alat < 30 detik, kepatuhan checklist ESD & MCB mingguan, serta konsistensi pengembalian alat berlabel tanpa teguran',
          'jumlah poster motivasi yang ditempel di dinding meskipun meja praktik tetap penuh kabel kusut',
          'kecepatan siswa meninggalkan ruangan segera setelah bel berbunyi tanpa merapikan kursi',
          'banyaknya perangkat cadangan yang dibeli setiap bulan untuk mengganti alat rusak',
          'lama waktu komputer dinyalakan setiap hari tanpa memeriksa suhu ruang server',
        ],
        kunci: 'a',
        pembahasan:
          'Evaluasi tingkat C5 menuntut indikator terukur yang mencerminkan seluruh 5R sekaligus keselamatan kerja: zero accident, keterlacakan alat, kepatuhan checklist Rawat, dan disiplin mandiri (Rajin).',
      },
    ],
    praktikDetail: [
      {
        nomor: 1,
        judul: 'Inspeksi K3LH 10 Titik & Audit Budaya Kerja 5R Lab TJKT',
        instruksi:
          'Laksanakan pemeriksaan menyeluruh pada 10 titik keselamatan listrik, ergonomi, APAR CO₂, dan 5 indikator 5R di laboratorium komputer.',
        panduan_kerja:
          'Gunakan lembar checklist, ukur kondisi kabel power/tray, verifikasi ketersediaan gelang ESD 1 MΩ, dokumentasikan temuan sebelum-sesudah, dan buat log inspeksi.',
        rubrik_penilaian:
          'Ketepatan identifikasi bahaya (35%), kelengkapan bukti 5R (35%), dan ketajaman rekomendasi mitigasi (30%).',
      },
      {
        nomor: 2,
        judul: 'Simulasi Prosedur K3LH Kerja di Ketinggian & Pemetaan Rambu K3',
        instruksi:
          'Susun denah penempatan rambu merah/kuning/biru/hijau serta peragakan pengecekan APD kerja di ketinggian (Full Body Harness, helm dagu, tool lanyard) di permukaan datar.',
        panduan_kerja:
          'Periksa keutuhan webbing dan pengait double hook, demonstrasikan prinsip tiga titik tumpu, lalu susun SOP darurat korsleting listrik.',
        rubrik_penilaian:
          'Akurasi pemetaan rambu (30%), ketepatan prosedur APD ketinggian (40%), dan kejelasan SOP darurat (30%).',
      },
    ],
  },

  // ================= BAB 2: PERAKITAN KOMPUTER & DATA CENTER =================
  'bab-2-perakitan-komputer-x-tjkt': {
    title: 'Perakitan Komputer, Perangkat Keras Data Center, BIOS/UEFI & POST',
    seoDescription:
      'Modul Dasar TJKT Fase E Bab 2: komponen PC, perakitan anti-ESD, perangkat keras data center (rack, UPS, PDU, RAID), BIOS/UEFI, dan POST.',
    extraLabels: ['Data Center', 'Perangkat Keras', 'RAID', 'Fase E'],
    extraSubBab: {
      kode_sub: 'D',
      judul_sub: 'Perangkat Keras Data Center: Rack Server, PDU, UPS Redundan & Sistem Penyimpanan RAID',
      uraian_html: `<h3>1. Perbedaan PC Workstation vs Perangkat Keras Data Center</h3>
<p>Setelah memahami komponen komputer personal (PC), peserta didik TJKT Fase E perlu mengenal perangkat keras berskala industri di dalam <strong>Data Center</strong>. Berbeda dengan PC desktop yang beroperasi 8–10 jam sehari, perangkat keras <em>data center</em> dirancang beroperasi <strong>24 jam nonstop (24/7)</strong> dengan keandalan tinggi (<em>high availability</em>), dukungan penggantian komponen tanpa mematikan mesin (<em>hot-swap</em>), serta manajemen termal terarah (<em>hot aisle / cold aisle</em>).</p>
<table>
  <thead>
    <tr>
      <th>Komponen / Aspek</th>
      <th>PC Desktop / Workstation Lab</th>
      <th>Perangkat Keras Data Center (Enterprise)</th>
      <th>Fungsi Kritis di Jaringan</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Casing &amp; Form Factor</strong></td>
      <td>Tower ATX / Micro-ATX diletakkan di meja/lantai</td>
      <td><strong>Rackmount Server (1U, 2U, 4U)</strong> dipasang di kabinet Rack 42U standar 19 inci</td>
      <td>Kepadatan tinggi, aliran udara depan-ke-belakang rapi.</td>
    </tr>
    <tr>
      <td><strong>Memori (RAM)</strong></td>
      <td>DDR4/DDR5 Non-ECC</td>
      <td><strong>ECC Registered RAM</strong> (mendeteksi &amp; mengoreksi bit error otomatis)</td>
      <td>Mencegah <em>kernel panic</em> dan korupsi data transaksi.</td>
    </tr>
    <tr>
      <td><strong>Catu Daya &amp; Distribusi</strong></td>
      <td>1 unit PSU tunggal + stopkontak biasa</td>
      <td><strong>Redundant PSU (1+1)</strong>, <strong>PDU</strong> (<em>Power Distribution Unit</em>), <strong>UPS Online</strong> &amp; Genset</td>
      <td>Menjaga server tetap hidup saat satu jalur listrik padam.</td>
    </tr>
    <tr>
      <td><strong>Penyimpanan Data</strong></td>
      <td>1–2 SSD NVMe/SATA tunggal</td>
      <td>Array disk <strong>SAS/NVMe Enterprise</strong> dengan konfigurasi <strong>RAID 1 / RAID 5 / RAID 10</strong></td>
      <td>Redundansi data jika salah satu disk mengalami kegagalan.</td>
    </tr>
  </tbody>
</table>

<h3>2. Pengenalan Konfigurasi RAID &amp; Verifikasi Hardware via CLI</h3>
<p>Di ruang server, kegagalan satu hard disk tidak boleh menghentikan layanan sekolah atau perusahaan. Oleh karena itu digunakan <strong>RAID (<em>Redundant Array of Independent Disks</em>)</strong> dengan pola utama berikut:</p>
<ul>
  <li><strong>RAID 1 (Mirroring):</strong> Mencerminkan data identik ke 2 disk agar layanan tetap berjalan saat 1 disk rusak.</li>
  <li><strong>RAID 5 (Striping + Paritas):</strong> Memakai minimal 3 disk dengan paritas terdistribusi untuk keseimbangan kapasitas dan keandalan.</li>
  <li><strong>RAID 10 (1+0):</strong> Menggabungkan kecepatan striping dan keamanan mirroring pada minimal 4 disk untuk beban database 24/7.</li>
</ul>
<p>Teknisi juga memeriksa spesifikasi CPU, RAM, suhu, dan status penyimpanan melalui perintah CLI berikut:</p>
<pre><code># Verifikasi spesifikasi perangkat keras PC &amp; Server di Linux / PowerShell
lscpu | grep -E "Model name|CPU\(s\)"
free -h
lsblk -o NAME,SIZE,TYPE,FSTYPE,MODEL
# Pada Windows PowerShell:
# Get-CimInstance Win32_Processor | Select-Object Name, NumberOfCores
# Get-PhysicalDisk | Select-Object FriendlyName, MediaType, HealthStatus</code></pre>`,
      info_tik:
        'Satu satuan tinggi rak server disebut 1U (1,75 inci atau 44,45 mm). Rak standar Data Center berukuran 42U dan menggunakan manajemen lorong dingin (cold aisle) serta lorong panas (hot aisle) untuk efisiensi pendinginan.',
      arti_kata: [
        {
          istilah: 'ECC RAM',
          definisi:
            'Error-Correcting Code RAM, memori khusus server yang mampu mendeteksi dan memperbaiki kesalahan bit tunggal secara otomatis agar sistem tetap stabil.',
        },
        {
          istilah: 'PDU (Power Distribution Unit)',
          definisi:
            'Unit distribusi daya kelas industri di dalam rak server yang membagi listrik dari UPS secara terukur ke banyak perangkat rackmount.',
        },
      ],
      contoh_soal: {
        soal: 'Sebuah server e-learning sekolah akan menyimpan database nilai dan ujian siswa secara 24/7 menggunakan 4 buah SSD enterprise. Jelaskan mengapa server tersebut membutuhkan Redundant PSU, UPS, dan RAID 10 dibanding PC desktop biasa!',
        penyelesaian:
          'Redundant PSU (1+1) menjamin server tetap menyala walau satu modul power supply rusak; UPS menyediakan daya cadangan saat listrik PLN padam agar database tidak korup; sedangkan RAID 10 pada 4 SSD memberikan performa baca/tulis cepat sekaligus ketahanan terhadap kerusakan disk tanpa kehilangan data nilai.',
      },
      zona_aktivitas: {
        uji_pengetahuan: [
          'Jelaskan perbedaan fungsi PSU tunggal pada PC desktop dengan kombinasi Redundant PSU + PDU + UPS pada rak server Data Center.',
        ],
        praktikum: [
          'Jalankan perintah verifikasi perangkat keras (`lscpu`/`free -h` atau PowerShell `Get-PhysicalDisk`) di PC laboratorium lalu catat model CPU, kapasitas RAM, dan jenis storage pada tabel inventaris.',
        ],
        eksperimen: [
          'Bandingkan kapasitas efektif penyimpanan dari 4 disk masing-masing 1 TB jika dikonfigurasi sebagai RAID 0, RAID 10, dan RAID 5.',
        ],
      },
    },
    extraRangkuman: [
      'Perangkat keras Data Center menggunakan rackmount server (1U–4U) di dalam kabinet 42U, ECC RAM, Redundant PSU, PDU, UPS Online, dan array penyimpanan RAID untuk menjamin ketersediaan layanan 24/7.',
      'Verifikasi perangkat keras pasca-perakitan dilakukan melalui BIOS/UEFI, diagnosa kode beep POST / EZ Debug LED, serta perintah inventaris CLI.',
    ],
    extraVisualAssets: [
      {
        id: 'vis-rakit-datacenter-svg',
        placement: 'inline',
        target_sub_kode: 'A',
        type: 'SVG',
        judul: 'Arsitektur Hardware PC Workstation hingga Rack Server Data Center',
        caption:
          'Perbandingan aliran komponen inti motherboard (CPU, RAM, NVMe, PSU) dan infrastruktur rak server Data Center 42U (PDU, UPS, RAID).',
        svg_code: makeResponsiveDiagramSvg({
          idPrefix: 'hw2dc',
          eyebrow: 'MODUL X TJKT · BAB 2 SUB-BAB A & D',
          title: 'Komponen PC Workstation vs Infrastruktur Data Center',
          subtitle: 'Evolusi perangkat keras dari meja praktik hingga ruang server 24/7 ber-redundansi',
          boxes: [
            {
              tag: 'PC WORKSTATION',
              heading: 'Motherboard &amp; CPU',
              line1: 'Socket LGA/AM5 · DDR4/5',
              line2: 'NVMe PCIe · PSU 80+ Bronze',
              stroke: 'var(--cov-blue, #38bdf8)',
            },
            {
              tag: 'RACK SERVER 42U',
              heading: 'Enterprise Hardware',
              line1: 'Server 1U/2U · ECC RAM',
              line2: 'Hot-Swap RAID 1 / 5 / 10',
              stroke: 'var(--cov-emerald, #34d399)',
            },
            {
              tag: 'DAYA &amp; TERMAL',
              heading: 'UPS, PDU &amp; Cooling',
              line1: 'Redundant PSU (1+1) + PDU',
              line2: 'Cold/Hot Aisle · Suhu 18–24°C',
              stroke: 'var(--cov-amber, #fbbf24)',
            },
          ],
          footer: 'CEK KOMPATIBILITAS SOCKET · PASANG STANDOFF · UJI POST (1 BEEP) · VERIFIKASI CLI',
        }),
        token_cost: 0,
        consistency_note: 'Mendukung Sub-Bab A (Arsitektur Hardware PC) dan Sub-Bab D (Data Center).',
      },
    ],
    extraMcqQuestions: [
      {
        nomor: 11,
        pertanyaan:
          '[C2] Komponen khusus di dalam kabinet rak server 42U yang berfungsi membagi pasokan listrik dari UPS secara terukur ke berbagai perangkat rackmount disebut ....',
        opsi: [
          'PDU (Power Distribution Unit)',
          'KVM Switch',
          'Patch Panel RJ45',
          'Thermal Paste',
          'CMOS Battery',
        ],
        kunci: 'a',
        pembahasan:
          'PDU (Power Distribution Unit) adalah unit distribusi daya kelas industri di dalam rak server untuk menyalurkan daya listrik dari UPS ke server dan switch secara teratur.',
      },
      {
        nomor: 12,
        pertanyaan:
          '[C3] Ketika merakit server produksi berkapasitas 4 disk SAS masing-masing 2 TB dengan target ketahanan kerusakan disk tinggi sekaligus kecepatan baca/tulis optimal untuk database, konfigurasi RAID yang paling tepat diterapkan adalah ....',
        opsi: ['RAID 10', 'RAID 0', 'JBOD tanpa paritas', 'Single Disk MBR', 'Swap Partition'],
        kunci: 'a',
        pembahasan:
          'RAID 10 (1+0) menggabungkan striping (kinerja tinggi) dan mirroring (redundansi kuat) dengan syarat minimal 4 disk sehingga sangat ideal untuk database produksi.',
      },
      {
        nomor: 13,
        pertanyaan:
          '[C4] Setelah perakitan PC selesai dan tombol power ditekan, kipas CPU berputar tetapi layar tetap hitam dengan lampu EZ Debug LED menyala terus pada indikator DRAM. Langkah isolasi masalah yang paling sistematis adalah ....',
        opsi: [
          'mematikan daya AC, melepas modul RAM, membersihkan kontak emas dengan aman, lalu memasang ulang 1 keping RAM pada slot utama hingga klik',
          'langsung memformat SSD NVMe menggunakan komputer lain',
          'mengganti kabel LAN dari switch ke port RJ45 motherboard',
          'melepas pasta termal dari permukaan prosesor agar suhu turun',
          'menambahkan stiker pelindung pada pin slot PCIe x16',
        ],
        kunci: 'a',
        pembahasan:
          'Indikator DRAM pada EZ Debug LED menandakan kegagalan deteksi memori saat POST. Reseating modul RAM satu per satu dalam kondisi daya mati adalah langkah diagnosa paling akurat.',
      },
      {
        nomor: 14,
        pertanyaan:
          '[C5] Sebuah laboratorium merakit 10 PC baru dengan motherboard ATX, namun teknisi pemula lupa memasang baut kuningan (standoff) di beberapa lubang dan langsung menyekrup motherboard ke pelat besi casing. Evaluasi risiko teknis paling kritis dari kesalahan tersebut adalah ....',
        opsi: [
          'jalur solder di sisi belakang motherboard dapat menyentuh pelat logam casing sehingga memicu hubung singkat (short circuit) yang merusak komponen saat daya dinyalakan',
          'kapasitas penyimpanan SSD NVMe akan berkurang setengah dari spesifikasi pabrik',
          'resolusi layar monitor otomatis terkunci di mode hitam-putih',
          'kecepatan kipas PSU akan bertambah dua kali lipat tanpa efek listrik',
          'sistem operasi Linux tidak akan mengenali tata letak keyboard Indonesia',
        ],
        kunci: 'a',
        pembahasan:
          'Standoff memberi jarak isolasi antara PCB motherboard dan rangka logam casing. Tanpa standoff, pin solder dapat bersentuhan langsung dengan logam casing dan menyebabkan korsleting fatal.',
      },
      {
        nomor: 15,
        pertanyaan:
          '[C5] Manajemen sekolah meminta rekomendasi pengadaan mesin untuk server CBT ujian online yang melayani 300 siswa serentak. Dibanding membeli PC gaming bertenaga tinggi, argumen arsitektural paling kuat untuk memilih Rackmount Server Data Center adalah ....',
        opsi: [
          'server enterprise dilengkapi ECC RAM, Redundant PSU (1+1), manajemen jarak jauh (IPMI/iDRAC), dan penyimpanan hot-swap RAID yang meminimalkan downtime saat ujian berlangsung',
          'server enterprise memiliki lampu RGB yang memudahkan teknisi melihat rak di ruang gelap',
          'server enterprise tidak memerlukan sistem pendingin ruangan maupun UPS',
          'PC gaming tidak mampu menjalankan protokol jaringan TCP/IP atau HTTP',
          'rackmount server hanya memakai daya 5 Watt sehingga dapat dinyalakan dengan baterai jam',
        ],
        kunci: 'a',
        pembahasan:
          'Keunggulan utama perangkat keras Data Center dibanding PC gaming adalah keandalan 24/7: ECC RAM mencegah crash memori, Redundant PSU + RAID menjaga kontinuitas layanan, dan IPMI mempermudah kontrol jarak jauh.',
      },
    ],
    praktikDetail: [
      {
        nomor: 1,
        judul: 'Perakitan PC Anti-ESD, Konfigurasi UEFI & Pengujian POST',
        instruksi:
          'Rakit unit PC sesuai SOP anti-ESD, atur mode UEFI & urutan boot, lalu dokumentasikan hasil uji POST (kode beep, deteksi CPU/RAM/SSD, suhu normal).',
        panduan_kerja:
          'Pasang gelang ESD, pasang CPU/cooler/RAM di luar casing, pasang standoff, sambungkan 24-pin + 8-pin EPS + F_PANEL, masuk UEFI, dan catat seluruh parameter.',
        rubrik_penilaian:
          'Kepatuhan ESD & kerapian kabel (35%), keberhasilan POST tanpa error (35%), dan ketepatan konfigurasi UEFI (30%).',
      },
      {
        nomor: 2,
        judul: 'Audit Inventaris Hardware CLI & Desain Spesifikasi Rak Server Mini',
        instruksi:
          'Jalankan perintah inventaris perangkat keras via CLI dan rancang diagram penempatan 1 unit UPS, 1 PDU, 1 Switch, dan 2 Server 2U pada kabinet rak.',
        panduan_kerja:
          'Rekam keluaran `lscpu`/`lsblk` atau PowerShell, lalu hitung kebutuhan total ruang rak (dalam satuan U) dan skema RAID untuk penyimpanan.',
        rubrik_penilaian:
          'Kelengkapan log CLI (30%), akurasi rancangan rak 1U–4U + PDU/UPS (40%), dan ketepatan analisis RAID (30%).',
      },
    ],
  },

  // ================= BAB 3: INSTALASI SISTEM OPERASI =================
  'bab-3-instalasi-sistem-operasi-x-tjkt': {
    title: 'Instalasi Sistem Operasi, Manajemen Partisi, Driver & Aplikasi Dasar',
    seoDescription:
      'Modul Dasar TJKT Fase E Bab 3: media bootable UEFI-GPT vs MBR, sistem berkas NTFS/ext4, urutan instalasi driver resmi, dan verifikasi CLI.',
    extraLabels: ['UEFI GPT', 'File System', 'Driver Resmi', 'Fase E'],
    extraSubBab: {
      kode_sub: 'D',
      judul_sub: 'Perbandingan Skema Partisi, Sistem Berkas & Otomasi Verifikasi Pascainstalasi',
      uraian_html: `<h3>1. Perbandingan Skema Partisi (MBR vs GPT) dan Sistem Berkas</h3>
<p>Keberhasilan instalasi sistem operasi di lingkungan laboratorium maupun server sangat ditentukan oleh kecocokan antara mode firmware (Legacy BIOS vs UEFI), skema tabel partisi (<strong>MBR</strong> vs <strong>GPT</strong>), serta pemilihan sistem berkas (<em>file system</em>). Kesalahan memilih skema partisi saat membuat media bootable di Rufus atau Ventoy merupakan penyebab paling sering munculnya galat <em>"Windows cannot be installed to this disk"</em>.</p>
<table>
  <thead>
    <tr>
      <th>Aspek Teknis</th>
      <th>MBR (Master Boot Record)</th>
      <th>GPT (GUID Partition Table)</th>
      <th>Rekomendasi Praktik TJKT</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Mode Firmware</strong></td>
      <td>Legacy BIOS (CSM)</td>
      <td><strong>UEFI Modern + Secure Boot</strong></td>
      <td>Gunakan UEFI + GPT untuk semua PC modern.</td>
    </tr>
    <tr>
      <td><strong>Batas Kapasitas Disk</strong></td>
      <td>Maksimal 2 TB</td>
      <td>Hingga 9,4 ZB (sangat besar)</td>
      <td>Wajib GPT untuk SSD/HDD ≥ 2 TB.</td>
    </tr>
    <tr>
      <td><strong>Jumlah Partisi Primer</strong></td>
      <td>Maksimal 4 partisi primer</td>
      <td>Hingga 128 partisi (di Windows)</td>
      <td>Memudahkan skema <em>dual-boot</em> Windows &amp; Linux.</td>
    </tr>
    <tr>
      <td><strong>Sistem Berkas Utama</strong></td>
      <td>NTFS / FAT32 / ext4</td>
      <td><strong>ESP (FAT32) + NTFS / ext4 / XFS</strong></td>
      <td>Pisahkan partisi sistem (C: atau <code>/</code>) dari data (D: atau <code>/home</code>).</td>
    </tr>
  </tbody>
</table>

<h3>2. Skrip Verifikasi Driver, Integritas ISO &amp; Kesehatan OS via CLI</h3>
<p>Setelah sistem operasi selesai dipasang, ikuti urutan instalasi dan validasi pascainstalasi berikut agar tidak muncul tanda seru kuning pada Device Manager:</p>
<ul>
  <li><strong>Prioritas Driver Resmi:</strong> Pasang berurutan dari <em>Chipset</em> → <em>Storage/MEI</em> → <em>GPU</em> → <em>LAN/Wi-Fi</em> → <em>Audio</em> dari situs resmi vendor.</li>
  <li><strong>Pemisahan Partisi &amp; Cadangan:</strong> Pisahkan partisi sistem dari data siswa lalu buat <em>System Restore Point</em> bersih.</li>
</ul>
<pre><code># 1. Verifikasi hash SHA-256 berkas ISO sebelum membuat media bootable
sha256sum ubuntu-24.04-desktop-amd64.iso

# 2. Verifikasi partisi GPT/ESP &amp; driver perangkat keras di Linux
lsblk -f
lspci -k | grep -A 2 -E "VGA|Ethernet|Network"

# 3. Verifikasi driver bermasalah &amp; status aktivasi di Windows PowerShell
# Get-PnpDevice -Status Error | Select-Object Class, FriendlyName, InstanceId
# systeminfo | findstr /B /C:"OS Name" /C:"OS Version" /C:"BIOS Version"</code></pre>`,
      info_tik:
        'Pemisahan partisi sistem (C: pada Windows atau mount point / pada Linux) dari partisi data pengguna (D: atau /home) memungkinkan teknisi melakukan instalasi ulang OS saat sistem rusak tanpa menghapus berkas tugas siswa.',
      arti_kata: [
        {
          istilah: 'EFI System Partition (ESP)',
          definisi:
            'Partisi kecil berformat FAT32 (umumnya 100–512 MB) pada disk GPT yang menyimpan bootloader UEFI agar komputer dapat memuat sistem operasi.',
        },
        {
          istilah: 'Checksum SHA-256',
          definisi:
            'Sidik jari kriptografis berkas ISO untuk memastikan citra sistem operasi yang diunduh utuh, tidak korup, dan asli dari pengembang resmi.',
        },
      ],
      contoh_soal: {
        soal: 'Saat instalasi Windows 11 pada SSD NVMe baru berkapasitas 1 TB dengan mode UEFI aktif, installer menolak melanjutkan dengan pesan bahwa disk masih bertipe MBR. Bagaimana langkah perbaikan yang benar tanpa mengganti SSD?',
        penyelesaian:
          'Buka Command Prompt installer (Shift + F10), jalankan `diskpart`, pilih SSD target (`list disk` -> `select disk 0`), bersihkan tabel lama jika belum berisi data (`clean`), lalu ubah ke GPT dengan perintah `convert gpt`. Setelah itu muat ulang daftar partisi dan lanjutkan instalasi bersih.',
      },
      zona_aktivitas: {
        uji_pengetahuan: [
          'Mengapa driver Chipset wajib diinstal terlebih dahulu sebelum driver GPU, LAN/Wi-Fi, dan Audio?',
        ],
        praktikum: [
          'Lakukan verifikasi checksum SHA-256 berkas ISO Linux/Windows dan jalankan perintah pengecekan driver (`lspci -k` atau `Get-PnpDevice -Status Error`) setelah instalasi selesai.',
        ],
        eksperimen: [
          'Uji perbandingan waktu boot dan penggunaan memori antara instalasi OS bersih dengan instalasi yang memiliki banyak aplikasi startup aktif.',
        ],
      },
    },
    extraRangkuman: [
      'Skema partisi GPT dipadukan dengan mode UEFI menyediakan dukungan disk > 2 TB, Secure Boot, partisi ESP (FAT32), serta kemudahan dual-boot Windows dan Linux.',
      'Verifikasi checksum SHA-256 ISO, instalasi driver resmi secara berurutan, pemisahan partisi data, dan pembuatan Restore Point menjadi standar operasional instalasi OS di bengkel TJKT.',
    ],
    extraVisualAssets: [
      {
        id: 'vis-os-partisi-svg',
        placement: 'inline',
        target_sub_kode: 'B',
        type: 'SVG',
        judul: 'Struktur Partisi Disk GPT/UEFI & Urutan Instalasi Driver Resmi',
        caption:
          'Pemetaan partisi ESP FAT32, sistem operasi, partisi data terpisah, serta urutan prioritas pemasangan driver perangkat keras.',
        svg_code: makeResponsiveDiagramSvg({
          idPrefix: 'osgpt',
          eyebrow: 'MODUL X TJKT · BAB 3 SUB-BAB B & D',
          title: 'Tata Letak Partisi GPT/UEFI &amp; Prioritas Driver',
          subtitle: 'Menjamin keamanan data pengguna saat instalasi ulang dan stabilitas perangkat keras',
          boxes: [
            {
              tag: 'PARTISI GPT',
              heading: 'ESP + Sistem + Data',
              line1: 'ESP FAT32 (Bootloader UEFI)',
              line2: 'C: / root terpisah dari D: / home',
              stroke: 'var(--cov-blue, #38bdf8)',
            },
            {
              tag: 'URUTAN DRIVER',
              heading: 'Chipset ke Periferal',
              line1: '1. Chipset &amp; Storage · 2. GPU',
              line2: '3. LAN / Wi-Fi · 4. Audio &amp; Utility',
              stroke: 'var(--cov-amber, #fbbf24)',
            },
            {
              tag: 'VERIFIKASI CLI',
              heading: 'Bebas Error &amp; Backup',
              line1: 'Cek Device Manager / lspci -k',
              line2: 'Buat Restore Point &amp; Update OS',
              stroke: 'var(--cov-emerald, #34d399)',
            },
          ],
          footer: 'VERIFIKASI SHA-256 ISO · UEFI + GPT · DRIVER VENDOR RESMI · RESTORE POINT AKTIF',
        }),
        token_cost: 0,
        consistency_note: 'Mendukung Sub-Bab B (Media Bootable & Instalasi) dan Sub-Bab D (Partisi & CLI).',
      },
    ],
    extraMcqQuestions: [
      {
        nomor: 11,
        pertanyaan:
          '[C2] Partisi khusus berformat FAT32 pada disk GPT yang berfungsi menyimpan berkas bootloader agar firmware UEFI dapat menjalankan sistem operasi adalah ....',
        opsi: [
          'EFI System Partition (ESP)',
          'Swap Area',
          'Recycle Bin',
          'Temporary Cache',
          'Master File Table',
        ],
        kunci: 'a',
        pembahasan:
          'Firmware UEFI membaca berkas bootloader (.efi) dari EFI System Partition (ESP) yang diformat FAT32 pada skema partisi GPT.',
      },
      {
        nomor: 12,
        pertanyaan:
          '[C3] Seorang siswa mengunduh berkas ISO Ubuntu Desktop 24.04 untuk praktik instalasi. Cara paling akurat memverifikasi bahwa berkas ISO tersebut tidak korup dan tidak dimodifikasi pihak ketiga sebelum ditulis ke flashdisk adalah ....',
        opsi: [
          'menghitung dan mencocokkan nilai checksum SHA-256 berkas ISO dengan hash resmi di situs pengembang',
          'memeriksa apakah nama berkas diakhiri huruf .iso saja',
          'membuka berkas ISO menggunakan aplikasi Notepad',
          'mengganti tanggal pembuatan berkas di File Explorer',
          'membandingkan warna ikon flashdisk di Windows Explorer',
        ],
        kunci: 'a',
        pembahasan:
          'Checksum SHA-256 menjamin integritas dan keaslian bit-per-bit berkas ISO dibandingkan hash resmi dari penerbit sistem operasi.',
      },
      {
        nomor: 13,
        pertanyaan:
          '[C4] Setelah instalasi sistem operasi selesai, layar PC hanya menampilkan resolusi rendah 800×600, animasi patah-patah, dan pada Device Manager terdapat perangkat "Microsoft Basic Display Adapter". Akar penyebab dan solusi tepatnya adalah ....',
        opsi: [
          'driver GPU resmi dari vendor belum terpasang sehingga perlu menginstal driver Chipset dan VGA resmi sesuai model perangkat keras',
          'kabel LAN belum tersambung ke router sehingga resolusi layar menurun',
          'baterai CMOS habis sehingga layar tidak bisa menampilkan warna 32-bit',
          'partisi hard disk masih memakai format NTFS sehingga kartu grafis terkunci',
          'BIOS perlu diubah dari mode UEFI kembali ke Legacy MBR',
        ],
        kunci: 'a',
        pembahasan:
          'Microsoft Basic Display Adapter adalah driver generik bawaan OS tanpa akselerasi perangkat keras. Menginstal driver Chipset dan GPU resmi memulihkan resolusi native dan kinerja grafis.',
      },
      {
        nomor: 14,
        pertanyaan:
          '[C5] Laboratorium TJKT sering mengalami gangguan OS akibat eksperimen siswa, sehingga teknisi harus menginstal ulang OS secara berkala namun dokumen proyek siswa tidak boleh hilang. Strategi partisi dan pemeliharaan paling optimal untuk kasus ini adalah ....',
        opsi: [
          'memisahkan partisi sistem (OS & aplikasi) dari partisi data siswa, membuat System Restore Point / image cadangan bersih, dan menerapkan akun pengguna standar non-admin',
          'menggabungkan seluruh disk 1 TB menjadi satu partisi C: agar siswa bebas menyimpan file di folder System32',
          'menghapus seluruh driver jaringan setelah instalasi agar komputer tidak bisa diperbarui',
          'memformat ulang seluruh SSD setiap hari tanpa memisahkan folder data',
          'menonaktifkan fitur proteksi sistem dan antivirus untuk menghemat ruang 500 MB',
        ],
        kunci: 'a',
        pembahasan:
          'Pemisahan partisi sistem dan data melindungi berkas proyek saat OS diinstal ulang, sedangkan image cadangan bersih dan akun standar mempercepat pemulihan lab.',
      },
      {
        nomor: 15,
        pertanyaan:
          '[C5] Seorang teknisi diminta memasang dual-boot Windows 11 dan Ubuntu Linux pada SSD NVMe 1 TB baru. Jika saat pembuatan media bootable Windows ia memilih skema MBR + BIOS Legacy, evaluasi dampak arsitektural yang paling mungkin terjadi adalah ....',
        opsi: [
          'ketidakcocokan dengan syarat UEFI + Secure Boot Windows 11 dan keterbatasan maksimal 4 partisi primer yang menyulitkan penambahan partisi root, swap, dan home Linux',
          'SSD NVMe akan otomatis berubah menjadi hard disk mekanis berkecepatan 5400 RPM',
          'kedua sistem operasi tidak dapat menggunakan alamat IPv4 pada jaringan lokal',
          'keyboard USB hanya bisa mengetik huruf kapital di kedua sistem operasi',
          'kapasitas RAM fisik terbaca menjadi dua kali lipat dari ukuran aslinya',
        ],
        kunci: 'a',
        pembahasan:
          'Windows 11 mensyaratkan UEFI/GPT + Secure Boot, dan MBR membatasi hanya 4 partisi primer sehingga menghambat tata letak partisi dual-boot modern yang rapi.',
      },
    ],
    praktikDetail: [
      {
        nomor: 1,
        judul: 'Pembuatan Media Bootable UEFI-GPT & Clean Install OS Lab',
        instruksi:
          'Verifikasi SHA-256 berkas ISO, buat bootable USB bertipe GPT-UEFI, lakukan instalasi bersih dengan pemisahan partisi sistem dan data.',
        panduan_kerja:
          'Gunakan Rufus/Ventoy mode GPT, alokasikan partisi sistem & data secara terpisah, selesaikan OOBE, lalu catat hasil partisi melalui Disk Management / `lsblk -f`.',
        rubrik_penilaian:
          'Verifikasi ISO & bootable (25%), ketepatan skema partisi GPT (40%), dan keberhasilan booting OS bersih (35%).',
      },
      {
        nomor: 2,
        judul: 'Instalasi Driver Berurutan, Aplikasi Dasar & Pembuatan Restore Point',
        instruksi:
          'Pasang driver resmi sesuai urutan prioritas, lengkapi aplikasi produktivitas/browser/IDE, dan validasi nol error perangkat melalui CLI.',
        panduan_kerja:
          'Instal Chipset → GPU → LAN/Wi-Fi → Audio, uji koneksi jaringan dan suara, jalankan perintah cek driver CLI, lalu buat Restore Point.',
        rubrik_penilaian:
          'Ketepatan urutan driver (35%), bebas error Device Manager/CLI (35%), dan kelengkapan uji fungsi & backup (30%).',
      },
    ],
  },

  // ================= BAB 4: JARINGAN DASAR, DEDICATED->CONVERGED & MEDIA TELEKOMUNIKASI =================
  'bab-4-jaringan-dasar-lan-x-tjkt': {
    title: 'Jaringan Dasar (LAN/MAN/WAN), Converged Network & Media Telekomunikasi',
    seoDescription:
      'Modul Dasar TJKT Fase E Bab 4: LAN/MAN/WAN, UTP & fiber optic, transisi dedicated ke converged network, 3G/4G/5G, VSAT, microwave, dan WLAN.',
    extraLabels: ['Converged Network', '5G & VSAT', 'Microwave Link', 'LAN MAN WAN', 'Fase E'],
    extraSubBab: {
      kode_sub: 'D',
      judul_sub: 'Evolusi Jaringan Dedicated ke Converged & Ekosistem Media Telekomunikasi Modern',
      uraian_html: `<h3>1. Transisi Jaringan Dedicated Menuju Converged Network</h3>
<p>Pada era telekomunikasi tradisional, setiap jenis layanan membutuhkan infrastruktur jaringan terpisah atau <strong>jaringan <em>dedicated</em></strong>: kabel telepon tembaga (PSTN) khusus suara, kabel koaksial khusus siaran televisi, dan kabel LAN tersendiri khusus data komputer. Model ini mahal dalam biaya perawatan, boros jalur kabel, dan sulit dikembangkan ketika organisasi bertumbuh.</p>
<p>Perkembangan protokol TCP/IP mendorong transformasi menuju <strong>jaringan <em>converged</em> (jaringan terkonvergensi)</strong>, di mana lalu lintas <strong>data, suara (VoIP), dan video (IPTV / konferensi video)</strong> dikirim secara bersamaan di atas satu infrastruktur jaringan IP terpadu. Agar percakapan suara dan video tidak tersendat oleh unduhan berkas besar, jaringan <em>converged</em> menerapkan mekanisme prioritas trafik <strong>QoS (<em>Quality of Service</em>)</strong>.</p>

<h3>2. Perbandingan Media Komunikasi Modern (3G/4G/5G, VSAT, Microwave Link, Fiber Optic &amp; WLAN)</h3>
<p>Dalam perencanaan konektivitas dari ruang kelas hingga wilayah terpencil (3T), teknisi TJKT memadukan berbagai media transmisi kabel maupun nirkabel sesuai jarak, kapasitas <em>bandwidth</em>, dan kondisi geografis:</p>
<table>
  <thead>
    <tr>
      <th>Media / Teknologi</th>
      <th>Karakteristik &amp; Media</th>
      <th>Kelebihan Utama</th>
      <th>Penerapan Nyata TJKT</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Seluler 3G / 4G LTE / 5G</strong></td>
      <td>Gelombang radio seluler (BTS / eNodeB / gNodeB)</td>
      <td>Mobilitas tinggi; 5G mendukung eMBB, latensi ultra-rendah (URLLC), dan mMTC IoT.</td>
      <td>Akses mobile, cadangan uplink kantor, dan perangkat IoT luas.</td>
    </tr>
    <tr>
      <td><strong>VSAT (Satelit GEO/LEO)</strong></td>
      <td>Antena parabola (<em>dish</em>), BUC, LNB menuju satelit</td>
      <td>Menjangkau pulau terpencil, lautan, dan wilayah 3T tanpa kabel darat.</td>
      <td>Konektivitas sekolah daerah 3T, tambang, dan kapal laut.</td>
    </tr>
    <tr>
      <td><strong>Microwave Link</strong></td>
      <td>Gelombang mikro <em>Point-to-Point</em> (IDU + ODU)</td>
      <td>Kapasitas besar jarak beberapa km; syarat utama <em>Line of Sight</em> (LoS) bebas halangan.</td>
      <td><em>Backhaul</em> antar-BTS dan penghubung gedung antar-kampus.</td>
    </tr>
    <tr>
      <td><strong>Fiber Optic (SMF/MMF)</strong></td>
      <td>Pulsa cahaya pada inti kaca/silika (FTTH/GPON)</td>
      <td>Kecepatan multi-gigabit, jarak puluhan km, dan kebal interferensi elektromagnetik (EMI).</td>
      <td><em>Backbone</em> ISP, antar-gedung Data Center, dan layanan FTTH.</td>
    </tr>
    <tr>
      <td><strong>WLAN (IEEE 802.11)</strong></td>
      <td>Wi-Fi 2,4 GHz, 5 GHz, dan 6 GHz (Wi-Fi 5/6/6E)</td>
      <td>Fleksibel tanpa kabel untuk banyak perangkat klien (laptop/HP) dalam gedung.</td>
      <td>Hotspot ruang kelas, perpustakaan, dan kantor modern.</td>
    </tr>
  </tbody>
</table>

<h3>3. Verifikasi Status Link Kabel &amp; Nirkabel Melalui CLI</h3>
<p>Sebelum menyerahkan instalasi jaringan ke pengguna, teknisi wajib memverifikasi tiga parameter fisik dan nirkabel berikut melalui perintah CLI:</p>
<ul>
  <li><strong>Negosiasi Ethernet:</strong> Pastikan <em>Speed</em> (100/1000 Mbps) dan <em>Full-Duplex</em> terdeteksi normal tanpa paket galat.</li>
  <li><strong>Kualitas Kanal WLAN:</strong> Pastikan kekuatan sinyal RSSI stabil dan tidak bertabrakan kanal dengan Access Point sekitar.</li>
</ul>
<pre><code># Cek status link Ethernet &amp; kecepatan negosiasi (Linux)
ip -br link show
ethtool eth0 | grep -E "Speed|Duplex|Link detected"

# Cek kekuatan sinyal &amp; kanal WLAN aktif (Windows CMD / Linux)
# Windows: netsh wlan show interfaces
iw dev wlan0 link</code></pre>`,
      info_tik:
        'Dalam jaringan converged, paket suara VoIP dan konferensi video diberi antrean prioritas QoS lebih tinggi dibanding trafik unduhan massal agar delay (< 150 ms) dan jitter (< 30 ms) tetap terjaga.',
      arti_kata: [
        {
          istilah: 'Converged Network',
          definisi:
            'Arsitektur jaringan berbasis IP terpadu yang menyalurkan trafik data, suara (VoIP), dan video secara bersamaan di atas satu infrastruktur fisik dengan kendali QoS.',
        },
        {
          istilah: 'Line of Sight (LoS)',
          definisi:
            'Kondisi lintasan gelombang radio lurus tanpa halangan fisik (gedung/bukit/pohon) antara antena pemancar dan penerima pada tautan Microwave Link.',
        },
      ],
      contoh_soal: {
        soal: 'Sebuah sekolah kejuruan di daerah kepulauan ingin menghubungkan 2 gedung yang berjarak 800 meter (terhalang jalan raya) sekaligus menyediakan internet bagi seluruh kelas, telepon IP antar-ruang, dan CCTV dalam satu jaringan. Jelaskan pilihan arsitektur dan media transmisi yang tepat!',
        penyelesaian:
          'Gunakan arsitektur converged network berbasis IP (data, VoIP, dan CCTV terpadu dengan QoS). Untuk uplink internet di daerah kepulauan tanpa jalur optik ISP, gunakan VSAT IP (atau 4G/5G jika terjangkau). Untuk penghubung antar-gedung 800 meter, gunakan Fiber Optic Single-Mode atau Microwave Link Point-to-Point (jika syarat Line of Sight terpenuhi), lalu distribusikan di dalam kelas melalui switch LAN Cat6 dan Access Point WLAN.',
      },
      zona_aktivitas: {
        uji_pengetahuan: [
          'Jelaskan 3 keuntungan utama bermigrasi dari jaringan dedicated ke converged network di lingkungan kampus atau perkantoran.',
          'Bandingkan kebutuhan kondisi lapangan antara Fiber Optic, Microwave Link, dan VSAT.',
        ],
        praktikum: [
          'Lakukan pengecekan negosiasi kecepatan link LAN dan kekuatan sinyal/kanal WLAN pada laptop atau PC lab memakai perintah CLI (`ethtool` / `netsh wlan show interfaces`).',
        ],
        eksperimen: [
          'Rancang skema jaringan converged sederhana yang memadukan jalur LAN Cat6, backbone Fiber Optic, dan Access Point Wi-Fi pada denah sekolah Anda.',
        ],
      },
    },
    extraRangkuman: [
      'Jaringan modern bertransisi dari jaringan dedicated (terpisah per layanan) menjadi converged network yang menyatukan data, suara VoIP, dan video pada satu infrastruktur IP dengan dukungan QoS.',
      'Pemilihan media komunikasi—seluler 3G/4G/5G, VSAT, microwave link (syarat LoS), fiber optic (kebal EMI), dan WLAN IEEE 802.11—disesuaikan dengan jarak jangkau, kapasitas, dan kontur lokasi.',
    ],
    extraVisualAssets: [
      {
        id: 'vis-lan-converged-svg',
        placement: 'inline',
        target_sub_kode: 'A',
        type: 'SVG',
        judul: 'Evolusi Dedicated ke Converged Network & Peta Media Telekomunikasi',
        caption:
          'Transisi infrastruktur terpisah ke jaringan IP terkonvergensi serta pemilihan media LAN/MAN/WAN, Fiber Optic, Microwave, VSAT, 5G, dan WLAN.',
        svg_code: makeResponsiveDiagramSvg({
          idPrefix: 'conv4net',
          eyebrow: 'MODUL X TJKT · BAB 4 SUB-BAB A & D',
          title: 'Transisi Dedicated ke Converged &amp; Media Telekomunikasi',
          subtitle: 'Penyatuan layanan data, suara (VoIP) dan video di atas media kabel serta nirkabel modern',
          boxes: [
            {
              tag: 'DEDICATED → CONVERGED',
              heading: 'Satu Jaringan IP',
              line1: 'Data + VoIP + Video terpadu',
              line2: 'Prioritas trafik lewat QoS',
              stroke: 'var(--cov-blue, #38bdf8)',
            },
            {
              tag: 'SKALA &amp; KABEL',
              heading: 'LAN · MAN · WAN',
              line1: 'UTP Cat6 (100 m) · T568B',
              line2: 'Fiber Optic SMF/MMF kebal EMI',
              stroke: 'var(--cov-emerald, #34d399)',
            },
            {
              tag: 'NIRKABEL &amp; SATELIT',
              heading: '5G · Microwave · VSAT',
              line1: 'Microwave PtP (Syarat LoS)',
              line2: 'VSAT 3T · WLAN 2,4 / 5 / 6 GHz',
              stroke: 'var(--cov-violet, #a78bfa)',
            },
          ],
          footer: 'LAN (GEDUNG) · MAN (KOTA) · WAN (ANTAR-WILAYAH) · STANDAR IEEE 802.3 &amp; 802.11',
        }),
        token_cost: 0,
        consistency_note: 'Mendukung Sub-Bab A (LAN/MAN/WAN) dan Sub-Bab D (Converged & Media Telekomunikasi).',
      },
    ],
    extraMcqQuestions: [
      {
        nomor: 11,
        pertanyaan:
          '[C2] Konsep jaringan modern yang menyatukan pengiriman layanan data, suara (VoIP), dan video di atas satu infrastruktur berbasis protokol IP disebut ....',
        opsi: [
          'Converged Network',
          'Dedicated Circuit Analog',
          'Simplex Telegraph',
          'Standalone Bus',
          'Isolated Coaxial',
        ],
        kunci: 'a',
        pembahasan:
          'Converged network menggabungkan trafik data, suara, dan video dalam satu jaringan IP terpadu untuk efisiensi biaya, skalabilitas, dan kemudahan pengelolaan.',
      },
      {
        nomor: 12,
        pertanyaan:
          '[C3] Sebuah instansi memiliki dua kantor cabang yang terpisah sungai selebar 3 km dan tidak memungkinkan penarikan kabel bawah tanah, namun antara atap kedua gedung terlihat bebas halangan (Line of Sight). Media transmisi paling efisien adalah ....',
        opsi: [
          'Microwave Link Point-to-Point (IDU + ODU)',
          'Kabel UTP Cat5e sepanjang 3.000 meter tanpa repeater',
          'Bluetooth kelas 2 jarak pendek',
          'Kabel USB Type-C aktif',
          'Infrared port antar-komputer',
        ],
        kunci: 'a',
        pembahasan:
          'Microwave Link Point-to-Point ideal untuk jarak beberapa kilometer dengan syarat lintasan lurus bebas halangan (Line of Sight/LoS), sedangkan UTP terbatas maksimal 100 meter.',
      },
      {
        nomor: 13,
        pertanyaan:
          '[C4] Di sebuah sekolah pedalaman pulau terluar yang belum dijangkau kabel fiber optic maupun sinyal menara seluler 4G/5G, jalur konektivitas WAN paling realistis untuk menghubungkan LAN sekolah ke internet adalah ....',
        opsi: [
          'VSAT (Very Small Aperture Terminal) berbasis satelit',
          'Kabel UTP straight-through ke kota terdekat sejauh 120 km',
          'Access Point WLAN 2,4 GHz indoor tanpa uplink',
          'Hub 10BASE-T dengan topologi bus koaksial',
          'Switch Layer 2 unmanaged tanpa router gateway',
        ],
        kunci: 'a',
        pembahasan:
          'VSAT memanfaatkan komunikasi satelit GEO/LEO sehingga mampu menyediakan akses internet WAN di wilayah 3T dan kepulauan terpencil yang belum memiliki infrastruktur terestrial.',
      },
      {
        nomor: 14,
        pertanyaan:
          '[C5] Setelah menggabungkan jaringan telepon IP (VoIP), kamera CCTV, dan lalu lintas internet siswa ke dalam satu jaringan converged, panggilan telepon sering putus-putus saat jam istirahat ketika banyak siswa mengunduh video. Evaluasi solusi teknis yang paling tepat adalah ....',
        opsi: [
          'menerapkan Quality of Service (QoS) untuk memprioritaskan paket suara VoIP serta memisahkan segmen trafik menggunakan VLAN',
          'kembali membongkar seluruh jaringan IP dan memasang kabel telepon analog terpisah ke setiap kelas',
          'mengganti seluruh kabel Fiber Optic menjadi kabel UTP Cat5 lama',
          'menonaktifkan switch inti setiap kali jam istirahat dimulai',
          'memaksa seluruh komputer klien memakai mode half-duplex 10 Mbps',
        ],
        kunci: 'a',
        pembahasan:
          'Pada jaringan converged, gangguan kualitas suara saat trafik padat diatasi secara elegan melalui kebijakan QoS (prioritas paket real-time) dan segmentasi VLAN.',
      },
      {
        nomor: 15,
        pertanyaan:
          '[C5] Seorang perencana jaringan pabrik harus menarik jalur backbone sepanjang 350 meter melewati area mesin las listrik berdaya tinggi yang menghasilkan interferensi elektromagnetik kuat. Evaluasi pemilihan media transmisi yang paling tepat dan alasannya adalah ....',
        opsi: [
          'kabel Fiber Optic karena mampu melampaui batas 100 meter kabel tembaga sekaligus kebal terhadap interferensi elektromagnetik (EMI)',
          'kabel UTP Cat5e karena harganya murah dan tahan tarikan hingga 500 meter',
          'WLAN 2,4 GHz tunggal tanpa penguat karena gelombang radio tidak pernah terganggu mesin industri',
          'kabel crossover sepanjang 350 meter agar sinyal tidak memantul',
          'kabel telepon RJ11 yang dililit sejajar dengan kabel listrik tiga fasa',
        ],
        kunci: 'a',
        pembahasan:
          'Fiber Optic mentransmisikan pulsa cahaya melalui serat kaca sehingga kebal total terhadap gangguan elektromagnetik (EMI) dan mendukung jarak jauh melampaui batas 100 meter kabel UTP.',
      },
    ],
    praktikDetail: [
      {
        nomor: 1,
        judul: 'Terminasi Kabel UTP T568B & Uji Konektivitas LAN',
        instruksi:
          'Buat kabel patch cord UTP Cat5e/Cat6 berstandar T568B, uji urutan pin 1–8 menggunakan LAN Cable Tester, dan verifikasi kecepatan link Gigabit di PC.',
        panduan_kerja:
          'Kupas jaket luar rapi, susun 8 warna sesuai T568B, crimping konektor RJ45 hingga jaket terjepit, uji lampu 1–8, lalu cek negosiasi link lewat CLI.',
        rubrik_penilaian:
          'Kerapian fisik & standar T568B (35%), hasil uji lampu 1–8 lulus (35%), dan bukti verifikasi link CLI (30%).',
      },
      {
        nomor: 2,
        judul: 'Studi Kasus Pemilihan Media Transmisi & Skema Converged Network',
        instruksi:
          'Susun matriks perbandingan pemilihan media (Fiber Optic, Microwave Link, VSAT, 5G, WLAN) untuk skenario jaringan sekolah multi-gedung.',
        panduan_kerja:
          'Identifikasi jarak, hambatan fisik, kebutuhan layanan (data/VoIP/CCTV), lalu rekomendasikan arsitektur converged beserta prioritas QoS-nya.',
        rubrik_penilaian:
          'Ketepatan analisis jarak & EMI/LoS (40%), kelengkapan rancangan converged (35%), dan kejelasan argumentasi teknis (25%).',
      },
    ],
  },

  // ================= BAB 5: PENGALAMATAN TCP/IP (IPv4/IPv6) & ALAT UKUR JARINGAN =================
  'bab-5-ip-address-subnetting-x-tjkt': {
    title: 'Pengalamatan TCP/IP (IPv4/IPv6), Subnetting & Alat Ukur Jaringan',
    seoDescription:
      'Modul Dasar TJKT Fase E Bab 5: model TCP/IP, IPv4/IPv6, subnetting CIDR, serta jenis, penggunaan, dan pemeliharaan alat ukur jaringan.',
    extraLabels: ['IPv6', 'TCP/IP', 'Alat Ukur Jaringan', 'OPM OTDR', 'Fase E'],
    extraSubBab: {
      kode_sub: 'D',
      judul_sub: 'Pengenalan IPv6 (128-bit) serta Jenis, Penggunaan & Pemeliharaan Alat Ukur Jaringan',
      uraian_html: `<h3>1. Evolusi Pengalamatan TCP/IP: Perbandingan IPv4 vs IPv6 &amp; Keamanan Dasar</h3>
<p>Selain menguasai pengalamatan <strong>IPv4 (32-bit)</strong> dan teknik <em>subnetting</em> CIDR, teknisi TJKT modern wajib memahami transisi menuju <strong>IPv6 (128-bit)</strong>. Keterbatasan ruang alamat IPv4 (±4,3 miliar alamat) tidak lagi mencukupi pertumbuhan perangkat seluler, server cloud, dan miliaran sensor IoT. IPv6 ditulis dalam 8 blok bilangan heksadesimal dipisahkan tanda titik dua (contoh: <code>2001:db8:10::1/64</code>), mendukung konfigurasi otomatis tanpa server (<em>SLAAC</em>), dan mendukung pengamanan paket IPsec.</p>
<p>Segmentasi subnet yang baik juga menjadi fondasi awal <strong>keamanan informasi (CIA Triad)</strong> karena mempermudah penerapan aturan <strong>firewall</strong> antar-ruangan agar trafik berbahaya tidak menyebar bebas ke seluruh jaringan sekolah.</p>

<h3>2. Jenis, Fungsi, Penggunaan &amp; Pemeliharaan Alat Ukur Jaringan &amp; Telekomunikasi</h3>
<p>Kualitas instalasi jaringan komputer dan sistem telekomunikasi tidak boleh hanya ditebak secara visual, melainkan harus dibuktikan memakai <strong>alat ukur jaringan</strong> yang tepat, terkalibrasi, dan terawat. Berikut klasifikasi alat ukur wajib di bengkel TJKT beserta ambang pengukuran dan prosedur pemeliharaannya:</p>
<table>
  <thead>
    <tr>
      <th>Kategori</th>
      <th>Nama Alat Ukur</th>
      <th>Fungsi &amp; Parameter Ukur</th>
      <th>Prosedur Penggunaan &amp; Pemeliharaan</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Tembaga &amp; Listrik</strong></td>
      <td><strong>LAN Cable Tester &amp; Multimeter Digital</strong></td>
      <td>Menguji urutan pin 1–8 (<em>open, short, crossed</em>) serta tegangan (V), arus (A), dan hambatan (Ω).</td>
      <td>Pastikan selektor mode multimeter tepat sebelum menyentuh probe; lepas baterai jika disimpan lama.</td>
    </tr>
    <tr>
      <td><strong>Grounding</strong></td>
      <td><strong>Earth Tester</strong></td>
      <td>Mengukur nilai tahanan pembumian (<em>grounding</em>) rak server &amp; tower (target &lt; 5 Ω).</td>
      <td>Tancapkan elektroda bantu sesuai jarak standar; bersihkan ujung batang uji dari tanah basah setelah dipakai.</td>
    </tr>
    <tr>
      <td><strong>Fiber Optik</strong></td>
      <td><strong>OPM, OLS, VFL &amp; OTDR</strong></td>
      <td>OPM mengukur daya optik (dBm, normal FTTH −15 s.d. −25 dBm); VFL (650 nm) mendeteksi patahan visual; OTDR melacak jarak putus &amp; redaman splice.</td>
      <td><strong>Jangan pernah menatap sinar laser VFL/OTDR!</strong> Bersihkan konektor dengan <em>fiber cleaner</em>, tutup <em>dust cap</em>, dan kalibrasi berkala.</td>
    </tr>
    <tr>
      <td><strong>Nirkabel &amp; QoS</strong></td>
      <td><strong>Wi-Fi Analyzer &amp; iPerf3</strong></td>
      <td>Mengukur kekuatan sinyal RSSI (baik &gt; −67 dBm), tumpang tindih kanal, <em>throughput</em> (Mbps), <em>jitter</em>, dan <em>packet loss</em>.</td>
      <td>Catat hasil pengukuran di beberapa titik ruangan; perbarui perangkat lunak uji secara rutin.</td>
    </tr>
  </tbody>
</table>

<h3>3. Pengujian Pengalamatan IPv4/IPv6 &amp; Performa Throughput via CLI</h3>
<p>Gabungan perintah pengujian TCP/IP dan alat ukur performa perangkat lunak (<code>iperf3</code>) memungkinkan siswa memvalidasi alamat IPv4/IPv6 sekaligus mengukur <em>bandwidth</em> aktual jaringan lokal:</p>
<pre><code># Cek alamat IPv4 &amp; IPv6 aktif pada antarmuka jaringan
ip addr show
ping -c 4 192.168.10.1
ping -6 -c 4 2001:db8:10::1

# Uji throughput jaringan lokal menggunakan iPerf3 (client ke server lab)
iperf3 -c 192.168.10.254 -t 10 -P 4</code></pre>`,
      info_tik:
        'Pemeliharaan alat ukur fiber optik (OPM, OLS, OTDR) mewajibkan pemasangan penutup debu (dust cap) segera setelah pengujian, pembersihan ferrule konektor dengan alkohol isopropil / one-click cleaner, serta penyimpanan di kotak anti-benturan kering.',
      arti_kata: [
        {
          istilah: 'OPM (Optical Power Meter)',
          definisi:
            'Alat ukur optik yang mengukur intensitas daya cahaya dalam satuan dBm atau redaman (dB) pada jalur kabel fiber optic pada panjang gelombang 1310/1490/1550 nm.',
        },
        {
          istilah: 'OTDR (Optical Time Domain Reflectometer)',
          definisi:
            'Alat ukur fiber optik tingkat lanjut yang mengirimkan pulsa cahaya untuk memetakan lokasi sambungan, tekukan berlebih, dan jarak titik putus kabel dalam satuan meter/kilometer.',
        },
      ],
      contoh_soal: {
        soal: 'Hasil pengukuran menggunakan OPM pada ujung kabel fiber optic pelanggan menunjukkan nilai −31 dBm (padahal ambang sensitivitas ONT minimal −27 dBm). Jelaskan urutan alat ukur yang digunakan untuk melacak penyebabnya serta aturan keselamatan kerjanya!',
        penyelesaian:
          'Nilai −31 dBm menandakan redaman (loss) terlalu besar. Pertama, bersihkan konektor SC/APC memakai fiber cleaner lalu ukur ulang dengan OPM. Jika masih buruk, gunakan VFL (laser merah 650 nm) untuk memeriksa kebocoran cahaya di titik patch cord/splitter dekat, atau gunakan OTDR untuk mengetahui jarak pasti sambungan/tekukan bermasalah. Aturan K3 wajib: dilarang keras menatap langsung ujung fiber aktif atau sinar laser VFL/OTDR dan selalu tutup dust cap setelah selesai.',
      },
      zona_aktivitas: {
        uji_pengetahuan: [
          'Bandingkan struktur panjang bit dan format penulisan alamat IPv4 dengan IPv6.',
          'Sebutkan 4 jenis alat ukur jaringan beserta besaran fisik yang diukurnya.',
        ],
        praktikum: [
          'Lakukan pengujian kabel LAN dengan LAN Cable Tester, ukur RSSI sinyal Wi-Fi kelas memakai Wi-Fi Analyzer, dan jalankan pengujian throughput menggunakan `iperf3`.',
        ],
        eksperimen: [
          'Susun jadwal pemeliharaan dan kalibrasi alat ukur bengkel TJKT (Multimeter, LAN Tester, OPM, VFL, OTDR) dalam tabel perawatan semester.',
        ],
      },
    },
    extraRangkuman: [
      'Model TCP/IP mendukung pengalamatan IPv4 (32-bit, subnetting CIDR) maupun IPv6 (128-bit heksadesimal) untuk menjawab kebutuhan alamat miliaran perangkat modern.',
      'Pengujian dan pemeliharaan jaringan mengandalkan alat ukur khusus—LAN Cable Tester, Multimeter, Earth Tester, OPM, OLS, VFL, OTDR, Wi-Fi Analyzer, dan iPerf3—disertai perawatan rutin dan kalibrasi berkala.',
    ],
    extraVisualAssets: [
      {
        id: 'vis-ipv4-alatukur-svg',
        placement: 'inline',
        target_sub_kode: 'A',
        type: 'SVG',
        judul: 'Arsitektur TCP/IP (IPv4/IPv6) & Matriks Alat Ukur Jaringan TJKT',
        caption:
          'Keterkaitan pengalamatan IPv4/IPv6 dengan instrumen pengukuran tembaga, fiber optik (OPM/OTDR/VFL), dan performa RF/QoS.',
        svg_code: makeResponsiveDiagramSvg({
          idPrefix: 'ipukur5',
          eyebrow: 'MODUL X TJKT · BAB 5 SUB-BAB A & D',
          title: 'Pengalamatan TCP/IP (IPv4/IPv6) &amp; Alat Ukur Jaringan',
          subtitle: 'Dari perhitungan subnet CIDR hingga validasi sinyal tembaga, optik, dan throughput',
          boxes: [
            {
              tag: 'TCP/IP &amp; SUBNET',
              heading: 'IPv4 32-bit &amp; IPv6',
              line1: 'CIDR /24..30 · Network &amp; Broadcast',
              line2: 'IPv6 128-bit · SLAAC &amp; IPsec',
              stroke: 'var(--cov-blue, #38bdf8)',
            },
            {
              tag: 'ALAT UKUR KABEL',
              heading: 'Tembaga &amp; Optik',
              line1: 'LAN Tester · Multimeter · Earth',
              line2: 'OPM (dBm) · VFL · OTDR (Jarak)',
              stroke: 'var(--cov-amber, #fbbf24)',
            },
            {
              tag: 'RF &amp; PERAWATAN',
              heading: 'QoS &amp; Kalibrasi',
              line1: 'Wi-Fi Analyzer (RSSI) · iPerf3',
              line2: 'Dust Cap · Fiber Cleaner · K3 Laser',
              stroke: 'var(--cov-emerald, #34d399)',
            },
          ],
          footer: 'CEK PIN 1–8 · AMBANG OPM −15 s.d. −25 dBm · RSSI > −67 dBm · JANGAN TATAP LASER OPTIK',
        }),
        token_cost: 0,
        consistency_note: 'Mendukung Sub-Bab A (IPv4/TCP-IP) dan Sub-Bab D (IPv6 & Alat Ukur Jaringan).',
      },
    ],
    extraMcqQuestions: [
      {
        nomor: 11,
        pertanyaan:
          '[C2] Panjang alamat protokol IPv6 yang dirancang untuk mengatasi keterbatasan ruang alamat IPv4 adalah ....',
        opsi: ['128 bit', '32 bit', '48 bit', '64 bit', '16 bit'],
        kunci: 'a',
        pembahasan:
          'IPv6 menggunakan pengalamatan 128-bit yang ditulis dalam 8 kelompok bilangan heksadesimal, jauh melampaui IPv4 yang hanya 32-bit.',
      },
      {
        nomor: 12,
        pertanyaan:
          '[C3] Alat ukur fiber optik yang digunakan teknisi untuk mengukur tingkat daya cahaya terima dalam satuan dBm pada ujung kabel FTTH adalah ....',
        opsi: [
          'Optical Power Meter (OPM)',
          'LAN Cable Tester RJ45',
          'Tang Crimping Modular',
          'Earth Resistance Tester',
          'Soldering Station',
        ],
        kunci: 'a',
        pembahasan:
          'Optical Power Meter (OPM) mengukur daya optik (dBm) atau kehilangan daya/redaman (dB) pada jaringan serat optik sesuai panjang gelombang operasinya.',
      },
      {
        nomor: 13,
        pertanyaan:
          '[C4] Seorang teknisi fiber optik menerima laporan jalur kabel backbone sepanjang 2,4 km putus di tengah jalan dan tidak terlihat dari luar. Alat ukur paling tepat untuk mengetahui jarak meter titik putus kabel tersebut adalah ....',
        opsi: [
          'OTDR (Optical Time Domain Reflectometer)',
          'Multimeter mode tegangan DC',
          'Wi-Fi Analyzer pada smartphone',
          'VFL (Visual Fault Locator) saja untuk jarak 2,4 km di dalam duct tanah',
          'LAN Cable Tester pin 1–8',
        ],
        kunci: 'a',
        pembahasan:
          'OTDR memancarkan pulsa cahaya dan menganalisis pantulan balik (backscatter/Fresnel) sehingga mampu menunjukkan jarak pasti titik putus atau redaman sambungan pada jalur jarak jauh.',
      },
      {
        nomor: 14,
        pertanyaan:
          '[C5] Setelah pengukuran jalur FTTH menunjukkan daya optik sangat buruk (−33 dBm) padahal kabel baru ditarik, tindakan pemeliharaan dan verifikasi alat ukur yang paling tepat dilakukan teknisi sebelum memotong ulang kabel adalah ....',
        opsi: [
          'memastikan panjang gelombang OPM sesuai (1490/1550 nm), membersihkan ujung konektor dengan fiber cleaner, memeriksa tekukan tajam (macrobending), lalu menguji ulang',
          'menatap langsung lubang port ODP dengan mata telanjang untuk memastikan cahaya menyala',
          'mengganti mode pengukuran ke hambatan Ohm menggunakan multimeter',
          'menyemprotkan air sabun ke dalam konektor SC/APC agar debu larut',
          'memukul layar OPM agar angka redaman kembali ke nilai normal −18 dBm',
        ],
        kunci: 'a',
        pembahasan:
          'Kesalahan setting panjang gelombang, debu pada ferrule, atau macrobending adalah penyebab umum pembacaan OPM drop. Pembersihan konektor dan pengecekan parameter alat wajib didahulukan dengan mematuhi K3 laser.',
      },
      {
        nomor: 15,
        pertanyaan:
          '[C5] Sebuah laboratorium berisi 28 PC siswa dan 1 server akan memakai subnet terkecil yang efisien dari blok 192.168.50.0/24 serta diuji throughput-nya. Evaluasi kombinasi prefix CIDR dan alat ukur validasi yang paling tepat adalah ....',
        opsi: [
          'prefix /27 (30 host valid, subnet mask 255.255.255.224) divalidasi konektivitasnya dengan ping serta kecepatan aktualnya memakai iPerf3',
          'prefix /28 (14 host valid) karena sisa PC bisa berbagi alamat IP yang sama',
          'prefix /30 (2 host valid) untuk menghubungkan 29 perangkat sekaligus tanpa router',
          'prefix /27 diuji kapasitas bandwidth-nya menggunakan Earth Tester',
          'prefix /29 (6 host valid) divalidasi memakai VFL laser merah 650 nm',
        ],
        kunci: 'a',
        pembahasan:
          'Kebutuhan 29 host (28 PC + 1 server) paling efisien ditampung prefix /27 (2^5 − 2 = 30 host valid), dan performa throughput jaringan lokal diuji akurat menggunakan iPerf3.',
      },
    ],
    praktikDetail: [
      {
        nomor: 1,
        judul: 'Perhitungan Subnetting IPv4/IPv6 & Pengujian Konektivitas TCP/IP',
        instruksi:
          'Hitung pembagian 3 subnet untuk Lab A, Lab B, dan Ruang Guru, terapkan IP statis, serta uji konektivitas memakai `ping` dan `tracert`.',
        panduan_kerja:
          'Tentukan Network ID, rentang host valid, Broadcast ID, dan prefix mask; dokumentasikan hasil pengujian IPv4/IPv6 di tabel laporan.',
        rubrik_penilaian:
          'Akurasi perhitungan CIDR (40%), keberhasilan konfigurasi & ping (35%), dan kerapian tabel dokumentasi (25%).',
      },
      {
        nomor: 2,
        judul: 'Praktik Pengoperasian & SOP Pemeliharaan Alat Ukur Jaringan',
        instruksi:
          'Operasikan LAN Cable Tester, Multimeter, Wi-Fi Analyzer (RSSI), dan simulasi pembacaan OPM/OTDR beserta prosedur perawatan alat ukur.',
        panduan_kerja:
          'Catat nilai pengukuran nyata (tegangan adaptor, urutan pin 1–8, RSSI dBm, iPerf3 Mbps), terapkan K3 optik, dan isi kartu perawatan alat.',
        rubrik_penilaian:
          'Ketepatan pengoperasian alat (40%), akurasi interpretasi ambang ukur (35%), dan kepatuhan K3 serta perawatan (25%).',
      },
    ],
  },

  // ================= BAB 6: LAYANAN JARINGAN, KEAMANAN INFORMASI, IoT & CLOUD =================
  'bab-6-layanan-keamanan-cloud-x-tjkt': {
    title: 'Layanan Jaringan Dasar, Keamanan Informasi, IoT & Cloud Computing',
    seoDescription:
      'Modul Dasar TJKT Fase E Bab 6: layanan DHCP/DNS/HTTPS/SSH, keamanan informasi CIA Triad & firewall, ekosistem IoT, dan Cloud Computing.',
    extraLabels: ['IoT', 'Keamanan Informasi', 'Cloud Computing', 'CIA Triad', 'Fase E'],
    extraSubBab: {
      kode_sub: 'D',
      judul_sub: 'Ekosistem Internet of Things (IoT), Integrasi Cloud & Keamanan Kredensial Modern',
      uraian_html: `<h3>1. Keterkaitan Layanan Jaringan, IoT dan Cloud Computing</h3>
<p>Perkembangan <strong>Internet of Things (IoT)</strong> menghubungkan sensor suhu ruang server, sakelar pintar, kamera pengawas, hingga pemantau kualitas udara ke jaringan komputer dan <strong>Cloud Computing</strong>. Perangkat IoT mengirimkan telemetri ringan memakai protokol seperti <strong>MQTT</strong> atau <strong>HTTPS</strong> menuju server cloud (IaaS/PaaS/SaaS) agar dapat dipantau secara <em>real-time</em> dari ponsel maupun dasbor web.</p>
<p>Tabel berikut merangkum perbandingan layanan jaringan inti, model Cloud Computing, serta kontrol keamanan informasi yang wajib diterapkan:</p>
<table>
  <thead>
    <tr>
      <th>Layanan / Model</th>
      <th>Port / Protokol</th>
      <th>Fungsi Utama</th>
      <th>Kontrol Keamanan Informasi Wajib</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>DNS &amp; DHCP</strong></td>
      <td>UDP/TCP 53 · UDP 67/68</td>
      <td>Resolusi nama domain ke IP &amp; alokasi IP otomatis.</td>
      <td>Aktifkan <em>DHCP Snooping</em> &amp; DNS terpercaya (DoH/DoT).</td>
    </tr>
    <tr>
      <td><strong>HTTPS &amp; SSH</strong></td>
      <td>TCP 443 · TCP 22</td>
      <td>Akses web terenkripsi TLS &amp; remote CLI aman.</td>
      <td>Wajib TLS/SSL, autentikasi SSH Key, nonaktifkan login root polos.</td>
    </tr>
    <tr>
      <td><strong>IoT (MQTT / API)</strong></td>
      <td>TCP 8883 (MQTTS) / 443</td>
      <td>Pengiriman data sensor lapangan ke <em>broker</em> atau cloud.</td>
      <td>Isolasi VLAN khusus IoT, ganti password bawaan, enkripsi TLS.</td>
    </tr>
    <tr>
      <td><strong>Cloud (IaaS / PaaS / SaaS)</strong></td>
      <td>HTTPS 443 / VPN</td>
      <td>VPS/Server (IaaS), Platform App (PaaS), Aplikasi Siap Pakai (SaaS).</td>
      <td>MFA, prinsip hak akses minimum (RBAC), dan enkripsi cadangan data.</td>
    </tr>
  </tbody>
</table>

<h3>2. Praktik Pengujian Layanan &amp; Pengamanan Kredensial via Variabel Lingkungan</h3>
<p>Dalam administrasi layanan cloud maupun perangkat IoT, teknisi <strong>dilarang keras menuliskan kata sandi atau API token secara langsung (<em>hardcoded</em>)</strong> di dalam skrip konfigurasi. Gunakan variabel lingkungan (<em>environment variables</em>) serta uji keterbukaan port dan sertifikat TLS melalui perintah CLI berikut:</p>
<pre><code># 1. Verifikasi resolusi DNS &amp; sertifikat HTTPS layanan web
nslookup www.simonmurd.com
curl -I https://www.simonmurd.com

# 2. Kirim telemetri sensor IoT secara aman menggunakan variabel lingkungan
export MQTT_BROKER_HOST="broker.lab-tjkt.internal"
export MQTT_ACCESS_TOKEN="\${IOT_SECRET_TOKEN}"
echo "Menguji koneksi aman ke \$MQTT_BROKER_HOST pada port 8883 (TLS)..."</code></pre>`,
      info_tik:
        'Sesuai prinsip UU Pelindungan Data Pribadi (UU PDP No. 27/2022) dan CIA Triad, kredensial layanan cloud/IoT wajib disimpan terpisah di variabel lingkungan atau secret manager, tidak pernah diunggah ke repositori publik.',
      arti_kata: [
        {
          istilah: 'CIA Triad',
          definisi:
            'Tiga pilar keamanan informasi: Confidentiality (kerahasiaan data), Integrity (keutuhan data tidak diubah tanpa izin), dan Availability (ketersediaan layanan saat dibutuhkan).',
        },
        {
          istilah: 'MQTT (Message Queuing Telemetry Transport)',
          definisi:
            'Protokol komunikasi ringan berbasis publish–subscribe yang umum dipakai perangkat IoT berdaya rendah untuk mengirim data sensor ke server cloud.',
        },
      ],
      contoh_soal: {
        soal: 'Sebuah sekolah memasang 12 sensor suhu ruang server berbasis IoT yang terhubung ke dasbor Cloud SaaS. Mengapa sensor IoT tersebut sebaiknya ditempatkan pada segmen jaringan terpisah dan menggunakan MQTTS (port 8883) daripada MQTT polos (port 1883)?',
        penyelesaian:
          'Segmentasi jaringan (VLAN IoT terpisah) membatasi dampak jika salah satu perangkat IoT diretas agar penyerang tidak bisa langsung masuk ke server akademik. Penggunaan MQTTS port 8883 mengenkripsi data telemetri dan token autentikasi memakai TLS sehingga tidak dapat disadap (sniffing) di tengah jalur jaringan.',
      },
      zona_aktivitas: {
        uji_pengetahuan: [
          'Jelaskan perbedaan pembagian tanggung jawab antara penyedia dan pengguna pada model IaaS, PaaS, dan SaaS.',
          'Mengapa protokol Telnet (port 23) dan HTTP polos (port 80) tidak disarankan untuk halaman login administrasi jaringan?',
        ],
        praktikum: [
          'Lakukan pengujian layanan DNS (`nslookup`), respons header HTTPS (`curl -I`), dan pengecekan port aktif pada komputer laboratorium.',
        ],
        eksperimen: [
          'Rancang kebijakan keamanan dasar (firewall, MFA, pemisahan VLAN IoT, dan backup cloud 3-2-1) untuk server portal sekolah.',
        ],
      },
    },
    extraRangkuman: [
      'Layanan jaringan inti (DHCP, DNS, HTTP/HTTPS, SSH, FTP/SFTP) bekerja pada nomor port TCP/UDP standar dan menjadi tulang punggung komunikasi klien–server serta IoT.',
      'Penerapan keamanan informasi (CIA Triad, enkripsi TLS, firewall, isolasi jaringan IoT, serta penyimpanan kredensial aman pada variabel lingkungan) wajib mengiringi adopsi Cloud Computing (IaaS/PaaS/SaaS).',
    ],
    extraVisualAssets: [
      {
        id: 'vis-sec-iot-cloud-svg',
        placement: 'inline',
        target_sub_kode: 'B',
        type: 'SVG',
        judul: 'Arsitektur Keamanan CIA Triad, Isolasi IoT & Model Cloud Computing',
        caption:
          'Alur proteksi layanan jaringan dari lapisan perangkat IoT dan firewall menuju layanan Cloud IaaS, PaaS, dan SaaS.',
        svg_code: makeResponsiveDiagramSvg({
          idPrefix: 'seciot6',
          eyebrow: 'MODUL X TJKT · BAB 6 SUB-BAB B & D',
          title: 'Keamanan Informasi CIA Triad, IoT &amp; Cloud Computing',
          subtitle: 'Pertahanan berlapis untuk layanan jaringan dasar, perangkat sensor IoT, dan aplikasi cloud',
          boxes: [
            {
              tag: 'CIA TRIAD',
              heading: 'Proteksi Berlapis',
              line1: 'Confidentiality (Enkripsi TLS/SSH)',
              line2: 'Integrity (Hash) · Availability (UPS/FW)',
              stroke: 'var(--cov-rose, #fb7185)',
            },
            {
              tag: 'EDGE &amp; IoT',
              heading: 'Sensor &amp; MQTTS',
              line1: 'Segmentasi VLAN Khusus IoT',
              line2: 'Port 8883 TLS · Env Var Aman',
              stroke: 'var(--cov-cyan, #22d3ee)',
            },
            {
              tag: 'CLOUD MODEL',
              heading: 'IaaS · PaaS · SaaS',
              line1: 'VPS (IaaS) · Runtime (PaaS)',
              line2: 'LMS/Email (SaaS) · MFA + Backup',
              stroke: 'var(--cov-violet, #a78bfa)',
            },
          ],
          footer: 'PORT AMAN: SSH 22 · DNS 53 · HTTPS 443 · MQTTS 8883 · PRINSIP ZERO TRUST &amp; UU PDP',
        }),
        token_cost: 0,
        consistency_note: 'Mendukung Sub-Bab B (Keamanan CIA Triad) dan Sub-Bab D (IoT & Cloud).',
      },
    ],
    extraMcqQuestions: [
      {
        nomor: 11,
        pertanyaan:
          '[C2] Pilar CIA Triad yang memastikan data nilai ujian di server sekolah tidak berubah atau dimodifikasi oleh pihak yang tidak berwenang adalah ....',
        opsi: [
          'Integrity (Keutuhan)',
          'Availability (Ketersediaan)',
          'Latency (Tunda)',
          'Scalability (Skalabilitas)',
          'Multiplexing',
        ],
        kunci: 'a',
        pembahasan:
          'Integrity menjamin keaslian dan keutuhan data agar tidak diubah secara tidak sah selama disimpan maupun dikirim melalui jaringan.',
      },
      {
        nomor: 12,
        pertanyaan:
          '[C3] Sebuah tim pengembang aplikasi sekolah menyewa platform cloud yang sudah menyediakan sistem operasi dan runtime aplikasi terkelola sehingga tim hanya perlu mengunggah kode aplikasi dan mengelola data. Model layanan cloud tersebut adalah ....',
        opsi: ['PaaS (Platform as a Service)', 'IaaS', 'SaaS', 'On-Premise Fisik', 'Peer-to-Peer'],
        kunci: 'a',
        pembahasan:
          'Pada PaaS (Platform as a Service), penyedia mengelola perangkat keras, OS, dan runtime, sedangkan pengguna fokus pada aplikasi dan datanya.',
      },
      {
        nomor: 13,
        pertanyaan:
          '[C4] Seorang siswa mengakses halaman web sekolah menggunakan alamat IP `103.x.x.x` berhasil terbuka, tetapi saat mengetik nama domain `smkcontoh.sch.id` muncul pesan "DNS_PROBE_FINISHED_NXDOMAIN". Layanan jaringan yang perlu segera diperiksa adalah ....',
        opsi: [
          'konfigurasi DNS Server (port 53) dan catatan domain (A Record)',
          'layanan FTP port 21 untuk unggah berkas',
          'kabel daya listrik pada monitor komputer',
          'driver audio kartu suara PC',
          'kapasitas baterai CMOS motherboard',
        ],
        kunci: 'a',
        pembahasan:
          'Keberhasilan akses lewat IP membuktikan konektivitas jaringan normal; kegagalan akses lewat nama domain menandakan masalah resolusi pada layanan DNS (port 53).',
      },
      {
        nomor: 14,
        pertanyaan:
          '[C5] Dalam proyek pemantauan suhu ruang server berbasis IoT, seorang siswa mengunggah skrip Python yang berisi token akses broker cloud secara langsung ke repositori publik GitHub. Evaluasi dampak dan langkah perbaikan paling tepat adalah ....',
        opsi: [
          'segera mencabut/merotasi token yang bocor, memindahkan kredensial ke variabel lingkungan (environment variable), dan mengaktifkan enkripsi MQTTS/TLS',
          'cukup mengganti nama file skrip dari main.py menjadi sensor.py tanpa mencabut token',
          'membiarkan token tetap terbuka selama sensor hanya membaca suhu ruangan',
          'mematikan firewall ruang server agar skrip lebih mudah terhubung',
          'menghapus protokol HTTPS dan beralih ke HTTP port 80',
        ],
        kunci: 'a',
        pembahasan:
          'Kredensial yang telanjur masuk repositori publik dianggap telah bocor. Solusi profesional adalah rotasi token segera, penggunaan environment variable, dan transport terenkripsi TLS.',
      },
      {
        nomor: 15,
        pertanyaan:
          '[C5] Sekolah ingin mengamankan sistem presensi berbasis web yang diakses guru dari rumah serta sensor absensi kartu IoT di gerbang sekolah. Rancangan keamanan jaringan dan cloud paling menyeluruh adalah ....',
        opsi: [
          'mewajibkan HTTPS (TLS 443) + MFA untuk login guru, menempatkan sensor gerbang pada VLAN IoT terisolasi dengan aturan firewall ketat, serta menerapkan backup terenkripsi terjadwal',
          'menggunakan satu password admin bersama tanpa enkripsi agar semua guru mudah masuk',
          'membuka seluruh port 1–65535 pada firewall router agar sensor tidak pernah terblokir',
          'menghubungkan sensor IoT langsung ke jaringan server keuangan sekolah tanpa segmentasi',
          'mengganti SSH port 22 dengan Telnet port 23 supaya ukuran paket lebih kecil',
        ],
        kunci: 'a',
        pembahasan:
          'Pertahanan berlapis (defense-in-depth) menggabungkan enkripsi TLS, autentikasi kuat (MFA), isolasi VLAN IoT, firewall prinsip least privilege, dan cadangan terenkripsi.',
      },
    ],
    praktikDetail: [
      {
        nomor: 1,
        judul: 'Audit Layanan Jaringan (DNS, DHCP, HTTPS, SSH) via CLI',
        instruksi:
          'Uji fungsi layanan DHCP, DNS (`nslookup`/`dig`), dan respons keamanan HTTPS (`curl -I`) di jaringan laboratorium TJKT.',
        panduan_kerja:
          'Catat IP DHCP yang diterima, uji resolusi 3 domain, periksa status sertifikat HTTPS, dan rangkum fungsi port TCP/UDP masing-masing layanan.',
        rubrik_penilaian:
          'Kelengkapan bukti perintah CLI (40%), ketepatan analisis port & protokol (35%), dan kejelasan laporan keamanan (25%).',
      },
      {
        nomor: 2,
        judul: 'Rancangan Arsitektur Keamanan IoT & Cloud Sekolah',
        instruksi:
          'Susun dokumen rancangan adopsi Cloud (IaaS/PaaS/SaaS) dan proteksi perangkat IoT berdasarkan CIA Triad.',
        panduan_kerja:
          'Tentukan pemisahan tanggung jawab cloud, skema isolasi VLAN IoT, penggunaan env var untuk token, dan rencana backup 3-2-1.',
        rubrik_penilaian:
          'Ketepatan pemilihan model cloud (30%), ketajaman kontrol CIA Triad & IoT (45%), dan kelayakan implementasi (25%).',
      },
    ],
  },

  // ================= BAB 7: PROSES BISNIS, PERENCANAAN, PROFESI & KEWIRAUSAHAAN TJKT =================
  'bab-7-proses-bisnis-tjkt-x-tjkt': {
    title: 'Proses Bisnis, Perencanaan Infrastruktur, Profesi & Kewirausahaan TJKT',
    seoDescription:
      'Modul Dasar TJKT Fase E Bab 7: proses bisnis TJKT, BoQ/RAB, SLA, profesi & sertifikasi BNSP/MTCNA/CCNA, peluang usaha legal, dan BMC.',
    extraLabels: ['Profesi TJKT', 'Kewirausahaan', 'RT/RW Net Legal', 'BMC', 'Sertifikasi', 'Fase E'],
    extraSubBab: {
      kode_sub: 'D',
      judul_sub: 'Profesi Industri, Sertifikasi Kompetensi, Peluang Usaha (RT/RW Net / Hotspot) & Simulasi Proyek BMC',
      uraian_html: `<h3>1. Job Profile Industri TJKT &amp; Jalur Sertifikasi Kompetensi</h3>
<p>Penguasaan proses bisnis dan perencanaan infrastruktur membuka gerbang karier luas bagi lulusan SMK TJKT sesuai visi <strong>BMW (Bekerja, Melanjutkan Studi, Berwirausaha)</strong>. Di industri digital, kompetensi teknisi divalidasi melalui sertifikasi resmi seperti <strong>LSP/BNSP (KKNI Level II/III)</strong> serta sertifikasi vendor global seperti <strong>MikroTik (MTCNA)</strong>, <strong>Cisco (CCNA)</strong>, maupun <strong>Huawei (HCIA)</strong>.</p>
<table>
  <thead>
    <tr>
      <th>Profil Profesi (Job Profile)</th>
      <th>Fokus Tugas Utama di Industri</th>
      <th>Sertifikasi &amp; Alat Kerja Kunci</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Network &amp; FO Engineer</strong></td>
      <td>Perencanaan topologi, instalasi router/switch, penyambungan serat optik, dan uji terima OPM/OTDR.</td>
      <td>BNSP Teknisi Jaringan, MTCNA, CCNA, OPM/OTDR.</td>
    </tr>
    <tr>
      <td><strong>NOC / SOC Analyst</strong></td>
      <td>Pemantauan <em>uptime</em> SLA 24/7, tiket gangguan pelanggan, serta deteksi anomali serangan siber.</td>
      <td>CompTIA Network+/Security+, Syslog, Zabbix/Grafana.</td>
    </tr>
    <tr>
      <td><strong>System &amp; Cloud Administrator</strong></td>
      <td>Pengelolaan server Linux/Windows, virtualisasi, layanan cloud, dan cadangan data otomatis.</td>
      <td>RHCSA, AWS/Google Cloud Associate, SSH/Docker.</td>
    </tr>
    <tr>
      <td><strong>Technopreneur TJKT</strong></td>
      <td>Jasa instalasi LAN/Wi-Fi/CCTV, <em>managed IT</em> UMKM, serta kemitraan legal layanan <em>hotspot</em> / RT/RW Net.</td>
      <td>Business Model Canvas (BMC), BoQ/RAB, kontrak SLA.</td>
    </tr>
  </tbody>
</table>

<h3>2. Peluang Usaha Legal (Kemitraan RT/RW Net &amp; Layanan Hotspot) serta Simulasi Proyek</h3>
<p>Salah satu peluang wirausaha paling diminati lulusan TJKT adalah jasa instalasi jaringan kantor/kafe, servis PC, hingga pengelolaan <strong>layanan <em>hotspot</em> voucher atau kemitraan RT/RW Net secara legal</strong>. Menjual kembali akses internet ritel rumahan tanpa izin melanggar regulasi telekomunikasi; model bisnis sah dijalankan dengan prinsip berikut:</p>
<ul>
  <li><strong>Kemitraan Resmi ISP Berizin:</strong> Menjalin Perjanjian Kerja Sama (PKS) resmi sebagai <em>reseller</em> atau sub-mitra agar layanan terlindungi hukum.</li>
  <li><strong>Perencanaan Proyek &amp; BMC:</strong> Merumuskan 9 blok <em>Business Model Canvas</em>, BoQ/RAB transparan, kontrak SLA terukur, serta dokumentasi BAST.</li>
</ul>
<pre><code># Contoh skrip simulasi pengecekan SLA &amp; estimasi BoQ proyek hotspot UMKM
export SLA_TARGET_HOST="192.168.88.1"
export NOC_ALERT_WEBHOOK="\${NOC_WEBHOOK_URL}"

echo "=== UJI TERIMA (UAT) &amp; PEMANTAUAN SLA LAYANAN HOTSPOT ==="
ping -c 5 "$SLA_TARGET_HOST"
echo "Target SLA: Uptime &gt;= 99.5% | Packet Loss = 0% | Dokumentasi BAST &amp; OPM/iPerf3 terlampir"</code></pre>`,
      info_tik:
        'Etika profesi dan kepatuhan regulasi menjadi pembeda utama technopreneur sukses: jalankan layanan hotspot atau RT/RW Net hanya melalui perjanjian kemitraan resmi (PKS) dengan ISP berizin agar usaha berkelanjutan dan terlindungi hukum.',
      arti_kata: [
        {
          istilah: 'Business Model Canvas (BMC)',
          definisi:
            'Kerangka perencanaan bisnis visual berisi 9 blok inti (Segmen Pelanggan, Proposisi Nilai, Saluran, Relasi, Arus Pendapatan, Sumber Daya, Aktivitas, Mitra, dan Struktur Biaya).',
        },
        {
          istilah: 'SLA (Service Level Agreement)',
          definisi:
            'Kesepakatan tingkat layanan terukur antara penyedia jasa jaringan dan pelanggan, mencakup persentase uptime, kecepatan bandwidth, dan batas waktu penanganan gangguan.',
        },
      ],
      contoh_soal: {
        soal: 'Sebuah tim siswa kelas X merancang simulasi proyek usaha pemasangan jaringan hotspot untuk kafe berkapasitas 60 pengunjung. Sebutkan 4 elemen penting dari sisi perencanaan teknis (BoQ/alat ukur) dan bisnis (BMC/legalitas) agar proyek lolos evaluasi!',
        penyelesaian:
          '(1) Analisis kebutuhan & BoQ/RAB: hitung kebutuhan uplink ISP bisnis, 1 router manajemen bandwidth, 2 Access Point dual-band, kabel Cat6, dan jasa instalasi; (2) Uji terima (UAT): validasi kekuatan sinyal RSSI (> −67 dBm) memakai Wi-Fi Analyzer dan throughput via iPerf3 sebelum menandatangani BAST; (3) Legalitas: pastikan kafe berlangganan paket ISP bisnis resmi (bukan menjual ulang koneksi ilegal); (4) BMC & SLA: tawarkan paket pemeliharaan bulanan dengan waktu respons gangguan terukur.',
      },
      zona_aktivitas: {
        uji_pengetahuan: [
          'Jelaskan perbedaan peran Network Engineer, NOC Analyst, dan System Administrator di perusahaan ISP.',
          'Mengapa kemitraan resmi dengan ISP berizin wajib dipenuhi dalam pengelolaan usaha RT/RW Net atau layanan hotspot publik?',
        ],
        praktikum: [
          'Susun dokumen simulasi proyek pemasangan LAN + Hotspot UMKM berisi 9 blok BMC, tabel estimasi BoQ/RAB, dan lembar uji terima (UAT) menggunakan alat ukur.',
        ],
        eksperimen: [
          'Jalankan simulasi pemantauan SLA sederhana pada jaringan lab lalu hitung estimasi toleransi downtime bulanan untuk SLA 99,5% versus 99,9%.',
        ],
      },
    },
    extraRangkuman: [
      'Lulusan TJKT memiliki jalur karier industri terstruktur (Network/FO Engineer, NOC/SOC Analyst, SysAdmin/Cloud Ops) yang diperkuat sertifikasi kompetensi nasional (BNSP) maupun vendor global (MTCNA/CCNA).',
      'Peluang technopreneurship seperti jasa instalasi LAN/CCTV, layanan hotspot kafe, dan kemitraan RT/RW Net legal wajib didukung perencanaan BMC, BoQ/RAB transparan, uji terima alat ukur, dan komitmen SLA.',
    ],
    extraVisualAssets: [
      {
        id: 'vis-bisnis-profesi-svg',
        placement: 'inline',
        target_sub_kode: 'B',
        type: 'SVG',
        judul: 'Alur Perencanaan Proyek, Uji Terima (UAT) & Karier Technopreneur TJKT',
        caption:
          'Integrasi siklus proyek jaringan (BoQ/RAB → Instalasi → UAT/SLA) dengan peta profesi, sertifikasi kompetensi, dan model bisnis BMC.',
        svg_code: makeResponsiveDiagramSvg({
          idPrefix: 'bizprof7',
          eyebrow: 'MODUL X TJKT · BAB 7 SUB-BAB B & D',
          title: 'Proses Bisnis, Uji Terima SLA &amp; Technopreneur TJKT',
          subtitle: 'Menghubungkan kompetensi teknis instalasi dengan karier industri dan wirausaha legal',
          boxes: [
            {
              tag: 'PERENCANAAN &amp; UAT',
              heading: 'BoQ/RAB &amp; BAST',
              line1: 'Survei · Estimasi Bandwidth',
              line2: 'Uji OPM / iPerf3 · Target SLA',
              stroke: 'var(--cov-blue, #38bdf8)',
            },
            {
              tag: 'JOB PROFILE',
              heading: 'Karier &amp; Sertifikasi',
              line1: 'Network/FO · NOC/SOC · SysAdmin',
              line2: 'BNSP KKNI · MTCNA · CCNA',
              stroke: 'var(--cov-amber, #fbbf24)',
            },
            {
              tag: 'WIRAUSAHA LEGAL',
              heading: 'BMC &amp; Hotspot/ISP',
              line1: 'Mitra ISP Resmi (RT/RW Net Legal)',
              line2: 'Jasa LAN, Wi-Fi, CCTV &amp; Managed IT',
              stroke: 'var(--cov-emerald, #34d399)',
            },
          ],
          footer: 'SIKLUS PDCA · BUDAYA MUTU 5R · SERTIFIKASI KOMPETENSI · TECHNOPRENEUR BERETIKA',
        }),
        token_cost: 0,
        consistency_note: 'Mendukung Sub-Bab B (Uji Terima UAT) dan Sub-Bab D (Profesi & Kewirausahaan).',
      },
    ],
    extraMcqQuestions: [
      {
        nomor: 11,
        pertanyaan:
          '[C2] Sertifikasi kompetensi tingkat dasar dari vendor MikroTik yang banyak diakui di industri jaringan komputer Indonesia adalah ....',
        opsi: ['MTCNA', 'ISO 9001', 'HTML5', 'ASCII', 'HDMI'],
        kunci: 'a',
        pembahasan:
          'MTCNA (MikroTik Certified Network Associate) adalah sertifikasi fondasi resmi MikroTik untuk kompetensi routing, switching, firewall, dan manajemen bandwidth dasar.',
      },
      {
        nomor: 12,
        pertanyaan:
          '[C3] Dalam merancang proposal usaha layanan instalasi Wi-Fi dan CCTV bagi UMKM, kerangka visual 9 blok yang digunakan untuk memetakan segmen pelanggan, proposisi nilai, mitra kunci, hingga struktur biaya disebut ....',
        opsi: [
          'Business Model Canvas (BMC)',
          'OSI Reference Layer',
          'Subnetting VLSM Table',
          'Device Manager Tree',
          'BIOS Boot Order',
        ],
        kunci: 'a',
        pembahasan:
          'Business Model Canvas (BMC) membantu calon technopreneur memetakan 9 elemen inti bisnis secara ringkas dan terukur sebelum eksekusi proyek.',
      },
      {
        nomor: 13,
        pertanyaan:
          '[C4] Seorang lulusan SMK TJKT ingin membuka layanan akses internet warga (RT/RW Net / hotspot) di lingkungannya secara aman dan berkelanjutan. Langkah kepatuhan regulasi yang wajib ia tempuh adalah ....',
        opsi: [
          'menjalin perjanjian kerja sama resmi (reseller / kemitraan legal) dengan ISP berizin dan menata instalasi sesuai SOP K3LH',
          'berlangganan paket internet rumah tangga biasa lalu membaginya ke 40 rumah tanpa izin ISP',
          'memasang kabel udara melintang rendah di jalan raya tanpa tiang penopang',
          'menghapus catatan pelanggan agar tidak perlu memberi layanan purnajual',
          'menggunakan perangkat radio berdaya pancar ilegal yang mengganggu frekuensi sekitar',
        ],
        kunci: 'a',
        pembahasan:
          'Penjualan kembali internet ritel tanpa izin melanggar regulasi telekomunikasi. Kemitraan resmi dengan ISP berizin menjamin kepastian hukum, dukungan teknis, dan keberlanjutan bisnis.',
      },
      {
        nomor: 14,
        pertanyaan:
          '[C5] Setelah proyek pemasangan jaringan kantor selesai, pelanggan meminta bukti objektif bahwa koneksi memenuhi kontrak SLA sebelum menandatangani BAST. Paket dokumentasi uji terima (UAT) paling profesional yang harus diserahkan tim teknisi adalah ....',
        opsi: [
          'laporan hasil uji kabel (LAN Tester/OPM), bukti throughput iPerf3 & RSSI Wi-Fi tiap ruangan, diagram topologi terlabel, serta panduan prosedur tiket bantuan',
          'foto swafoto tim teknisi di depan gedung tanpa data pengukuran apa pun',
          'daftar harga beli alat rahasia vendor tanpa rincian hasil konfigurasi',
          'janji lisan bahwa jaringan tidak akan pernah mengalami gangguan seumur hidup',
          'salinan berkas ISO sistem operasi tanpa catatan alamat IP perangkat',
        ],
        kunci: 'a',
        pembahasan:
          'Uji terima (UAT) profesional berbasis bukti terukur: hasil alat ukur fisik/performa, topologi & pelabelan rapi, serta SOP layanan purnajual sebagai dasar BAST.',
      },
      {
        nomor: 15,
        pertanyaan:
          '[C5] Dua vendor mengajukan penawaran proyek LAN sekolah. Vendor A menawarkan harga 15% lebih murah tetapi tanpa garansi SLA, tanpa dokumentasi topologi, dan memakai kabel tembaga tipis non-standar; Vendor B menyertakan BoQ kabel Cat6 bersertifikat, uji terima alat ukur, garansi SLA 99,5%, serta pelatihan teknisi sekolah. Keputusan evaluasi bisnis paling tepat adalah ....',
        opsi: [
          'memilih Vendor B karena Total Cost of Ownership (TCO) jangka panjang lebih rendah, risiko downtime kecil, serta mutu pekerjaan terukur melalui UAT dan SLA',
          'memilih Vendor A karena satu-satunya ukuran keberhasilan proyek jaringan adalah harga awal termurah',
          'memilih Vendor A lalu meminta siswa mengganti seluruh kabelnya bulan depan',
          'menolak kedua vendor dan tidak memasang sistem keamanan maupun pelabelan',
          'meminta Vendor B menurunkan kualitas kabel agar sama seperti Vendor A',
        ],
        kunci: 'a',
        pembahasan:
          'Dalam analisis proses bisnis TJKT tingkat C5, evaluasi proyek menilai Total Cost of Ownership (TCO), keandalan SLA, kualitas material, dan dokumentasi—bukan sekadar harga termurah di awal.',
      },
    ],
    praktikDetail: [
      {
        nomor: 1,
        judul: 'Simulasi Proyek Perencanaan Infrastruktur (BoQ/RAB & Kontrak SLA)',
        instruksi:
          'Susun dokumen survei kebutuhan, tabel BoQ/RAB perangkat, jadwal kerja, dan target SLA untuk proyek pemasangan jaringan kafe/UMKM.',
        panduan_kerja:
          'Hitung jumlah pengguna & rasio bandwidth, tentukan spesifikasi router/AP/kabel, susun RAB realistis, dan buat lembar checklist UAT.',
        rubrik_penilaian:
          'Ketepatan analisis kebutuhan (35%), akurasi BoQ/RAB (35%), dan kelengkapan klausul UAT & SLA (30%).',
      },
      {
        nomor: 2,
        judul: 'Penyusunan Business Model Canvas (BMC) & Peta Karier TJKT',
        instruksi:
          'Buat 9 blok BMC untuk peluang usaha legal TJKT (jasa LAN/CCTV atau kemitraan hotspot ISP) serta peta target sertifikasi pribadi 3 tahun.',
        panduan_kerja:
          'Lengkapi seluruh 9 blok BMC, cantumkan aspek kepatuhan regulasi/K3LH, dan petakan urutan sertifikasi dari BNSP hingga MTCNA/CCNA.',
        rubrik_penilaian:
          'Kelayakan model bisnis BMC (40%), kepatuhan legalitas & etika profesi (30%), dan realisme peta karier (30%).',
      },
    ],
  },
};

function splitLongHtmlParagraphs(html: string): string {
  return html.replace(/<p\b([^>]*)>([\s\S]*?)<\/p>/gi, (full, attrs: string, inner: string) => {
    const plain = inner.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const words = plain.split(/\s+/).filter(Boolean);
    if (words.length <= 92) return full;

    // Split cleanly near midpoint at a sentence boundary outside tags
    const mid = Math.floor(inner.length / 2);
    const candidates: number[] = [];
    const regex = /\.\s+(?=[A-Z<])/g;
    let match: RegExpExecArray | null = null;
    while ((match = regex.exec(inner)) !== null) {
      candidates.push(match.index + 1);
    }
    if (candidates.length === 0) return full;
    let bestIdx = candidates[0];
    let bestDist = Math.abs(bestIdx - mid);
    for (const idx of candidates) {
      const dist = Math.abs(idx - mid);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    }
    const left = inner.slice(0, bestIdx).trim();
    const right = inner.slice(bestIdx).trim();
    if (!left || !right) return full;
    return `<p${attrs}>${left}</p>\n<p${attrs}>${right}</p>`;
  });
}

function ensureSubBabHeadings(sub: ErlanggaSubBab): ErlanggaSubBab {
  const splitHtml = splitLongHtmlParagraphs(String(sub.uraian_html || ''));
  if (/<h3\b/i.test(splitHtml)) {
    return { ...sub, uraian_html: splitHtml };
  }
  return {
    ...sub,
    uraian_html: `<h3>${sub.judul_sub}</h3>\n${splitHtml}`,
  };
}

function tagBloomLevelsOnBaseQuestions(
  baseList: ErlanggaPilihanGanda[],
  extraList: ErlanggaPilihanGanda[]
): ErlanggaPilihanGanda[] {
  // Base 10 questions: Q1..Q5 tagged [C1]/[C2] (5 soal), Q6..Q10 tagged [C3]/[C4] (5 soal)
  // Extra 5 questions: Q11..Q15 normalized so total 15 PG strictly follows 5 C1-C2, 6 C3-C4, 4 C5!
  const combined = [...baseList.slice(0, 10), ...extraList.slice(0, 5)].slice(0, 15);
  const bloomPlan = [
    '[C1]',
    '[C1]',
    '[C2]',
    '[C2]',
    '[C2]',
    '[C3]',
    '[C3]',
    '[C3]',
    '[C4]',
    '[C4]',
    '[C4]',
    '[C5]',
    '[C5]',
    '[C5]',
    '[C5]',
  ];

  return combined.map((q, idx) => {
    const cleanText = String(q.pertanyaan || '')
      .replace(/^\[C[1-6](?:–C[1-6])?\]\s*/i, '')
      .trim();
    return {
      ...q,
      nomor: idx + 1,
      pertanyaan: `${bloomPlan[idx] || '[C4]'} ${cleanText}`,
    };
  });
}

function buildSubBabDVisualAsset(post: ErlanggaCmsPost, patch: ChapterUpgradePatch): ErlanggaVisualAsset {
  const safeBab = post.meta.nomor_bab.replace(/[^a-z0-9]/gi, '').toLowerCase() || 'bab';
  const cleanTitle = patch.extraSubBab.judul_sub.replace(/&/g, '&amp;').slice(0, 62);
  const terms = patch.extraSubBab.arti_kata.slice(0, 2);
  const primarySvg = patch.extraVisualAssets[0];
  return {
    id: `vis-${safeBab}-subd-svg`,
    placement: 'inline',
    target_sub_kode: 'D',
    type: 'SVG',
    judul: `Diagram Ringkas Sub-Bab D: ${patch.extraSubBab.judul_sub}`,
    caption: `Alur implementasi praktik dan verifikasi teknis untuk ${patch.extraSubBab.judul_sub} pada ${post.meta.nomor_bab} Dasar-Dasar TJKT.`,
    svg_code: makeResponsiveDiagramSvg({
      idPrefix: `${safeBab}subd`,
      eyebrow: `MODUL X TJKT · ${post.meta.nomor_bab.toUpperCase()} SUB-BAB D`,
      title: cleanTitle,
      subtitle: 'Ringkasan alur praktik, tabel pembanding teknis, dan pengujian CLI standar industri',
      boxes: [
        {
          tag: '01 · KONSEP INTI',
          heading: (terms[0]?.istilah || 'Standar Teknis').replace(/&/g, '&amp;').slice(0, 24),
          line1: 'Pilar Kurikulum Merdeka',
          line2: 'Acuan spesifikasi &amp; SOP bengkel',
          stroke: 'var(--cov-blue, #38bdf8)',
        },
        {
          tag: '02 · IMPLEMENTASI',
          heading: (terms[1]?.istilah || 'Praktik Terukur').replace(/&/g, '&amp;').slice(0, 24),
          line1: 'Tabel perbandingan parameter',
          line2: 'Eksekusi perintah CLI / alat ukur',
          stroke: 'var(--cov-amber, #fbbf24)',
        },
        {
          tag: '03 · VERIFIKASI QA',
          heading: 'Audit &amp; K3LH',
          line1: 'Cek dokumentasi &amp; keselamatan',
          line2: 'Siap uji kompetensi 15 soal HOTS',
          stroke: 'var(--cov-emerald, #34d399)',
        },
      ],
      footer: primarySvg
        ? `${post.meta.nomor_bab.toUpperCase()} · DASAR-DASAR TJKT FASE E · STANDAR 5 GERBANG SIMONMURD AI CMS`
        : 'DASAR-DASAR TJKT FASE E · KURIKULUM MERDEKA',
    }),
    token_cost: 0,
    consistency_note: `Diagram inline khusus untuk Sub-Bab D (${patch.extraSubBab.judul_sub}).`,
  };
}

export function applyFaseEBab1To7Upgrades(basePosts: ErlanggaCmsPost[]): ErlanggaCmsPost[] {
  return basePosts.map((post) => {
    const patch = CHAPTER_UPGRADES[post.id];
    if (!patch) return post;

    const alreadyHasSubD = post.sub_bab.some((s) => s.kode_sub.toUpperCase() === 'D');
    const normalizedSubBabs = post.sub_bab.map(ensureSubBabHeadings);
    const nextSubBabs = alreadyHasSubD
      ? normalizedSubBabs
      : [...normalizedSubBabs, ensureSubBabHeadings(patch.extraSubBab)];

    const existingVisIds = new Set(post.visual_assets.map((v) => v.id));
    const subDVisual = buildSubBabDVisualAsset(post, patch);
    const allExtraVisuals = [...patch.extraVisualAssets, subDVisual];
    const nextVisualAssets = [
      ...post.visual_assets,
      ...allExtraVisuals.filter((v) => !existingVisIds.has(v.id)),
    ];

    const mergedLabels = Array.from(
      new Set([...(post.meta.labels || []), ...patch.extraLabels])
    ).slice(0, 18);

    const mergedRangkuman = Array.from(
      new Set([...(post.rangkuman || []), ...patch.extraRangkuman])
    ).slice(0, 10);

    const nextMcq =
      post.ulangan_akhir.pilihan_ganda.length >= 15
        ? post.ulangan_akhir.pilihan_ganda
        : tagBloomLevelsOnBaseQuestions(post.ulangan_akhir.pilihan_ganda, patch.extraMcqQuestions);

    return {
      ...post,
      meta: {
        ...post.meta,
        judul_bab: patch.title || post.meta.judul_bab,
        seo_description: patch.seoDescription || post.meta.seo_description,
        labels: mergedLabels,
      },
      sub_bab: nextSubBabs,
      rangkuman: mergedRangkuman,
      visual_assets: nextVisualAssets,
      ulangan_akhir: {
        ...post.ulangan_akhir,
        pilihan_ganda: nextMcq,
        praktik_detail:
          post.ulangan_akhir.praktik_detail && post.ulangan_akhir.praktik_detail.length > 0
            ? post.ulangan_akhir.praktik_detail
            : patch.praktikDetail,
      },
    };
  });
}
