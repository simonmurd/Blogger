import assert from 'node:assert/strict';
import test from 'node:test';
import {
  auditHtmlMediaTags,
  auditRawBloggerPostHtml,
  buildProBloggerAuditReport,
  buildScore100ActionPlan,
  countPostWords,
  evaluateFiveGateQc,
} from './cmsQaAudit';
import { INITIAL_ERLANGGA_POSTS } from '../data/erlanggaInitialPosts';

test('auditHtmlMediaTags detects low-res Blogger images, empty alt, and heavy base64 images', () => {
  const html = `
    <p>Pengantar topologi jaringan.</p>
    <img src="https://blogger.googleusercontent.com/img/b/s320/foto.jpg" alt="" />
    <img src="data:image/png;base64,AAAA" alt="Diagram switch" />
    <img src="https://lh3.googleusercontent.com/d/valid123" alt="Topologi jaringan VLAN Lab TJKT" width="760" />
  `;

  const items = auditHtmlMediaTags(html, 'Sub-Bab A');
  assert.equal(items.length, 3);
  assert.equal(items[0].statusLabel, 'PERLU UPGRADE GAMBAR');
  assert.equal(items[1].statusLabel, 'PERLU KOMPRESI/RESIZE');
  assert.equal(items[2].statusLabel, 'OK');
});

test('buildProBloggerAuditReport scores complete structured chapter high and flags missing diagrams', () => {
  const post = structuredClone(INITIAL_ERLANGGA_POSTS[0]);
  const highReport = buildProBloggerAuditReport(post);
  assert.ok(highReport.publicationScore >= 75 && highReport.publicationScore <= 100);
  assert.equal(
    highReport.publicationScore,
    highReport.scoreBreakdown.visualScore +
      highReport.scoreBreakdown.seoStructureScore +
      highReport.scoreBreakdown.curriculumQuizScore
  );

  // Strip visual assets on a technical VLAN chapter -> expect lower visual score & diagram suggestion
  const noVisualPost = structuredClone(INITIAL_ERLANGGA_POSTS[1] || INITIAL_ERLANGGA_POSTS[0]);
  noVisualPost.visual_assets = [];
  noVisualPost.sub_bab[0].judul_sub = 'Konfigurasi Topologi VLAN Trunk';
  noVisualPost.sub_bab[0].uraian_html = '<p>Topologi VLAN menghubungkan switch core dan router.</p>';
  const lowVisualReport = buildProBloggerAuditReport(noVisualPost);
  assert.ok(lowVisualReport.missingDiagramSuggestions.length >= 1);
  assert.ok(
    lowVisualReport.groupedIssues.visualsAndMedia.some((n) =>
      /PERLU UPGRADE GAMBAR/i.test(n.message)
    )
  );
});

test('auditRawBloggerPostHtml grades raw Blogger article with 0-100 score without mutating HTML', () => {
  const rawHtml = `
    <p>Belajar router.</p>
    <img src="https://blogger.googleusercontent.com/img/a/s200/router.jpg" />
  `;
  const report = auditRawBloggerPostHtml({
    id: '999',
    title: 'Router',
    labels: [],
    contentHtml: rawHtml,
  });

  assert.ok(report.publicationScore >= 0 && report.publicationScore <= 100);
  assert.equal(report.mediaAudit[0].statusLabel, 'PERLU UPGRADE GAMBAR');
  assert.ok(report.groupedIssues.contentAndSeo.length >= 1);
  assert.ok(report.groupedIssues.curriculumAndQuiz.length >= 1);
});

