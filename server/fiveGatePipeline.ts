import { createHash } from 'node:crypto';
import type {
  ActiveEditorialRoleId,
  AiProviderId,
  ApiKeySlotId,
  EditorialHandoffStatus,
  ErlanggaCmsPost,
  FiveGateQcReport,
  FiveGateScoreBreakdown,
  LegacyRemasterSnapshot,
} from '../src/types/erlanggaCms.ts';
import {
  buildCatalogBlueprintSvg,
  type FaseFCatalogChapter,
} from '../src/data/tjktFaseFCatalog.ts';
import {
  auditRawBloggerPostHtml,
  buildProBloggerAuditReport,
  countPostWords,
  evaluateFiveGateQc,
} from '../src/utils/cmsQaAudit.ts';
import {
  ensureFifteenBankSoalQuestions,
  mergeBankSoalMcqBatches,
  normalizeGeneratedBankSoal,
} from '../src/utils/bankSoalGenerator.ts';
import { buildContextualNetworkSvgFallback } from '../src/utils/svgFallbackGenerator.ts';
import { sanitizeTheorySvg } from '../src/utils/svgSanitizer.ts';
import { stripHtmlToTheoryText } from '../src/utils/articleDiagramAssembler.ts';
import {
  applyTargetedEditPatch,
  MalformedAiJsonError,
  parseStructuredJsonObject,
  type TargetedEditPatch,
} from '../src/utils/targetedEditMerge.ts';
import {
  sharedAiKeyPool,
  type DetectedAiEngine,
  type SmartRetryAttemptTrace,
} from './aiKeyPool.ts';

export interface FiveGateLegacySource {
  bloggerPostId: string;
  title: string;
  url: string;
  published: string;
  updated?: string;
  labels: string[];
  contentHtml: string;
}

export type LegacyEditionOutputMode = 'new_post_from_archive' | 'update_legacy_post';

export interface FiveGateHandoffEvent {
  fromRole: ActiveEditorialRoleId;
  toRole: ActiveEditorialRoleId;
  status: EditorialHandoffStatus;
  summary: string;
  post: ErlanggaCmsPost;
  errorReason?: string;
  providerUsed?: string;
  revisionCycle?: number;
  maxRevisionCycles?: number;
  scoreBefore?: number;
  scoreAfter?: number;
  receiverNextTask?: string;
}

export interface FiveGatePipelineInput {
  id: string;
  bookNumber?: number;
  bookTitle?: string;
  nomorBab?: string;
  title: string;
  focus?: string;
  mapel?: string;
  diagramHint?: string;
  subBabOutline?: string[];
  labels?: string[];
  rawMaterial?: string;
  existingPost?: ErlanggaCmsPost;
  legacySource?: FiveGateLegacySource;
  outputMode?: LegacyEditionOutputMode;
  includeHeroSvg?: boolean;
  preferredProvider?: 'auto' | AiProviderId;
  allowCrossProviderFailover?: boolean;
  disabledSlots?: Set<string>;
  svgSystemInstruction: string;
  scopeSvgDefsIds: (svg: string) => string;
  catalogItem?: FaseFCatalogChapter;
  onHandoff?: (event: FiveGateHandoffEvent) => void;
  onLog?: (event: {
    stage:
      | 'materi_seo'
      | 'visual_svg'
      | 'qa_bank_soal'
      | 'qa_auditor'
      | 'fase_f_generator'
      | 'legacy_remaster';
    status: 'running' | 'failover' | 'success' | 'error';
    provider: AiProviderId;
    slotId: ApiKeySlotId | string;
    engine?: DetectedAiEngine;
    model?: string;
    message: string;
  }) => void;
}

export interface FiveGatePipelineOutput {
  post: ErlanggaCmsPost;
  fiveGateQc: FiveGateQcReport;
  legacySnapshot?: LegacyRemasterSnapshot;
  modelUsed: string;
  primaryEngine: DetectedAiEngine;
  primarySlotId: ApiKeySlotId;
  traces: SmartRetryAttemptTrace[];
}

export interface SharedBabWorkspaceSubBab {
  kodeSub: string;
  judulSub: string;
  wordCount: number;
  hasCli: boolean;
  hasTable: boolean;
  excerpt: string;
  infoTik: string;
  keyTerms: string[];
}

export interface SharedBabWorkspaceBrief {
  chapterId: string;
  nomorBab: string;
  judulBab: string;
  mapel: string;
  totalWordCount: number;
  subBabCount: number;
  caseStudy: string;
  triggerQuestion: string;
  subBabs: SharedBabWorkspaceSubBab[];
  technicalTerms: string[];
  cliSnippets: string[];
  visualDiagrams: Array<{
    placement: 'hero' | 'inline';
    targetSubKode?: string;
    judul: string;
    caption: string;
    hasValidSvg: boolean;
  }>;
  summaryPoints: string[];
}

export interface SurgicalSubBabDeficit {
  kodeSub: string;
  judulSub: string;
  wordCount: number;
  reasons: string[];
}

export interface SurgicalRevisionPlan {
  needsVisualSvg: boolean;
  needsBankSoal: boolean;
  needsMateriSeo: boolean;
  needsMetaOrIntro: boolean;
  deficientSubBabs: SurgicalSubBabDeficit[];
  targetDivisions: Array<'materi_seo' | 'visual_svg' | 'qa_bank_soal'>;
  notesByDivision: {
    materi_seo: string[];
    visual_svg: string[];
    qa_bank_soal: string[];
  };
}

export function buildNewPostIdFromLegacy(title: string, bloggerPostId: string): string {
  const slug = String(title || 'edisi-baru')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
  const hash = createHash('sha1')
    .update(`${bloggerPostId}:${title}`)
    .digest('hex')
    .slice(0, 8);
  return `new-edisi-${slug || 'artikel'}-${hash}`;
}

function extractCliSnippetsFromHtml(html: string): string[] {
  const matches = String(html || '').match(/<pre\b[^>]*>[\s\S]*?<\/pre>|<code\b[^>]*>[\s\S]*?<\/code>/gi) || [];
  return matches
    .map((m) =>
      m
        .replace(/<[^>]+>/g, ' ')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&')
        .replace(/\s+/g, ' ')
        .trim()
    )
    .filter((s) => s.length >= 6)
    .slice(0, 4);
}

export function buildSharedBabWorkspaceBrief(post: ErlanggaCmsPost): SharedBabWorkspaceBrief {
  const subBabs: SharedBabWorkspaceSubBab[] = (post.sub_bab || []).map((sub, idx) => {
    const plain = stripHtmlToTheoryText(sub.uraian_html || '');
    const wc = plain ? plain.split(/\s+/).filter(Boolean).length : 0;
    return {
      kodeSub: sub.kode_sub || String.fromCharCode(65 + idx),
      judulSub: sub.judul_sub || `Sub-Bab ${idx + 1}`,
      wordCount: wc,
      hasCli: /<pre\b[^>]*>[\s\S]*?<code\b|<code\b/i.test(sub.uraian_html || ''),
      hasTable: /<table\b[\s\S]*?<tr\b/i.test(sub.uraian_html || ''),
      excerpt: plain.slice(0, 520),
      infoTik: cleanPromptText(sub.info_tik, 220),
      keyTerms: (sub.arti_kata || []).map((a) => cleanPromptText(a.istilah, 50)).filter(Boolean),
    };
  });

  const termSet = new Set<string>();
  const cliSet = new Set<string>();
  for (const sub of post.sub_bab || []) {
    for (const ak of sub.arti_kata || []) {
      const t = cleanPromptText(ak.istilah, 60);
      if (t) termSet.add(t);
    }
    for (const snippet of extractCliSnippetsFromHtml(sub.uraian_html || '')) {
      cliSet.add(snippet.slice(0, 180));
    }
  }
  const combinedPlain = subBabs.map((s) => `${s.judulSub} ${s.excerpt}`).join(' ');
  const techTokens =
    combinedPlain.match(
      /\b(?:VLAN|OSPF|BGP|RIP|NAT|PAT|DHCP|DNS|HTTP|HTTPS|TCP|UDP|ICMP|SSH|FTP|VPN|IPsec|WireGuard|MikroTik|RouterOS|Cisco|Linux|Debian|Ubuntu|Apache|Nginx|Proxmox|Docker|Kubernetes|FTTH|OLT|ONT|ODP|ODC|SNMP|Syslog|RADIUS|Firewall|Mangle|Queue|Failover|Load\s*Balancing|IPv4|IPv6|Subnetting|CIDR|STP|RSTP|QoS|VoIP|SIP|Asterisk|RAID|Samba|Bind9|Postfix|Python|OOP|Class|Object|__init__|Enkapsulasi|Getter|Setter|Inheritance|Polimorfisme|Overriding|CSV|JSON|SQLite|sqlite3|CRUD|Pandas|Matplotlib|EDA|scikit-learn|Linear\s*Regression|Decision\s*Tree|Confusion\s*Matrix|train_test_split|Overfitting|NLP|Tokenization|Stopwords|LLM|Prompt\s*Engineering|Structured\s*Output|Environment\s*Variable|GitHub)\b/gi
    ) || [];
  for (const tok of techTokens) {
    termSet.add(tok.trim());
  }

  const visualDiagrams = (post.visual_assets || []).map((v) => ({
    placement: v.placement,
    targetSubKode: v.target_sub_kode,
    judul: cleanPromptText(v.judul, 140),
    caption: cleanPromptText(v.caption, 200),
    hasValidSvg:
      v.type === 'SVG' &&
      Boolean(v.svg_code) &&
      /<svg\b/i.test(v.svg_code || '') &&
      /<\/svg>/i.test(v.svg_code || '') &&
      /viewBox=/i.test(v.svg_code || ''),
  }));

  return {
    chapterId: post.id,
    nomorBab: post.meta?.nomor_bab || 'Bab 1',
    judulBab: post.meta?.judul_bab || 'Materi TJKT',
    mapel: post.meta?.mapel || 'TJKT SMK',
    totalWordCount: countPostWords(post),
    subBabCount: subBabs.length,
    caseStudy: cleanPromptText(post.pendahuluan?.teks_pengantar, 420),
    triggerQuestion: cleanPromptText(post.pendahuluan?.pertanyaan_pemantik, 220),
    subBabs,
    technicalTerms: Array.from(termSet).slice(0, 18),
    cliSnippets: Array.from(cliSet).slice(0, 6),
    visualDiagrams,
    summaryPoints: (post.rangkuman || []).map((r) => cleanPromptText(r, 180)).filter(Boolean).slice(0, 6),
  };
}

