import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { ErlanggaCmsPost } from '../types/erlanggaCms';
import {
  buildSubjectGroupOptions,
  DEFAULT_DATABASE_FILTER_CRITERIA,
  detectChapterPhaseAndBook,
  enrichDatabasePosts,
  extractChapterNumber,
  filterDatabasePosts,
  hasActiveDatabaseFilters,
  matchesChapterRange,
} from './databaseFilterHelper';

function makeRichSubBab(index: number): ErlanggaCmsPost['sub_bab'][number] {
  const paragraph =
    'Konfigurasi perangkat jaringan dan otomatisasi skrip operasional pada lingkungan produksi TKJ memerlukan validasi topologi, keamanan kredensial, dokumentasi alamat IPv4, analisis paket protokol, serta pemantauan log sistem secara berkala agar layanan tetap stabil, aman, dan terukur di laboratorium maupun industri.';
  const tableHtml =
    index === 1
      ? '<table><thead><tr><th>Parameter</th><th>Standar Produksi</th></tr></thead><tbody><tr><td>Autentikasi</td><td>SSH Key + RBAC</td></tr><tr><td>Monitoring</td><td>Syslog &amp; SNMPv3</td></tr></tbody></table>'
      : '';
  return {
    kode_sub: `A.${index}`,
    judul_sub: `Sub-bab ${index}: Implementasi Teknis & Praktikum`,
    uraian_html: `<h3>Sub-bab ${index}</h3><p>${paragraph}</p><p>${paragraph}</p><p>${paragraph}</p><p>${paragraph}</p>${tableHtml}<pre><code># Contoh skrip verifikasi ${index}\npython3 verify_node.py --host 192.168.10.${index}</code></pre>`,
    info_tik: 'Gunakan autentikasi berbasis SSH Key dan validasi konfigurasi sebelum diterapkan ke produksi.',
    arti_kata: [
      {
        istilah: 'Hardening',
        definisi: 'Proses penguatan keamanan perangkat dengan menonaktifkan layanan tidak perlu dan memperketat akses.',
      },
    ],
    contoh_soal: {
      soal: `Bagaimana memverifikasi konektivitas node 192.168.10.${index} dengan aman?`,
      penyelesaian: `Gunakan skrip verifikasi CLI dan periksa log firewall untuk paket pada host 192.168.10.${index}.`,
    },
    zona_aktivitas: {
      uji_pengetahuan: ['Jelaskan fungsi validasi paket sebelum routing diterapkan.'],
      praktikum: ['Uji konfigurasi topologi pada perangkat laboratorium TKJ.'],
      eksperimen: ['Bandingkan latensi jaringan sebelum dan sesudah optimasi aturan firewall.'],
    },
  };
}

function makeRichQuestions(count = 15): ErlanggaCmsPost['ulangan_akhir']['pilihan_ganda'] {
  return Array.from({ length: count }, (_, idx) => ({
    nomor: idx + 1,
    pertanyaan: `Analisis kasus jaringan #${idx + 1}: jika paket gagal melewati gateway VLAN, langkah diagnostik terbaik adalah?`,
    opsi: [
      'A. Memeriksa tabel routing dan trunk interface',
      'B. Menonaktifkan seluruh switch inti',
      'C. Menghapus alamat loopback perangkat',
      'D. Mengganti kabel listrik server',
      'E. Mereset BIOS komputer klien',
    ],
    kunci: 'A',
    pembahasan: 'Pemeriksaan tabel routing dan konfigurasi trunk mengisolasi penyebab kegagalan paket secara terukur.',
  }));
}