test('buildScore100ActionPlan identifies exact point gaps and hits 100/100 when resolved', () => {
  const basePost = structuredClone(INITIAL_ERLANGGA_POSTS[0]);
  basePost.meta.judul_bab = 'Konfigurasi VLAN dan Trunking Switch Terkelola SMK';
  basePost.meta.seo_description =
    'Panduan lengkap konfigurasi VLAN Access dan Trunk 802.1Q pada switch terkelola beserta studi kasus laboratorium TJKT SMK.';
  basePost.meta.labels = ['TJKT', 'VLAN', 'Kurikulum Merdeka'];

  // Break contoh_soal and inject a technical sub-bab lacking an inline diagram + readability
  basePost.sub_bab = [
    {
      kode_sub: 'A',
      judul_sub: 'Arsitektur Topologi VLAN Trunking',
      uraian_html:
        '<p>VLAN membagi broadcast domain switch layer 2 menjadi segmen terisolasi.</p><h3>Keunggulan</h3><ul><li>Keamanan trafik</li><li>Efisiensi broadcast</li></ul>',
      info_tik: 'IEEE 802.1Q menyisipkan tag 4 byte pada frame Ethernet.',
      arti_kata: [{ istilah: 'Trunk', definisi: 'Port penghubung multi-VLAN antar switch.' }],
      contoh_soal: { soal: '', penyelesaian: '' },
      zona_aktivitas: {
        uji_pengetahuan: ['Jelaskan fungsi tag 802.1Q pada port trunk.'],
        praktikum: [],
        eksperimen: [],
      },
    },
  ];
  basePost.visual_assets = [
    {
      id: 'vis-hero-1',
      placement: 'hero',
      target_sub_kode: 'hero',
      type: 'SVG',
      judul: 'Hero VLAN',
      caption: 'Diagram konsep VLAN Access dan Trunking.',
      svg_code: '<svg viewBox="0 0 800 360"><rect width="100" height="40"/></svg>',
      token_cost: 0,
    },
  ];

  const plan = buildScore100ActionPlan(basePost);
  assert.ok(plan.report.publicationScore < 100);
  assert.ok(plan.gaps.some((g) => g.fixTool === 'ai_svg_diagram' && g.targetSubKode === 'A'));
  assert.ok(plan.gaps.some((g) => g.fixTool === 'ai_text_seo' && g.reason.includes('Contoh')));

  // Resolve both gaps -> score must reach 100/100
  basePost.sub_bab[0].contoh_soal = {
    soal: 'Tentukan mode port switch untuk menghubungkan dua gedung berbeda dengan 3 VLAN.',
    penyelesaian: 'Konfigurasikan port uplink sebagai mode Trunk IEEE 802.1Q agar ketiga VLAN dapat melintas.',
  };
  basePost.visual_assets.push({
    id: 'vis-inline-a',
    placement: 'inline',
    target_sub_kode: 'A',
    type: 'SVG',
    judul: 'Diagram VLAN Sub-Bab A',
    caption: 'Visualisasi pembagian VLAN Access dan Trunk antar switch.',
    svg_code: '<svg viewBox="0 0 800 360"><rect width="100" height="40"/></svg>',
    token_cost: 0,
  });

  const cleanPlan = buildScore100ActionPlan(basePost);
  assert.equal(cleanPlan.report.publicationScore, 100);
  assert.equal(cleanPlan.gaps.length, 0);
  assert.equal(cleanPlan.potentialGain, 0);
});

test('buildScore100ActionPlan flags short contoh_soal, incomplete PG/Esai, and missing praktik tasks', () => {
  const broken = structuredClone(INITIAL_ERLANGGA_POSTS[0]);
  broken.sub_bab[0].contoh_soal = { soal: 'Pendek', penyelesaian: 'Juga' };
  broken.ulangan_akhir.pilihan_ganda = broken.ulangan_akhir.pilihan_ganda.slice(0, 2);
  broken.ulangan_akhir.pilihan_ganda[0].pembahasan = '';
  broken.ulangan_akhir.praktik = '';
  broken.ulangan_akhir.praktik_detail = [];

  const plan = buildScore100ActionPlan(broken);
  assert.ok(plan.gaps.some((g) => g.fixTool === 'ai_text_seo' && g.reason.includes('Contoh')));
  assert.ok(plan.gaps.some((g) => g.fixTool === 'ai_bank_soal' && g.section.includes('Ulangan Akhir Bab')));
  assert.ok(plan.gaps.some((g) => g.fixTool === 'ai_bank_soal' && g.section.includes('Tugas Praktik')));
});

