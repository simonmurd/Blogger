import type { ErlanggaCmsPost } from '../types/erlanggaCms';
import {
  buildProBloggerAuditReport,
  countPostWords,
  evaluateFiveGateQc,
} from '../utils/cmsQaAudit';

export type FaseEPillarId =
  | 'proses_bisnis'
  | 'perkembangan_teknologi'
  | 'perangkat_keras_sistem'
  | 'pengalamatan_keamanan'
  | 'alat_ukur'
  | 'k3lh_5r'
  | 'profesi_kewirausahaan';

export interface FaseEPillarDefinition {
  id: FaseEPillarId;
  title: string;
  shortTitle: string;
  description: string;
  primaryChapterNumbers: number[];
  requiredTopicGroups: Array<{
    label: string;
    keywords: string[];
  }>;
}

export interface FaseECatalogChapter {
  id: string;
  chapterNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  nomorBab: string;
  title: string;
  mapel: string;
  pillarIds: FaseEPillarId[];
  focus: string;
  keyTopicsToEnsure: string[];
  matchKeywords: string[];
}

export interface FaseEPillarAuditResult {
  pillar: FaseEPillarDefinition;
  status: 'tercakup' | 'parsial' | 'belum_tercakup';
  coveredTopicLabels: string[];
  missingTopicLabels: string[];
  matchedChapterLabels: string[];
}

export interface FaseEChapterAuditItem {
  blueprint: FaseECatalogChapter;
  matchedPost: ErlanggaCmsPost | null;
  status: 'tuntas_100' | 'perlu_penguatan' | 'belum_ada';
  isBloggerSynced: boolean;
  effectiveScore: number;
  fiveGateScore: number;
  proScore: number;
  wordCount: number;
  subBabCount: number;
  hasTable: boolean;
  hasCode: boolean;
  validSvgCount: number;
  pgCount: number;
  esaiCount: number;
  hasPraktikDetail: boolean;
  missingChecks: string[];
  suggestedAiInstruction: string;
}

export interface FaseECurriculumAuditSummary {
  pillarReports: FaseEPillarAuditResult[];
  chapterReports: FaseEChapterAuditItem[];
  totalTarget: number;
  tuntas100Count: number;
  needsUpgradeCount: number;
  missingCount: number;
  syncedProtectedCount: number;
  coveredPillarsCount: number;
  totalPillars: number;
  preservedExtraFaseECount: number;
}

