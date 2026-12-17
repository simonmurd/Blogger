import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildHtmlMockupSnippet,
  renderToBloggerHTML,
  sanitizeInlineBodyHtml,
} from './erlanggaHtmlRenderer';
import { INITIAL_ERLANGGA_POSTS } from '../data/erlanggaInitialPosts';

test('renderToBloggerHTML emits clean Blogger fragment without document wrappers or Tailwind classes', () => {
  const sample = INITIAL_ERLANGGA_POSTS[0];
  const html = renderToBloggerHTML(sample);

  assert.doesNotMatch(html, /<!doctype/i);
  assert.doesNotMatch(html, /<\/?html\b/i);
  assert.doesNotMatch(html, /<\/?body\b/i);
  assert.doesNotMatch(html, /class="[^"]*\b(flex|grid|bg-slate-|text-slate-|xl:col-span)\b/i);

  assert.match(html, /Kompetensi Pengetahuan/);
  assert.match(html, /Pendahuluan/);
  assert.match(html, /<!--more-->/);
  assert.match(html, /Pertanyaan Pemantik/);
  assert.match(html, /Info TIK/);
  assert.match(html, /Arti Kata/);
  assert.match(html, /Contoh &amp; Penyelesaian/);
  assert.match(html, /Zona Aktivitas/);
  assert.match(html, /Rangkuman/);
  assert.match(html, /Ulangan Akhir/);
  assert.match(html, /data-answer="/);
});

test('renderToBloggerHTML keeps Drive raster images and rejects unsafe javascript URLs', () => {
  const base = structuredClone(INITIAL_ERLANGGA_POSTS[0]);
  base.visual_assets.push({
    id: 'vis-drive-1',
    placement: 'inline',
    target_sub_kode: base.sub_bab[0].kode_sub,
    type: 'RASTER_DRIVE',
    judul: 'Foto Lab K3LH',
    caption: 'Pemasangan gelang anti-statis ESD.',
    drive_url: 'https://lh3.googleusercontent.com/d/abc123456',
    token_cost: 1,
  });
  base.visual_assets.push({
    id: 'vis-bad-1',
    placement: 'inline',
    target_sub_kode: base.sub_bab[0].kode_sub,
    type: 'RASTER_DRIVE',
    judul: 'Bad Link',
    caption: 'Should be skipped',
    drive_url: 'javascript:alert(1)',
    token_cost: 1,
  });

  const html = renderToBloggerHTML(base);
  assert.match(html, /https:\/\/lh3\.googleusercontent\.com\/d\/abc123456/);
  assert.doesNotMatch(html, /javascript:alert/);
  assert.doesNotMatch(html, /Bad Link/);
});

test('sanitizeInlineBodyHtml strips scripts and inline event handlers', () => {
  const dirty = '<p onclick="evil()">Materi</p><script>alert(1)</script><a href="javascript:void(0)">Link</a>';
  const clean = sanitizeInlineBodyHtml(dirty);
  assert.doesNotMatch(clean, /<script/i);
  assert.doesNotMatch(clean, /onclick/i);
  assert.doesNotMatch(clean, /javascript:void/i);
  assert.match(clean, /Materi/);
});