test('evaluateFiveGateQc enforces >= 95 threshold, CLI/table/SVG/15-MCQ checks, and transitions from REVISI_REDAKSI to LOLOS_TERBIT', () => {
  const incomplete = structuredClone(INITIAL_ERLANGGA_POSTS[0]);
  incomplete.ulangan_akhir.pilihan_ganda = incomplete.ulangan_akhir.pilihan_ganda.slice(0, 5);
  const weakQc = evaluateFiveGateQc(incomplete);
  assert.equal(weakQc.editorialStatus, 'REVISI_REDAKSI');
  assert.equal(weakQc.passed, false);
  assert.ok(weakQc.totalScore < 95);

  const filler = Array.from({ length: 520 }, (_, i) => `konfigurasi${i}`).join(' ');
  const fullPost = structuredClone(INITIAL_ERLANGGA_POSTS[0]);
  fullPost.meta.kd_pengetahuan = '3.5 Menerapkan routing dinamis OSPF dan VLAN pada jaringan sekolah.';
  fullPost.meta.kd_keterampilan = '4.5 Mengonfigurasi routing dinamis OSPF multi-area pada router.';
  fullPost.pendahuluan = {
    teks_pengantar:
      'Dalam operasional jaringan kampus dan perusahaan modern, administrator menghadapi trafik multi-gedung yang menuntut konvergensi cepat dan segmentasi aman.',
    pertanyaan_pemantik: 'Bagaimana router menentukan jalur terbaik secara otomatis saat satu link fiber optik terputus?',
  };
  fullPost.sub_bab = ['A', 'B', 'C'].map((kode) => ({
    kode_sub: kode,
    judul_sub: `Implementasi Sub-Bab ${kode} Jaringan MikroTik & Linux`,
    uraian_html: `<h3>Konsep & Implementasi ${kode}</h3><p>${filler}</p><ul><li>Segmentasi VLAN terkelola</li><li>Redundansi gateway OSPF</li></ul><table><tr><th>Parameter</th><th>Nilai</th></tr><tr><td>Area</td><td>0.0.0.0</td></tr></table><pre><code>/routing ospf instance add name=default router-id=10.10.10.1</code></pre>`,
    info_tik: 'Pastikan router-id selalu memakai alamat loopback agar tidak berubah saat interface fisik down.',
    arti_kata: [{ istilah: 'OSPF', definisi: 'Open Shortest Path First protokol link-state IGP.' }],
    contoh_soal: {
      soal: 'Hitung cost OSPF untuk tautan FastEthernet 100 Mbps dengan reference bandwidth 100 Mbps.',
      penyelesaian: 'Cost = 100 / 100 = 1, sehingga jalur dipilih sebagai rute prioritas utama.',
    },
    zona_aktivitas: {
      uji_pengetahuan: ['Jelaskan perbedaan Area 0 backbone dan standard area pada OSPF.'],
      praktikum: ['Konfigurasikan OSPF pada dua router MikroTik di topologi lab.'],
      eksperimen: [],
    },
  }));
  fullPost.rangkuman = [
    'OSPF memakai algoritma Dijkstra untuk menghitung jalur terpendek.',
    'Area 0 wajib menjadi backbone penghubung seluruh area non-backbone.',
    'Router ID sebaiknya dikonfigurasi statis pada interface bridge loopback.',
    'Verifikasi neighbor adjacency dilakukan melalui tabel neighbor dan LSA.',
  ];
  fullPost.visual_assets = [
    {
      id: 'vis-hero-ospf',
      placement: 'hero',
      target_sub_kode: 'hero',
      type: 'SVG',
      judul: 'Topologi OSPF Multi-Area',
      caption: 'Arsitektur backbone Area 0 menghubungkan router gedung A dan B.',
      svg_code: '<svg viewBox="0 0 800 360" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="10" width="120" height="50"/></svg>',
      token_cost: 0,
    },
  ];
  fullPost.ulangan_akhir = {
    pilihan_ganda: Array.from({ length: 15 }, (_, idx) => ({
      nomor: idx + 1,
      pertanyaan: `Soal HOTS #${idx + 1}: Ketika status neighbor OSPF tertahan di EXSTART, penyebab yang paling tepat adalah?`,
      opsi: [
        'Ketidakcocokan ukuran MTU antar interface router yang terhubung',
        'Kabel UTP terlalu pendek di bawah 1 meter',
        'DNS server belum diaktifkan di komputer klien',
        'DHCP lease time terlalu lama',
        'MAC address switch bersifat statis',
      ],
      kunci: 'a',
      pembahasan: 'Pertukaran paket Database Description pada fase EXSTART gagal jika MTU kedua sisi berbeda.',
    })),
    esai: [
      { nomor: 1, pertanyaan: 'Jelaskan fungsi DR/BDR pada segmen multi-access.', kunci_jawaban: 'Mengurangi pertukaran LSA penuh antar seluruh router.' },
      { nomor: 2, pertanyaan: 'Mengapa loopback dipakai sebagai Router-ID?', kunci_jawaban: 'Interface loopback selalu UP selama router menyala.' },
      { nomor: 3, pertanyaan: 'Bagaimana menguji konvergensi OSPF?', kunci_jawaban: 'Lakukan failover link dan amati waktu pemulihan tabel routing.' },
    ],
    praktik: 'Bangun topologi 3 router OSPF Area 0 dan dokumentasikan output routing ospf neighbor.',
    praktik_detail: [
      {
        nomor: 1,
        judul: 'Lab OSPF 3 Router',
        instruksi: 'Konfigurasikan OSPF Area 0 antar 3 router MikroTik.',
        panduan_kerja: 'Atur IP point-to-point, aktifkan network OSPF, dan verifikasi tabel neighbor.',
        rubrik_penilaian: 'Neighbor state FULL (50%), uji ping/traceroute failover (50%).',
      },
    ],
  };

  assert.ok(countPostWords(fullPost) >= 1500);
  const passedQc = evaluateFiveGateQc(fullPost, {
    writerEngine: 'groq',
    writerSlotId: 'OPENAI_KEY_5',
    auditorEngine: 'gemini',
    auditorSlotId: 'GEMINI_KEY_1',
  });
  assert.equal(passedQc.totalScore, 100);
  assert.equal(passedQc.editorialStatus, 'LOLOS_TERBIT');
  assert.equal(passedQc.passed, true);
  assert.equal(passedQc.gates.every((g) => g.passed), true);
  assert.equal(passedQc.auditorEngine, 'gemini');
});