function makeSamplePost(overrides: {
  id: string;
  nomor_bab: string;
  judul_bab: string;
  mapel: string;
  labels?: string[];
  edition_mode?: 'standard' | 'new_from_legacy';
  status?: ErlanggaCmsPost['status'];
  blogger_post_id?: string;
  blogger_url?: string;
  last_audit_score?: number;
}): ErlanggaCmsPost {
  const {
    id,
    nomor_bab,
    judul_bab,
    mapel,
    labels = ['TKJ', 'Kurikulum Merdeka'],
    edition_mode,
    status = 'draft',
    blogger_post_id = '',
    blogger_url = '',
    last_audit_score,
  } = overrides;

  return {
    id,
    blogger_post_id,
    blogger_url,
    status,
    updated_at: '2026-12-16T00:00:00.000Z',
    meta: {
      judul_bab,
      nomor_bab,
      mapel,
      kd_pengetahuan: '3.1 Menganalisis arsitektur dan implementasi sistem jaringan modern secara terstruktur.',
      kd_keterampilan: '4.1 Mengonfigurasi dan menguji layanan jaringan serta otomatisasi operasional TKJ.',
      labels,
      seo_description: `Panduan lengkap ${judul_bab} untuk mata pelajaran ${mapel} SMK TKJ Kurikulum Merdeka.`,
      edition_mode,
    },
    pendahuluan: {
      teks_pengantar: `Bab ini membahas konsep, arsitektur, dan praktik laboratorium untuk ${judul_bab} pada mata pelajaran ${mapel} sesuai standar industri TKJ.`,
      pertanyaan_pemantik: `Mengapa penerapan ${judul_bab} secara terstruktur sangat menentukan keandalan sistem jaringan di perusahaan?`,
    },
    sub_bab: [makeRichSubBab(1), makeRichSubBab(2), makeRichSubBab(3), makeRichSubBab(4)],
    rangkuman: [
      `Penerapan ${judul_bab} menuntut dokumentasi topologi, verifikasi perintah CLI, dan audit keamanan berkala.`,
      'Pengujian di laboratorium TKJ memastikan setiap konfigurasi bebas konflik sebelum diterapkan ke jaringan produksi.',
      'Pemantauan log otomatis membantu mendeteksi anomali trafik serta kegagalan autentikasi lebih awal.',
      'Evaluasi berbasis studi kasus HOTS melatih kemampuan troubleshooting sistematis peserta didik SMK.',
    ],
    visual_assets: [
      {
        id: 'vis-1',
        placement: 'hero',
        type: 'SVG',
        judul: 'Diagram Arsitektur Sistem',
        caption: 'Diagram Arsitektur Sistem Jaringan',
        svg_code: '<svg viewBox="0 0 800 420" xmlns="http://www.w3.org/2000/svg"><rect width="800" height="420" fill="#0f172a"/><text x="40" y="60" fill="#fff">Diagram 1</text></svg>',
        width: 800,
        height: 420,
        token_cost: 0,
      },
      {
        id: 'vis-2',
        placement: 'inline',
        target_sub_kode: 'A.2',
        type: 'SVG',
        judul: 'Alur Data & Validasi',
        caption: 'Alur Data dan Validasi Log',
        svg_code: '<svg viewBox="0 0 800 420" xmlns="http://www.w3.org/2000/svg"><rect width="800" height="420" fill="#0f172a"/><text x="40" y="60" fill="#fff">Diagram 2</text></svg>',
        width: 800,
        height: 420,
        token_cost: 0,
      },
    ],
    ulangan_akhir: {
      pilihan_ganda: makeRichQuestions(15),
      esai: Array.from({ length: 5 }, (_, i) => ({
        nomor: i + 1,
        pertanyaan: `Jelaskan langkah hardening dan verifikasi perangkat jaringan #${i + 1} di laboratorium TKJ.`,
        kunci_jawaban: 'Ganti kredensial default, aktifkan enkripsi SSH, dokumentasikan IP, dan terapkan firewall berbasis whitelist.',
      })),
      praktik: 'Rancang dan uji topologi jaringan terisolasi lengkap dengan dokumentasi IP dan verifikasi CLI.',
      praktik_detail: [
        {
          nomor: 1,
          judul: 'Praktikum Konfigurasi & Verifikasi Layanan',
          instruksi: 'Bangun topologi laboratorium dan uji konektivitas antar segmen jaringan.',
          panduan_kerja: 'Siapkan perangkat, terapkan konfigurasi IPv4, aktifkan logging, lalu simpan bukti pengujian.',
          rubrik_penilaian: 'Kelengkapan topologi (40%), keamanan konfigurasi (30%), dokumentasi hasil uji (30%).',
        },
      ],
    },
    catatan_audit_ai: [],
    last_audit_score,
  };
}