export const TJKT_FASE_E_PILLARS: FaseEPillarDefinition[] = [
  {
    id: 'proses_bisnis',
    title: 'Proses Bisnis & Perencanaan Jaringan',
    shortTitle: 'Proses Bisnis & Perencanaan',
    description:
      'Alur kerja industri TJKT, analisis kebutuhan pengguna, dasar perencanaan infrastruktur (BoQ/RAB), serta budaya mutu & SLA.',
    primaryChapterNumbers: [7],
    requiredTopicGroups: [
      { label: 'Alur kerja industri TJKT & PDCA', keywords: ['proses bisnis', 'pdca', 'alur kerja'] },
      { label: 'Analisis kebutuhan pengguna & BoQ/RAB', keywords: ['kebutuhan pelanggan', 'kebutuhan pengguna', 'boq', 'rab'] },
      { label: 'Perencanaan infrastruktur & SLA', keywords: ['sla', 'perencanaan infrastruktur', 'bast', 'uji terima'] },
    ],
  },
  {
    id: 'perkembangan_teknologi',
    title: 'Perkembangan Teknologi Jaringan & Telekomunikasi',
    shortTitle: 'Perkembangan Teknologi & Telekom',
    description:
      'Transisi jaringan dedicated ke converged, media komunikasi (3G/4G/5G, VSAT, microwave link, fiber optic), WLAN, hingga IoT & cloud computing.',
    primaryChapterNumbers: [4, 6],
    requiredTopicGroups: [
      { label: 'Transisi jaringan dedicated ke converged', keywords: ['dedicated', 'converged', 'konvergensi'] },
      { label: 'Media 3G/4G/5G, VSAT & microwave link', keywords: ['5g', 'vsat', 'microwave'] },
      { label: 'Fiber optic & WLAN (IEEE 802.11)', keywords: ['fiber optic', 'serat optik', 'wlan', '802.11'] },
      { label: 'IoT & Cloud Computing', keywords: ['iot', 'internet of things', 'cloud computing', 'komputasi awan'] },
    ],
  },
  {
    id: 'perangkat_keras_sistem',
    title: 'Perangkat Keras & Dasar Sistem',
    shortTitle: 'Perangkat Keras & Sistem',
    description:
      'Pengenalan komponen komputer, perakitan PC, instalasi sistem operasi, perangkat keras data center, serta jaringan LAN/MAN/WAN.',
    primaryChapterNumbers: [2, 3, 4],
    requiredTopicGroups: [
      { label: 'Komponen komputer & perakitan PC/POST', keywords: ['perakitan', 'motherboard', 'bios', 'uefi', 'post'] },
      { label: 'Instalasi sistem operasi & driver', keywords: ['sistem operasi', 'bootable', 'partisi', 'driver'] },
      { label: 'Perangkat keras data center (rack, UPS, PDU, RAID)', keywords: ['data center', 'data centre', 'rack server', 'pdu', 'raid'] },
      { label: 'Skala jaringan LAN/MAN/WAN', keywords: ['lan', 'man', 'wan'] },
    ],
  },
  {
    id: 'pengalamatan_keamanan',
    title: 'Pengalamatan & Keamanan Jaringan',
    shortTitle: 'Pengalamatan & Keamanan',
    description:
      'Konsep TCP/IP, pengalamatan IPv4/IPv6 & subnetting, layanan jaringan dasar, serta dasar keamanan informasi.',
    primaryChapterNumbers: [5, 6],
    requiredTopicGroups: [
      { label: 'Konsep TCP/IP & IPv4/Subnetting', keywords: ['tcp/ip', 'ipv4', 'subnetting', 'cidr'] },
      { label: 'Pengenalan IPv6 (128-bit)', keywords: ['ipv6', '128-bit', 'heksadesimal'] },
      { label: 'Layanan jaringan (DNS, DHCP, HTTP/S, SSH)', keywords: ['dns', 'dhcp', 'https', 'ssh'] },
      { label: 'Dasar keamanan informasi (CIA Triad & firewall)', keywords: ['cia triad', 'keamanan informasi', 'firewall', 'enkripsi'] },
    ],
  },
  {
    id: 'alat_ukur',
    title: 'Alat Ukur Jaringan & Telekomunikasi',
    shortTitle: 'Alat Ukur Jaringan',
    description:
      'Jenis, fungsi, penggunaan, dan pemeliharaan alat ukur pada jaringan komputer serta sistem telekomunikasi (LAN Tester, Multimeter, OPM, OTDR, Wi-Fi Analyzer).',
    primaryChapterNumbers: [5, 7],
    requiredTopicGroups: [
      { label: 'Alat ukur listrik & tembaga (LAN Tester, Multimeter)', keywords: ['lan tester', 'cable tester', 'multimeter', 'earth tester'] },
      { label: 'Alat ukur fiber optik (OPM, OLS, VFL, OTDR)', keywords: ['opm', 'otdr', 'vfl', 'optical power meter'] },
      { label: 'Alat ukur nirkabel & performa (Wi-Fi Analyzer, iPerf3)', keywords: ['wi-fi analyzer', 'rssi', 'iperf', 'alat ukur'] },
      { label: 'Pemeliharaan & kalibrasi alat ukur', keywords: ['kalibrasi', 'pemeliharaan alat ukur', 'perawatan alat ukur'] },
    ],
  },
  {
    id: 'k3lh_5r',
    title: 'K3LH & Budaya Kerja 5R',
    shortTitle: 'K3LH & Budaya 5R',
    description:
      'Keselamatan dan kesehatan kerja (termasuk pencegahan risiko kerja di ketinggian), ESD, rambu K3, serta kedisiplinan bengkel 5R.',
    primaryChapterNumbers: [1],
    requiredTopicGroups: [
      { label: 'Dasar K3LH, APD & ESD lab komputer', keywords: ['k3lh', 'uu no. 1', 'apd', 'esd'] },
      { label: 'Pencegahan risiko kerja di ketinggian (tower/tiang)', keywords: ['ketinggian', 'full body harness', 'lanyard', 'tower'] },
      { label: 'Budaya kerja 5R (Ringkas, Rapi, Resik, Rawat, Rajin)', keywords: ['5r', 'ringkas', 'resik', 'rajin'] },
    ],
  },
  {
    id: 'profesi_kewirausahaan',
    title: 'Profesi & Kewirausahaan TJKT',
    shortTitle: 'Profesi & Kewirausahaan',
    description:
      'Job profile industri TJKT, sertifikasi kompetensi (BNSP/MTCNA/CCNA), peluang usaha (RT/RW Net legal / layanan hotspot), dan simulasi proyek.',
    primaryChapterNumbers: [7],
    requiredTopicGroups: [
      { label: 'Job profile & sertifikasi kompetensi', keywords: ['job profile', 'network engineer', 'sertifikasi', 'bnsp', 'mtcna'] },
      { label: 'Peluang usaha RT/RW Net & layanan hotspot', keywords: ['rt/rw net', 'hotspot', 'kewirausahaan', 'technopreneur'] },
      { label: 'Simulasi proyek & model bisnis (BMC)', keywords: ['business model canvas', 'bmc', 'simulasi proyek'] },
    ],
  },
];