test('buildHtmlMockupSnippet escapes user values and builds zero-token CLI terminal', () => {
  const snippet = buildHtmlMockupSnippet({
    kind: 'cli-terminal',
    title: 'Konfigurasi <Switch>',
    linesText: 'Switch> enable\nSwitch# show vlan',
  });
  assert.match(snippet, /Konfigurasi &lt;Switch&gt;/);
  assert.match(snippet, /Switch# show vlan/);
});

test('Bab 1 (KJD - Prinsip K3LH & Budaya 5R) has upgraded Ulangan Akhir Bab 1 (15 PG a-e, 5 Uraian, 2 Praktik) and intact sections', () => {
  const bab1 = INITIAL_ERLANGGA_POSTS.find((p) => p.id === 'bab-1-k3lh-x-tjkt');
  assert.ok(bab1);

  assert.equal(bab1.meta.nomor_bab, 'Bab 1');
  assert.ok(bab1.pendahuluan.teks_pengantar.length > 0);
  assert.deepEqual(
    bab1.sub_bab.map((s) => s.kode_sub),
    ['A', 'B', 'C', 'D']
  );
  assert.ok(bab1.rangkuman.length >= 4);

  const { pilihan_ganda, esai, praktik } = bab1.ulangan_akhir;
  assert.equal(pilihan_ganda.length, 15);
  assert.deepEqual(
    pilihan_ganda.map((q) => q.nomor),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
  );
  for (const q of pilihan_ganda) {
    assert.equal(q.opsi.length, 5);
    assert.match(q.kunci, /^[a-e]$/);
    assert.ok(q.pembahasan && q.pembahasan.length > 10);
  }

  const combinedPgText = pilihan_ganda.map((q) => `${q.pertanyaan} ${q.opsi.join(' ')}`).join(' ');
  assert.match(combinedPgText, /UU No\. 1 Tahun 1970/);
  assert.match(combinedPgText, /UU No\. 23 Tahun 1992/);
  assert.match(combinedPgText, /Permendiknas No\. 24 Tahun 2007/);
  assert.match(combinedPgText, /2 m²/);
  assert.match(combinedPgText, /5 m/);
  assert.match(combinedPgText, /1 MΩ/);
  assert.match(combinedPgText, /APAR CO₂/i);
  assert.match(combinedPgText, /kuning/i);
  assert.match(combinedPgText, /hijau/i);
  assert.match(combinedPgText, /20-20-20/);
  assert.match(combinedPgText, /daya AC/i);

  assert.equal(esai.length, 5);
  assert.deepEqual(
    esai.map((e) => e.nomor),
    [1, 2, 3, 4, 5]
  );
  for (const e of esai) {
    assert.ok(e.kunci_jawaban.length > 20);
  }

  const praktikTasks = praktik.split(/\r?\n/).filter((l) => l.trim().length > 0);
  assert.equal(praktikTasks.length, 2);

  const html = renderToBloggerHTML(bab1);
  assert.match(html, /C\. Tugas Proyek &amp; Praktik[\s\S]*?<ol[\s\S]*?inspeksi keselamatan 10 titik[\s\S]*?pemetaan penempatan rambu K3LH/i);
});

test('Bab 2 Dasar-Dasar TJKT (Perakitan Komputer, Data Center, BIOS/UEFI & POST) is complete and renders cleanly to Blogger HTML', () => {
  const bab2 = INITIAL_ERLANGGA_POSTS.find((p) => p.id === 'bab-2-perakitan-komputer-x-tjkt');
  assert.ok(bab2);

  assert.equal(bab2.meta.nomor_bab, 'Bab 2');
  assert.equal(bab2.meta.mapel, 'Dasar-Dasar TJKT (Kelas X)');
  assert.ok((bab2.meta.seo_description || '').length <= 160);
  assert.deepEqual(
    bab2.sub_bab.map((s) => s.kode_sub),
    ['A', 'B', 'C', 'D']
  );
  assert.ok(bab2.rangkuman.length >= 4);
  assert.equal(bab2.ulangan_akhir.pilihan_ganda.length, 15);
  assert.equal(bab2.ulangan_akhir.esai.length, 5);
  assert.equal(bab2.ulangan_akhir.praktik_detail?.length, 2);

  for (const q of bab2.ulangan_akhir.pilihan_ganda) {
    assert.equal(q.opsi.length, 5);
    assert.match(q.kunci, /^[a-e]$/);
    assert.ok(q.pembahasan.length > 10);
  }
  for (const e of bab2.ulangan_akhir.esai) {
    assert.ok(e.kunci_jawaban.length > 20);
    assert.ok((e.rubrik_penilaian || '').length > 15);
  }

  assert.ok(bab2.visual_assets.length >= 4);
  const html = renderToBloggerHTML(bab2);
  assert.doesNotMatch(html, /<\/?(html|body|script)\b/i);
  assert.match(html, /Perakitan Komputer, Perangkat Keras Data Center, BIOS\/UEFI &amp; POST/);
  assert.match(html, /Referensi Cepat Kode Beep POST/);
  assert.match(html, /C\. Tugas Proyek &amp; Praktik[\s\S]*?<ol/);
});

test('Bab 3 Dasar-Dasar TJKT (Instalasi Sistem Operasi, Partisi, Driver & Aplikasi Dasar) is complete and renders cleanly to Blogger HTML', () => {
  const bab3 = INITIAL_ERLANGGA_POSTS.find((p) => p.id === 'bab-3-instalasi-sistem-operasi-x-tjkt');
  assert.ok(bab3);

  assert.equal(bab3.meta.nomor_bab, 'Bab 3');
  assert.equal(bab3.meta.mapel, 'Dasar-Dasar TJKT (Kelas X)');
  assert.ok((bab3.meta.seo_description || '').length <= 160);
  assert.deepEqual(
    bab3.sub_bab.map((s) => s.kode_sub),
    ['A', 'B', 'C', 'D']
  );
  assert.ok(bab3.rangkuman.length >= 4);
  assert.equal(bab3.ulangan_akhir.pilihan_ganda.length, 15);
  assert.equal(bab3.ulangan_akhir.esai.length, 5);
  assert.equal(bab3.ulangan_akhir.praktik_detail?.length, 2);

  for (const q of bab3.ulangan_akhir.pilihan_ganda) {
    assert.equal(q.opsi.length, 5);
    assert.match(q.kunci, /^[a-e]$/);
    assert.ok(q.pembahasan.length > 10);
  }
  for (const e of bab3.ulangan_akhir.esai) {
    assert.ok(e.kunci_jawaban.length > 20);
    assert.ok((e.rubrik_penilaian || '').length > 15);
  }

  assert.ok(bab3.visual_assets.length >= 4);
  const html = renderToBloggerHTML(bab3);
  assert.doesNotMatch(html, /<\/?(html|body|script)\b/i);
  assert.match(html, /Instalasi Sistem Operasi, Manajemen Partisi, Driver &amp; Aplikasi Dasar/);
  assert.match(html, /Perbandingan File System Utama/);
  assert.match(html, /Urutan Prioritas Instalasi Driver/);
  assert.match(html, /C\. Tugas Proyek &amp; Praktik[\s\S]*?<ol/);
});

test('Bab 4 Dasar-Dasar TJKT (Jaringan Dasar, Converged Network & Media Telekomunikasi) is complete and renders cleanly to Blogger HTML', () => {
  const bab4 = INITIAL_ERLANGGA_POSTS.find((p) => p.id === 'bab-4-jaringan-dasar-lan-x-tjkt');
  assert.ok(bab4);

  assert.equal(bab4.meta.nomor_bab, 'Bab 4');
  assert.equal(bab4.meta.mapel, 'Dasar-Dasar TJKT (Kelas X)');
  assert.ok((bab4.meta.seo_description || '').length <= 160);
  assert.deepEqual(
    bab4.sub_bab.map((s) => s.kode_sub),
    ['A', 'B', 'C', 'D']
  );
  assert.ok(bab4.rangkuman.length >= 4);
  assert.equal(bab4.ulangan_akhir.pilihan_ganda.length, 15);
  assert.equal(bab4.ulangan_akhir.esai.length, 5);
  assert.equal(bab4.ulangan_akhir.praktik_detail?.length, 2);

  for (const q of bab4.ulangan_akhir.pilihan_ganda) {
    assert.equal(q.opsi.length, 5);
    assert.match(q.kunci, /^[a-e]$/);
    assert.ok(q.pembahasan.length > 10);
  }
  for (const e of bab4.ulangan_akhir.esai) {
    assert.ok(e.kunci_jawaban.length > 20);
    assert.ok((e.rubrik_penilaian || '').length > 15);
  }

  assert.ok(bab4.visual_assets.length >= 4);
  const html = renderToBloggerHTML(bab4);
  assert.doesNotMatch(html, /<\/?(html|body|script)\b/i);
  assert.match(html, /Jaringan Dasar \(LAN\/MAN\/WAN\), Converged Network &amp; Media Telekomunikasi/);
  assert.match(html, /Perbandingan Media Transmisi Jaringan/);
  assert.match(html, /Urutan Pin Warna Konektor RJ-45/);
  assert.match(html, /C\. Tugas Proyek &amp; Praktik[\s\S]*?<ol/);
});

test('Bab 5 Dasar-Dasar TJKT (Pengalamatan TCP/IP, Subnetting & Alat Ukur) is complete and renders cleanly to Blogger HTML', () => {
  const bab5 = INITIAL_ERLANGGA_POSTS.find((p) => p.id === 'bab-5-ip-address-subnetting-x-tjkt');
  assert.ok(bab5);

  assert.equal(bab5.meta.nomor_bab, 'Bab 5');
  assert.equal(bab5.meta.mapel, 'Dasar-Dasar TJKT (Kelas X)');
  assert.ok((bab5.meta.seo_description || '').length <= 160);
  assert.deepEqual(
    bab5.sub_bab.map((s) => s.kode_sub),
    ['A', 'B', 'C', 'D']
  );
  assert.ok(bab5.rangkuman.length >= 4);
  assert.equal(bab5.ulangan_akhir.pilihan_ganda.length, 15);
  assert.equal(bab5.ulangan_akhir.esai.length, 5);
  assert.equal(bab5.ulangan_akhir.praktik_detail?.length, 2);

  for (const q of bab5.ulangan_akhir.pilihan_ganda) {
    assert.equal(q.opsi.length, 5);
    assert.match(q.kunci, /^[a-e]$/);
    assert.ok(q.pembahasan.length > 10);
  }
  for (const e of bab5.ulangan_akhir.esai) {
    assert.ok(e.kunci_jawaban.length > 20);
    assert.ok((e.rubrik_penilaian || '').length > 15);
  }

  assert.ok(bab5.visual_assets.length >= 4);
  const html = renderToBloggerHTML(bab5);
  assert.doesNotMatch(html, /<\/?(html|body|script)\b/i);
  assert.match(html, /Pengalamatan TCP\/IP \(IPv4\/IPv6\), Subnetting &amp; Alat Ukur Jaringan/);
  assert.match(html, /Tabel Referensi Cepat Subnetting CIDR/);
  assert.match(html, /Daftar Perintah CLI Pengujian &amp; Diagnostik Jaringan/);
  assert.match(html, /C\. Tugas Proyek &amp; Praktik[\s\S]*?<ol/);
});

test('Bab 6 Dasar-Dasar TJKT (Layanan Jaringan Dasar, Keamanan Informasi, IoT & Cloud) is complete and renders cleanly to Blogger HTML', () => {
  const bab6 = INITIAL_ERLANGGA_POSTS.find((p) => p.id === 'bab-6-layanan-keamanan-cloud-x-tjkt');
  assert.ok(bab6);

  assert.equal(bab6.meta.nomor_bab, 'Bab 6');
  assert.equal(bab6.meta.mapel, 'Dasar-Dasar TJKT (Kelas X)');
  assert.ok((bab6.meta.seo_description || '').length <= 160);
  assert.deepEqual(
    bab6.sub_bab.map((s) => s.kode_sub),
    ['A', 'B', 'C', 'D']
  );
  assert.ok(bab6.rangkuman.length >= 4);
  assert.equal(bab6.ulangan_akhir.pilihan_ganda.length, 15);
  assert.equal(bab6.ulangan_akhir.esai.length, 5);
  assert.equal(bab6.ulangan_akhir.praktik_detail?.length, 2);

  for (const q of bab6.ulangan_akhir.pilihan_ganda) {
    assert.equal(q.opsi.length, 5);
    assert.match(q.kunci, /^[a-e]$/);
    assert.ok(q.pembahasan.length > 10);
  }
  for (const e of bab6.ulangan_akhir.esai) {
    assert.ok(e.kunci_jawaban.length > 20);
    assert.ok((e.rubrik_penilaian || '').length > 15);
  }

  assert.ok(bab6.visual_assets.length >= 4);
  const html = renderToBloggerHTML(bab6);
  assert.doesNotMatch(html, /<\/?(html|body|script)\b/i);
  assert.match(html, /Layanan Jaringan Dasar, Keamanan Informasi, IoT &amp; Cloud Computing/);
  assert.match(html, /Referensi Port Standar \(Well-Known Ports\)/);
  assert.match(html, /Perbandingan Pembagian Tanggung Jawab Cloud/);
  assert.match(html, /C\. Tugas Proyek &amp; Praktik[\s\S]*?<ol/);
});

test('Bab 7–11 CP TJKT Fase E (Proses Bisnis, Tren Teknologi, Profesi/BMC, Media Telkom & Alat Ukur) are complete and render cleanly', () => {
  const expectedChapters = [
    { id: 'bab-7-proses-bisnis-tjkt-x-tjkt', nomor: 'Bab 7', mustMatch: /Proses Bisnis, Perencanaan Infrastruktur/, expectedSub: ['A', 'B', 'C', 'D'], expectedPg: 15 },
    { id: 'bab-8-perkembangan-teknologi-tjkt-x-tjkt', nomor: 'Bab 8', mustMatch: /Perkembangan Teknologi TJKT/, expectedSub: ['A', 'B', 'C'], expectedPg: 10 },
    { id: 'bab-9-profesi-kewirausahaan-tjkt-x-tjkt', nomor: 'Bab 9', mustMatch: /Technopreneur/, expectedSub: ['A', 'B', 'C'], expectedPg: 10 },
    { id: 'bab-10-media-telekomunikasi-x-tjkt', nomor: 'Bab 10', mustMatch: /VSAT IP/, expectedSub: ['A', 'B', 'C'], expectedPg: 10 },
    { id: 'bab-11-penggunaan-alat-ukur-tjkt-x-tjkt', nomor: 'Bab 11', mustMatch: /Optical Power Meter|Alat Ukur Serat Optik/, expectedSub: ['A', 'B', 'C'], expectedPg: 10 },
  ];

  for (const spec of expectedChapters) {
    const post = INITIAL_ERLANGGA_POSTS.find((p) => p.id === spec.id);
    assert.ok(post, `Missing chapter ${spec.id}`);
    assert.equal(post.meta.nomor_bab, spec.nomor);
    assert.equal(post.meta.mapel, 'Dasar-Dasar TJKT (Kelas X)');
    assert.ok((post.meta.seo_description || '').length <= 160, `SEO too long for ${spec.id}`);
    assert.deepEqual(
      post.sub_bab.map((s) => s.kode_sub),
      spec.expectedSub
    );
    assert.ok(post.rangkuman.length >= 4);
    assert.equal(post.ulangan_akhir.pilihan_ganda.length, spec.expectedPg);
    assert.equal(post.ulangan_akhir.esai.length, 5);
    assert.equal(post.ulangan_akhir.praktik_detail?.length, 2);
    assert.ok(post.visual_assets.length >= 3);

    for (const q of post.ulangan_akhir.pilihan_ganda) {
      assert.equal(q.opsi.length, 5);
      assert.match(q.kunci, /^[a-e]$/);
      assert.ok(q.pembahasan.length > 10);
    }
    for (const e of post.ulangan_akhir.esai) {
      assert.ok(e.kunci_jawaban.length > 20);
      assert.ok((e.rubrik_penilaian || '').length > 15);
    }

    const html = renderToBloggerHTML(post);
    assert.doesNotMatch(html, /<\/?(html|body|script)\b/i);
    assert.match(html, spec.mustMatch);
    assert.match(html, /C\. Tugas Proyek &amp; Praktik[\s\S]*?<ol/);
  }
});

test('renderToBloggerHTML preserves multi-line contoh_soal line breaks, strips option prefixes, and falls back to praktik_detail', () => {
  const sample = structuredClone(INITIAL_ERLANGGA_POSTS[1]); // bab-2-vlan-xi-tjkt
  assert.equal(sample.ulangan_akhir.pilihan_ganda.length, 10);
  assert.equal(sample.ulangan_akhir.esai.length, 5);
  assert.equal(sample.ulangan_akhir.praktik_detail?.length, 2);

  sample.sub_bab[0].contoh_soal = {
    soal: 'Kasus Lab:\n1) Switch A pakai VLAN 10\n2) Switch B gagal ping',
    penyelesaian: 'Langkah 1: Cek trunk\nLangkah 2: Izinkan VLAN 10',
  };
  sample.ulangan_akhir.pilihan_ganda[0].opsi = [
    'a. IEEE 802.3',
    'b) IEEE 802.11ax',
    'c. IEEE 802.1Q',
    'd. IEEE 802.1X',
    'e. IEEE 802.15',
  ];
  sample.ulangan_akhir.praktik = '';

  const html = renderToBloggerHTML(sample);
  assert.match(html, /Kasus Lab:<br\/>1\) Switch A pakai VLAN 10<br\/>2\) Switch B gagal ping/);
  assert.match(html, /Langkah 1: Cek trunk<br\/>Langkah 2: Izinkan VLAN 10/);
  assert.doesNotMatch(html, /<li[^>]*>a\. IEEE 802\.3<\/li>/);
  assert.match(html, /<li[^>]*>IEEE 802\.1Q<\/li>/);
  assert.match(html, /C\. Tugas Proyek &amp; Praktik[\s\S]*?<ol[\s\S]*?Simulasi Segmentasi VLAN/);
});