describe('databaseFilterHelper', () => {
  it('extracts chapter numbers and matches chapter ranges accurately', () => {
    assert.equal(extractChapterNumber('BAB 3', 'Topologi'), 3);
    assert.equal(extractChapterNumber('Modul 12', 'AI'), 12);
    assert.equal(extractChapterNumber('', 'Bab 7: Deteksi Anomali'), 7);
    assert.equal(extractChapterNumber('Pengantar', 'Silabus Umum'), null);

    assert.equal(matchesChapterRange(1, '1-5'), true);
    assert.equal(matchesChapterRange(5, '1-5'), true);
    assert.equal(matchesChapterRange(6, '1-5'), false);
    assert.equal(matchesChapterRange(8, '6-10'), true);
    assert.equal(matchesChapterRange(11, '11+'), true);
    assert.equal(matchesChapterRange(null, '1-5'), false);
    assert.equal(matchesChapterRange(null, 'all'), true);
  });

  it('detects phase and subject book groups across Fase E, Fase F books, KKA Fase F, and custom mapel', () => {
    const faseE = makeSamplePost({
      id: 'post-fase-e',
      nomor_bab: 'BAB 2',
      judul_bab: 'Keselamatan dan Kesehatan Kerja (K3LH) Lab TJKT',
      mapel: 'Dasar-Dasar TJKT (Kelas X)',
      labels: ['Fase E', 'Kelas X'],
    });
    const securityBook = makeSamplePost({
      id: 'post-sec',
      nomor_bab: 'BAB 4',
      judul_bab: 'Firewall & IDS/IPS Jaringan Perusahaan',
      mapel: 'Keamanan Jaringan',
      labels: ['Fase F', 'Keamanan Jaringan'],
    });
    const kkaBook = makeSamplePost({
      id: 'post-kka',
      nomor_bab: 'BAB 12',
      judul_bab: 'Klasifikasi Serangan DDoS Berbasis Machine Learning',
      mapel: 'KKA Fase F - TKJ',
      labels: ['Fase F', 'KKA'],
    });
    const custom = makeSamplePost({
      id: 'post-custom',
      nomor_bab: 'BAB 1',
      judul_bab: 'Manajemen Proyek IT Mandiri',
      mapel: 'Produk Kreatif dan Kewirausahaan',
      labels: ['PKK'],
    });

    const dFaseE = detectChapterPhaseAndBook(faseE);
    assert.equal(dFaseE.phase, 'fase_e');
    assert.equal(dFaseE.subjectGroupId, 'dasar-dasar-tjkt-kelas-x');

    const dSec = detectChapterPhaseAndBook(securityBook);
    assert.equal(dSec.phase, 'fase_f');
    assert.equal(dSec.subjectGroupId, 'buku-3-keamanan-jaringan');

    const dKka = detectChapterPhaseAndBook(kkaBook);
    assert.equal(dKka.phase, 'fase_f');
    assert.equal(dKka.subjectGroupId, 'buku-6-kka-fase-f-tkj');

    const dCustom = detectChapterPhaseAndBook(custom);
    assert.equal(dCustom.subjectGroupId, 'mapel-produk-kreatif-dan-kewirausahaan');
    assert.equal(dCustom.subjectGroupLabel, 'Produk Kreatif dan Kewirausahaan');

    const book7Post = makeSamplePost({
      id: 'fase-e-b7-bab-4',
      nomor_bab: 'Bab 4',
      judul_bab: 'Pengalamatan TCP/IP (IPv4/IPv6), Layanan Jaringan dan Keamanan Informasi',
      mapel: 'Dasar-Dasar TJKT (Fase E · Kelas X)',
      labels: ['Dasar-Dasar TJKT Fase E', 'Fase E', 'Kelas X'],
    });
    const dBook7 = detectChapterPhaseAndBook(book7Post);
    assert.equal(dBook7.phase, 'fase_e');
    assert.equal(dBook7.phaseLabel, 'Fase E (Kelas X)');
    assert.equal(dBook7.subjectGroupId, 'buku-7-dasar-tjkt-fase-e');

    const book8Post = makeSamplePost({
      id: 'fase-f-b8-bab-5',
      nomor_bab: 'Bab 5',
      judul_bab: 'Pemrograman KA, Machine Learning/NLP, Rekayasa Model dan LLM',
      mapel: 'KKA Fase F - Versi Umum (SMA/MA/SMK/MAK)',
      labels: ['KKA Fase F Umum', 'Fase F', 'KKA'],
    });
    const dBook8 = detectChapterPhaseAndBook(book8Post);
    assert.equal(dBook8.phase, 'fase_f');
    assert.equal(dBook8.phaseLabel, 'Fase F (Kelas XI–XII)');
    assert.equal(dBook8.subjectGroupId, 'buku-8-kka-fase-f-umum');
  });

  it('orders subject group options consistently and filters by multi-criteria readiness & groups', () => {
    const posts: ErlanggaCmsPost[] = [
      makeSamplePost({
        id: 'p-kka-12',
        nomor_bab: 'BAB 12',
        judul_bab: 'Analisis Log dengan Python',
        mapel: 'KKA Fase F - TKJ',
        status: 'needs_sync',
        blogger_post_id: '9001',
        last_audit_score: 98,
      }),
      makeSamplePost({
        id: 'p-fase-e-2',
        nomor_bab: 'BAB 2',
        judul_bab: 'K3LH dan Ergonomi Lab Komputer',
        mapel: 'Dasar-Dasar TJKT (Kelas X)',
        status: 'draft',
        last_audit_score: 72,
      }),
      makeSamplePost({
        id: 'p-legacy-new',
        nomor_bab: 'BAB 7',
        judul_bab: 'Konfigurasi Firewall MikroTik Edisi Baru',
        mapel: 'Keamanan Jaringan',
        status: 'draft',
        edition_mode: 'new_from_legacy',
        last_audit_score: 100,
      }),
      makeSamplePost({
        id: 'p-synced',
        nomor_bab: 'BAB 3',
        judul_bab: 'Hardening Router & Enkripsi',
        mapel: 'Keamanan Jaringan',
        status: 'published',
        blogger_post_id: '8888',
        last_audit_score: 100,
      }),
    ];

    const enriched = enrichDatabasePosts(posts);
    const groups = buildSubjectGroupOptions(enriched);
    assert.equal(groups[0].id, 'dasar-dasar-tjkt-kelas-x');
    assert.equal(groups[1].id, 'buku-3-keamanan-jaringan');
    assert.equal(groups[1].count, 2);
    assert.equal(groups[2].id, 'buku-6-kka-fase-f-tkj');

    // Ready to upload: score >= 95 & status !== 'published'
    const readyUpload = filterDatabasePosts(enriched, {
      ...DEFAULT_DATABASE_FILTER_CRITERIA,
      readinessFilter: 'ready_upload',
    });
    assert.deepEqual(
      readyUpload.map((i) => i.post.id).sort(),
      ['p-kka-12', 'p-legacy-new']
    );

    // Below 95
    const below95 = filterDatabasePosts(enriched, {
      ...DEFAULT_DATABASE_FILTER_CRITERIA,
      readinessFilter: 'below_95',
    });
    assert.deepEqual(below95.map((i) => i.post.id), ['p-fase-e-2']);

    // New from legacy
    const newFromLegacy = filterDatabasePosts(enriched, {
      ...DEFAULT_DATABASE_FILTER_CRITERIA,
      readinessFilter: 'new_from_legacy',
    });
    assert.deepEqual(newFromLegacy.map((i) => i.post.id), ['p-legacy-new']);

    // Combined filter: Fase F + Bab 11+ + search by Blogger ID
    const combined = filterDatabasePosts(enriched, {
      ...DEFAULT_DATABASE_FILTER_CRITERIA,
      phaseFilter: 'fase_f',
      chapterRange: '11+',
      searchQuery: '9001',
    });
    assert.deepEqual(combined.map((i) => i.post.id), ['p-kka-12']);

    assert.equal(hasActiveDatabaseFilters(DEFAULT_DATABASE_FILTER_CRITERIA), false);
    assert.equal(
      hasActiveDatabaseFilters({ ...DEFAULT_DATABASE_FILTER_CRITERIA, chapterRange: '6-10' }),
      true
    );
  });
});