export const TJKT_FASE_E_BAB_1_7_CATALOG: FaseECatalogChapter[] = [
  {
    id: 'bab-1-k3lh-x-tjkt',
    chapterNumber: 1,
    nomorBab: 'Bab 1',
    title: 'Prinsip K3LH, Keselamatan Kerja Ketinggian & Budaya Kerja 5R',
    mapel: 'Dasar-Dasar TJKT (Kelas X)',
    pillarIds: ['k3lh_5r'],
    focus:
      'K3LH laboratorium komputer & ruang server, pencegahan risiko kerja di ketinggian (≥ 1,8 m, full body harness, double lanyard), standar rambu K3, ESD, serta budaya kerja bengkel 5R.',
    keyTopicsToEnsure: [
      'UU No. 1/1970 & UU No. 23/1992',
      'K3LH kerja di ketinggian (full body harness, 3 titik tumpu)',
      'Budaya kerja 5R (Ringkas, Rapi, Resik, Rawat, Rajin)',
      'Tabel klasifikasi rambu K3 & APAR + CLI checklist inspeksi lab',
    ],
    matchKeywords: ['k3lh', 'prinsip k3lh', 'keselamatan kerja', 'budaya kerja 5r'],
  },
  {
    id: 'bab-2-perakitan-komputer-x-tjkt',
    chapterNumber: 2,
    nomorBab: 'Bab 2',
    title: 'Perakitan Komputer, Perangkat Keras Data Center, BIOS/UEFI & Pengujian POST',
    mapel: 'Dasar-Dasar TJKT (Kelas X)',
    pillarIds: ['perangkat_keras_sistem'],
    focus:
      'Komponen komputer & arsitektur sistem, prosedur perakitan PC anti-ESD, pengenalan perangkat keras data center (rack server, UPS, PDU, RAID), konfigurasi BIOS/UEFI, dan diagnosa POST.',
    keyTopicsToEnsure: [
      'Arsitektur PC & kompatibilitas komponen',
      'Perangkat keras data center (rack 42U, UPS, PDU, RAID)',
      'Konfigurasi BIOS/UEFI & uji POST/kode beep',
      'Tabel perbandingan komponen & CLI verifikasi hardware',
    ],
    matchKeywords: ['perakitan komputer', 'bios/uefi', 'pengujian post', 'perangkat keras'],
  },
  {
    id: 'bab-3-instalasi-sistem-operasi-x-tjkt',
    chapterNumber: 3,
    nomorBab: 'Bab 3',
    title: 'Instalasi Sistem Operasi, Manajemen Partisi, Driver & Aplikasi Dasar',
    mapel: 'Dasar-Dasar TJKT (Kelas X)',
    pillarIds: ['perangkat_keras_sistem'],
    focus:
      'Pembuatan media bootable UEFI-GPT/MBR, sistem berkas NTFS/ext4, urutan instalasi driver resmi, manajemen aplikasi dasar, serta skrip verifikasi pasca-instalasi.',
    keyTopicsToEnsure: [
      'Media bootable UEFI-GPT vs Legacy MBR',
      'Tabel perbandingan partisi & file system (NTFS, ext4, FAT32)',
      'Urutan instalasi driver resmi & pemeliharaan sistem',
      'CLI verifikasi driver, partisi & restore point',
    ],
    matchKeywords: ['instalasi sistem operasi', 'sistem operasi', 'driver & aplikasi'],
  },
  {
    id: 'bab-4-jaringan-dasar-lan-x-tjkt',
    chapterNumber: 4,
    nomorBab: 'Bab 4',
    title: 'Jaringan Dasar (LAN/MAN/WAN), Evolusi Dedicated ke Converged & Media Telekomunikasi',
    mapel: 'Dasar-Dasar TJKT (Kelas X)',
    pillarIds: ['perangkat_keras_sistem', 'perkembangan_teknologi'],
    focus:
      'Skala jaringan LAN/MAN/WAN, pengkabelan tembaga & fiber optic, transisi jaringan dedicated ke converged, serta media komunikasi modern (3G/4G/5G, VSAT, microwave link, fiber optic, dan WLAN).',
    keyTopicsToEnsure: [
      'Skala LAN, MAN, WAN & topologi jaringan',
      'Transisi jaringan dedicated menuju converged network',
      'Media komunikasi 3G/4G/5G, VSAT, microwave link, fiber optic & WLAN',
      'Tabel perbandingan media transmisi & pinout T568A/T568B + CLI',
    ],
    matchKeywords: ['jaringan dasar', 'media transmisi', 'pengkabelan lan', 'converged'],
  },
  {
    id: 'bab-5-ip-address-subnetting-x-tjkt',
    chapterNumber: 5,
    nomorBab: 'Bab 5',
    title: 'Pengalamatan TCP/IP (IPv4/IPv6), Subnetting & Alat Ukur Jaringan Telekomunikasi',
    mapel: 'Dasar-Dasar TJKT (Kelas X)',
    pillarIds: ['pengalamatan_keamanan', 'alat_ukur'],
    focus:
      'Konsep TCP/IP, IPv4 & subnetting CIDR/VLSM, pengenalan IPv6 (128-bit), serta jenis, fungsi, penggunaan, dan pemeliharaan alat ukur jaringan & telekomunikasi (LAN Tester, Multimeter, OPM, OLS, VFL, OTDR, Wi-Fi Analyzer, iPerf3).',
    keyTopicsToEnsure: [
      'Model TCP/IP, IPv4 CIDR/subnetting & pengenalan IPv6',
      'Jenis & fungsi alat ukur tembaga, optik (OPM/OTDR/VFL) & RF',
      'SOP penggunaan, keselamatan laser optik & kalibrasi/pemeliharaan alat ukur',
      'Tabel CIDR/IPv6 + tabel ambang redaman alat ukur & CLI ping/tracert/iperf3',
    ],
    matchKeywords: ['pengalamatan ip', 'subnetting', 'ipv4', 'alat ukur'],
  },
  {
    id: 'bab-6-layanan-keamanan-cloud-x-tjkt',
    chapterNumber: 6,
    nomorBab: 'Bab 6',
    title: 'Layanan Jaringan Dasar, Keamanan Informasi, IoT & Cloud Computing',
    mapel: 'Dasar-Dasar TJKT (Kelas X)',
    pillarIds: ['pengalamatan_keamanan', 'perkembangan_teknologi'],
    focus:
      'Layanan jaringan DHCP/DNS/HTTP/HTTPS/SSH/FTP, dasar keamanan informasi (CIA Triad, enkripsi, firewall, UU PDP), ekosistem IoT (sensor, MQTT, edge), serta model Cloud Computing (IaaS/PaaS/SaaS).',
    keyTopicsToEnsure: [
      'Layanan jaringan & port TCP/UDP (DNS, DHCP, SSH, HTTPS)',
      'Dasar keamanan informasi (CIA Triad, firewall, enkripsi, env var aman)',
      'Arsitektur IoT & model Cloud Computing (IaaS, PaaS, SaaS)',
      'Tabel port layanan & pembagian tanggung jawab cloud + CLI diagnosa',
    ],
    matchKeywords: ['layanan jaringan', 'keamanan jaringan', 'pengenalan cloud', 'iot'],
  },
  {
    id: 'bab-7-proses-bisnis-tjkt-x-tjkt',
    chapterNumber: 7,
    nomorBab: 'Bab 7',
    title: 'Proses Bisnis, Perencanaan Infrastruktur, Profesi & Kewirausahaan TJKT',
    mapel: 'Dasar-Dasar TJKT (Kelas X)',
    pillarIds: ['proses_bisnis', 'profesi_kewirausahaan', 'alat_ukur'],
    focus:
      'Alur proses bisnis industri TJKT, analisis kebutuhan pengguna & BoQ/RAB, penjaminan SLA/uji terima memakai alat ukur, job profile & sertifikasi (BNSP/MTCNA/CCNA), peluang usaha RT/RW Net legal / layanan hotspot, serta simulasi proyek BMC.',
    keyTopicsToEnsure: [
      'Siklus proses bisnis TJKT (PDCA), analisis kebutuhan & BoQ/RAB',
      'Job profile industri & jalur sertifikasi kompetensi (BNSP, MTCNA, CCNA)',
      'Peluang usaha legal (kemitraan RT/RW Net / ISP, layanan hotspot, jasa LAN/CCTV)',
      'Simulasi proyek BMC, tabel BoQ/SLA & skrip verifikasi SLA dengan env var aman',
    ],
    matchKeywords: ['proses bisnis', 'budaya mutu', 'perencanaan jaringan', 'profesi'],
  },
];

