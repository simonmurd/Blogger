import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildNewPostIdFromLegacy,
  buildSharedBabWorkspaceBrief,
  buildSurgicalRevisionPlan,
  formatSharedBriefForBankSoal,
  formatSharedBriefForVisualLab,
} from './fiveGatePipeline.ts';
import {
  extractPublishedYear,
  fetchAllBloggerXmlFeedPages,
  resolveSafeNextFeedUrl,
  summarizeBloggerArchive,
} from './bloggerXmlArchive.ts';
import { runKepalaAgenConversation } from './agentChatRouter.ts';
import { normalizeLoadedCmsPost } from '../src/utils/appsScriptSync.ts';
import { evaluateFiveGateQc } from '../src/utils/cmsQaAudit.ts';
import type { ErlanggaCmsPost } from '../src/types/erlanggaCms.ts';

function buildSampleChapter(overrides: Partial<ErlanggaCmsPost> = {}): ErlanggaCmsPost {
  const base: ErlanggaCmsPost = {
    id: 'bab-ospf-sample',
    blogger_post_id: '',
    blogger_url: '',
    status: 'draft',
    updated_at: '2026-04-01T10:00:00.000Z',
    meta: {
      judul_bab: 'Konfigurasi Routing Dinamis OSPF Multi-Area pada MikroTik RouterOS',
      nomor_bab: 'Bab 4',
      mapel: 'Teknik Jaringan Komputer dan Telekomunikasi',
      kd_pengetahuan: 'Menganalisis arsitektur routing dinamis OSPF Multi-Area.',
      kd_keterampilan: 'Mengonfigurasi OSPF Multi-Area pada router MikroTik.',
      labels: ['TJKT', 'OSPF', 'MikroTik'],
      seo_description:
        'Panduan lengkap konfigurasi OSPF Multi-Area MikroTik RouterOS untuk SMK TJKT lengkap dengan diagram dan latihan HOTS.',
    },
    pendahuluan: {
      teks_pengantar:
        'SMK Nusantara menghubungkan gedung RPL, TKJ, dan Administrasi dengan 4 router MikroTik agar failover jaringan kampus berjalan otomatis di bawah dua detik.',
      pertanyaan_pemantik:
        'Mengapa jaringan kampus multi-gedung tidak lagi efisien jika hanya mengandalkan static route manual?',
    },
    sub_bab: [
      {
        kode_sub: 'A',
        judul_sub: 'Arsitektur OSPF Multi-Area dan Peran ABR',
        uraian_html:
          '<p>OSPF menggunakan algoritma Dijkstra Shortest Path First untuk menghitung jalur terpendek. Area 0 bertindak sebagai backbone utama yang menghubungkan Area 10 dan Area 20 melalui Area Border Router (ABR) sehingga distribusi LSA tetap terisolasi dan stabil pada jaringan sekolah maupun ISP skala menengah.</p>' +
          '<pre><code>/routing ospf instance add name=ospf-core router-id=10.255.0.1\n/routing ospf area add name=backbone area-id=0.0.0.0 instance=ospf-core</code></pre>',
        info_tik:
          'Area 0 wajib terhubung ke seluruh area non-backbone agar tidak terjadi routing loop antar LSA Type-3.',
        contoh_soal: {
          soal: 'Jika router ABR gagal menghubungkan Area 10 ke Area 0, dampak apa yang terjadi pada tabel routing?',
          penyelesaian:
            'Prefix inter-area dari Area 10 tidak tersebar ke Area 20 sehingga koneksi antar gedung terputus.',
        },
        arti_kata: [{ istilah: 'ABR', definisi: 'Area Border Router penghubung antar area OSPF.' }],
        zona_aktivitas: {
          uji_pengetahuan: ['Jelaskan fungsi Area 0 pada OSPF Multi-Area!'],
          praktikum: ['Gambarlah topologi 3 router dengan Area 0 dan Area 10 di buku kerja lab.'],
          eksperimen: [],
        },
      },
      {
        kode_sub: 'B',
        judul_sub: 'Konfigurasi Interface Template dan Neighbor Adjacency',
        uraian_html:
          '<p>Pembentukan neighbor melewati tahap Init, 2-Way, ExStart, Exchange, Loading, hingga Full. Pastikan nilai MTU serta Hello dan Dead interval identik pada kedua router agar adjacency terbentuk tanpa flapping.</p>' +
          '<pre><code>/routing ospf interface-template add area=backbone interfaces=ether1 cost=10</code></pre>',
        info_tik:
          'Verifikasi status neighbor melalui /routing ospf neighbor print hingga mencapai state Full.',
        contoh_soal: {
          soal: 'Mengapa neighbor OSPF berhenti di state ExStart saat link fiber baru diaktifkan?',
          penyelesaian:
            'Ketidakcocokan MTU di kedua sisi interface menghambat pertukaran Database Description (DBD).',
        },
        arti_kata: [{ istilah: 'Adjacency', definisi: 'Hubungan pertukaran LSDB antar router OSPF.' }],
        zona_aktivitas: {
          uji_pengetahuan: ['Sebutkan urutan state neighbor OSPF hingga Full!'],
          praktikum: ['Uji perubahan cost interface di lab MikroTik dan amati tabel routing.'],
          eksperimen: [],
        },
      },
      {
        kode_sub: 'C',
        judul_sub: 'Troubleshooting State Stuck ExStart dan Optimasi Cost',
        uraian_html: '<p>Ringkas saja.</p>',
        info_tik: '',
        arti_kata: [],
        contoh_soal: { soal: '', penyelesaian: '' },
        zona_aktivitas: { uji_pengetahuan: [], praktikum: [], eksperimen: [] },
      },
    ],
    visual_assets: [
      {
        id: 'svg-hero-1',
        judul: 'Topologi OSPF Backbone Area 0 dan ABR',
        caption: 'Diagram alur LSA antar Area 0, Area 10, dan Area 20.',
        type: 'SVG',
        token_cost: 0,
        placement: 'hero',
        target_sub_kode: 'A',
        svg_code:
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><rect width="800" height="450" fill="#0f172a"/><text x="40" y="60" fill="#fff">OSPF Area 0 &amp; ABR</text></svg>',
      },
    ],
    rangkuman: [
      'OSPF memakai Area 0 sebagai backbone utama.',
      'ABR merangkum rute antar area memakai LSA Type-3.',
    ],
    ulangan_akhir: {
      pilihan_ganda: [],
      esai: [],
      praktik: '',
    },
    catatan_audit_ai: [],
  };
  return { ...base, ...overrides };
}