export function formatSharedBriefForVisualLab(brief: SharedBabWorkspaceBrief): string {
  const subLines = brief.subBabs
    .map(
      (s) =>
        `- Sub-Bab ${s.kodeSub}: ${s.judulSub} (${s.wordCount} kata${s.hasCli ? ', ada CLI' : ''}${s.hasTable ? ', ada Tabel' : ''}) -> ${s.excerpt.slice(0, 220)}`
    )
    .join('\n');
  return [
    `KONTEKS KERJA BERSAMA DARI DIVISI EDITOR MATERI & SEO (${brief.subBabCount} Sub-Bab · ${brief.totalWordCount} kata):`,
    `Judul Bab: ${brief.judulBab} | Mapel: ${brief.mapel}`,
    brief.caseStudy ? `Studi Kasus / Apersepsi: ${brief.caseStudy}` : '',
    `Struktur Sub-Bab Aktual:\n${subLines}`,
    brief.technicalTerms.length > 0
      ? `Istilah & Protokol Kunci di Naskah (WAJIB tercermin di label node/diagram): ${brief.technicalTerms.join(', ')}`
      : '',
    brief.cliSnippets.length > 0
      ? `Cuplikan Konfigurasi/CLI di Naskah: ${brief.cliSnippets.slice(0, 3).join(' | ')}`
      : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export function formatSharedBriefForBankSoal(brief: SharedBabWorkspaceBrief, extraNote = ''): string {
  const subLines = brief.subBabs
    .map(
      (s) =>
        `Sub-Bab ${s.kodeSub} (${s.judulSub}): ${s.excerpt}${s.infoTik ? ` [Info Teknis: ${s.infoTik}]` : ''}`
    )
    .join('\n\n');
  const diagramLines = brief.visualDiagrams
    .filter((d) => d.hasValidSvg || d.judul)
    .map((d) => `- [${d.placement.toUpperCase()}${d.targetSubKode ? ` ${d.targetSubKode}` : ''}] ${d.judul}: ${d.caption}`)
    .join('\n');
  return [
    `KONTEKS KERJA BERSAMA (MATERI + CLI + DIAGRAM SVG) UNTUK PENYUSUNAN 15 SOAL PG HOTS:`,
    `Mapel: ${brief.mapel} | Bab: ${brief.nomorBab} — ${brief.judulBab}`,
    brief.caseStudy ? `Studi Kasus Industri: ${brief.caseStudy}` : '',
    brief.triggerQuestion ? `Pertanyaan Pemantik: ${brief.triggerQuestion}` : '',
    `Uraian ${brief.subBabCount} Sub-Bab Aktual:\n${subLines}`,
    brief.cliSnippets.length > 0
      ? `Blok Perintah CLI Aktual di Naskah (gunakan untuk soal analisis/troubleshooting C3-C5):\n${brief.cliSnippets.map((c, i) => `${i + 1}. ${c}`).join('\n')}`
      : '',
    diagramLines
      ? `Diagram SVG yang Sudah Dibuat Divisi Visual & SVG Lab (selaraskan minimal 2 soal analisis topologi/alur dengan diagram ini):\n${diagramLines}`
      : '',
    brief.summaryPoints.length > 0 ? `Rangkuman Bab:\n- ${brief.summaryPoints.join('\n- ')}` : '',
    extraNote ? `Catatan Fokus Tambahan: ${extraNote}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');
}

export function buildSurgicalRevisionPlan(
  post: ErlanggaCmsPost,
  qc: FiveGateQcReport
): SurgicalRevisionPlan {
  const needsVisualSvg = !qc.hasValidSvg || qc.breakdown.validitasSvg < 20;
  const needsBankSoal =
    qc.mcCount < 15 ||
    qc.breakdown.kualitasSoal < 20 ||
    (post.ulangan_akhir?.esai?.length || 0) < 3;

  const deficientSubBabs: SurgicalSubBabDeficit[] = [];
  const subs = post.sub_bab || [];
  const minSubWords = subs.length >= 4 ? 320 : 420;

  subs.forEach((sub, idx) => {
    const plain = stripHtmlToTheoryText(sub.uraian_html || '');
    const wc = plain ? plain.split(/\s+/).filter(Boolean).length : 0;
    const reasons: string[] = [];
    if (wc < minSubWords) {
      reasons.push(`uraian singkat (${wc} kata, target minimal ${minSubWords} kata dengan penjelasan mengapa & bagaimana)`);
    }
    if (!sub.info_tik || sub.info_tik.trim().length < 28) {
      reasons.push('kotak Info Teknis terlalu pendek/kosong');
    }
    if (!sub.contoh_soal?.soal || sub.contoh_soal.soal.trim().length < 20 || !sub.contoh_soal?.penyelesaian) {
      reasons.push('Contoh Soal & Penyelesaian belum lengkap');
    }
    if (idx === subs.length - 1 && !qc.hasCliBlock) {
      reasons.push('tambahkan blok perintah CLI nyata dalam <pre><code>...</code></pre>');
    }
    if (idx === 0 && !qc.hasComparisonTable) {
      reasons.push('tambahkan tabel perbandingan teknis <table><thead><tr><th>...</th></tr></thead><tbody>...</tbody></table>');
    }
    if (reasons.length > 0) {
      deficientSubBabs.push({
        kodeSub: sub.kode_sub || String.fromCharCode(65 + idx),
        judulSub: sub.judul_sub || `Sub-Bab ${idx + 1}`,
        wordCount: wc,
        reasons,
      });
    }
  });

  const seoLen = String(post.meta?.seo_description || '').trim().length;
  const introLen = String(post.pendahuluan?.teks_pengantar || '').trim().length;
  const needsMetaOrIntro =
    seoLen < 90 ||
    seoLen > 165 ||
    introLen < 90 ||
    (post.rangkuman || []).length < 4;

  const needsMateriSeo =
    subs.length < 3 ||
    deficientSubBabs.length > 0 ||
    needsMetaOrIntro ||
    qc.wordCount < 1480 ||
    !qc.hasCliBlock ||
    !qc.hasComparisonTable ||
    qc.breakdown.akurasiTeknis < 25 ||
    qc.breakdown.pedagogiErlangga < 20 ||
    qc.breakdown.bahasaHtml < 15;

  const notesByDivision = {
    materi_seo: [] as string[],
    visual_svg: [] as string[],
    qa_bank_soal: [] as string[],
  };

  if (needsMateriSeo) {
    if (subs.length < 3) {
      notesByDivision.materi_seo.push(`Lengkapi struktur menjadi minimal 3–5 sub-bab terstruktur (saat ini ${subs.length}).`);
    }
    if (qc.wordCount < 1480) {
      notesByDivision.materi_seo.push(
        `Perdalam total kata dari ${qc.wordCount} kata menuju 1.550–2.400 kata hanya pada sub-bab yang masih dangkal.`
      );
    }
    if (!qc.hasCliBlock) {
      notesByDivision.materi_seo.push('Sisipkan blok konfigurasi CLI nyata di dalam <pre><code>...</code></pre>.');
    }
    if (!qc.hasComparisonTable) {
      notesByDivision.materi_seo.push('Tambahkan tabel perbandingan teknis <table> yang rapi.');
    }
    if (needsMetaOrIntro) {
      notesByDivision.materi_seo.push('Lengkapi SEO meta description (110–155 karakter), Apersepsi Studi Kasus, dan 4–5 poin Rangkuman.');
    }
    for (const def of deficientSubBabs.slice(0, 4)) {
      notesByDivision.materi_seo.push(`Sub-Bab ${def.kodeSub} (${def.judulSub}): ${def.reasons.join('; ')}.`);
    }
  }
  if (needsVisualSvg) {
    notesByDivision.visual_svg.push(
      'Perbaiki atau bangun ulang diagram <svg viewBox="0 0 800 420"> yang valid, selaras dengan sub-bab dan istilah teknis naskah.'
    );
  }
  if (needsBankSoal) {
    notesByDivision.qa_bank_soal.push(
      `Lengkapi Bank Soal menjadi tepat 15 PG HOTS (saat ini ${qc.mcCount}/15) + 5 Esai + 2 Praktik yang merujuk ke CLI dan diagram bab.`
    );
  }

  const targetDivisions: Array<'materi_seo' | 'visual_svg' | 'qa_bank_soal'> = [];
  if (needsMateriSeo) targetDivisions.push('materi_seo');
  if (needsVisualSvg) targetDivisions.push('visual_svg');
  if (needsBankSoal) targetDivisions.push('qa_bank_soal');

  return {
    needsVisualSvg,
    needsBankSoal,
    needsMateriSeo,
    needsMetaOrIntro,
    deficientSubBabs,
    targetDivisions,
    notesByDivision,
  };
}

function cleanPromptText(input: unknown, maxLen: number): string {
  return String(input ?? '')
    .replace(/\u0000/g, '')
    .trim()
    .slice(0, maxLen);
}

function cleanInlineHtml(html: string): string {
  return String(html || '')
    .replace(/<(script|style|iframe|object|embed|form|font)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s+style\s*=\s*(?:"[^"]*"|'[^']*')/gi, '')
    .replace(/<\/?(?:font|span)\b[^>]*>/gi, '')
    .trim();
}

export function buildQuizMaterialDigest(postData: ErlanggaCmsPost, extraNote = ''): string {
  const subBabSummaries = (postData.sub_bab || []).map((sub) => ({
    kode_sub: sub.kode_sub,
    judul_sub: sub.judul_sub,
    ringkasan: stripHtmlToTheoryText(sub.uraian_html).slice(0, 1400),
    info_tik: sub.info_tik,
  }));
  return JSON.stringify({
    meta: {
      nomor_bab: postData.meta?.nomor_bab,
      judul_bab: postData.meta?.judul_bab,
      mapel: postData.meta?.mapel,
      kd_pengetahuan: postData.meta?.kd_pengetahuan,
      kd_keterampilan: postData.meta?.kd_keterampilan,
    },
    pendahuluan: postData.pendahuluan?.teks_pengantar,
    sub_bab: subBabSummaries,
    rangkuman: postData.rangkuman || [],
    catatan_tambahan: extraNote,
  });
}

function mergeFinalAuditAndQc(params: {
  post: ErlanggaCmsPost;
  fiveGateQc: FiveGateQcReport;
  legacySnapshot?: LegacyRemasterSnapshot;
}): ErlanggaCmsPost {
  const baseReport = buildProBloggerAuditReport(params.post);
  const nextReport = {
    ...baseReport,
    publicationScore: params.fiveGateQc.totalScore,
    fiveGateQc: params.fiveGateQc,
    ...(params.legacySnapshot ? { legacySnapshot: params.legacySnapshot } : {}),
  };
  return {
    ...params.post,
    last_audit_score: params.fiveGateQc.totalScore,
    last_audit_report: nextReport,
    catatan_audit_ai: [
      ...baseReport.groupedIssues.visualsAndMedia,
      ...baseReport.groupedIssues.contentAndSeo,
      ...baseReport.groupedIssues.curriculumAndQuiz,
    ].slice(0, 20),
  };
}

export async function runFiveGateErlanggaPipeline(
  input: FiveGatePipelineInput
): Promise<FiveGatePipelineOutput> {
  const {
    id: chapterId,
    bookNumber = 1,
    bookTitle = 'TJKT Fase F',
    nomorBab = 'Bab 1',
    title,
    focus = '',
    mapel = 'TJKT Fase F (SMK)',
    diagramHint = '',
    subBabOutline = [],
    labels = ['TJKT', 'Kurikulum Merdeka', 'Fase F'],
    rawMaterial = '',
    existingPost,
    legacySource,
    outputMode = 'update_legacy_post',
    includeHeroSvg = true,
    preferredProvider = 'auto',
    allowCrossProviderFailover = true,
    disabledSlots = new Set<string>(),
    svgSystemInstruction,
    scopeSvgDefsIds,
    catalogItem,
    onHandoff,
    onLog,
  } = input;

  const isNewPostFromArchive = Boolean(legacySource) && outputMode === 'new_post_from_archive';
  const resolvedChapterId = isNewPostFromArchive
    ? chapterId.startsWith('new-edisi-')
      ? chapterId
      : buildNewPostIdFromLegacy(title, legacySource!.bloggerPostId)
    : chapterId;

  const chapterTag = isNewPostFromArchive
    ? `[Edisi Baru dari Arsip: ${title.slice(0, 30)}]`
    : legacySource
    ? `[Legacy Remaster: ${title.slice(0, 32)}]`
    : `[Buku ${bookNumber} - ${nomorBab}]`;
  const allTraces: SmartRetryAttemptTrace[] = [];

  const emitStage = (
    stage: NonNullable<Parameters<NonNullable<FiveGatePipelineInput['onLog']>>[0]['stage']>,
    status: 'running' | 'failover' | 'success' | 'error',
    provider: AiProviderId,
    slotId: ApiKeySlotId | string,
    message: string,
    extra?: { engine?: DetectedAiEngine; model?: string }
  ) => {
    if (onLog) {
      onLog({ stage, status, provider, slotId, message, ...extra });
    }
  };

  // Compute legacy baseline snapshot if remastering or producing a new edition from an old Blogger post
  let legacySnapshot: LegacyRemasterSnapshot | undefined;
  if (legacySource) {
    const rawAudit = auditRawBloggerPostHtml({
      id: legacySource.bloggerPostId,
      title: legacySource.title,
      url: legacySource.url,
      labels: legacySource.labels,
      contentHtml: legacySource.contentHtml,
    });
    const plainLegacy = stripHtmlToTheoryText(legacySource.contentHtml);
    legacySnapshot = {
      bloggerPostId: legacySource.bloggerPostId,
      originalTitle: legacySource.title,
      originalUrl: legacySource.url,
      originalPublished: legacySource.published,
      originalLabels: [...legacySource.labels],
      originalWordCount: plainLegacy ? plainLegacy.split(/\s+/).filter(Boolean).length : 0,
      originalScore: rawAudit.publicationScore,
      originalContentHtml: legacySource.contentHtml,
      remasteredAt: new Date().toISOString(),
      remasteredScore: rawAudit.publicationScore,
      editionMode: outputMode,
    };
  }

  // GATE 1: Validasi Bahan & Silabus (flexible 3 to 5 structured sub-babs)
  let rawSubOutline = subBabOutline.slice(0, 5).filter(Boolean);
  if (rawSubOutline.length < 3) {
    if (existingPost?.sub_bab?.length && existingPost.sub_bab.length >= 3) {
      rawSubOutline = existingPost.sub_bab.slice(0, 5).map((s) => s.judul_sub);
    } else {
      rawSubOutline = [
        `Konsep Fundamental & Standar Industri ${title}`,
        `Arsitektur, Topologi & Cara Kerja ${title}`,
        `Implementasi, Konfigurasi CLI & Praktik ${title}`,
        `Troubleshooting, Optimasi & Keamanan ${title}`,
      ];
    }
  }
  const targetSubLetters = rawSubOutline.map((_, idx) => String.fromCharCode(65 + idx));
  const preservedLabels = legacySource?.labels?.length
    ? legacySource.labels
    : existingPost?.meta?.labels?.length
    ? existingPost.meta.labels
    : labels;
  const defaultLabels = Array.from(new Set(preservedLabels.map((l) => l.trim()).filter(Boolean))).slice(0, 10);

  emitStage(
    legacySource ? 'legacy_remaster' : 'fase_f_generator',
    'running',
    'gemini',
    'GATE_1',
    `${chapterTag} Gerbang 1 (Validasi Bahan & Silabus): ${rawSubOutline.length} sub-bab (${targetSubLetters.join(', ')}) siap diproses.`
  );

  // GATE 2: Divisi Editor Materi & SEO (1.500–2.500 kata bergaya Buku Teks Erlangga)
  let workingPost: ErlanggaCmsPost;
  let writerEngine: DetectedAiEngine = 'gemini';
  let writerSlotId: ApiKeySlotId = 'GEMINI_KEY_1';
  let primaryModelUsed = 'gemini';

  const existingSubHtml = (existingPost?.sub_bab || []).map((s) => s.uraian_html || '').join('\n');
  const existingHasCli = /<pre\b[^>]*>[\s\S]*?<code\b|<code\b/i.test(existingSubHtml);
  const existingHasTable = /<table\b[\s\S]*?<tr\b/i.test(existingSubHtml);
  const shouldUseExistingDraft =
    Boolean(existingPost) &&
    !legacySource &&
    (existingPost?.sub_bab?.length || 0) >= 3 &&
    countPostWords(existingPost!) >= 1450 &&
    existingHasCli &&
    existingHasTable;

  if (shouldUseExistingDraft && existingPost) {
    workingPost = structuredClone(existingPost);
    writerSlotId = (existingPost.last_audit_report?.fiveGateQc?.writerSlotId as ApiKeySlotId) || 'EXISTING_DRAFT';
    writerEngine = (existingPost.last_audit_report?.fiveGateQc?.writerEngine as DetectedAiEngine) || 'gemini';
    emitStage(
      'materi_seo',
      'success',
      'gemini',
      writerSlotId,
      `${chapterTag} Gerbang 2 menggunakan naskah mendalam yang ada (${countPostWords(workingPost)} kata · ${workingPost.sub_bab.length} sub-bab) untuk diverifikasi QC 5 Gerbang.`
    );
  } else {
    const subOutlineText = rawSubOutline
      .map((s, idx) => `- Sub-Bab ${String.fromCharCode(65 + idx)}: ${s}`)
      .join('\n');
    const sourceContextBlock = isNewPostFromArchive && legacySource
      ? `REFERENSI ARSIP LAMA BLOGGER (BUAT SEBAGAI POSTINGAN EDISI BARU STANDAR BUKU TEKS ERLANGGA TJKT TANPA MENGUBAH POSTINGAN LAMA — kembangkan topik ini secara segar, mendalam, 3–5 sub-bab, CLI terbaru, tabel perbandingan, dan studi kasus industri):\nJudul Arsip Lama: ${legacySource.title}\nTahun/Tanggal Asli: ${legacySource.published}\nURL Arsip Lama (tetap utuh, tidak ditimpa): ${legacySource.url}\nRingkasan Isi Lama:\n${stripHtmlToTheoryText(legacySource.contentHtml).slice(0, 11000)}`
      : legacySource
      ? `NASKAH LAMA BLOGGER (WAJIB DIMODERNISASI KE STANDAR BUKU PRO TANPA KEHILANGAN INTI MATERI):\n${stripHtmlToTheoryText(legacySource.contentHtml).slice(0, 11000)}`
      : rawMaterial
      ? `BAHAN MENTAH / CATATAN PENGGUNA:\n${rawMaterial.slice(0, 11000)}`
      : existingPost
      ? `DRAF AWAL YANG PERLU DIPERDALAM MENJADI 1.500–2.500 KATA:\n${existingPost.sub_bab
          .map((s) => `${s.kode_sub}. ${s.judul_sub}: ${stripHtmlToTheoryText(s.uraian_html).slice(0, 1200)}`)
          .join('\n')}`
      : '';

    const corePromptText = [
      'Susun naskah lengkap berstandar BUKU TEKS KEJURUAN PENERBIT ERLANGGA (panjang total 1.500–2.500 kata) untuk blog simonmurd.com.',
      `Buku / Kelompok: ${bookTitle} (${nomorBab})`,
      `Judul Bab: ${title}`,
      `Mata Pelajaran: ${mapel}`,
      focus ? `Fokus Kompetensi Utama / CP-TP: ${focus}` : '',
      `Kerangka Sub-Bab (${rawSubOutline.length} sub-bab, rentang fleksibel 3–5 sub-bab sesuai kedalaman topik: ${targetSubLetters.join(', ')}):\n${subOutlineText}`,
      `Label Blogger yang Dipertahankan: ${defaultLabels.join(', ')}`,
      sourceContextBlock,
    ]
      .filter(Boolean)
      .join('\n\n');

    const isKkaUmumTopic =
      bookNumber === 8 ||
      /\bkka\s+(?:fase\s*f\s*[-–·]?\s*)?(?:versi\s+)?umum\b|sma\/ma\/smk\/mak/i.test(
        `${bookTitle} ${mapel}`
      );
    const isKkaPythonTopic =
      bookNumber === 6 ||
      isKkaUmumTopic ||
      /\bkka\b|koding\s+dan\s+kecerdasan\s+artifisial|\bpython\b|\bsqlite3?\b|\bscikit-learn\b|\bpandas\b|\bmatplotlib\b|\bnlp\b|decision\s+tree|linear\s+regression|confusion\s+matrix|enkapsulasi|polimorfisme/i.test(
        `${bookTitle} ${mapel} ${title} ${focus}`
      );
    const isDasarTjktFaseETopic =
      bookNumber === 7 ||
      /\bfase\s*e\b|dasar[\s-]+dasar\s+tjkt|kelas\s*x\b/i.test(`${bookTitle} ${mapel}`);

    const codeSnippetGuidance = isKkaUmumTopic
      ? 'minimal 2 blok kode Python/SQL/IoT/AI (mis. OOP Python, encoding data/SQLite, pipeline scikit-learn/NLP/LLM API) yang rapi, dapat dijalankan untuk siswa SMA/MA/SMK/MAK umum, bebas API key hardcoded (wajib pakai os.getenv / placeholder untuk kredensial), dan diberi komentar baris singkat dalam <pre><code>...</code></pre>'
      : isKkaPythonTopic
      ? 'minimal 2 blok kode Python/SQL/CLI yang rapi, dapat dijalankan, bebas API key hardcoded (wajib pakai os.getenv / placeholder untuk kredensial), dan diberi komentar baris singkat dalam <pre><code>...</code></pre>'
      : isDasarTjktFaseETopic
      ? 'minimal 1 blok perintah diagnostik/konfigurasi CLI jaringan dasar (mis. ipconfig/ip addr, ping, tracert, nslookup, iperf3, checklist/template BoQ/SOP K3LH terstruktur) dalam <pre><code>...</code></pre> yang mudah dipahami siswa SMK Kelas X (Fase E)'
      : 'minimal 1 blok perintah CLI akurat MikroTik/Linux/Cisco dalam <pre><code>...</code></pre>';

    const perSubTarget = Math.max(360, Math.round(1750 / rawSubOutline.length));
    const coreSystemInstruction =
      `Anda adalah Penulis Senior Buku Teks Penerbit Erlangga & Pengajar ${
        isKkaUmumTopic
          ? 'Koding dan Kecerdasan Artifisial (KKA) Fase F Umum untuk SMA/MA/SMK/MAK'
          : isKkaPythonTopic
          ? 'KKA (Koding dan Kecerdasan Artifisial) & TKJ'
          : isDasarTjktFaseETopic
          ? 'Dasar-Dasar TJKT SMK/MAK Kelas X (Fase E, Kurikulum Merdeka)'
          : 'TJKT'
      } (simonmurd.com). ` +
      'Kembalikan HANYA objek JSON valid (tanpa teks pengantar atau markdown di luar JSON) dengan struktur PERSIS:\n' +
      '{\n' +
      '  "meta": { "nomor_bab": string, "judul_bab": string, "mapel": string, "kd_pengetahuan": string, "kd_keterampilan": string, "labels": string[], "seo_description": string (130-158 karakter) },\n' +
      '  "pendahuluan": { "teks_pengantar": string (100-160 kata kotak Apersepsi / Studi Kasus Industri nyata), "pertanyaan_pemantik": string },\n' +
      '  "sub_bab": [\n' +
      '    {\n' +
      `      "kode_sub": "A".."E" (susun 3 hingga 5 sub-bab: ${targetSubLetters.join(', ')}),\n` +
      '      "judul_sub": string,\n' +
      `      "uraian_html": string (MINIMAL ${perSubTarget} kata per sub-bab, jelaskan MENGAPA dan BAGAIMANA cara kerjanya secara mendalam bukan sekadar definisi singkat; pecah ke <h3>, beberapa paragraf pendek <p> maksimal 3–4 kalimat agar nyaman dibaca, daftar <ul>/<ol>, minimal 1 tabel perbandingan <table>...</table> dan ${codeSnippetGuidance}; DILARANG inline style/script),\n` +
      '      "info_tik": string (kotak Info Teknis 40-75 kata),\n' +
      '      "arti_kata": [{ "istilah": string, "definisi": string }],\n' +
      '      "contoh_soal": { "soal": string, "penyelesaian": string },\n' +
      '      "zona_aktivitas": { "uji_pengetahuan": string[], "praktikum": string[] }\n' +
      '    }\n' +
      '  ],\n' +
      '  "rangkuman": string[] (TEPAT 4–5 poin rangkuman bab padat)\n' +
      '}\n' +
      'WAJIB: Total kata gabungan seluruh bab berada di rentang 1.500–2.500 kata, 3–5 sub-bab lengkap, minimal ada <table> dan <pre><code>, paragraf dipecah rapi (bukan tembok teks panjang), dan JSON valid 100%.';

    emitStage(
      'materi_seo',
      'running',
      preferredProvider === 'auto' ? 'gemini' : preferredProvider,
      'DIVISI_MATERI_SEO',
      `${chapterTag} Gerbang 2 (Divisi Editor Materi & SEO) menyusun naskah 1.500–2.500 kata (${rawSubOutline.length} sub-bab) standar Erlangga (4x auto-retry lintas provider)...`
    );

    const coreResult = await sharedAiKeyPool.executeWithSmartRetry<Record<string, unknown>>({
      preferredProvider,
      allowCrossProviderFailover,
      disabledSlots,
      maxAttempts: 4,
      systemPrompt: coreSystemInstruction,
      userPrompt: corePromptText,
      jsonMode: true,
      maxTokens: 8192,
      timeoutMs: 75000,
      parseAndValidate: (rawText) => {
        const parsed = parseStructuredJsonObject<Record<string, unknown>>(
          rawText,
          'Format JSON materi bab AI tidak valid atau terpotong.'
        );
        if (!Array.isArray(parsed.sub_bab) || parsed.sub_bab.length < 2) {
          throw new MalformedAiJsonError(
            'Output JSON belum memuat minimal 2 sub-bab terstruktur.',
            true
          );
        }
        return parsed;
      },
      onFailover: (trace) => {
        if (trace.outcome === 'failover') {
          emitStage('materi_seo', 'failover', trace.provider, trace.slotId, `${chapterTag} ${trace.message}`, {
            engine: trace.engine,
            model: trace.model,
          });
        }
      },
    });
    allTraces.push(...coreResult.traces);
    writerEngine = coreResult.engine;
    writerSlotId = coreResult.slotId;
    primaryModelUsed = `${coreResult.engine}:${coreResult.model}`;

    const generatedRaw = coreResult.data;
    const rawMeta =
      generatedRaw.meta && typeof generatedRaw.meta === 'object'
        ? (generatedRaw.meta as Record<string, unknown>)
        : {};
    const mergedLabels = legacySource
      ? [...defaultLabels]
      : Array.from(
          new Set([
            ...defaultLabels,
            ...(Array.isArray(rawMeta.labels) ? rawMeta.labels.map(String) : []),
          ])
        )
          .map((l) => l.trim())
          .filter(Boolean)
          .slice(0, 10);

    workingPost = {
      id: resolvedChapterId,
      blogger_post_id: isNewPostFromArchive
        ? ''
        : legacySource?.bloggerPostId || existingPost?.blogger_post_id || '',
      blogger_url: isNewPostFromArchive
        ? ''
        : legacySource?.url || existingPost?.blogger_url || '',
      status: isNewPostFromArchive
        ? 'draft'
        : legacySource
        ? 'needs_sync'
        : existingPost?.status || 'draft',
      updated_at: new Date().toISOString(),
      meta: {
        nomor_bab: isNewPostFromArchive
          ? 'Edisi Baru'
          : legacySource
          ? 'Artikel Pro'
          : cleanPromptText(rawMeta.nomor_bab, 40) || nomorBab,
        judul_bab: isNewPostFromArchive
          ? cleanPromptText(rawMeta.judul_bab, 160) || title
          : legacySource?.title || cleanPromptText(rawMeta.judul_bab, 160) || title,
        mapel,
        kd_pengetahuan:
          cleanPromptText(rawMeta.kd_pengetahuan, 350) ||
          `Memahami konsep, standar industri, dan arsitektur ${title}.`,
        kd_keterampilan:
          cleanPromptText(rawMeta.kd_keterampilan, 350) ||
          `Mengonfigurasi, menguji CLI, dan memecahkan masalah ${title} sesuai SOP industri.`,
        labels: mergedLabels,
        seo_description:
          cleanPromptText(rawMeta.seo_description, 220) ||
          `${title} (${mapel}): panduan teknis, CLI, diagram & uji kompetensi HOTS.`.slice(0, 160),
        ...(isNewPostFromArchive && legacySource
          ? {
              edition_mode: 'new_from_legacy' as const,
              legacy_source_title: legacySource.title,
              legacy_source_url: legacySource.url,
              legacy_source_published: legacySource.published,
              legacy_source_blogger_id: legacySource.bloggerPostId,
            }
          : legacySource?.published
          ? { legacy_published_at: legacySource.published }
          : existingPost?.meta?.legacy_published_at
          ? { legacy_published_at: existingPost.meta.legacy_published_at }
          : {}),
      },
      pendahuluan: {
        teks_pengantar:
          cleanPromptText(
            (generatedRaw.pendahuluan as Record<string, unknown> | undefined)?.teks_pengantar,
            2400
          ) ||
          `Studi kasus industri: pada ${title}, administrator jaringan harus merancang topologi andal sesuai standar kompetensi ${mapel}.`,
        pertanyaan_pemantik:
          cleanPromptText(
            (generatedRaw.pendahuluan as Record<string, unknown> | undefined)?.pertanyaan_pemantik,
            500
          ) || `Bagaimana langkah diagnostik terbaik saat implementasi ${title} mengalami gangguan di jaringan produksi?`,
      },
      sub_bab: Array.isArray(generatedRaw.sub_bab)
        ? generatedRaw.sub_bab.map((s: unknown, idx: number) => {
            const sub = (s && typeof s === 'object' ? s : {}) as Record<string, unknown>;
            const cs = (sub.contoh_soal && typeof sub.contoh_soal === 'object'
              ? sub.contoh_soal
              : {}) as Record<string, unknown>;
            const za = (sub.zona_aktivitas && typeof sub.zona_aktivitas === 'object'
              ? sub.zona_aktivitas
              : {}) as Record<string, unknown>;
            return {
              kode_sub: cleanPromptText(sub.kode_sub, 10) || String.fromCharCode(65 + idx),
              judul_sub:
                cleanPromptText(sub.judul_sub, 180) || rawSubOutline[idx] || `Sub-Bab ${idx + 1}`,
              uraian_html:
                cleanInlineHtml(String(sub.uraian_html || '')) ||
                `<p>Pembahasan teknis ${rawSubOutline[idx] || title}.</p>`,
              info_tik: cleanPromptText(sub.info_tik, 700),
              arti_kata: Array.isArray(sub.arti_kata)
                ? sub.arti_kata
                    .map((ak: unknown) => {
                      const obj = (ak && typeof ak === 'object' ? ak : {}) as Record<string, unknown>;
                      return {
                        istilah: cleanPromptText(obj.istilah, 80),
                        definisi: cleanPromptText(obj.definisi, 280),
                      };
                    })
                    .filter((ak) => ak.istilah && ak.definisi)
                : [],
              contoh_soal: {
                soal: cleanPromptText(cs.soal, 700),
                penyelesaian: cleanPromptText(cs.penyelesaian, 1200),
              },
              zona_aktivitas: {
                uji_pengetahuan: Array.isArray(za.uji_pengetahuan)
                  ? za.uji_pengetahuan.map((x) => cleanPromptText(x, 300)).filter(Boolean)
                  : [],
                praktikum: Array.isArray(za.praktikum)
                  ? za.praktikum.map((x) => cleanPromptText(x, 300)).filter(Boolean)
                  : [],
                eksperimen: Array.isArray(za.eksperimen)
                  ? za.eksperimen.map((x) => cleanPromptText(x, 300)).filter(Boolean)
                  : [],
              },
            };
          })
        : [],
      rangkuman: Array.isArray(generatedRaw.rangkuman)
        ? generatedRaw.rangkuman.map((r: unknown) => cleanPromptText(r, 320)).filter(Boolean)
        : [],
      ulangan_akhir: { pilihan_ganda: [], esai: [], praktik: '', praktik_detail: [] },
      visual_assets: [],
      catatan_audit_ai: [],
    };

    emitStage(
      'materi_seo',
      'success',
      coreResult.provider,
      coreResult.slotId,
      `${chapterTag} Gerbang 2 selesai (${countPostWords(workingPost)} kata · ${workingPost.sub_bab.length} sub-bab) via ${coreResult.engine.toUpperCase()} (${coreResult.slotId}).`,
      { engine: coreResult.engine, model: coreResult.model }
    );
  }

  // Helper to run Gate 3 (SVG Lab) — reads Shared Bab Workspace written by Divisi Editor Materi & SEO
  const ensureGate3Svg = async (postTarget: ErlanggaCmsPost, forceRegen = false): Promise<ErlanggaCmsPost> => {
    const existingValidSvg = postTarget.visual_assets.some(
      (v) => v.type === 'SVG' && v.svg_code && /<svg\b/i.test(v.svg_code) && /<\/svg>/i.test(v.svg_code) && /viewBox=/i.test(v.svg_code)
    );
    if (!includeHeroSvg || (existingValidSvg && !forceRegen)) {
      return postTarget;
    }

    const sharedBrief = buildSharedBabWorkspaceBrief(postTarget);
    const visualContextBlock = formatSharedBriefForVisualLab(sharedBrief);

    emitStage(
      'visual_svg',
      'running',
      'gemini',
      'DIVISI_VISUAL_SVG',
      `${chapterTag} Gerbang 3 (Divisi Visual & SVG Lab) membaca ${sharedBrief.subBabCount} sub-bab & ${sharedBrief.technicalTerms.length} istilah teknis naskah untuk merakit diagram <svg>...`
    );

    try {
      const svgPrompt = [
        visualContextBlock,
        diagramHint ? `Arahan Fokus Visual Tambahan: ${diagramHint}` : '',
        'Buat diagram konseptual/topologi teknis yang BENAR-BENAR MENCERMINKAN struktur sub-bab dan istilah teknis di atas dalam format JSON valid: { "caption": string, "svgCode": string }. Wajib memiliki viewBox="0 0 800 420", tag penutup </svg>, teks terbaca rapi dalam kotak tanpa bertumpuk garis.',
      ]
        .filter(Boolean)
        .join('\n\n');

      const svgRes = await sharedAiKeyPool.executeWithSmartRetry<{
        caption: string;
        svg: string;
      }>({
        preferredProvider: 'auto',
        allowCrossProviderFailover,
        disabledSlots,
        maxAttempts: 4,
        systemPrompt: `${svgSystemInstruction}\n\nKembalikan HANYA objek JSON valid: { "caption": string, "svgCode": string }.`,
        userPrompt: svgPrompt,
        jsonMode: true,
        maxTokens: 4500,
        timeoutMs: 55000,
        parseAndValidate: (rawText) => {
          let parsedSvg: { caption?: string; svgCode?: string } = {};
          try {
            parsedSvg = parseStructuredJsonObject<{ caption?: string; svgCode?: string }>(
              rawText,
              'Format JSON SVG tidak valid.'
            );
          } catch {
            const rawSvgMatch = rawText.match(/<svg[\s\S]*<\/svg>/i);
            if (rawSvgMatch) {
              parsedSvg = {
                svgCode: rawSvgMatch[0],
                caption: `Diagram topologi & alur kerja ${postTarget.meta.judul_bab}`,
              };
            } else {
              throw new MalformedAiJsonError('Respons AI tidak mengandung elemen <svg> valid.', true);
            }
          }

          let candidateSvg = String(parsedSvg.svgCode || '').trim();
          if (/<svg\b/i.test(candidateSvg) && !/<\/svg>/i.test(candidateSvg)) {
            candidateSvg = `${candidateSvg}</svg>`;
          }
          const sanitized = sanitizeTheorySvg(candidateSvg);
          return {
            caption:
              cleanPromptText(parsedSvg.caption, 200) ||
              `Visualisasi arsitektur ${postTarget.meta.judul_bab}.`,
            svg: scopeSvgDefsIds(sanitized.svg),
          };
        },
        onFailover: (trace) => {
          if (trace.outcome === 'failover') {
            emitStage('visual_svg', 'failover', trace.provider, trace.slotId, `${chapterTag} [SVG] ${trace.message}`, {
              engine: trace.engine,
              model: trace.model,
            });
          }
        },
      });
      allTraces.push(...svgRes.traces);

      emitStage(
        'visual_svg',
        'success',
        svgRes.provider,
        svgRes.slotId,
        `${chapterTag} Gerbang 3 lolos: Diagram <svg> Hero selaras naskah tervalidasi via ${svgRes.engine.toUpperCase()} (${svgRes.slotId}).`,
        { engine: svgRes.engine, model: svgRes.model }
      );

      const newHero = {
        id: `vis-${resolvedChapterId}-hero`,
        placement: 'hero' as const,
        target_sub_kode: 'hero',
        type: 'SVG' as const,
        judul: `Diagram Konsep ${postTarget.meta.judul_bab}`,
        caption: svgRes.data.caption,
        svg_code: svgRes.data.svg,
        token_cost: 0,
        consistency_note: `Diagram SVG hero selaras ${sharedBrief.subBabCount} sub-bab oleh Divisi Visual (${svgRes.engine.toUpperCase()} · ${svgRes.slotId}).`,
      };
      return {
        ...postTarget,
        visual_assets: [newHero, ...postTarget.visual_assets.filter((v) => v.placement !== 'hero')],
      };
    } catch (svgErr) {
      const fallbackRaw = catalogItem
        ? buildCatalogBlueprintSvg(catalogItem)
        : buildContextualNetworkSvgFallback({
            title: postTarget.meta.judul_bab,
            subtitle: focus || postTarget.pendahuluan.teks_pengantar,
            mapel: postTarget.meta.mapel,
            kodeSub: 'HERO',
            focus: sharedBrief.technicalTerms.slice(0, 6).join(', ') || focus,
          });
      const safeFallback = sanitizeTheorySvg(fallbackRaw);
      emitStage(
        'visual_svg',
        'failover',
        'gemini',
        'BLUEPRINT_SVG',
        `${chapterTag} Gerbang 3 memakai diagram SVG kontekstual 800×320 tervalidasi (${svgErr instanceof Error ? svgErr.message.slice(0, 60) : 'fallback'}).`
      );
      const fallbackHero = {
        id: `vis-${resolvedChapterId}-hero`,
        placement: 'hero' as const,
        target_sub_kode: 'hero',
        type: 'SVG' as const,
        judul: `Peta Konsep ${postTarget.meta.judul_bab}`,
        caption: `Diagram alur kompetensi ${postTarget.meta.judul_bab}.`,
        svg_code: scopeSvgDefsIds(safeFallback.svg),
        token_cost: 0,
        consistency_note: `Blueprint SVG tervalidasi (${postTarget.meta.nomor_bab}).`,
      };
      return {
        ...postTarget,
        visual_assets: [fallbackHero, ...postTarget.visual_assets.filter((v) => v.placement !== 'hero')],
      };
    }
  };

  // Helper to run Gate 4 (15 Soal Uji Kompetensi HOTS: 5 C1-C2, 6 C3-C4, 4 C5)
  const ensureGate4Quiz = async (postTarget: ErlanggaCmsPost, forceRegen = false): Promise<ErlanggaCmsPost> => {
    const existingPgCount = postTarget.ulangan_akhir?.pilihan_ganda?.length || 0;
    const existingEsaiCount = postTarget.ulangan_akhir?.esai?.length || 0;
    if (existingPgCount >= 15 && existingEsaiCount >= 3 && !forceRegen) {
      return postTarget;
    }

    emitStage(
      'qa_bank_soal',
      'running',
      'openai',
      'DIVISI_BANK_SOAL',
      `${chapterTag} Gerbang 4 (Divisi Bank Soal) menyusun 15 Pilihan Ganda (5 C1–C2, 6 C3–C4, 4 C5 HOTS) + 5 Esai + 2 Praktik...`
    );

    const sharedBrief = buildSharedBabWorkspaceBrief(postTarget);
    const materialDigest = formatSharedBriefForBankSoal(sharedBrief, focus);
    const quizRes = await sharedAiKeyPool.executeWithSmartRetry<
      ReturnType<typeof normalizeGeneratedBankSoal>
    >({
      preferredProvider: 'auto',
      allowCrossProviderFailover,
      disabledSlots,
      maxAttempts: 4,
      systemPrompt:
        'Anda adalah Penyusun Asesmen SMK TJKT Standar Buku Erlangga (simonmurd.com). Kembalikan HANYA JSON valid dengan struktur WAJIB:\n' +
        '{\n' +
        '  "ringkasan_cakupan": string,\n' +
        '  "pilihan_ganda": [TEPAT 15 item (nomor 1..5 pemahaman C1-C2, nomor 6..11 analisis/troubleshooting C3-C4 termasuk blok CLI & diagram SVG bab, nomor 12..15 studi kasus HOTS C5): { "nomor": 1..15, "pertanyaan": string, "opsi": [5 string jawaban bersih tanpa "a. "], "kunci": "a"|"b"|"c"|"d"|"e", "pembahasan": string }],\n' +
        '  "esai": [TEPAT 5 item: { "nomor": 1..5, "pertanyaan": string, "kunci_jawaban": string, "rubrik_penilaian": string }],\n' +
        '  "praktik_detail": [TEPAT 2 item: { "nomor": 1..2, "judul": string, "instruksi": string, "panduan_kerja": string, "rubrik_penilaian": string }]\n' +
        '}',
      userPrompt:
        `Susun Bank Soal lengkap TEPAT 15 Pilihan Ganda (5 C1-C2 + 6 C3-C4 + 4 C5 HOTS), 5 Esai, dan 2 Tugas Praktik dalam Bahasa Indonesia teknis yang BENAR-BENAR MERUJUK pada isi materi, perintah CLI, studi kasus, dan diagram SVG bab ini.\n\n` +
        `${materialDigest.slice(0, 15000)}`,
      jsonMode: true,
      maxTokens: 8192,
      timeoutMs: 75000,
      parseAndValidate: (rawText) => {
        const parsed = parseStructuredJsonObject<Record<string, unknown>>(
          rawText,
          'Format JSON 15 soal AI tidak valid.'
        );
        const normalized = normalizeGeneratedBankSoal(parsed, postTarget.meta.judul_bab);
        if (normalized.ulanganAkhir.pilihan_ganda.length < 5) {
          throw new MalformedAiJsonError(
            `Bank soal terlalu pendek (PG: ${normalized.ulanganAkhir.pilihan_ganda.length}/15).`,
            true
          );
        }
        return normalized;
      },
      onFailover: (trace) => {
        if (trace.outcome === 'failover') {
          emitStage('qa_bank_soal', 'failover', trace.provider, trace.slotId, `${chapterTag} [Bank Soal] ${trace.message}`, {
            engine: trace.engine,
            model: trace.model,
          });
        }
      },
    });
    allTraces.push(...quizRes.traces);

    // If model returned 5–14 MCQs instead of 15, extend via targeted top-up calls and ensure full 15 HOTS MCQs
    let pgList = mergeBankSoalMcqBatches(quizRes.data.ulanganAkhir.pilihan_ganda, [], 15);
    if (pgList.length < 15) {
      try {
        const needed = 15 - pgList.length;
        const topUpRes = await sharedAiKeyPool.executeWithSmartRetry<{
          pilihan_ganda: Array<{
            nomor?: number;
            pertanyaan?: string;
            opsi?: string[];
            kunci?: string;
            pembahasan?: string;
          }>;
        }>({
          preferredProvider: 'auto',
          allowCrossProviderFailover,
          disabledSlots,
          maxAttempts: 2,
          jsonMode: true,
          maxTokens: 4500,
          timeoutMs: 45000,
          systemPrompt:
            'Tambahkan soal Pilihan Ganda HOTS (C4/C5) dalam JSON valid: { "pilihan_ganda": [{ "nomor": number, "pertanyaan": string, "opsi": [5 string], "kunci": "a"|"b"|"c"|"d"|"e", "pembahasan": string }] }.',
          userPrompt: `Buatkan ${needed} soal Pilihan Ganda HOTS C5 tambahan (berbeda dari ${pgList.length} soal sebelumnya) untuk materi "${postTarget.meta.judul_bab}". Konteks: ${materialDigest.slice(0, 6000)}`,
          parseAndValidate: (txt) => {
            const p = parseStructuredJsonObject<{ pilihan_ganda?: unknown[] }>(txt, 'JSON top-up soal tidak valid.');
            if (!Array.isArray(p.pilihan_ganda) || p.pilihan_ganda.length === 0) {
              throw new MalformedAiJsonError('Top-up soal kosong.', true);
            }
            return p as {
              pilihan_ganda: Array<{
                nomor?: number;
                pertanyaan?: string;
                opsi?: string[];
                kunci?: string;
                pembahasan?: string;
              }>;
            };
          },
        });
        const extra = normalizeGeneratedBankSoal(
          { pilihan_ganda: topUpRes.data.pilihan_ganda },
          postTarget.meta.judul_bab
        ).ulanganAkhir.pilihan_ganda;
        pgList = mergeBankSoalMcqBatches(pgList, extra, 15);
      } catch {
        // Complete any remaining items deterministically from chapter context below
      }
    }

    const updatedUlangan = ensureFifteenBankSoalQuestions(
      {
        ...quizRes.data.ulanganAkhir,
        pilihan_ganda: pgList,
      },
      postTarget
    );

    emitStage(
      'qa_bank_soal',
      'success',
      quizRes.provider,
      quizRes.slotId,
      `${chapterTag} Gerbang 4 selesai (${updatedUlangan.pilihan_ganda.length} PG + ${updatedUlangan.esai.length} Esai) via ${quizRes.engine.toUpperCase()} (${quizRes.slotId}).`,
      { engine: quizRes.engine, model: quizRes.model }
    );

    return {
      ...postTarget,
      ulangan_akhir: updatedUlangan,
    };
  };

  // Organic sequential handoff using Shared Bab Workspace:
  // Editor Materi & SEO -> Visual & SVG Lab -> Bank Soal -> AI QA Auditor
  onHandoff?.({
    fromRole: 'materi_seo',
    toRole: 'visual_svg',
    status: 'selesai',
    summary: `Naskah ${workingPost.sub_bab.length} sub-bab (${countPostWords(workingPost)} kata) selesai disusun; diteruskan ke Visual & SVG Lab bersama daftar istilah teknis & CLI.`,
    post: workingPost,
    providerUsed: `${writerEngine.toUpperCase()} (${writerSlotId})`,
    receiverNextTask: `Rakit diagram <svg> sesuai ${workingPost.sub_bab.length} sub-bab & istilah teknis`,
  });

  workingPost = await ensureGate3Svg(workingPost);
  onHandoff?.({
    fromRole: 'visual_svg',
    toRole: 'qa_bank_soal',
    status: 'selesai',
    summary: `Diagram <svg> selesai diselaraskan dengan naskah (${workingPost.visual_assets.length} aset visual); diteruskan ke Divisi Bank Soal bersama konteks teks, CLI & diagram.`,
    post: workingPost,
    receiverNextTask: 'Susun 15 PG HOTS, 5 Esai & 2 Praktik merujuk materi, CLI & diagram SVG',
  });

  workingPost = await ensureGate4Quiz(workingPost);
  onHandoff?.({
    fromRole: 'qa_bank_soal',
    toRole: 'qa_auditor',
    status: 'selesai',
    summary: `Bank Soal menyelesaikan ${workingPost.ulangan_akhir.pilihan_ganda.length} PG HOTS, ${workingPost.ulangan_akhir.esai.length} Esai & 2 Praktik selaras materi dan diagram; diserahkan ke AI QA Auditor.`,
    post: workingPost,
    receiverNextTask: 'Sidang Redaksi Audit 5 Gerbang menuju 100/100',
  });

  // GATE 5: Sidang Redaksi (Cross-Model AI QA Auditor) + Auto-Revisi (maks. 2 siklus jika < 95)
  const runCrossModelGate5Audit = async (
    targetPost: ErlanggaCmsPost,
    revisionCyclesUsed: number
  ): Promise<FiveGateQcReport> => {
    const baseQc = evaluateFiveGateQc(targetPost, {
      revisionCyclesUsed,
      writerEngine,
      writerSlotId,
    });

    let auditorEngine: DetectedAiEngine | undefined;
    let auditorSlotId: ApiKeySlotId | undefined;
    let aiNotes: string[] = [];
    let aiBreakdown: Partial<FiveGateScoreBreakdown> | undefined;

    try {
      const summaryDigest = {
        judul: targetPost.meta.judul_bab,
        wordCount: baseQc.wordCount,
        hasCliBlock: baseQc.hasCliBlock,
        hasComparisonTable: baseQc.hasComparisonTable,
        hasValidSvg: baseQc.hasValidSvg,
        mcCount: baseQc.mcCount,
        pendahuluan: targetPost.pendahuluan.teks_pengantar.slice(0, 400),
        sub_babs: targetPost.sub_bab.map((s) => ({
          kode: s.kode_sub,
          judul: s.judul_sub,
          excerpt: stripHtmlToTheoryText(s.uraian_html).slice(0, 600),
        })),
        rangkumanCount: targetPost.rangkuman.length,
      };

      const auditRes = await sharedAiKeyPool.executeWithSmartRetry<{
        akurasiTeknis?: number;
        pedagogiErlangga?: number;
        validitasSvg?: number;
        bahasaHtml?: number;
        kualitasSoal?: number;
        notes?: string[];
      }>({
        preferredProvider: 'auto',
        allowCrossProviderFailover,
        disabledSlots,
        excludeEngines: new Set([writerEngine]),
        excludeSlotIds: new Set([writerSlotId]),
        maxAttempts: 3,
        jsonMode: true,
        maxTokens: 1500,
        timeoutMs: 35000,
        systemPrompt:
          'Anda adalah Ketua Sidang Redaksi (AI QA Auditor) Penerbit Erlangga. Berikan penilaian jujur JSON valid pada 5 aspek mutu buku ajar:\n' +
          '{ "akurasiTeknis": 0..25, "pedagogiErlangga": 0..20, "validitasSvg": 0..20, "bahasaHtml": 0..15, "kualitasSoal": 0..20, "notes": string[] }.\n' +
          'Jika wordCount < 1450, CLI tidak ada, tabel tidak ada, SVG tidak ada, atau soal PG < 15, WAJIB kurangi poin aspek terkait secara objektif.',
        userPrompt: `Audit kelayakan terbit (batas lulus 95/100) draf berikut:\n${JSON.stringify(summaryDigest)}`,
        parseAndValidate: (rawText) =>
          parseStructuredJsonObject<{
            akurasiTeknis?: number;
            pedagogiErlangga?: number;
            validitasSvg?: number;
            bahasaHtml?: number;
            kualitasSoal?: number;
            notes?: string[];
          }>(rawText, 'JSON audit Gate 5 tidak valid.'),
      });
      allTraces.push(...auditRes.traces);
      auditorEngine = auditRes.engine;
      auditorSlotId = auditRes.slotId;
      aiNotes = Array.isArray(auditRes.data.notes)
        ? auditRes.data.notes.map((n) => cleanPromptText(n, 220)).filter(Boolean)
        : [];

      // Blend deterministic floor verification with cross-model QA auditor so critical structural flaws cannot falsely pass >= 95
      const d = auditRes.data;
      const b = baseQc.breakdown;
      aiBreakdown = {
        akurasiTeknis: Math.min(b.akurasiTeknis, Number(d.akurasiTeknis ?? b.akurasiTeknis)),
        pedagogiErlangga: Math.min(b.pedagogiErlangga, Number(d.pedagogiErlangga ?? b.pedagogiErlangga)),
        validitasSvg: Math.min(b.validitasSvg, Number(d.validitasSvg ?? b.validitasSvg)),
        bahasaHtml: Math.min(b.bahasaHtml, Number(d.bahasaHtml ?? b.bahasaHtml)),
        kualitasSoal: Math.min(b.kualitasSoal, Number(d.kualitasSoal ?? b.kualitasSoal)),
      };
    } catch {
      // Fallback safely to deterministic 5-gate evaluator
    }

    return evaluateFiveGateQc(targetPost, {
      revisionCyclesUsed,
      writerEngine,
      writerSlotId,
      auditorEngine,
      auditorSlotId,
      editorialNotes: [...baseQc.editorialNotes, ...aiNotes],
      aiBreakdownOverride: aiBreakdown,
    });
  };

  let currentQc = await runCrossModelGate5Audit(workingPost, 0);
  emitStage(
    'qa_auditor',
    currentQc.passed ? 'success' : 'failover',
    currentQc.auditorEngine ? (currentQc.auditorEngine === 'gemini' ? 'gemini' : currentQc.auditorEngine === 'claude' ? 'claude' : 'openai') : 'openai',
    currentQc.auditorSlotId || 'QA_AUDITOR',
    `${chapterTag} Gerbang 5 Sidang Redaksi (Auditor ${String(currentQc.auditorEngine || 'deterministic').toUpperCase()}): Skor ${currentQc.totalScore}/100 (${currentQc.editorialStatus === 'LOLOS_TERBIT' ? 'Lolos Terbit' : 'Revisi Redaksi'}).`
  );

  // Automatic Surgical Revision Loop (max 3 cycles) when score < 100 — revises ONLY deficient divisions & sub-babs
  const maxSurgicalCycles = 3;
  for (let cycle = 1; cycle <= maxSurgicalCycles && currentQc.totalScore < 100; cycle++) {
    const surgicalPlan = buildSurgicalRevisionPlan(workingPost, currentQc);
    if (surgicalPlan.targetDivisions.length === 0) {
      break;
    }

    const divisionTargetLabel = surgicalPlan.targetDivisions.join(', ');
    emitStage(
      'qa_auditor',
      'running',
      'gemini',
      `REVISI_${cycle}`,
      `${chapterTag} Revisi Tepat Sasaran ${cycle}/${maxSurgicalCycles} (Skor ${currentQc.totalScore}/100 · Target divisi: ${divisionTargetLabel})...`
    );

    const firstDeficientRole = surgicalPlan.targetDivisions[0];
    const scoreBeforeCycle = currentQc.totalScore;
    onHandoff?.({
      fromRole: 'qa_auditor',
      toRole: firstDeficientRole,
      status: 'revisi',
      summary: `Audit menemukan skor ${scoreBeforeCycle}/100; mengirim catatan revisi spesifik hanya ke ${divisionTargetLabel} tanpa mengulang bagian yang sudah baik.`,
      post: workingPost,
      revisionCycle: cycle,
      maxRevisionCycles: maxSurgicalCycles,
      scoreBefore: scoreBeforeCycle,
      receiverNextTask: surgicalPlan.notesByDivision[firstDeficientRole]?.[0] || 'Perbaikan tepat sasaran',
    });

    // 1. Surgical fix for Visual & SVG Lab ONLY if SVG is deficient
    if (surgicalPlan.needsVisualSvg) {
      workingPost = await ensureGate3Svg(workingPost, true);
    }

    // 2. Surgical fix for Bank Soal ONLY if MCQs/Essays are deficient
    if (surgicalPlan.needsBankSoal) {
      workingPost = await ensureGate4Quiz(workingPost, false);
    }

    // 3. Surgical fix for Editor Materi & SEO ONLY on deficient sub-babs/meta (never overwrite strong sub-babs!)
    if (surgicalPlan.needsMateriSeo) {
      try {
        const currentTotalWords = countPostWords(workingPost);
        const needWords = Math.max(0, 1650 - currentTotalWords);
        const deficientCodeSet = new Set(surgicalPlan.deficientSubBabs.map((d) => d.kodeSub));
        const targetSubList =
          surgicalPlan.deficientSubBabs.length > 0
            ? workingPost.sub_bab.filter((s) => deficientCodeSet.has(s.kode_sub))
            : workingPost.sub_bab;
        const subSnapshot = targetSubList.map((s) => ({
          kode_sub: s.kode_sub,
          judul_sub: s.judul_sub,
          uraian_html: s.uraian_html.slice(0, 2600),
          info_tik: s.info_tik,
          contoh_soal: s.contoh_soal,
        }));

        const repairRes = await sharedAiKeyPool.executeWithSmartRetry<TargetedEditPatch>({
          preferredProvider: 'auto',
          allowCrossProviderFailover,
          disabledSlots,
          maxAttempts: 3,
          jsonMode: true,
          maxTokens: 7800,
          timeoutMs: 75000,
          systemPrompt:
            'Anda adalah Editor Kepala Penerbit Erlangga. Lakukan REVISI TEPAT SASARAN (surgical edit) HANYA pada bagian/sub-bab yang diminta tanpa mengubah sub-bab lain yang sudah bagus. Kembalikan JSON patch:\n' +
            `{ ${surgicalPlan.needsMetaOrIntro ? '"meta"?: { "seo_description": string }, "pendahuluan"?: { "teks_pengantar": string, "pertanyaan_pemantik": string }, "rangkuman"?: string[] (4-5 poin), ' : ''}"sub_bab_updates": [{ "kode_sub": "${targetSubList.map((s) => s.kode_sub).join('"|"')}", "uraian_html": string (420-650 kata per sub-bab memakai <h3>, paragraf pendek <p>, <ul>/<ol>, jelaskan MENGAPA dan BAGAIMANA secara mendalam, sertakan <table> perbandingan dan <pre><code> CLI jika diminta), "info_tik": string, "arti_kata"?: [{ "istilah": string, "definisi": string }], "contoh_soal": { "soal": string, "penyelesaian": string } }] }.`,
          userPrompt:
            `Revisi Tepat Sasaran Siklus ${cycle}/${maxSurgicalCycles} untuk "${workingPost.meta.judul_bab}" menuju 100/100:\n` +
            `- Jumlah kata saat ini: ${currentTotalWords} kata (perlu tambahan ~${needWords} kata pada sub-bab lemah)\n` +
            `- Catatan Khusus Divisi Materi & SEO:\n- ${surgicalPlan.notesByDivision.materi_seo.join('\n- ')}\n\n` +
            `HANYA sub-bab berikut yang perlu direvisi (${targetSubList.length}/${workingPost.sub_bab.length} sub-bab):\n${JSON.stringify(subSnapshot)}`,
          parseAndValidate: (rawText) =>
            parseStructuredJsonObject<TargetedEditPatch>(
              rawText,
              'JSON revisi tepat sasaran tidak valid.'
            ),
        });
        allTraces.push(...repairRes.traces);
        workingPost = applyTargetedEditPatch(workingPost, repairRes.data);
      } catch {
        // Continue to re-evaluate even if partial prose patch failed
      }
    }

    currentQc = await runCrossModelGate5Audit(workingPost, cycle);
    emitStage(
      'qa_auditor',
      currentQc.totalScore >= 95 ? 'success' : 'failover',
      'gemini',
      currentQc.auditorSlotId || `REVISI_${cycle}`,
      `${chapterTag} Hasil Revisi Tepat Sasaran ${cycle}/${maxSurgicalCycles}: Skor ${scoreBeforeCycle} → ${currentQc.totalScore}/100 (${currentQc.editorialStatus === 'LOLOS_TERBIT' ? 'Lolos Terbit' : 'Revisi Redaksi'}).`
    );

    if (currentQc.totalScore >= 100 || cycle === maxSurgicalCycles) {
      onHandoff?.({
        fromRole: 'qa_auditor',
        toRole: 'orchestrator',
        status: currentQc.totalScore >= 100 ? 'selesai' : currentQc.totalScore >= 95 ? 'selesai' : 'perlu_tinjauan',
        summary:
          currentQc.totalScore >= 100
            ? `Tuntas 100/100 setelah ${cycle} siklus revisi tepat sasaran; siap disimpan ke Firestore & diterbitkan.`
            : `Siklus revisi selesai (${scoreBeforeCycle} → ${currentQc.totalScore}/100). ${currentQc.editorialNotes[0] || ''}`.trim(),
        post: workingPost,
        revisionCycle: cycle,
        maxRevisionCycles: maxSurgicalCycles,
        scoreBefore: scoreBeforeCycle,
        scoreAfter: currentQc.totalScore,
      });
    }
  }

  if (currentQc.totalScore >= 100 && currentQc.revisionCyclesUsed === 0) {
    onHandoff?.({
      fromRole: 'qa_auditor',
      toRole: 'orchestrator',
      status: 'selesai',
      summary: `Lolos sempurna 100/100 pada Audit 5 Gerbang pertama tanpa perlu revisi ulang.`,
      post: workingPost,
      scoreAfter: currentQc.totalScore,
    });
  }

  if (legacySnapshot) {
    legacySnapshot.remasteredScore = currentQc.totalScore;
  }

  const finalPost = mergeFinalAuditAndQc({
    post: workingPost,
    fiveGateQc: currentQc,
    legacySnapshot,
  });

  return {
    post: finalPost,
    fiveGateQc: currentQc,
    legacySnapshot,
    modelUsed: primaryModelUsed,
    primaryEngine: writerEngine,
    primarySlotId: writerSlotId,
    traces: allTraces,
  };
}
