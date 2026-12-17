import assert from 'node:assert/strict';
import test from 'node:test';
import {
  auditHtmlMediaTags,
  auditRawBloggerPostHtml,
  buildProBloggerAuditReport,
  buildScore100ActionPlan,
  countPostWords,
  evaluateFiveGateQc,
  hasChapterAuditEvidence,
  resolveBookOrClassLabel,
  scanChaptersBelow100,
} from './cmsQaAudit';
import { INITIAL_ERLANGGA_POSTS } from '../data/erlanggaInitialPosts';
import { normalizeLoadedCmsPost } from './appsScriptSync';
import { buildContextualNetworkSvgFallback } from './svgFallbackGenerator';
import { ensureFifteenBankSoalQuestions, mergeBankSoalMcqBatches } from './bankSoalGenerator';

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

test('scanChaptersBelow100 classifies perfect 100/100 chapters separately from <100 and unaudited chapters and picks specialist divisions', () => {
  const chunk90 = Array.from({ length: 90 }, (_, i) => `jaringan${i}`).join(' ');
  const multiParagraphs = Array.from({ length: 6 }, () => `<p>${chunk90}.</p>`).join('\n');
  const perfectPost = structuredClone(INITIAL_ERLANGGA_POSTS[0]);
  perfectPost.id = 'post-perfect-100';
  perfectPost.meta.judul_bab = 'Konfigurasi Routing OSPF Multi-Area dan Keamanan Jaringan';
  perfectPost.meta.seo_description =
    'Panduan lengkap konfigurasi OSPF multi-area, verifikasi tabel neighbor, CLI MikroTik/Linux, diagram visual, serta 15 soal evaluasi HOTS TJKT SMK.';
  perfectPost.meta.labels = ['TJKT', 'OSPF', 'Fase F'];
  perfectPost.meta.kd_pengetahuan = '3.5 Menganalisis routing dinamis OSPF multi-area.';
  perfectPost.meta.kd_keterampilan = '4.5 Mengonfigurasi routing dinamis OSPF multi-area.';
  perfectPost.pendahuluan = {
    teks_pengantar:
      'Routing dinamis OSPF menjaga konvergensi jalur jaringan antar-gedung secara otomatis ketika terjadi perubahan topologi fisik.',
    pertanyaan_pemantik: 'Bagaimana OSPF memilih jalur terpendek dengan algoritma Dijkstra?',
  };
  perfectPost.sub_bab = ['A', 'B', 'C'].map((kode) => ({
    kode_sub: kode,
    judul_sub: `Sub-Bab ${kode} Konsep Non-Visual Kebijakan Prosedur Administrasi`,
    uraian_html: `<h3>Pembahasan ${kode}</h3>${multiParagraphs}<ul><li>Standar SLA jaringan</li><li>Dokumentasi konfigurasi</li></ul><table><tr><th>Parameter</th><th>Standar</th></tr><tr><td>Area</td><td>0.0.0.0</td></tr></table><pre><code>/routing ospf instance print</code></pre>`,
    info_tik: 'Gunakan loopback bridge agar Router-ID OSPF selalu stabil di jaringan produksi.',
    arti_kata: [{ istilah: 'LSA', definisi: 'Link-State Advertisement paket informasi topologi OSPF.' }],
    contoh_soal: {
      soal: 'Tentukan nilai Router-ID yang paling stabil untuk router core sekolah.',
      penyelesaian: 'Gunakan alamat IP loopback bridge agar tidak terdampak interface fisik yang down.',
    },
    zona_aktivitas: {
      uji_pengetahuan: ['Jelaskan fungsi Area 0 backbone pada OSPF.'],
      praktikum: ['Uji failover 2 jalur router OSPF di simulator.'],
      eksperimen: [],
    },
  }));
  perfectPost.rangkuman = [
    'OSPF adalah protokol routing link-state standar IETF.',
    'Area 0 menjadi backbone seluruh komunikasi antar-area.',
    'Router-ID statis di loopback mencegah flapping adjacency.',
    'Verifikasi neighbor dilakukan dengan memeriksa status FULL.',
  ];
  perfectPost.visual_assets = [
    {
      id: 'vis-hero-perfect',
      placement: 'hero',
      target_sub_kode: 'hero',
      type: 'SVG',
      judul: 'Hero OSPF',
      caption: 'Diagram alur konsep dasar OSPF multi-area untuk SMK TJKT.',
      svg_code: '<svg viewBox="0 0 800 360"><rect width="100" height="50"/></svg>',
      token_cost: 0,
    },
    ...['A', 'B', 'C'].map((kode) => ({
      id: `vis-inline-${kode}`,
      placement: 'inline' as const,
      target_sub_kode: kode,
      type: 'SVG' as const,
      judul: `Diagram Sub-Bab ${kode}`,
      caption: `Visualisasi alur teknis Sub-Bab ${kode} untuk SMK TJKT.`,
      svg_code: '<svg viewBox="0 0 800 360"><rect width="100" height="50"/></svg>',
      token_cost: 0,
    })),
  ];
  perfectPost.ulangan_akhir = {
    pilihan_ganda: Array.from({ length: 15 }, (_, idx) => ({
      nomor: idx + 1,
      pertanyaan: `Soal HOTS #${idx + 1} tentang routing OSPF dan manajemen adjacency router.`,
      opsi: ['Opsi A benar', 'Opsi B', 'Opsi C', 'Opsi D', 'Opsi E'],
      kunci: 'a',
      pembahasan: 'Router-ID dan MTU interface harus konsisten agar adjacency OSPF mencapai status FULL.',
    })),
    esai: [
      { nomor: 1, pertanyaan: 'Jelaskan fungsi DR/BDR pada segmen multi-access!', kunci_jawaban: 'Mengurangi banjir LSA penuh.' },
      { nomor: 2, pertanyaan: 'Mengapa interface loopback dipakai untuk Router-ID?', kunci_jawaban: 'Selalu aktif selama router hidup.' },
      { nomor: 3, pertanyaan: 'Bagaimana menguji failover link OSPF?', kunci_jawaban: 'Putus jalur utama dan amati tabel routing cadangan.' },
    ],
    praktik: 'Konfigurasikan OSPF Area 0 antar 3 router dan dokumentasikan hasil verifikasinya.',
    praktik_detail: [
      {
        nomor: 1,
        judul: 'Lab OSPF 3 Router',
        instruksi: 'Bangun OSPF Area 0 pada 3 router MikroTik.',
        panduan_kerja: 'Atur IP PTP, interface passive, dan uji failover.',
        rubrik_penilaian: 'Status FULL (50%) dan ping failover (50%).',
      },
    ],
  };
  perfectPost.last_audit_score = 100;

  // Case 2: Only missing valid SVG (visual_svg specialist)
  const svgBrokenPost = structuredClone(perfectPost);
  svgBrokenPost.id = 'post-broken-svg';
  svgBrokenPost.meta.nomor_bab = 'Bab 2';
  svgBrokenPost.visual_assets = [];
  svgBrokenPost.last_audit_score = 85;

  // Case 3: Only missing 15 MCQ (qa_bank_soal specialist)
  const quizBrokenPost = structuredClone(perfectPost);
  quizBrokenPost.id = 'post-broken-quiz';
  quizBrokenPost.meta.nomor_bab = 'Bab 3';
  quizBrokenPost.ulangan_akhir.pilihan_ganda = quizBrokenPost.ulangan_akhir.pilihan_ganda.slice(0, 6);
  quizBrokenPost.last_audit_score = 89;

  // Case 4: Unaudited chapter with low text/SEO/quiz score
  const unauditedPost = structuredClone(INITIAL_ERLANGGA_POSTS[0]);
  unauditedPost.id = 'post-unaudited-61';
  unauditedPost.meta.nomor_bab = 'Bab 4';
  unauditedPost.ulangan_akhir.pilihan_ganda = unauditedPost.ulangan_akhir.pilihan_ganda.slice(0, 8);
  delete unauditedPost.last_audit_score;

  const summary = scanChaptersBelow100(
    [perfectPost, svgBrokenPost, quizBrokenPost, unauditedPost],
    2
  );

  assert.equal(summary.totalChapters, 4);
  assert.equal(summary.perfectCount, 1);
  assert.equal(summary.below100Count, 3);
  assert.equal(summary.unauditedCount, 1);
  assert.equal(summary.roundNumber, 2);

  const svgSug = summary.suggestions.find((s) => s.chapterId === 'post-broken-svg');
  assert.ok(svgSug);
  assert.equal(svgSug.recommendedDivision, 'visual_svg');
  assert.equal(svgSug.recommendedAction, 'fix_svg');

  const quizSug = summary.suggestions.find((s) => s.chapterId === 'post-broken-quiz');
  assert.ok(quizSug);
  assert.equal(quizSug.recommendedDivision, 'qa_bank_soal');
  assert.equal(quizSug.recommendedAction, 'bank_soal');

  const unauditedSug = summary.suggestions.find((s) => s.chapterId === 'post-unaudited-61');
  assert.ok(unauditedSug);
  assert.equal(unauditedSug.unaudited, true);
  assert.ok(unauditedSug.currentScore < 100);
});