export function isFaseEPost(post: ErlanggaCmsPost): boolean {
  const combined = `${post.id} ${post.meta?.mapel || ''} ${(post.meta?.labels || []).join(' ')}`.toLowerCase();
  if (/\b(fase\s*f|kelas\s*xi|kelas\s*xii|buku\s*[1-6]|kka)\b/i.test(combined)) {
    return false;
  }
  return /\b(dasar[\s-]+dasar\s+tjkt|fase\s*e|kelas\s*x\b|\bkjd\b|x-tjkt)\b/i.test(combined);
}

export function matchFaseECatalogItemToPost(
  item: FaseECatalogChapter,
  posts: ErlanggaCmsPost[]
): ErlanggaCmsPost | null {
  // 1. Exact ID match first (highest precision)
  const byId = posts.find((p) => p.id === item.id);
  if (byId) return byId;

  // 2. Match among Fase E posts by chapter number or title keywords
  const faseEPosts = posts.filter(isFaseEPost);
  const byChapterNum = faseEPosts.find((p) => {
    const m = String(p.meta?.nomor_bab || '').match(/\d+/);
    return m && Number.parseInt(m[0], 10) === item.chapterNumber;
  });
  if (byChapterNum) return byChapterNum;

  const byKeyword = faseEPosts.find((p) => {
    const titleLower = `${p.meta?.judul_bab || ''} ${p.id}`.toLowerCase();
    return item.matchKeywords.some((kw) => titleLower.includes(kw.toLowerCase()));
  });
  return byKeyword || null;
}

