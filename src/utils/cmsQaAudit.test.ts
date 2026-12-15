import assert from 'node:assert/strict';
import test from 'node:test';
import {
  auditHtmlMediaTags,
  auditRawBloggerPostHtml,
  buildProBloggerAuditReport,
  buildScore100ActionPlan,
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