test('Shared Bab Workspace extracts actual sub-babs, CLI snippets, technical terms, and SVG context', () => {
  const chapter = buildSampleChapter();
  const brief = buildSharedBabWorkspaceBrief(chapter);

  assert.equal(brief.subBabs.length, 3);
  assert.ok(brief.cliSnippets.some((s) => s.includes('/routing ospf instance')));
  assert.ok(brief.technicalTerms.some((t) => /OSPF|ABR|MikroTik/i.test(t)));
  assert.ok(brief.visualDiagrams.some((v) => v.judul.includes('Backbone Area 0') && v.hasValidSvg));

  const visualPrompt = formatSharedBriefForVisualLab(brief);
  assert.ok(visualPrompt.includes('Sub-Bab A'));
  assert.ok(visualPrompt.includes('/routing ospf'));

  const quizPrompt = formatSharedBriefForBankSoal(brief);
  assert.ok(quizPrompt.includes('Topologi OSPF Backbone Area 0'));
  assert.ok(quizPrompt.includes('SMK Nusantara'));
});

test('Surgical Revision Plan targets only deficient divisions and weak sub-babs', () => {
  const chapter = buildSampleChapter();
  const qc = evaluateFiveGateQc(chapter);
  const plan = buildSurgicalRevisionPlan(chapter, qc);

  assert.equal(plan.needsMateriSeo, true);
  assert.equal(plan.needsBankSoal, true);
  assert.ok(plan.targetDivisions.includes('materi_seo'));
  assert.ok(plan.targetDivisions.includes('qa_bank_soal'));
  assert.ok(plan.deficientSubBabs.some((d) => d.kodeSub === 'C'));
  assert.ok(plan.notesByDivision.materi_seo.some((n) => n.includes('Sub-Bab C')));
  assert.ok(plan.notesByDivision.qa_bank_soal.some((n) => /15\s+PG/i.test(n)));
});