function buildPostSearchCorpus(post: ErlanggaCmsPost): string {
  const parts: string[] = [
    post.meta?.judul_bab || '',
    post.meta?.mapel || '',
    post.meta?.seo_description || '',
    ...(post.meta?.labels || []),
    post.pendahuluan?.teks_pengantar || '',
    ...(post.sub_bab || []).map((s) => `${s.judul_sub} ${s.uraian_html} ${s.info_tik}`),
    ...(post.rangkuman || []),
    ...(post.visual_assets || []).map((v) => `${v.judul} ${v.caption}`),
  ];
  return parts.join(' ').toLowerCase();
}

export function auditFaseEBab1To7(posts: ErlanggaCmsPost[]): FaseECurriculumAuditSummary {
  const faseEPosts = posts.filter(isFaseEPost);
  const matchedBab1To7Ids = new Set<string>();

  const chapterReports: FaseEChapterAuditItem[] = TJKT_FASE_E_BAB_1_7_CATALOG.map((blueprint) => {
    const matchedPost = matchFaseECatalogItemToPost(blueprint, posts);
    if (!matchedPost) {
      return {
        blueprint,
        matchedPost: null,
        status: 'belum_ada',
        isBloggerSynced: false,
        effectiveScore: 0,
        fiveGateScore: 0,
        proScore: 0,
        wordCount: 0,
        subBabCount: 0,
        hasTable: false,
        hasCode: false,
        validSvgCount: 0,
        pgCount: 0,
        esaiCount: 0,
        hasPraktikDetail: false,
        missingChecks: [
          'Bab belum tersimpan di Database Postingan',
          'Perlu 3–5 sub-bab (1.500–2.500 kata), tabel <table>, kode <pre><code>, diagram <svg>, dan 15 PG (5 C1–C2, 6 C3–C4, 4 C5)',
        ],
        suggestedAiInstruction: `Susun ${blueprint.nomorBab} (${blueprint.title}) untuk Dasar-Dasar TJKT Fase E Kelas X melewati 5-Gate Pipeline: 3–5 sub-bab (1.500–2.300 kata), fokus ${blueprint.focus}, sertakan <table>, <pre><code>, diagram <svg viewBox>, 15 PG (5 C1–C2, 6 C3–C4, 4 C5) + 5 esai + 2 praktik, menuju skor 100/100.`,
      };
    }

    matchedBab1To7Ids.add(matchedPost.id);
    const proReport = matchedPost.last_audit_report || buildProBloggerAuditReport(matchedPost);
    const fg = evaluateFiveGateQc(matchedPost);
    const proScore =
      typeof matchedPost.last_audit_score === 'number'
        ? matchedPost.last_audit_score
        : proReport.publicationScore;
    const effectiveScore = Math.min(proScore, fg.totalScore);
    const wordCount = countPostWords(matchedPost);
    const subBabCount = matchedPost.sub_bab?.length || 0;
    const allHtml = (matchedPost.sub_bab || []).map((s) => s.uraian_html || '').join('\n');
    const hasTable = /<table\b[\s\S]*?<tr\b/i.test(allHtml);
    const hasCode = /<pre\b[^>]*>[\s\S]*?<code\b|<code\b/i.test(allHtml);
    const validSvgCount = (matchedPost.visual_assets || []).filter(
      (v) =>
        v.type === 'SVG' &&
        Boolean(v.svg_code) &&
        /<svg\b/i.test(v.svg_code || '') &&
        /\bviewBox\s*=\s*["'][^"']+["']/i.test(v.svg_code || '')
    ).length;
    const pgCount = matchedPost.ulangan_akhir?.pilihan_ganda?.length || 0;
    const esaiCount = matchedPost.ulangan_akhir?.esai?.length || 0;
    const hasPraktikDetail = (matchedPost.ulangan_akhir?.praktik_detail?.length || 0) >= 1;
    const isBloggerSynced =
      matchedPost.status === 'published' || Boolean(matchedPost.blogger_post_id?.trim());

    const missingChecks: string[] = [];
    if (subBabCount < 3 || subBabCount > 5) {
      missingChecks.push(`Sub-bab saat ini ${subBabCount} (target 3–5 sub-bab)`);
    }
    if (wordCount < 1500) {
      missingChecks.push(`Panjang naskah ${wordCount} kata (target 1.500–2.500 kata)`);
    }
    if (!hasTable) {
      missingChecks.push('Belum ada tabel perbandingan/ringkasan teknis (<table>) di dalam uraian sub-bab');
    }
    if (!hasCode) {
      missingChecks.push('Belum ada blok perintah/konfigurasi/kode (<pre><code>)');
    }
    if (validSvgCount < 1) {
      missingChecks.push('Belum ada diagram <svg> responsif ber-viewBox');
    }
    if (pgCount < 15) {
      missingChecks.push(`Bank soal baru ${pgCount}/15 PG (target 15 PG: 5 C1–C2, 6 C3–C4, 4 C5)`);
    }
    if (esaiCount < 5) {
      missingChecks.push(`Soal esai baru ${esaiCount}/5`);
    }
    if (!hasPraktikDetail) {
      missingChecks.push('Belum memiliki rincian tugas praktik terstruktur (praktik_detail)');
    }

    // Check pillar topic gaps relevant to this chapter
    const corpus = buildPostSearchCorpus(matchedPost);
    for (const pillarId of blueprint.pillarIds) {
      const pillar = TJKT_FASE_E_PILLARS.find((p) => p.id === pillarId);
      if (!pillar) continue;
      for (const topic of pillar.requiredTopicGroups) {
        const covered = topic.keywords.some((kw) => corpus.includes(kw.toLowerCase()));
        if (!covered && pillar.primaryChapterNumbers[0] === blueprint.chapterNumber) {
          missingChecks.push(`Celah pilar "${pillar.shortTitle}": ${topic.label}`);
        }
      }
    }

    const status: FaseEChapterAuditItem['status'] =
      effectiveScore >= 100 && missingChecks.length === 0 ? 'tuntas_100' : 'perlu_penguatan';

    const gapSummary =
      missingChecks.length > 0
        ? missingChecks.slice(0, 4).join('; ')
        : 'Perkuat validasi QA akhir menuju skor 100/100';

    return {
      blueprint,
      matchedPost,
      status,
      isBloggerSynced,
      effectiveScore,
      fiveGateScore: fg.totalScore,
      proScore,
      wordCount,
      subBabCount,
      hasTable,
      hasCode,
      validSvgCount,
      pgCount,
      esaiCount,
      hasPraktikDetail,
      missingChecks,
      suggestedAiInstruction: `Lengkapi & perkuat ${blueprint.nomorBab} (${matchedPost.meta.judul_bab}) Dasar-Dasar TJKT Fase E tanpa merusak isi yang sudah bagus. Fokus penguatan: ${gapSummary}. Pastikan naskah 3–5 sub-bab (1.500–2.300 kata), ada <table>, <pre><code>, diagram <svg viewBox>, serta 15 soal PG (5 C1–C2, 6 C3–C4, 4 C5) + 5 esai + praktik hingga skor 100/100.`,
    };
  });

  // Evaluate 7 curriculum pillars across ALL Fase E posts (Bab 1–7 plus preserved Bab 8–11)
  const corpusByPost = faseEPosts.map((post) => ({
    post,
    label: `${post.meta.nomor_bab}`,
    corpus: buildPostSearchCorpus(post),
  }));

  const pillarReports: FaseEPillarAuditResult[] = TJKT_FASE_E_PILLARS.map((pillar) => {
    const coveredTopicLabels: string[] = [];
    const missingTopicLabels: string[] = [];
    const matchedChapters = new Set<string>();

    for (const topic of pillar.requiredTopicGroups) {
      const matched = corpusByPost.filter((entry) =>
        topic.keywords.some((kw) => entry.corpus.includes(kw.toLowerCase()))
      );
      if (matched.length > 0) {
        coveredTopicLabels.push(topic.label);
        matched.forEach((m) => matchedChapters.add(m.label));
      } else {
        missingTopicLabels.push(topic.label);
      }
    }

    const status: FaseEPillarAuditResult['status'] =
      missingTopicLabels.length === 0
        ? 'tercakup'
        : coveredTopicLabels.length > 0
          ? 'parsial'
          : 'belum_tercakup';

    return {
      pillar,
      status,
      coveredTopicLabels,
      missingTopicLabels,
      matchedChapterLabels: Array.from(matchedChapters),
    };
  });

  const tuntas100Count = chapterReports.filter((c) => c.status === 'tuntas_100').length;
  const needsUpgradeCount = chapterReports.filter((c) => c.status === 'perlu_penguatan').length;
  const missingCount = chapterReports.filter((c) => c.status === 'belum_ada').length;
  const syncedProtectedCount = chapterReports.filter((c) => c.isBloggerSynced).length;
  const coveredPillarsCount = pillarReports.filter((p) => p.status === 'tercakup').length;
  const preservedExtraFaseECount = faseEPosts.filter((p) => !matchedBab1To7Ids.has(p.id)).length;

  return {
    pillarReports,
    chapterReports,
    totalTarget: TJKT_FASE_E_BAB_1_7_CATALOG.length,
    tuntas100Count,
    needsUpgradeCount,
    missingCount,
    syncedProtectedCount,
    coveredPillarsCount,
    totalPillars: TJKT_FASE_E_PILLARS.length,
    preservedExtraFaseECount,
  };
}