test('supports 3-5 flexible sub-babs without penalty, resolves book/class labels, and preserves audit scores through normalizeLoadedCmsPost', () => {
  const chunk90 = Array.from({ length: 85 }, (_, i) => `topologi${i}`).join(' ');
  const multiParagraphs = Array.from({ length: 5 }, () => `<p>${chunk90}.</p>`).join('\n');
  const fiveSubPost = structuredClone(INITIAL_ERLANGGA_POSTS[0]);
  fiveSubPost.id = 'fase-f-b3-bab-9';
  fiveSubPost.meta.nomor_bab = 'Bab 9';
  fiveSubPost.meta.judul_bab = 'Manajemen Firewall DMZ, NAT, dan Hardening Jaringan Sekolah';
  fiveSubPost.meta.seo_description =
    'Panduan konfigurasi Firewall DMZ, NAT, dan kebijakan hardening jaringan TJKT Fase F lengkap dengan contoh CLI MikroTik/Linux serta 15 soal HOTS.';
  fiveSubPost.meta.labels = ['TJKT', 'Fase F', 'Buku 3', 'Firewall'];
  fiveSubPost.meta.kd_pengetahuan = '3.9 Menganalisis sistem keamanan firewall dan DMZ jaringan.';
  fiveSubPost.meta.kd_keterampilan = '4.9 Mengonfigurasi firewall filter, NAT, dan DMZ.';
  fiveSubPost.pendahuluan = {
    teks_pengantar:
      'Dalam operasional jaringan sekolah dan perusahaan, server publik wajib diisolasi di zona DMZ agar serangan dari internet tidak menembus LAN internal.',
    pertanyaan_pemantik: 'Mengapa layanan web dan DNS publik tidak boleh diletakkan di segmen LAN utama?',
  };
  fiveSubPost.sub_bab = ['A', 'B', 'C', 'D', 'E'].map((kode) => ({
    kode_sub: kode,
    judul_sub: `Sub-Bab ${kode} Konsep Kebijakan Administrasi Standar Keamanan`,
    uraian_html: `<h3>Pembahasan ${kode}</h3>${multiParagraphs}<ul><li>Standar keamanan perimeter</li><li>Audit log berkala</li></ul><table><tr><th>Zona</th><th>Akses</th></tr><tr><td>DMZ</td><td>Terbatas HTTP/DNS</td></tr></table><pre><code>/ip firewall filter add chain=forward action=accept</code></pre>`,
    info_tik: 'Terapkan prinsip least privilege untuk setiap aturan firewall antar-zona.',
    arti_kata: [{ istilah: 'DMZ', definisi: 'Demilitarized Zone segmen penyangga server publik.' }],
    contoh_soal: {
      soal: 'Tentukan aturan firewall dasar untuk mengizinkan trafik HTTPS menuju server DMZ.',
      penyelesaian: 'Buat rule forward dst-port=443 protocol=tcp action=accept menuju IP server DMZ.',
    },
    zona_aktivitas: {
      uji_pengetahuan: ['Jelaskan perbedaan chain input dan forward pada firewall.'],
      praktikum: ['Uji pemblokiran port yang tidak digunakan pada topologi lab.'],
      eksperimen: [],
    },
  }));
  fiveSubPost.rangkuman = [
    'DMZ memisahkan server publik dari jaringan internal.',
    'Chain forward mengatur trafik yang melintas melewati router.',
    'NAT menerjemahkan alamat IP privat ke publik.',
    'Audit log firewall mendeteksi anomali trafik secara dini.',
  ];
  fiveSubPost.visual_assets = [
    {
      id: 'vis-hero-5sub',
      placement: 'hero',
      target_sub_kode: 'hero',
      type: 'SVG',
      judul: 'Arsitektur Firewall DMZ',
      caption: 'Diagram zona WAN, Router Firewall, DMZ Server, dan LAN Internal.',
      svg_code: buildContextualNetworkSvgFallback({
        title: 'Firewall & DMZ Sekolah',
        subtitle: 'Segmen WAN, DMZ, dan LAN Internal',
        mapel: 'Keamanan Jaringan',
        kodeSub: 'HERO',
      }),
      token_cost: 0,
    },
    ...['A', 'B', 'C', 'D', 'E'].map((kode) => ({
      id: `vis-inline-5sub-${kode}`,
      placement: 'inline' as const,
      target_sub_kode: kode,
      type: 'SVG' as const,
      judul: `Diagram Firewall Sub-Bab ${kode}`,
      caption: `Visualisasi alur kebijakan keamanan Sub-Bab ${kode} pada zona DMZ.`,
      svg_code: buildContextualNetworkSvgFallback({
        title: `Keamanan Sub-Bab ${kode}`,
        subtitle: 'Kebijakan Filter & DMZ',
        mapel: 'Keamanan Jaringan',
        kodeSub: kode,
      }),
      token_cost: 0,
    })),
  ];
  fiveSubPost.ulangan_akhir = ensureFifteenBankSoalQuestions(
    {
      pilihan_ganda: mergeBankSoalMcqBatches(
        [
          {
            nomor: 1,
            pertanyaan: 'Mengapa server web publik ditempatkan pada zona DMZ terpisah dari LAN internal?',
            opsi: [
              'Agar jika server publik diretas, penyerang tidak langsung mengakses LAN internal',
              'Supaya bandwidth Wi-Fi tamu menjadi dua kali lebih cepat',
              'Karena kabel UTP tidak mendukung alamat IP publik',
              'Agar switch Layer 2 bekerja tanpa MAC address table',
              'Supaya DHCP server berhenti membagikan alamat IP',
            ],
            kunci: 'a',
            pembahasan: 'DMZ mengisolasi layanan publik sehingga permukaan serangan ke LAN internal tetap terjaga.',
          },
        ],
        [],
        15
      ),
      esai: [
        {
          nomor: 1,
          pertanyaan: 'Jelaskan fungsi chain input dan forward pada firewall MikroTik.',
          kunci_jawaban: 'Input untuk trafik menuju router, forward untuk trafik melintas.',
        },
      ],
      praktik: 'Rancang dan uji aturan firewall DMZ pada simulator jaringan.',
      praktik_detail: [],
    },
    fiveSubPost
  );

  assert.equal(fiveSubPost.sub_bab.length, 5);
  assert.equal(fiveSubPost.ulangan_akhir.pilihan_ganda.length, 15);
  assert.ok(fiveSubPost.ulangan_akhir.esai.length >= 3);
  assert.ok((fiveSubPost.ulangan_akhir.praktik_detail || []).length >= 1);

  const heroSvg = fiveSubPost.visual_assets[0].svg_code || '';
  assert.ok(heroSvg.includes('viewBox="0 0 800 320"'));
  assert.ok(heroSvg.includes('FIREWALL') || heroSvg.includes('DMZ'));

  const qc = evaluateFiveGateQc(fiveSubPost);
  assert.equal(qc.totalScore, 100);
  assert.equal(qc.passed, true);

  const label = resolveBookOrClassLabel(fiveSubPost);
  assert.equal(label, 'Buku 3 Fase F');

  // Ensure normalizeLoadedCmsPost preserves last_audit_score & last_audit_report across Firestore/localStorage roundtrips
  fiveSubPost.last_audit_score = 100;
  fiveSubPost.last_audit_report = { ...buildProBloggerAuditReport(fiveSubPost), fiveGateQc: qc };
  const reloaded = normalizeLoadedCmsPost(JSON.parse(JSON.stringify(fiveSubPost)));
  assert.ok(reloaded);
  assert.equal(reloaded.last_audit_score, 100);
  assert.equal(reloaded.last_audit_report?.fiveGateQc?.totalScore, 100);

  const scan = scanChaptersBelow100([reloaded], 1);
  assert.equal(scan.perfectCount, 1);
  assert.equal(scan.below100Count, 0);
  assert.equal(scan.unauditedCount, 0);
});