test('buildNewPostIdFromLegacy and normalizeLoadedCmsPost keep new_from_legacy detached from old Blogger ID', () => {
  const newId = buildNewPostIdFromLegacy('778899001122', 'Konfigurasi VLAN Dasar di Cisco');
  assert.ok(newId.startsWith('new-edisi-'));
  assert.ok(!newId.startsWith('legacy-'));

  const draft = buildSampleChapter({
    id: newId,
    blogger_post_id: '',
    blogger_url: '',
    status: 'draft',
    meta: {
      ...buildSampleChapter().meta,
      nomor_bab: 'Edisi Baru',
      edition_mode: 'new_from_legacy',
      legacy_source_blogger_id: '778899001122',
      legacy_source_url: 'https://www.simonmurd.com/2020/05/vlan-dasar.html',
      legacy_source_title: 'Konfigurasi VLAN Dasar di Cisco',
      legacy_source_published: '2020-05-12T08:00:00.000Z',
    },
  });

  const normalized = normalizeLoadedCmsPost(draft);
  assert.ok(normalized);
  assert.equal(normalized.blogger_post_id, '');
  assert.equal(normalized.blogger_url, '');
  assert.equal(normalized.meta.edition_mode, 'new_from_legacy');
  assert.equal(normalized.meta.legacy_source_blogger_id, '778899001122');
  assert.equal(normalized.meta.legacy_source_url, 'https://www.simonmurd.com/2020/05/vlan-dasar.html');
});