export function mergeFaseEChapterNonDestructive(
  existingPost: ErlanggaCmsPost | null,
  referencePost: ErlanggaCmsPost,
  options?: { forceUpgrade?: boolean }
): { post: ErlanggaCmsPost; changed: boolean; reason: string } {
  const nowIso = new Date().toISOString();

  if (!existingPost) {
    const proReport = buildProBloggerAuditReport(referencePost);
    const fg = evaluateFiveGateQc(referencePost);
    const freshScore = Math.min(proReport.publicationScore, fg.totalScore);
    return {
      post: {
        ...referencePost,
        updated_at: nowIso,
        last_audit_score: freshScore,
        last_audit_report: proReport,
      },
      changed: true,
      reason: `Bab baru ditambahkan sesuai standar 5 Gerbang (skor ${freshScore}/100).`,
    };
  }

  const existingPro = existingPost.last_audit_report || buildProBloggerAuditReport(existingPost);
  const existingFg = evaluateFiveGateQc(existingPost);
  const existingScore = Math.min(
    typeof existingPost.last_audit_score === 'number'
      ? existingPost.last_audit_score
      : existingPro.publicationScore,
    existingFg.totalScore
  );

  if (existingScore >= 100 && !options?.forceUpgrade) {
    return {
      post: existingPost,
      changed: false,
      reason: 'Bab sudah tuntas 100/100 — dipertahankan utuh tanpa ditimpa.',
    };
  }

  const hasBloggerLink = Boolean(existingPost.blogger_post_id?.trim());
  const mergedLabels = Array.from(
    new Set([...(existingPost.meta?.labels || []), ...(referencePost.meta?.labels || [])])
  ).slice(0, 18);

  const mergedCandidate: ErlanggaCmsPost = {
    ...referencePost,
    id: existingPost.id,
    blogger_post_id: existingPost.blogger_post_id || '',
    blogger_url: existingPost.blogger_url || '',
    status: hasBloggerLink ? 'needs_sync' : existingPost.status || 'draft',
    updated_at: nowIso,
    meta: {
      ...referencePost.meta,
      nomor_bab: existingPost.meta?.nomor_bab || referencePost.meta.nomor_bab,
      labels: mergedLabels,
      ...(existingPost.meta?.legacy_published_at
        ? { legacy_published_at: existingPost.meta.legacy_published_at }
        : {}),
      ...(existingPost.meta?.edition_mode
        ? { edition_mode: existingPost.meta.edition_mode }
        : {}),
      ...(existingPost.meta?.legacy_source_title
        ? { legacy_source_title: existingPost.meta.legacy_source_title }
        : {}),
      ...(existingPost.meta?.legacy_source_url
        ? { legacy_source_url: existingPost.meta.legacy_source_url }
        : {}),
      ...(existingPost.meta?.legacy_source_published
        ? { legacy_source_published: existingPost.meta.legacy_source_published }
        : {}),
      ...(existingPost.meta?.legacy_source_blogger_id
        ? { legacy_source_blogger_id: existingPost.meta.legacy_source_blogger_id }
        : {}),
    },
  };

  const auditedReport = buildProBloggerAuditReport(mergedCandidate);
  const auditedFg = evaluateFiveGateQc(mergedCandidate);
  const auditedScore = Math.min(auditedReport.publicationScore, auditedFg.totalScore);

  return {
    post: {
      ...mergedCandidate,
      last_audit_score: auditedScore,
      last_audit_report: auditedReport,
    },
    changed: true,
    reason: hasBloggerLink
      ? `Dilengkapi non-destruktif (${existingScore} → ${auditedScore}/100) dengan ID & URL Blogger lama tetap terjaga (status Perlu Update).`
      : `Dilengkapi non-destruktif menuju standar 5 Gerbang (${existingScore} → ${auditedScore}/100).`,
  };
}