test('hasChapterAuditEvidence and scanChaptersBelow100 distinguish Tuntas 100, Sudah Diperbaiki Sesi Ini, Sudah Diaudit (<100), and Belum Diaudit accurately', () => {
  const baseUnaudited = structuredClone(INITIAL_ERLANGGA_POSTS[0]);
  baseUnaudited.id = 'post-truly-unaudited';
  baseUnaudited.ulangan_akhir.pilihan_ganda = baseUnaudited.ulangan_akhir.pilihan_ganda.slice(0, 8);
  delete baseUnaudited.last_audit_score;
  delete baseUnaudited.last_audit_report;
  baseUnaudited.catatan_audit_ai = [];
  assert.equal(hasChapterAuditEvidence(baseUnaudited), false);

  const audited95Post = structuredClone(INITIAL_ERLANGGA_POSTS[0]);
  audited95Post.id = 'post-audited-95';
  audited95Post.last_audit_score = 95;
  audited95Post.last_audit_report = {
    ...buildProBloggerAuditReport(audited95Post),
    auditedAt: new Date().toISOString(),
  };
  assert.equal(hasChapterAuditEvidence(audited95Post), true);

  const repairedSessionPost = structuredClone(INITIAL_ERLANGGA_POSTS[0]);
  repairedSessionPost.id = 'post-repaired-session-84';
  repairedSessionPost.last_audit_score = 84;
  repairedSessionPost.catatan_audit_ai = [
    {
      id: 'n1',
      section: 'Visual',
      severity: 'warning',
      message: 'Perlu SVG inline tambahan',
      suggested_fix: 'Tambahkan diagram SVG inline pada sub-bab terkait.',
      resolved: false,
    },
  ];
  assert.equal(hasChapterAuditEvidence(repairedSessionPost), true);

  const auditedViaSessionOnly = structuredClone(INITIAL_ERLANGGA_POSTS[0]);
  auditedViaSessionOnly.id = 'post-audited-session-only';
  auditedViaSessionOnly.ulangan_akhir.pilihan_ganda = auditedViaSessionOnly.ulangan_akhir.pilihan_ganda.slice(0, 8);
  delete auditedViaSessionOnly.last_audit_score;
  delete auditedViaSessionOnly.last_audit_report;
  auditedViaSessionOnly.catatan_audit_ai = [];

  const scan = scanChaptersBelow100(
    [baseUnaudited, audited95Post, repairedSessionPost, auditedViaSessionOnly],
    3,
    {
      repairedInSessionIds: ['post-repaired-session-84'],
      auditedInSessionIds: ['post-audited-session-only', 'post-repaired-session-84'],
    }
  );

  assert.equal(scan.totalChapters, 4);
  assert.equal(scan.below100Count, 4);
  assert.equal(scan.perfectCount, 0);
  assert.equal(scan.unauditedCount, 1);
  assert.equal(scan.auditedBelow100Count, 3);
  assert.equal(scan.repairedInSessionCount, 1);
  assert.equal(scan.roundNumber, 3);

  const unauditedSug = scan.suggestions.find((s) => s.chapterId === 'post-truly-unaudited');
  assert.ok(unauditedSug);
  assert.equal(unauditedSug.unaudited, true);
  assert.equal(unauditedSug.processStatus, 'unaudited');
  assert.equal(unauditedSug.statusLabel, 'Belum Diaudit');

  const auditedSug = scan.suggestions.find((s) => s.chapterId === 'post-audited-95');
  assert.ok(auditedSug);
  assert.equal(auditedSug.unaudited, false);
  assert.equal(auditedSug.processStatus, 'audited_below_100');
  assert.equal(auditedSug.statusLabel, 'Sudah Diaudit');

  const repairedSug = scan.suggestions.find((s) => s.chapterId === 'post-repaired-session-84');
  assert.ok(repairedSug);
  assert.equal(repairedSug.unaudited, false);
  assert.equal(repairedSug.processStatus, 'repaired_session_below_100');
  assert.equal(repairedSug.statusLabel, 'Sudah Diperbaiki Sesi Ini');

  const sessionOnlySug = scan.suggestions.find((s) => s.chapterId === 'post-audited-session-only');
  assert.ok(sessionOnlySug);
  assert.equal(sessionOnlySug.unaudited, false);
  assert.equal(sessionOnlySug.processStatus, 'audited_below_100');
  assert.equal(sessionOnlySug.statusLabel, 'Sudah Diaudit');
});