test('Blogger XML archive pagination fetches all pages (max-results=500), blocks SSRF next links, and summarizes years', async () => {
  const requestedUrls: string[] = [];

  const mockFetch = (async (input: string | URL) => {
    const urlStr = String(input);
    requestedUrls.push(urlStr);

    if (urlStr.includes('start-index=1')) {
      return new Response(
        JSON.stringify({
          feed: {
            title: { $t: 'Simonmurd TJKT' },
            openSearch$totalResults: { $t: '3' },
            link: [
              // Malicious cross-origin next link must be ignored in favor of safe same-origin fallback
              { rel: 'next', href: 'https://evil.example.com/feeds/posts/default?start-index=3' },
            ],
            entry: [
              {
                id: { $t: 'tag:blogger.com,1999:blog-216030142737289952.post-1001' },
                title: { $t: 'Instalasi Debian 9 Lama' },
                published: { $t: '2019-08-10T10:00:00+07:00' },
                link: [{ rel: 'alternate', href: 'https://www.simonmurd.com/2019/08/debian-9.html' }],
                category: [{ term: 'Linux' }],
                content: { $t: '<p>Artikel singkat tahun 2019.</p>' },
              },
              {
                id: { $t: 'tag:blogger.com,1999:blog-216030142737289952.post-1002' },
                title: { $t: 'Dasar Mikrotik Firewall' },
                published: { $t: '2021-03-14T10:00:00+07:00' },
                link: [{ rel: 'alternate', href: 'https://www.simonmurd.com/2021/03/firewall.html' }],
                category: [{ term: 'MikroTik' }],
                content: { $t: '<p>Panduan dasar firewall lama.</p>' },
              },
            ],
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({
        feed: {
          title: { $t: 'Simonmurd TJKT' },
          openSearch$totalResults: { $t: '3' },
          link: [],
          entry: [
            {
              id: { $t: 'tag:blogger.com,1999:blog-216030142737289952.post-1003' },
              title: { $t: 'Routing BGP Dasar' },
              published: { $t: '2021-11-22T10:00:00+07:00' },
              link: [{ rel: 'alternate', href: 'https://www.simonmurd.com/2021/11/bgp.html' }],
              category: [{ term: 'Routing' }],
              content: { $t: '<p>Catatan BGP lama.</p>' },
            },
          ],
        },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }) as unknown as typeof fetch;

  const result = await fetchAllBloggerXmlFeedPages({
    validatedOrigin: 'https://www.simonmurd.com',
    hostname: 'www.simonmurd.com',
    maxResults: 500,
    fetchAll: true,
    fetchFn: mockFetch,
  });

  assert.equal(requestedUrls.length, 2);
  assert.ok(requestedUrls[0].includes('max-results=500'));
  assert.ok(requestedUrls[1].startsWith('https://www.simonmurd.com/feeds/posts/default'));
  assert.equal(result.items.length, 3);
  assert.equal(result.summary.totalResults, 3);
  assert.equal(result.summary.fetchedCount, 3);
  assert.equal(result.summary.pagesFetched, 2);
  assert.equal(result.summary.legacyBelow100Count, 3);
  assert.equal(result.summary.hasMorePages, false);
  assert.equal(extractPublishedYear('2019-08-10T10:00:00+07:00'), '2019');

  const safeNext = resolveSafeNextFeedUrl({
    feedLinks: [{ rel: 'next', href: 'http://169.254.169.254/latest/meta-data/' }],
    expectedOrigin: 'https://www.simonmurd.com',
    currentStartIndex: 1,
    pageSize: 500,
    receivedCount: 500,
    totalResults: 900,
  });
  assert.equal(
    safeNext,
    'https://www.simonmurd.com/feeds/posts/default?alt=json&start-index=501&max-results=500'
  );

  const summary = summarizeBloggerArchive('Simonmurd TJKT', 3, result.items, 2);
  assert.equal(summary.yearBreakdown[0].year, '2021');
  assert.equal(summary.yearBreakdown[0].count, 2);
});

test('Ruang Redaksi chat returns multi-voice editorialReplies and routes archive new-post commands safely', async () => {
  const samplePost = buildSampleChapter();
  const emptyWorkforce = {
    totalConfigured: 0,
    hadirCount: 0,
    cooldownCount: 0,
    offlineCount: 0,
    workers: [],
    divisions: [],
    updatedAtIso: '2026-04-01T10:00:00.000Z',
  };
  const allDisabled = new Set(
    Array.from({ length: 28 }, (_, i) => `slot-${i + 1}`)
  );

  const chatRes = await runKepalaAgenConversation({
    message: 'Bagaimana kondisi bab di database dan apa yang perlu diperbaiki dulu?',
    targetRole: 'all_redaksi',
    history: [],
    posts: [samplePost],
    workforce: emptyWorkforce,
    queueJobs: [],
    queueControl: {
      id: 'default',
      isPaused: false,
      batchSize: 1,
      staleThresholdMinutes: 15,
      totalCompletedCount: 0,
      updatedAtIso: '2026-04-01T10:00:00.000Z',
    },
    disabledSlots: allDisabled,
    allowCrossProviderFailover: false,
  });

  assert.equal(chatRes.intent, 'chat_analysis');
  assert.ok(Array.isArray(chatRes.editorialReplies));
  assert.ok((chatRes.editorialReplies?.length || 0) >= 2);
  assert.ok(
    chatRes.editorialReplies!.some((r) =>
      ['orchestrator', 'materi_seo', 'visual_svg', 'qa_bank_soal', 'qa_auditor'].includes(r.role)
    )
  );

  const cmdRes = await runKepalaAgenConversation({
    message:
      'Jadikan arsip postingan lama Blogger menjadi postingan baru standar Buku Pro tanpa ubah artikel lama.',
    targetRole: 'all_redaksi',
    history: [],
    posts: [samplePost],
    workforce: emptyWorkforce,
    queueJobs: [],
    queueControl: {
      id: 'default',
      isPaused: false,
      batchSize: 1,
      staleThresholdMinutes: 15,
      totalCompletedCount: 0,
      updatedAtIso: '2026-04-01T10:00:00.000Z',
    },
    disabledSlots: allDisabled,
    allowCrossProviderFailover: false,
  });

  assert.equal(cmdRes.intent, 'execute_command');
  assert.equal(cmdRes.executionPlan?.kind, 'run_orchestrator');
  assert.equal(cmdRes.executionPlan?.includeLegacyBatch, true);
  assert.equal(cmdRes.executionPlan?.legacyOutputMode, 'new_post_from_archive');
});
