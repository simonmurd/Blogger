import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Sparkles,
  Copy,
  Check,
  Download,
  RefreshCw,
  Sun,
  Moon,
  Columns2,
  Code2,
  AlertTriangle,
  BookOpen,
  Wand2,
  Layers,
  Info,
  ChevronDown,
  ChevronUp,
  ListChecks,
  CheckSquare,
  Square,
  ClipboardCheck,
  Link2,
  ExternalLink,
  Image as ImageIcon,
  ArrowRightLeft,
} from 'lucide-react';
import {
  buildBloggerSvgSnippet,
  detectMangledSvgIssues,
  sanitizeTheorySvg,
} from '../utils/svgSanitizer';
import { authorizedFetch } from '../firebase/firebaseClient';
import {
  assembleArticleWithDiagrams,
  extractImageBlocksFromHtml,
  isLikelyHtmlContent,
} from '../utils/articleDiagramAssembler';
import {
  auditStudentArticleIssues,
  generateBloggerSeoSuggestion,
  normalizeBloggerHtmlToPro,
  normalizePublicAutoSvgApiUrl,
  type BloggerHtmlCleanStats,
} from '../utils/bloggerHtmlProCleaner';
import { K3LH_BAB1_PRO_HTML, K3LH_BAB1_PRO_META } from '../data/k3lhBab1ProArticle';

interface TheoryPreset {
  id: string;
  label: string;
  title: string;
  category: string;
  diagramStyle: string;
  placement: 'hero' | 'inline';
  content: string;
}

interface GeneratedSvgResult {
  conceptSummary: string;
  diagramType: string;
  caption: string;
  svg: string;
  viewBox: string;
}

interface AnalyzedDiagramSlot {
  id: string;
  placement: 'hero' | 'inline';
  sectionHeading: string;
  diagramTitle: string;
  diagramStyle: string;
  insertAfterHint: string;
  reason: string;
  excerpt: string;
  replaceImageIndices?: number[];
  selected: boolean;
  status: 'idle' | 'loading' | 'done' | 'error';
  errorMsg?: string;
  feedback?: string;
  result?: GeneratedSvgResult;
}

const SAMPLE_FULL_ARTICLE = `PENDAHULUAN JARINGAN VLAN

Virtual LAN (VLAN) adalah teknologi pada switch Layer 2 yang membagi satu jaringan fisik menjadi beberapa jaringan logis atau broadcast domain terisolasi. Di lingkungan SMK TJKT, misalnya VLAN 10 dipakai untuk Ruang Guru (192.168.10.0/24) dan VLAN 20 dipakai untuk Lab Praktik Siswa (192.168.20.0/24).

MEKANISME PORT ACCESS DAN TRUNK IEEE 802.1Q

Port Access hanya melayani satu VLAN dan menghubungkan perangkat akhir seperti PC atau printer. Sebaliknya, Port Trunk menggunakan standar IEEE 802.1Q dengan menambahkan header tag 4-byte berisi TPID 0x8100 dan VLAN ID (VID) agar banyak lalu lintas VLAN dapat melintas melalui satu kabel antar-switch maupun ke Router-on-a-Stick.

RUTING ANTAR-VLAN DAN EFISIENSI VLSM

Karena perangkat pada VLAN 10 dan VLAN 20 berada di subnet berbeda, komunikasi antar-VLAN membutuhkan perangkat Layer 3 seperti Router-on-a-Stick atau Switch Layer 3. Alokasi IP tiap VLAN dapat dihemat memakai metode Variable Length Subnet Mask (VLSM), misalnya prefix /26 untuk 60 host di Lab Siswa dan /28 untuk 12 host di Ruang Guru.`;

const THEORY_PRESETS: TheoryPreset[] = [
  {
    id: 'osi-7-layer',
    label: 'OSI 7 Layer',
    title: 'Konsep Model Referensi OSI 7 Layer & Enkapsulasi Data',
    category: 'X DDPK TJKT',
    diagramStyle: 'layers',
    placement: 'hero',
    content:
      'Model OSI membagi komunikasi jaringan menjadi 7 lapisan: 7. Application (HTTP/DNS), 6. Presentation (enkripsi/format), 5. Session (manajemen sesi), 4. Transport (TCP/UDP, segmen), 3. Network (IP routing, paket), 2. Data Link (MAC address, switch, frame), dan 1. Physical (kabel UTP/fiber optik, bit). Proses enkapsulasi membungkus data dari atas ke bawah sebelum dikirim melalui media fisik.',
  },
  {
    id: 'vlan-trunking',
    label: 'VLAN & Trunk 802.1Q',
    title: 'Arsitektur VLAN & Trunking IEEE 802.1Q pada Switch Layer 2',
    category: 'XI TJKT Jaringan',
    diagramStyle: 'architecture',
    placement: 'hero',
    content:
      'Virtual LAN (VLAN) membagi satu switch fisik menjadi beberapa domain broadcast terisolasi, misalnya VLAN 10 (Ruang Guru) dan VLAN 20 (Lab TJKT). Port Access menghubungkan perangkat akhir ke satu VLAN, sedangkan Port Trunk menggunakan standar IEEE 802.1Q (tagging ID VLAN) untuk melewatkan banyak lalu lintas VLAN sekaligus antar Switch atau menuju Router-on-a-Stick.',
  },
  {
    id: 'subnetting-vlsm',
    label: 'Subnetting IPv4 VLSM',
    title: 'Logika Subnetting IPv4 dan Efisiensi Alamat dengan VLSM',
    category: 'XI TJKT Jaringan',
    diagramStyle: 'comparison',
    placement: 'inline',
    content:
      'Subnetting memecah jaringan IPv4 besar (misalnya 192.168.10.0/24) menjadi segmen kecil agar broadcast terkontrol. Berbeda dengan subnetting tetap (FLSM) yang menyisakan banyak IP terbuang, Variable Length Subnet Mask (VLSM) menyesuaikan panjang prefix (/26 untuk 60 host, /28 untuk 12 host, /30 untuk link point-to-point antar router).',
  },
  {
    id: 'kka-algoritma',
    label: 'Percabangan & Loop KKA',
    title: 'Alur Logika Percabangan (If-Else) & Perulangan (For/While)',
    category: 'XI KKA AI & Koding',
    diagramStyle: 'flowchart',
    placement: 'hero',
    content:
      'Dalam pemrograman dasar dan kecerdasan artifisial, kontrol alur menentukan urutan eksekusi kode. Percabangan (if-elif-else) mengevaluasi kondisi boolean Benar/Salah untuk memilih jalur aksi. Perulangan (for / while) mengulang blok instruksi selama kondisi terpenuhi hingga mencapai titik berhenti, berguna untuk memproses dataset atau iterasi pelatihan model.',
  },
];

const DIAGRAM_STYLE_OPTIONS = [
  { value: 'auto', label: 'Otomatis (AI Pilih Terbaik)' },
  { value: 'architecture', label: 'Arsitektur / Topologi Sistem' },
  { value: 'layers', label: 'Diagram Bertingkat / Stack' },
  { value: 'flowchart', label: 'Flowchart / Alur Logika' },
  { value: 'comparison', label: 'Perbandingan Konsep (A vs B)' },
  { value: 'timeline', label: 'Alur Langkah Praktikum' },
  { value: 'infographic', label: 'Infografik Kartu & Ikon Vektor' },
  { value: 'schematic', label: 'Skema Denah / Ergonomi / Fisik' },
];

const CATEGORY_OPTIONS = [
  'X DDPK TJKT',
  'XI TJKT Jaringan',
  'XI KKA AI & Koding',
  'XII TJKT Cloud & Server',
  'Materi Teori Umum',
];

function SvgSandboxPreview({ svg, mode }: { svg: string; mode: 'dark' | 'light' }) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    host.replaceChildren();

    try {
      const { svg: cleanSvg } = sanitizeTheorySvg(svg);
      const doc = new DOMParser().parseFromString(cleanSvg, 'image/svg+xml');
      const root = doc.documentElement;
      if (root && root.nodeName.toLowerCase() === 'svg' && !doc.querySelector('parsererror')) {
        host.replaceChildren(document.importNode(root, true));
      }
    } catch {
      // Leave host empty if SVG fails verification
    }
  }, [svg]);

  return (
    <div
      className={`rounded-xl border p-4 transition-colors ${
        mode === 'dark' ? 'sm-svg-preview-dark' : 'sm-svg-preview-light'
      }`}
    >
      <div ref={hostRef} className="w-full" />
    </div>
  );
}

export function AiSvgGenerator() {
  const [generatorMode, setGeneratorMode] = useState<'single' | 'article'>('single');

  const [title, setTitle] = useState(THEORY_PRESETS[0].title);
  const [category, setCategory] = useState(THEORY_PRESETS[0].category);
  const [diagramStyle, setDiagramStyle] = useState(THEORY_PRESETS[0].diagramStyle);
  const [placement, setPlacement] = useState<'hero' | 'inline'>(THEORY_PRESETS[0].placement);
  const [content, setContent] = useState(THEORY_PRESETS[0].content);
  const [feedback, setFeedback] = useState('');

  const [previewTheme, setPreviewTheme] = useState<'both' | 'dark' | 'light'>('both');
  const [showCodeBox, setShowCodeBox] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<GeneratedSvgResult | null>(null);
  const [copiedHtml, setCopiedHtml] = useState(false);

  // State untuk Mode 2: Analisis Link / Naskah Lengkap (Multi-SVG)
  const [articleUrl, setArticleUrl] = useState('');
  const [isFetchingUrl, setIsFetchingUrl] = useState(false);
  const [fetchUrlError, setFetchUrlError] = useState<string | null>(null);
  const [fetchedMeta, setFetchedMeta] = useState<{
    url: string;
    metaDescription?: string;
    hasCustomSearchDescription?: boolean;
    labels: string[];
    hasGoogleSheet: boolean;
    hasExistingAiDiagram: boolean;
    existingDiagramLabels: string[];
  } | null>(null);
  const [articleTitle, setArticleTitle] = useState('Konsep VLAN, Trunking 802.1Q, dan Efisiensi Subnetting VLSM');
  const [articleCategory, setArticleCategory] = useState('XI TJKT Jaringan');
  const [fullArticleText, setFullArticleText] = useState('');
  const [analysisScope, setAnalysisScope] = useState<
    'recommended' | 'replace-consolidated' | 'replace-one-to-one'
  >('recommended');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [articleSummary, setArticleSummary] = useState('');
  const [slots, setSlots] = useState<AnalyzedDiagramSlot[]>([]);
  const [isBatchGenerating, setIsBatchGenerating] = useState(false);
  const [batchProgress, setBatchProgress] = useState<{ current: number; total: number } | null>(null);
  const [copiedSlotId, setCopiedSlotId] = useState<string | null>(null);
  const [copiedFullArticle, setCopiedFullArticle] = useState(false);
  const [showAssembledHtml, setShowAssembledHtml] = useState(false);
  const [autoProFormat, setAutoProFormat] = useState(true);
  const [removeRemainingImagesOnPolish, setRemoveRemainingImagesOnPolish] = useState(false);
  const [isPolishingPro, setIsPolishingPro] = useState(false);
  const [polishError, setPolishError] = useState<string | null>(null);
  const [polishedResult, setPolishedResult] = useState<{
    html: string;
    summaryOfFixes: string[];
    stats: BloggerHtmlCleanStats;
  } | null>(null);

  // State untuk Mode Otomatis XML + Shortcode (Ide #2 + Ide #1)
  const [autoSvgApiUrl, setAutoSvgApiUrl] = useState(() =>
    typeof window !== 'undefined'
      ? `${normalizePublicAutoSvgApiUrl(window.location.origin)}/api/public/auto-svg`
      : '/api/public/auto-svg'
  );
  const [autoShortcodeScope, setAutoShortcodeScope] = useState<
    'replace-consolidated' | 'replace-one-to-one'
  >('replace-consolidated');
  const [copiedShortcode, setCopiedShortcode] = useState(false);
  const [isPrewarmingAutoSvg, setIsPrewarmingAutoSvg] = useState(false);
  const [prewarmError, setPrewarmError] = useState<string | null>(null);
  const [prewarmResult, setPrewarmResult] = useState<{
    title: string;
    cached: boolean;
    svgCount: number;
    detectedImageCount: number;
    removeHeroImage: boolean;
  } | null>(null);
  const [instantRepairMessage, setInstantRepairMessage] = useState<string | null>(null);
  const [loadedPresetSummary, setLoadedPresetSummary] = useState<string[] | null>(null);
  const [seoDraft, setSeoDraft] = useState('');
  const [copiedSeoDesc, setCopiedSeoDesc] = useState(false);

  const detectedImages = useMemo(
    () => extractImageBlocksFromHtml(fullArticleText),
    [fullArticleText]
  );

  const mangledSvgReport = useMemo(
    () => detectMangledSvgIssues(fullArticleText),
    [fullArticleText]
  );

  const studentAuditIssues = useMemo(
    () =>
      auditStudentArticleIssues(fullArticleText, articleTitle, {
        hasCustomSearchDescription: fetchedMeta?.hasCustomSearchDescription,
      }),
    [fullArticleText, articleTitle, fetchedMeta]
  );

  const hasMangledSvgIssues =
    mangledSvgReport.mangledNestedSvgCount > 0 ||
    mangledSvgReport.brokenShortcodeInsideSvgCount > 0 ||
    mangledSvgReport.duplicateHeroCount > 0;

  const isUsingPrivateDevApiUrl = useMemo(
    () => /:\/\/ais-dev-/i.test(autoSvgApiUrl),
    [autoSvgApiUrl]
  );

  const detectedImageMap = useMemo(
    () => new Map(detectedImages.map((img) => [img.index, img])),
    [detectedImages]
  );

  const hasSheetMention = useMemo(
    () =>
      /docs\.google\.com\/spreadsheets/i.test(
        generatorMode === 'single' ? content : fullArticleText
      ),
    [generatorMode, content, fullArticleText]
  );

  const bloggerHtmlSnippet = useMemo(() => {
    if (!result) return '';
    return buildBloggerSvgSnippet({
      svg: result.svg,
      title,
      caption: result.caption,
      placement,
    });
  }, [result, title, placement]);

  const completedSlots = useMemo(
    () => slots.filter((slot) => slot.selected && slot.status === 'done' && slot.result),
    [slots]
  );

  const replacedImagesCount = useMemo(() => {
    const replaced = new Set<number>();
    completedSlots.forEach((slot) => {
      (slot.replaceImageIndices || []).forEach((idx) => {
        if (detectedImageMap.has(idx)) {
          replaced.add(idx);
        }
      });
    });
    return replaced.size;
  }, [completedSlots, detectedImageMap]);

  const baseAssembledHtml = useMemo(() => {
    const trimmed = fullArticleText.trim();
    if (!trimmed) return '';
    if (completedSlots.length === 0) return trimmed;
    return assembleArticleWithDiagrams(
      trimmed,
      completedSlots.map((slot) => ({
        placement: slot.placement,
        title: slot.diagramTitle,
        caption: slot.result?.caption,
        svg: slot.result!.svg,
        sectionHeading: slot.sectionHeading,
        insertAfterHint: slot.insertAfterHint,
        replaceImageIndices: slot.replaceImageIndices,
      }))
    );
  }, [fullArticleText, completedSlots]);

  const proNormalizedOutput = useMemo(() => {
    if (!baseAssembledHtml) {
      return {
        html: '',
        stats: {
          diagramsPreserved: 0,
          headingsNormalized: 0,
          listsGrouped: 0,
          inlineStylesRemoved: 0,
          emptySpacersRemoved: 0,
          imagesRemaining: 0,
          repairedDiagrams: 0,
          extractedShortcodes: 0,
        },
      };
    }
    return normalizeBloggerHtmlToPro(baseAssembledHtml);
  }, [baseAssembledHtml]);

  const finalArticleHtml = useMemo(() => {
    if (polishedResult) return polishedResult.html;
    if (autoProFormat && isLikelyHtmlContent(baseAssembledHtml)) {
      return proNormalizedOutput.html;
    }
    return baseAssembledHtml;
  }, [polishedResult, autoProFormat, baseAssembledHtml, proNormalizedOutput]);

  const finalCleanStats = polishedResult ? polishedResult.stats : proNormalizedOutput.stats;

  useEffect(() => {
    setPolishedResult(null);
    setPolishError(null);
  }, [baseAssembledHtml]);

  useEffect(() => {
    if (loadedPresetSummary) {
      setSeoDraft(K3LH_BAB1_PRO_META.seoDescription);
      return;
    }
    if (!finalArticleHtml.trim() && !articleTitle.trim()) {
      setSeoDraft('');
      return;
    }
    const suggestion = generateBloggerSeoSuggestion({
      html: finalArticleHtml || fullArticleText,
      title: articleTitle,
      category: articleCategory,
    });
    setSeoDraft(suggestion.description);
  }, [loadedPresetSummary, finalArticleHtml, fullArticleText, articleTitle, articleCategory]);

  const handleInstantRepairHtml = () => {
    if (!fullArticleText.trim()) return;
    const repaired = normalizeBloggerHtmlToPro(fullArticleText);
    setFullArticleText(repaired.html);
    setAutoProFormat(true);
    setShowAssembledHtml(true);
    setLoadedPresetSummary(null);
    setInstantRepairMessage(
      `HTML diperbaiki instan (0 kuota AI): ${repaired.stats.repairedDiagrams} diagram SVG dirapikan agar tidak tertindih Blogger, ${repaired.stats.extractedShortcodes} shortcode diselamatkan, ${repaired.stats.diagramsPreserved} SVG terjaga.`
    );
  };

  const handleLoadK3lhBab1Pro = () => {
    setArticleUrl(K3LH_BAB1_PRO_META.url);
    setArticleTitle(K3LH_BAB1_PRO_META.title);
    setArticleCategory(K3LH_BAB1_PRO_META.category);
    setFullArticleText(K3LH_BAB1_PRO_HTML);
    setSlots([]);
    setArticleSummary('');
    setFetchedMeta(null);
    setFetchUrlError(null);
    setAnalyzeError(null);
    setInstantRepairMessage(null);
    setAutoProFormat(true);
    setShowAssembledHtml(false);
    setLoadedPresetSummary(K3LH_BAB1_PRO_META.summaryOfFixes);
  };

  const handleSelectPreset = (preset: TheoryPreset) => {
    setTitle(preset.title);
    setCategory(preset.category);
    setDiagramStyle(preset.diagramStyle);
    setPlacement(preset.placement);
    setContent(preset.content);
    setFeedback('');
    setErrorMsg(null);
  };

  const generateSvg = async (withFeedback: boolean) => {
    setErrorMsg(null);
    setIsLoading(true);
    try {
      const response = await authorizedFetch('/api/svg-theory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          category,
          diagramStyle,
          content,
          feedback: withFeedback ? feedback.trim() : '',
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as Partial<GeneratedSvgResult> & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error || `Gagal menghasilkan SVG (HTTP ${response.status}).`);
      }

      if (!payload.svg) {
        throw new Error('Server tidak mengembalikan elemen SVG.');
      }

      const verified = sanitizeTheorySvg(payload.svg);
      setResult({
        conceptSummary: payload.conceptSummary || `Diagram konsep ${title}`,
        diagramType: payload.diagramType || 'Diagram Konseptual',
        caption: payload.caption || `Ilustrasi konsep ${title}`,
        svg: verified.svg,
        viewBox: verified.viewBox,
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Terjadi kendala saat membuat diagram SVG.';
      setErrorMsg(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void generateSvg(Boolean(feedback.trim()));
  };

  const handleCopySnippet = async () => {
    if (!bloggerHtmlSnippet) return;
    await navigator.clipboard.writeText(bloggerHtmlSnippet);
    setCopiedHtml(true);
    setTimeout(() => setCopiedHtml(false), 2200);
  };

  const handleDownloadSvgFile = (svgCode: string, fileTitle: string) => {
    const slug = (fileTitle || 'diagram-teori')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48);
    const blob = new Blob([svgCode], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${slug || 'diagram-teori'}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadSvg = () => {
    if (!result) return;
    handleDownloadSvgFile(result.svg, title);
  };

  const runArticleAnalysis = async (
    targetTitle: string,
    targetCategory: string,
    targetContent: string,
    scopeOverride?: 'recommended' | 'replace-consolidated' | 'replace-one-to-one'
  ) => {
    const scopeToUse = scopeOverride || analysisScope;
    setAnalyzeError(null);
    setIsAnalyzing(true);
    try {
      const response = await authorizedFetch('/api/svg-theory/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: targetTitle,
          category: targetCategory,
          content: targetContent,
          analysisScope: scopeToUse,
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        articleSummary?: string;
        analysisScope?: 'recommended' | 'replace-consolidated' | 'replace-one-to-one';
        recommendations?: Array<{
          id: string;
          placement: 'hero' | 'inline';
          sectionHeading: string;
          diagramTitle: string;
          diagramStyle: string;
          replaceImageIndices?: number[];
          insertAfterHint: string;
          reason: string;
          excerpt: string;
        }>;
        error?: string;
      };
      if (!response.ok) {
        throw new Error(payload.error || `Gagal menganalisis naskah (HTTP ${response.status}).`);
      }

      if (payload.analysisScope) {
        setAnalysisScope(payload.analysisScope);
      }

      const nextSlots: AnalyzedDiagramSlot[] = (payload.recommendations || []).map((rec) => ({
        ...rec,
        replaceImageIndices: Array.isArray(rec.replaceImageIndices) ? rec.replaceImageIndices : [],
        selected: true,
        status: 'idle',
        feedback: '',
      }));
      setArticleSummary(payload.articleSummary || '');
      setSlots(nextSlots);
    } catch (err: unknown) {
      setAnalyzeError(
        err instanceof Error ? err.message : 'Terjadi kendala saat menganalisis naskah artikel.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAnalyzeFullArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    await runArticleAnalysis(articleTitle, articleCategory, fullArticleText);
  };

  const handleFetchFromUrl = async () => {
    setFetchUrlError(null);
    setAnalyzeError(null);
    setIsFetchingUrl(true);
    setFetchedMeta(null);
    try {
      const response = await authorizedFetch('/api/svg-theory/fetch-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: articleUrl.trim() }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        url?: string;
        title?: string;
        metaDescription?: string;
        hasCustomSearchDescription?: boolean;
        labels?: string[];
        suggestedCategory?: string;
        postBodyHtml?: string;
        hasGoogleSheet?: boolean;
        hasExistingAiDiagram?: boolean;
        existingDiagramLabels?: string[];
        imageCount?: number;
        error?: string;
      };
      if (!response.ok || !payload.postBodyHtml) {
        throw new Error(payload.error || `Gagal membaca link artikel (HTTP ${response.status}).`);
      }

      const nextTitle = payload.title || articleTitle;
      const nextCategory = payload.suggestedCategory || articleCategory;
      const nextBodyHtml = payload.postBodyHtml;
      const foundImgCount =
        typeof payload.imageCount === 'number'
          ? payload.imageCount
          : extractImageBlocksFromHtml(nextBodyHtml).length;
      const nextScope: 'recommended' | 'replace-consolidated' =
        foundImgCount > 0 ? 'replace-consolidated' : 'recommended';

      setArticleTitle(nextTitle);
      setArticleCategory(nextCategory);
      setFullArticleText(nextBodyHtml);
      setAnalysisScope(nextScope);
      setSlots([]);
      setArticleSummary('');
      setFetchedMeta({
        url: payload.url || articleUrl.trim(),
        metaDescription: payload.metaDescription || '',
        hasCustomSearchDescription:
          typeof payload.hasCustomSearchDescription === 'boolean'
            ? payload.hasCustomSearchDescription
            : undefined,
        labels: Array.isArray(payload.labels) ? payload.labels : [],
        hasGoogleSheet: Boolean(payload.hasGoogleSheet),
        hasExistingAiDiagram: Boolean(payload.hasExistingAiDiagram),
        existingDiagramLabels: Array.isArray(payload.existingDiagramLabels)
          ? payload.existingDiagramLabels
          : [],
      });

      if (!payload.hasGoogleSheet) {
        await runArticleAnalysis(nextTitle, nextCategory, nextBodyHtml, nextScope);
      }
    } catch (err: unknown) {
      setFetchUrlError(
        err instanceof Error ? err.message : 'Gagal mengambil isi artikel dari link tersebut.'
      );
    } finally {
      setIsFetchingUrl(false);
    }
  };

  const generateSingleSlotSvg = async (
    slot: AnalyzedDiagramSlot
  ): Promise<{ ok: boolean; quotaExhausted: boolean }> => {
    setSlots((prev) =>
      prev.map((item) =>
        item.id === slot.id ? { ...item, status: 'loading', errorMsg: undefined } : item
      )
    );
    try {
      const response = await authorizedFetch('/api/svg-theory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: slot.diagramTitle,
          category: articleCategory,
          diagramStyle: slot.diagramStyle,
          content: slot.excerpt,
          feedback: (slot.feedback || '').trim(),
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as Partial<GeneratedSvgResult> & {
        error?: string;
      };
      if (!response.ok || !payload.svg) {
        const err = new Error(payload.error || `Gagal membuat SVG (HTTP ${response.status}).`);
        (err as Error & { status?: number }).status = response.status;
        throw err;
      }
      const verified = sanitizeTheorySvg(payload.svg);
      const nextResult: GeneratedSvgResult = {
        conceptSummary: payload.conceptSummary || `Diagram konsep ${slot.diagramTitle}`,
        diagramType: payload.diagramType || 'Diagram Konseptual',
        caption: payload.caption || `Ilustrasi ${slot.diagramTitle}`,
        svg: verified.svg,
        viewBox: verified.viewBox,
      };
      setSlots((prev) =>
        prev.map((item) =>
          item.id === slot.id ? { ...item, status: 'done', result: nextResult } : item
        )
      );
      return { ok: true, quotaExhausted: false };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal menghasilkan SVG.';
      const status = (err as { status?: number })?.status;
      setSlots((prev) =>
        prev.map((item) =>
          item.id === slot.id ? { ...item, status: 'error', errorMsg: msg } : item
        )
      );
      return { ok: false, quotaExhausted: status === 429 };
    }
  };

  const handleGenerateAllSelectedSlots = async () => {
    const selected = slots.filter((s) => s.selected);
    const pending = selected.filter((s) => s.status !== 'done');
    const targets = pending.length > 0 ? pending : selected;
    if (targets.length === 0) return;

    setIsBatchGenerating(true);
    setBatchProgress({ current: 0, total: targets.length });
    try {
      for (let i = 0; i < targets.length; i++) {
        setBatchProgress({ current: i + 1, total: targets.length });
        const outcome = await generateSingleSlotSvg(targets[i]);
        if (outcome.quotaExhausted) {
          break;
        }
      }
    } finally {
      setIsBatchGenerating(false);
      setBatchProgress(null);
    }
  };

  const handleCopySlotSnippet = async (slot: AnalyzedDiagramSlot) => {
    if (!slot.result) return;
    const html = buildBloggerSvgSnippet({
      svg: slot.result.svg,
      title: slot.diagramTitle,
      caption: slot.result.caption,
      placement: slot.placement,
    });
    await navigator.clipboard.writeText(html);
    setCopiedSlotId(slot.id);
    setTimeout(() => setCopiedSlotId(null), 2000);
  };

  const handleCopyFullArticleHtml = async () => {
    if (!finalArticleHtml) return;
    await navigator.clipboard.writeText(finalArticleHtml);
    setCopiedFullArticle(true);
    setTimeout(() => setCopiedFullArticle(false), 2200);
  };

  const handleCopySeoDesc = async () => {
    if (!seoDraft.trim()) return;
    await navigator.clipboard.writeText(seoDraft.trim());
    setCopiedSeoDesc(true);
    setTimeout(() => setCopiedSeoDesc(false), 2200);
  };

  const handleDownloadFullArticleHtml = () => {
    if (!finalArticleHtml) return;
    const slug = (articleTitle || 'artikel-pro-blogger')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 54);
    const blob = new Blob([finalArticleHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${slug || 'artikel-pro-blogger'}-pro.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePolishProWithAi = async () => {
    if (!baseAssembledHtml) return;
    setPolishError(null);
    setIsPolishingPro(true);
    try {
      const response = await authorizedFetch('/api/svg-theory/polish-pro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: articleTitle,
          category: articleCategory,
          html: baseAssembledHtml,
          removeRemainingImages: removeRemainingImagesOnPolish,
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        polishedHtml?: string;
        summaryOfFixes?: string[];
        stats?: BloggerHtmlCleanStats;
        error?: string;
      };
      if (!response.ok || !payload.polishedHtml) {
        throw new Error(payload.error || `Gagal merapikan artikel Pro (HTTP ${response.status}).`);
      }
      setPolishedResult({
        html: payload.polishedHtml,
        summaryOfFixes: Array.isArray(payload.summaryOfFixes) ? payload.summaryOfFixes : [],
        stats: payload.stats || proNormalizedOutput.stats,
      });
    } catch (err: unknown) {
      setPolishError(
        err instanceof Error ? err.message : 'Terjadi kendala saat merapikan HTML artikel dengan AI.'
      );
    } finally {
      setIsPolishingPro(false);
    }
  };

  const generatedShortcode = useMemo(() => {
    const cleanApi = (autoSvgApiUrl || '').trim().replace(/"/g, '&quot;');
    return `<div class="sm-auto-svg" data-api="${cleanApi}" data-scope="${autoShortcodeScope}" data-clean-prose="true"></div>`;
  }, [autoSvgApiUrl, autoShortcodeScope]);

  const handleCopyShortcode = async () => {
    await navigator.clipboard.writeText(generatedShortcode);
    setCopiedShortcode(true);
    setTimeout(() => setCopiedShortcode(false), 2200);
  };

  const handlePrewarmAutoSvg = async () => {
    const targetUrl = articleUrl.trim();
    if (!targetUrl) {
      setPrewarmError('Masukkan link artikel simonmurd.com terlebih dahulu di kotak URL di atas.');
      return;
    }
    setPrewarmError(null);
    setPrewarmResult(null);
    setIsPrewarmingAutoSvg(true);
    try {
      const response = await fetch('/api/public/auto-svg', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postUrl: targetUrl,
          scope: autoShortcodeScope,
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        cached?: boolean;
        title?: string;
        detectedImageCount?: number;
        removeHeroImage?: boolean;
        replacements?: unknown[];
        error?: string;
      };
      if (!response.ok || !payload.ok) {
        throw new Error(payload.error || `Gagal menjalankan Auto-SVG (HTTP ${response.status}).`);
      }
      setPrewarmResult({
        title: payload.title || targetUrl,
        cached: Boolean(payload.cached),
        svgCount: Array.isArray(payload.replacements) ? payload.replacements.length : 0,
        detectedImageCount: Number(payload.detectedImageCount || 0),
        removeHeroImage: Boolean(payload.removeHeroImage),
      });
    } catch (err: unknown) {
      setPrewarmError(
        err instanceof Error ? err.message : 'Gagal menguji endpoint Auto-SVG pada link artikel tersebut.'
      );
    } finally {
      setIsPrewarmingAutoSvg(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Intro & Mode Switcher Header */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-col items-start sm:flex-row sm:items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shrink-0 whitespace-nowrap">
                <Sparkles className="w-3.5 h-3.5" />
                AI Diagram Teori
              </span>
              <h2 className="text-lg font-extrabold text-white tracking-tight">
                Generator SVG Khusus Modul &amp; Artikel Teori
              </h2>
            </div>
            <p className="text-xs text-slate-400 max-w-3xl leading-relaxed">
              Cocok untuk artikel modul teori TJKT &amp; KKA yang tidak memakai tabel Google Sheet. AI
              menyusun diagram SVG vektor ringan yang otomatis adaptif di Mode Gelap dan Mode Terang
              tema <strong className="text-slate-200">simonmurd.com</strong>.
            </p>
          </div>

          {/* 2-Mode Switcher */}
          <div className="flex items-center p-1 rounded-xl bg-slate-950 border border-slate-800 shrink-0">
            <button
              type="button"
              onClick={() => setGeneratorMode('single')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                generatorMode === 'single'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Wand2 className="w-3.5 h-3.5" />
              1 Diagram Cepat
            </button>
            <button
              type="button"
              onClick={() => setGeneratorMode('article')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                generatorMode === 'article'
                  ? 'bg-cyan-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" />
              Dari Link / Naskah (Multi-SVG)
            </button>
          </div>
        </div>

        {/* Preset Topic Strip (Single Mode) */}
        {generatorMode === 'single' && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
              Contoh Cepat:
            </span>
            {THEORY_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-cyan-500/40 transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                {preset.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {generatorMode === 'article' ? (
        <div className="space-y-6">
          {/* Quick Fetch from Blogger Post Link */}
          <div className="rounded-2xl border border-cyan-500/35 bg-gradient-to-br from-slate-900/95 to-cyan-950/20 p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Link2 className="w-4 h-4 text-cyan-400" />
                  Cara Tercepat: Bagikan Link Artikel dari simonmurd.com
                </h3>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  Tempel URL postingan artikel teori Anda, lalu AI otomatis membaca judul, isi HTML
                  artikel, dan menyarankan titik pemasangan SVG siap salin ke Blogger.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="url"
                value={articleUrl}
                onChange={(e) => setArticleUrl(e.target.value)}
                placeholder="https://www.simonmurd.com/2025/02/materi-teori-anda.html"
                className="flex-1 rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-400 focus:outline-none px-3.5 py-2.5 text-xs text-white placeholder-slate-500 font-mono"
              />
              <button
                type="button"
                disabled={isFetchingUrl || isAnalyzing || !articleUrl.trim()}
                onClick={() => void handleFetchFromUrl()}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold shadow-md shadow-cyan-600/20 transition-all shrink-0"
              >
                {isFetchingUrl ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Mengambil Artikel...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Ambil &amp; Analisis dari Link
                  </>
                )}
              </button>
            </div>

            {fetchUrlError && (
              <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-700/50 text-xs text-rose-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{fetchUrlError}</span>
              </div>
            )}

            {fetchedMeta && (
              <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 text-xs space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-emerald-300">
                    Artikel berhasil diambil dari Blogger
                  </span>
                  <a
                    href={fetchedMeta.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-cyan-300 hover:underline"
                  >
                    Buka Artikel Asli
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                {fetchedMeta.labels.length > 0 && (
                  <div className="text-[11px] text-slate-400">
                    Label Blogger: <span className="text-slate-200">{fetchedMeta.labels.join(', ')}</span>
                  </div>
                )}
                {detectedImages.length > 0 && (
                  <div className="text-[11px] text-cyan-300 flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Terdeteksi <strong>{detectedImages.length}</strong> gambar lama (
                      <code>&lt;img&gt;</code>) di artikel yang siap diganti dengan SVG vektor adaptif.
                    </span>
                  </div>
                )}
                {fetchedMeta.hasExistingAiDiagram && (
                  <div className="text-[11px] text-amber-300 space-y-1">
                    <div>
                      Catatan: Artikel ini sudah memiliki{' '}
                      <strong>{fetchedMeta.existingDiagramLabels.length || 1}</strong> diagram AI
                      (`.sm-ai-diagram`). Anda tetap bisa membuat diagram tambahan atau mengganti bagian tertentu.
                    </div>
                    {fetchedMeta.existingDiagramLabels.length > 0 && (
                      <ul className="list-disc list-inside text-slate-300 pl-1">
                        {fetchedMeta.existingDiagramLabels.map((lbl, idx) => (
                          <li key={idx}>{lbl}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Mode Otomatis XML + Shortcode 1 Baris (Ide #2 + Ide #1) */}
          <div className="rounded-2xl border border-emerald-500/35 bg-gradient-to-br from-slate-900/95 to-emerald-950/20 p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Ide #2 + Ide #1
                  </span>
                  <h3 className="text-sm font-bold text-white">
                    Mode Otomatis Tanpa Manual: XML Pro + Shortcode 1 Baris
                  </h3>
                </div>
                <p className="text-[11px] text-slate-300 mt-1 leading-relaxed max-w-3xl">
                  <strong>Ide #2 (Otomatis di XML):</strong> Semua artikel lama otomatis dibersihkan dari kotak background putih, typo heading <code>(B)</code>, dan gambar pembuka dobel setelah Tema XML diperbarui.{' '}
                  <strong>Ide #1 (Shortcode 1 Baris):</strong> Cukup tempel 1 baris HTML berikut di postingan agar AI otomatis mengganti gambar lama menjadi SVG dan menyimpannya permanen di cache server + browser siswa.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="md:col-span-2">
                <label className="block text-[11px] font-bold text-slate-200 mb-1">
                  Endpoint Server Auto-SVG (Otomatis Mengarah ke App Ini)
                </label>
                <input
                  type="url"
                  value={autoSvgApiUrl}
                  onChange={(e) => setAutoSvgApiUrl(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 focus:border-emerald-400 focus:outline-none px-3 py-2 text-xs text-emerald-200 font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-200 mb-1">
                  Mode Pengambilan Gambar
                </label>
                <select
                  value={autoShortcodeScope}
                  onChange={(e) =>
                    setAutoShortcodeScope(
                      e.target.value as 'replace-consolidated' | 'replace-one-to-one'
                    )
                  }
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 focus:border-emerald-400 focus:outline-none px-3 py-2 text-xs font-semibold text-white"
                >
                  <option value="replace-consolidated">Terpadu (4–6 SVG Kaya, Hemat Kuota)</option>
                  <option value="replace-one-to-one">1-per-1 Setiap Gambar Lama</option>
                </select>
              </div>
            </div>

            <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <code className="text-[11px] text-cyan-200 font-mono break-all select-all">
                {generatedShortcode}
              </code>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleCopyShortcode()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
                >
                  {copiedShortcode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedShortcode ? 'Shortcode Disalin' : 'Salin Shortcode'}
                </button>
                <button
                  type="button"
                  disabled={isPrewarmingAutoSvg || !articleUrl.trim()}
                  onClick={() => void handlePrewarmAutoSvg()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-emerald-200 border border-slate-700 text-xs font-bold transition-colors"
                >
                  {isPrewarmingAutoSvg ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Memproses Cache...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      Uji &amp; Cache Link Ini
                    </>
                  )}
                </button>
              </div>
            </div>

            {isUsingPrivateDevApiUrl && (
              <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-600/50 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    URL masih memakai domain privat <code>ais-dev-</code> (butuh login Google bagi pembaca blog). Gunakan URL publik <code>ais-pre-</code> agar siswa/pengunjung blog bisa memuat SVG otomatis.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setAutoSvgApiUrl((prev) => normalizePublicAutoSvgApiUrl(prev))}
                  className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-[11px]"
                >
                  Ubah ke Link Publik (ais-pre-)
                </button>
              </div>
            )}

            <p className="text-[11px] text-slate-400">
              <strong className="text-amber-300">Penting saat menempel di Blogger:</strong> Selalu tempel shortcode di{' '}
              <strong className="text-slate-200">Tampilan HTML (&lt;&gt;)</strong> pada baris kosong tersendiri —{' '}
              <strong className="text-slate-200">jangan</strong> di Tampilan Menulis dan{' '}
              <strong className="text-slate-200">jangan</strong> diletakkan di dalam <code>&lt;svg&gt;...&lt;/svg&gt;</code>.
            </p>

            {prewarmError && (
              <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-700/50 text-xs text-rose-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{prewarmError}</span>
              </div>
            )}

            {prewarmResult && (
              <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-600/40 text-xs text-emerald-100 space-y-1">
                <div className="font-bold flex flex-wrap items-center gap-2">
                  <span>
                    {prewarmResult.cached
                      ? 'Cache Server Siap (0 request AI baru):'
                      : 'SVG Berhasil Dibuat & Disimpan Permanen di Cache Server:'}
                  </span>
                  <span className="text-white">{prewarmResult.title}</span>
                </div>
                <div className="text-[11px] text-emerald-200/90">
                  Menghasilkan <strong>{prewarmResult.svgCount}</strong> diagram SVG untuk menggantikan{' '}
                  <strong>{prewarmResult.detectedImageCount}</strong> gambar lama
                  {prewarmResult.removeHeroImage ? ' (termasuk cover pembuka lama otomatis disembunyikan)' : ''}.
                </div>
              </div>
            )}
          </div>

          {/* Full Article Input Form */}
          <form
            onSubmit={handleAnalyzeFullArticle}
            className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <ListChecks className="w-4 h-4 text-cyan-400" />
                  Langkah 1: Cek / Edit Naskah Artikel Teori (Otomatis Terisi dari Link atau Tempel Manual)
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  AI membaca seluruh sub-bab artikel lalu menentukan bagian mana saja yang butuh
                  Cover Utama &amp; Diagram Sisipan beserta posisi tempelnya di Blogger.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleLoadK3lhBab1Pro}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 transition-colors"
                >
                  <ClipboardCheck className="w-3.5 h-3.5" />
                  Muat K3LH Bab 1 (Versi Pro Diperbaiki)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setArticleTitle('Konsep VLAN, Trunking 802.1Q, dan Efisiensi Subnetting VLSM');
                    setArticleCategory('XI TJKT Jaringan');
                    setFullArticleText(SAMPLE_FULL_ARTICLE);
                    setFetchedMeta(null);
                    setFetchUrlError(null);
                    setAnalyzeError(null);
                    setLoadedPresetSummary(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-950 hover:bg-slate-800 text-cyan-300 border border-slate-800 hover:border-cyan-500/40 transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Isi Contoh Artikel Lengkap
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-200 mb-1.5">
                  Judul Artikel Teori
                </label>
                <input
                  type="text"
                  value={articleTitle}
                  onChange={(e) => setArticleTitle(e.target.value)}
                  required
                  maxLength={180}
                  placeholder="Contoh: Arsitektur Jaringan Komputer & Routing Dinamis"
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:outline-none px-3.5 py-2.5 text-sm text-white placeholder-slate-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-200 mb-1.5">
                  Kategori / Mapel
                </label>
                <select
                  value={articleCategory}
                  onChange={(e) => setArticleCategory(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:outline-none px-3 py-2.5 text-xs font-semibold text-white"
                >
                  {CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-200">
                  Naskah Artikel Lengkap (Teks Polos atau Copy-Paste dari Tampilan HTML Blogger)
                </label>
                <span className="text-[11px] text-slate-500 font-mono">
                  {fullArticleText.length}/250000
                </span>
              </div>
              <textarea
                value={fullArticleText}
                onChange={(e) => setFullArticleText(e.target.value)}
                rows={8}
                required
                maxLength={250000}
                placeholder="Tempel seluruh naskah artikel modul teori di sini (boleh mencakup beberapa sub-bab sekaligus atau langsung kode HTML dari editor Blogger)..."
                className="w-full rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:outline-none px-3.5 py-2.5 text-xs leading-relaxed text-slate-100 placeholder-slate-500"
              />
            </div>

            {hasMangledSvgIssues && (
              <div className="p-4 rounded-xl bg-amber-950/35 border border-amber-500/50 text-xs text-amber-100 space-y-2.5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <div className="font-bold text-amber-200">
                        Diagnosa Otomatis: Ditemukan Kerusakan Struktur SVG Blogger (&ldquo;Gambar Bertaburan&rdquo;)
                      </div>
                      <ul className="list-disc list-inside text-[11px] text-amber-100/90 space-y-0.5">
                        {mangledSvgReport.mangledNestedSvgCount > 0 && (
                          <li>
                            <strong>{mangledSvgReport.mangledNestedSvgCount}</strong> elemen SVG (<code>&lt;rect&gt;</code>/<code>&lt;circle&gt;</code>/<code>&lt;path&gt;</code>) terlipat ke dalam tag lain oleh editor Blogger sehingga gambar bertumpuk/hilang.
                          </li>
                        )}
                        {mangledSvgReport.brokenShortcodeInsideSvgCount > 0 && (
                          <li>
                            <strong>{mangledSvgReport.brokenShortcodeInsideSvgCount}</strong> shortcode <code>.sm-auto-svg</code> terperangkap di dalam <code>&lt;svg&gt;</code> (dan perlu dinormalisasi ke URL publik <code>ais-pre-</code>).
                          </li>
                        )}
                        {mangledSvgReport.duplicateHeroCount > 0 && (
                          <li>
                            Terdeteksi <strong>{mangledSvgReport.duplicateHeroCount}</strong> blok Hero SVG ganda yang membuat tampilan cover bertumpuk.
                          </li>
                        )}
                      </ul>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleInstantRepairHtml}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold shadow-sm transition-colors shrink-0"
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    Perbaiki SVG Rusak &amp; Rapikan HTML (Tanpa Kuota AI)
                  </button>
                </div>
              </div>
            )}

            {instantRepairMessage && (
              <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-emerald-200 flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{instantRepairMessage}</span>
              </div>
            )}

            {loadedPresetSummary && (
              <div className="p-4 rounded-xl bg-emerald-950/35 border border-emerald-500/45 text-xs text-emerald-100 space-y-1.5">
                <div className="font-bold text-emerald-300 flex items-center gap-2">
                  <ClipboardCheck className="w-4 h-4 shrink-0" />
                  Naskah Pro Siap Tempel: {K3LH_BAB1_PRO_META.title} (7 SVG Bersih + Kuis Interaktif)
                </div>
                <ul className="list-disc list-inside text-[11px] text-emerald-100/90 space-y-0.5">
                  {loadedPresetSummary.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {studentAuditIssues.length > 0 && (
              <div className="p-4 rounded-xl bg-sky-950/35 border border-sky-500/45 text-xs text-sky-100 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-sky-200 flex items-center gap-2">
                    <Info className="w-4 h-4 text-sky-400 shrink-0" />
                    Audit Sudut Pandang Siswa Kelas X ({studentAuditIssues.length} temuan)
                  </div>
                  {/k3lh/i.test(`${articleTitle} ${articleUrl}`) && (
                    <button
                      type="button"
                      onClick={handleLoadK3lhBab1Pro}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold transition-colors"
                    >
                      Terapkan Paket Perbaikan K3LH Bab 1
                    </button>
                  )}
                </div>
                <ul className="list-disc list-inside text-[11px] text-sky-100/90 space-y-1">
                  {studentAuditIssues.map((issue, idx) => (
                    <li key={idx}>{issue.message}</li>
                  ))}
                </ul>
              </div>
            )}

            {hasSheetMention && (
              <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-700/40 text-xs text-amber-200 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  Teks terdeteksi menyebut tautan Google Sheets. Fitur SVG AI ini ditujukan khusus
                  untuk artikel modul teori (tanpa embed Google Sheet).
                </span>
              </div>
            )}

            {detectedImages.length > 0 && (
              <div className="rounded-xl border border-cyan-500/30 bg-slate-950/80 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <ArrowRightLeft className="w-4 h-4 text-cyan-400 shrink-0" />
                    Strategi Penggantian {detectedImages.length} Gambar Lama (&lt;img&gt;) ke SVG
                  </div>
                  <span className="text-[11px] text-slate-400">
                    Pilih cara AI menggantikan gambar JPG/PNG lama di naskah ini:
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setAnalysisScope('replace-consolidated')}
                    className={`text-left p-3 rounded-xl border transition-all ${
                      analysisScope === 'replace-consolidated'
                        ? 'bg-cyan-600/15 border-cyan-500 text-white shadow-sm'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <div className="text-xs font-bold">Ganti Semua → SVG Terpadu</div>
                    <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                      Seluruh {detectedImages.length} gambar diganti; gambar sejenis digabung jadi 4–10
                      infografik/skema kaya.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAnalysisScope('replace-one-to-one')}
                    className={`text-left p-3 rounded-xl border transition-all ${
                      analysisScope === 'replace-one-to-one'
                        ? 'bg-cyan-600/15 border-cyan-500 text-white shadow-sm'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <div className="text-xs font-bold">Ganti Semua → 1-per-1</div>
                    <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                      Setiap 1 gambar lama dibuatkan 1 SVG pengganti khusus di posisi persisnya.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAnalysisScope('recommended')}
                    className={`text-left p-3 rounded-xl border transition-all ${
                      analysisScope === 'recommended'
                        ? 'bg-blue-600/15 border-blue-500 text-white shadow-sm'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <div className="text-xs font-bold">Hanya Diagram Utama</div>
                    <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                      Sisip 2–4 diagram inti saja tanpa mengganti foto/gambar lama yang ada.
                    </p>
                  </button>
                </div>

                {/* Strip pratinjau gambar lama yang terdeteksi */}
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {detectedImages.map((img) => (
                    <div
                      key={img.index}
                      className="shrink-0 w-28 rounded-lg border border-slate-800 bg-slate-900 p-1.5 space-y-1"
                    >
                      <div className="flex items-center justify-between text-[10px] font-bold text-cyan-300">
                        <span>IMG #{img.index}</span>
                      </div>
                      {img.src ? (
                        <img
                          src={img.src}
                          alt={img.alt || `Gambar ${img.index}`}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          className="w-full h-14 object-cover rounded bg-slate-950"
                        />
                      ) : (
                        <div className="w-full h-14 rounded bg-slate-950 flex items-center justify-center text-[10px] text-slate-500">
                          Tanpa URL
                        </div>
                      )}
                      <div
                        className="text-[10px] text-slate-400 truncate"
                        title={img.nearestHeading || img.contextAfter}
                      >
                        {img.nearestHeading || img.contextAfter || 'Gambar materi'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="submit"
                disabled={isAnalyzing || isBatchGenerating}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 disabled:opacity-60 disabled:cursor-not-allowed text-white text-xs font-bold shadow-lg shadow-blue-500/20 transition-all"
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    AI Sedang Menganalisis Sub-Bab &amp; Gambar...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    {detectedImages.length > 0 && analysisScope !== 'recommended'
                      ? `Analisis & Rencanakan Pengganti ${detectedImages.length} Gambar`
                      : 'Analisis Naskah & Tentukan Posisi SVG'}
                  </>
                )}
              </button>

              {slots.length > 0 && (
                <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setPreviewTheme('both')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-semibold transition-colors ${
                      previewTheme === 'both'
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Columns2 className="w-3.5 h-3.5" />
                    Keduanya
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTheme('dark')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-semibold transition-colors ${
                      previewTheme === 'dark'
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5" />
                    Gelap
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTheme('light')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-semibold transition-colors ${
                      previewTheme === 'light'
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5" />
                    Terang
                  </button>
                </div>
              )}
            </div>

            {analyzeError && (
              <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-700/50 text-xs text-rose-200 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div className="leading-relaxed">{analyzeError}</div>
              </div>
            )}
          </form>

          {/* Recommendations & Generated Slots */}
          {slots.length > 0 && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1 max-w-2xl">
                  <h3 className="text-sm font-bold text-white">
                    Langkah 2: {slots.length} Rekomendasi Diagram SVG Ditemukan
                  </h3>
                  {articleSummary && (
                    <p className="text-xs text-slate-400 leading-relaxed">{articleSummary}</p>
                  )}
                </div>

                <button
                  type="button"
                  disabled={isBatchGenerating || slots.every((s) => !s.selected)}
                  onClick={handleGenerateAllSelectedSlots}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition-all"
                >
                  {isBatchGenerating ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      {batchProgress
                        ? `Membuat SVG ${batchProgress.current} / ${batchProgress.total}...`
                        : 'Membuat Diagram Terpilih...'}
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-4 h-4" />
                      {(() => {
                        const selected = slots.filter((s) => s.selected);
                        const pending = selected.filter((s) => s.status !== 'done');
                        if (pending.length > 0 && pending.length < selected.length) {
                          return `Lanjutkan SVG Tersisa (${pending.length})`;
                        }
                        if (selected.length > 0 && pending.length === 0) {
                          return `Buat Ulang Semua Terpilih (${selected.length})`;
                        }
                        return `Buat Semua SVG Terpilih (${selected.length})`;
                      })()}
                    </>
                  )}
                </button>
              </div>

              {slots.map((slot, index) => (
                <div
                  key={slot.id}
                  className={`rounded-2xl border p-5 space-y-4 transition-colors ${
                    slot.selected
                      ? 'border-slate-700 bg-slate-900/85'
                      : 'border-slate-800/60 bg-slate-950/50 opacity-70'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setSlots((prev) =>
                            prev.map((item) =>
                              item.id === slot.id ? { ...item, selected: !item.selected } : item
                            )
                          )
                        }
                        className="mt-0.5 text-cyan-400 hover:text-cyan-300"
                        title="Pilih / lewati diagram ini"
                      >
                        {slot.selected ? (
                          <CheckSquare className="w-5 h-5" />
                        ) : (
                          <Square className="w-5 h-5 text-slate-500" />
                        )}
                      </button>

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-800 text-slate-300">
                            #{index + 1} · {slot.sectionHeading}
                          </span>
                          <span
                            className={`text-[11px] font-bold px-2 py-0.5 rounded-md border ${
                              slot.placement === 'hero'
                                ? 'bg-blue-500/15 text-blue-300 border-blue-500/30'
                                : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                            }`}
                          >
                            {slot.placement === 'hero' ? 'Cover Utama (Hero)' : 'Sisip di Materi (Inline)'}
                          </span>
                          {slot.replaceImageIndices && slot.replaceImageIndices.length > 0 && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30">
                              <ArrowRightLeft className="w-3 h-3" />
                              Menggantikan Gambar #{slot.replaceImageIndices.join(', #')}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400">{slot.reason}</p>
                        <p className="text-[11px] text-cyan-300/90 font-mono">
                          {slot.replaceImageIndices && slot.replaceImageIndices.length > 0
                            ? `Posisi Blogger: Otomatis menggantikan tag <img> #${slot.replaceImageIndices.join(', #')} di HTML artikel.`
                            : slot.placement === 'hero'
                            ? 'Posisi Blogger: Baris paling atas artikel (otomatis jadi Cover Utama).'
                            : `Posisi Blogger: Tempel setelah bagian "${slot.insertAfterHint || slot.sectionHeading}".`}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={slot.status === 'loading' || isBatchGenerating}
                      onClick={() => void generateSingleSlotSvg(slot)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-xs font-bold text-white border border-slate-700 transition-colors"
                    >
                      {slot.status === 'loading' ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                          Merancang...
                        </>
                      ) : slot.result ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
                          Buat Ulang SVG
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                          Buat SVG Ini
                        </>
                      )}
                    </button>
                  </div>

                  {/* Quick Editable Slot Controls */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                        Judul Diagram SVG
                      </label>
                      <input
                        type="text"
                        value={slot.diagramTitle}
                        onChange={(e) =>
                          setSlots((prev) =>
                            prev.map((item) =>
                              item.id === slot.id ? { ...item, diagramTitle: e.target.value } : item
                            )
                          )
                        }
                        className="w-full rounded-lg bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:outline-none px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                        Gaya Diagram
                      </label>
                      <select
                        value={slot.diagramStyle}
                        onChange={(e) =>
                          setSlots((prev) =>
                            prev.map((item) =>
                              item.id === slot.id ? { ...item, diagramStyle: e.target.value } : item
                            )
                          )
                        }
                        className="w-full rounded-lg bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:outline-none px-2.5 py-2 text-xs text-white"
                      >
                        {DIAGRAM_STYLE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                        Revisi Bagian Ini (Opsional)
                      </label>
                      <input
                        type="text"
                        value={slot.feedback || ''}
                        onChange={(e) =>
                          setSlots((prev) =>
                            prev.map((item) =>
                              item.id === slot.id ? { ...item, feedback: e.target.value } : item
                            )
                          )
                        }
                        placeholder="Mis. Tambah label IP / port"
                        className="w-full rounded-lg bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:outline-none px-3 py-2 text-xs text-white placeholder-slate-500"
                      />
                    </div>
                  </div>

                  {/* Thumbnail gambar lama yang akan digantikan slot ini */}
                  {slot.replaceImageIndices && slot.replaceImageIndices.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="text-[11px] font-semibold text-amber-300">
                        Gambar lama yang digantikan:
                      </span>
                      {slot.replaceImageIndices.map((imgIdx) => {
                        const oldImg = detectedImageMap.get(imgIdx);
                        if (!oldImg) {
                          return (
                            <span
                              key={imgIdx}
                              className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-400"
                            >
                              IMG #{imgIdx}
                            </span>
                          );
                        }
                        return (
                          <div
                            key={imgIdx}
                            className="inline-flex items-center gap-2 px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-300"
                          >
                            {oldImg.src && (
                              <img
                                src={oldImg.src}
                                alt={oldImg.alt || `Gambar ${imgIdx}`}
                                referrerPolicy="no-referrer"
                                loading="lazy"
                                className="w-9 h-7 object-cover rounded"
                              />
                            )}
                            <span className="font-mono text-amber-300">#{imgIdx}</span>
                            {oldImg.alt && (
                              <span className="max-w-[140px] truncate text-slate-400">
                                {oldImg.alt}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {slot.status === 'error' && slot.errorMsg && (
                    <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-700/50 text-xs text-rose-200 flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <span>{slot.errorMsg}</span>
                    </div>
                  )}

                  {slot.result && (
                    <div className="space-y-3 pt-1">
                      <div className="grid grid-cols-1 gap-3">
                        {(previewTheme === 'both' || previewTheme === 'dark') && (
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-400">
                              <Moon className="w-3.5 h-3.5" />
                              Mode Gelap ({slot.result.diagramType} · {slot.result.viewBox})
                            </div>
                            <SvgSandboxPreview svg={slot.result.svg} mode="dark" />
                          </div>
                        )}
                        {(previewTheme === 'both' || previewTheme === 'light') && (
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-400">
                              <Sun className="w-3.5 h-3.5" />
                              Mode Terang ({slot.result.diagramType} · {slot.result.viewBox})
                            </div>
                            <SvgSandboxPreview svg={slot.result.svg} mode="light" />
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleCopySlotSnippet(slot)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
                        >
                          {copiedSlotId === slot.id ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          {copiedSlotId === slot.id
                            ? 'HTML+SVG Tersalin!'
                            : 'Salin HTML+SVG Bagian Ini'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadSvgFile(slot.result!.svg, slot.diagramTitle)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-bold border border-slate-700 transition-colors"
                        >
                          <Download className="w-3.5 h-3.5 text-cyan-400" />
                          Unduh .SVG
                        </button>
                        {slot.placement === 'inline' && (
                          <span className="text-[11px] text-slate-400 ml-auto">
                            Caption: <em className="text-slate-300">{slot.result.caption}</em>
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}

            </div>
          )}

          {/* Langkah 3: Pro Editorial Polish & Export Full Article */}
          {fullArticleText.trim().length > 60 &&
            (completedSlots.length > 0 || fetchedMeta !== null || isLikelyHtmlContent(fullArticleText)) && (
              <div className="rounded-2xl border border-emerald-500/40 bg-emerald-950/15 p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 max-w-2xl">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <ClipboardCheck className="w-4 h-4 text-emerald-400" />
                      Langkah 3: Koreksi Typo, Rapikan Susunan Pro &amp; Ekspor ke Blogger
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {completedSlots.length > 0
                        ? `Naskah + ${completedSlots.length} SVG baru sudah dirakit (${replacedImagesCount} gambar lama digantikan). `
                        : 'Naskah HTML artikel siap dirapikan menjadi format semantik Pro (bersih dari div justify, spasi liar, & warna rusak Mode Gelap). '}
                      Tinggal tempel di <strong className="text-white">Tampilan HTML</strong> Blogger.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={isPolishingPro}
                      onClick={() => void handlePolishProWithAi()}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-60 text-white text-xs font-bold shadow-md shadow-cyan-600/20 transition-colors"
                    >
                      {isPolishingPro ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          Mengoreksi Typo &amp; Struktur Pro...
                        </>
                      ) : (
                        <>
                          <Wand2 className="w-4 h-4" />
                          {polishedResult
                            ? 'Koreksi Ulang Typo & Pro (AI)'
                            : 'Koreksi Typo OCR & Susunan Pro (AI)'}
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleCopyFullArticleHtml()}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition-colors"
                    >
                      {copiedFullArticle ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                      {copiedFullArticle
                        ? 'Artikel Pro Tersalin!'
                        : 'Salin Artikel Pro Siap Tempel'}
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadFullArticleHtml}
                      className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
                    >
                      <Download className="w-4 h-4 text-cyan-400" />
                      Unduh .HTML
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowAssembledHtml((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
                    >
                      <Code2 className="w-4 h-4 text-slate-400" />
                      {showAssembledHtml ? 'Sembunyikan HTML' : 'Lihat Kode HTML'}
                    </button>
                  </div>
                </div>

                {/* Pro Cleaner Toggles & Live Cleanup Stats */}
                <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs">
                  <div className="flex flex-wrap items-center gap-4">
                    <label className="inline-flex items-center gap-2 cursor-pointer text-slate-200">
                      <input
                        type="checkbox"
                        checked={autoProFormat}
                        onChange={(e) => setAutoProFormat(e.target.checked)}
                        className="rounded border-slate-700 bg-slate-900 text-emerald-500 focus:ring-0"
                      />
                      <span>Rapikan &lt;h2&gt;/&lt;h3&gt;, daftar bernomor &amp; hapus inline style</span>
                    </label>

                    {finalCleanStats.imagesRemaining > 0 && (
                      <label className="inline-flex items-center gap-2 cursor-pointer text-amber-300">
                        <input
                          type="checkbox"
                          checked={removeRemainingImagesOnPolish}
                          onChange={(e) => setRemoveRemainingImagesOnPolish(e.target.checked)}
                          className="rounded border-amber-600 bg-slate-900 text-amber-500 focus:ring-0"
                        />
                        <span>
                          Hapus {finalCleanStats.imagesRemaining} sisa gambar lama (&lt;img&gt;) saat
                          koreksi AI
                        </span>
                      </label>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                    {finalCleanStats.repairedDiagrams > 0 && (
                      <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        {finalCleanStats.repairedDiagrams} SVG Rusak Diperbaiki
                      </span>
                    )}
                    {finalCleanStats.extractedShortcodes > 0 && (
                      <span className="px-2 py-0.5 rounded bg-violet-500/15 text-violet-300 border border-violet-500/30">
                        {finalCleanStats.extractedShortcodes} Shortcode Diselamatkan
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                      {finalCleanStats.diagramsPreserved} SVG Terjaga
                    </span>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      {finalCleanStats.headingsNormalized} Subjudul Pro
                    </span>
                    <span className="px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-500/30">
                      {finalCleanStats.listsGrouped} Daftar/Opsi Rapi
                    </span>
                    {finalCleanStats.inlineStylesRemoved > 0 && (
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                        {finalCleanStats.inlineStylesRemoved} style rusak dibersihkan
                      </span>
                    )}
                    <span
                      className={`px-2 py-0.5 rounded border ${
                        finalCleanStats.imagesRemaining === 0
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                          : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                      }`}
                    >
                      {finalCleanStats.imagesRemaining === 0
                        ? '0 gambar lama tersisa'
                        : `${finalCleanStats.imagesRemaining} <img> tersisa`}
                    </span>
                  </div>
                </div>

                {polishError && (
                  <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-700/50 text-xs text-rose-200 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>{polishError}</span>
                  </div>
                )}

                {polishedResult && polishedResult.summaryOfFixes.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-slate-950/90 border border-cyan-500/30 space-y-1.5 text-xs">
                    <div className="font-bold text-cyan-300">
                      Ringkasan Koreksi Pro AI (Semua {polishedResult.stats.diagramsPreserved} SVG tetap aman):
                    </div>
                    <ul className="list-disc list-inside text-slate-300 space-y-0.5">
                      {polishedResult.summaryOfFixes.map((fix, idx) => (
                        <li key={idx}>{fix}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Blogger SEO Search Description Helper */}
                {seoDraft && (
                  <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-cyan-300">
                          Deskripsi Penelusuran SEO Blogger (Siap Tempel)
                        </span>
                        {fetchedMeta?.hasCustomSearchDescription === false && (
                          <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[10px] font-bold">
                            Blog Live Masih Pakai Fallback Umum
                          </span>
                        )}
                      </div>
                      <span
                        className={`text-[11px] font-mono ${
                          seoDraft.trim().length <= 155 ? 'text-emerald-300' : 'text-amber-300'
                        }`}
                      >
                        {seoDraft.trim().length} / 155 karakter
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={seoDraft}
                        onChange={(e) => setSeoDraft(e.target.value)}
                        maxLength={200}
                        className="flex-1 rounded-lg bg-slate-900 border border-slate-700 focus:border-cyan-500 focus:outline-none px-3 py-2 text-xs text-slate-100"
                      />
                      <button
                        type="button"
                        onClick={() => void handleCopySeoDesc()}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-200 border border-slate-700 text-xs font-bold shrink-0 transition-colors"
                      >
                        {copiedSeoDesc ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        {copiedSeoDesc ? 'Deskripsi Disalin' : 'Salin Deskripsi SEO'}
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Tempel di sidebar kanan Editor Postingan Blogger → bagian{' '}
                      <strong className="text-slate-200">Deskripsi Penelusuran</strong> agar cuplikan Google menampilkan ringkasan materi ini.
                    </p>
                  </div>
                )}

                {showAssembledHtml && (
                  <pre className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-cyan-200 overflow-x-auto max-h-80 whitespace-pre-wrap break-all">
                    {finalArticleHtml}
                  </pre>
                )}
              </div>
            )}
        </div>
      ) : (
      /* Main Split Workspace: Left Form / Right Adaptive Preview */
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: FORM INPUTS */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4"
        >
          <div>
            <label className="block text-xs font-bold text-slate-200 mb-1.5">
              Judul Artikel Teori
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Konsep Model Referensi OSI 7 Layer"
              required
              maxLength={180}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:outline-none px-3.5 py-2.5 text-sm text-white placeholder-slate-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-200 mb-1.5">
                Kategori / Mapel
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:outline-none px-3 py-2.5 text-xs font-semibold text-white"
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-200 mb-1.5">
                Gaya Diagram
              </label>
              <select
                value={diagramStyle}
                onChange={(e) => setDiagramStyle(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:outline-none px-3 py-2.5 text-xs font-semibold text-white"
              >
                {DIAGRAM_STYLE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Placement Selection */}
          <div>
            <span className="block text-xs font-bold text-slate-200 mb-1.5">
              Penempatan di Artikel Blogger
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setPlacement('hero')}
                className={`text-left p-3 rounded-xl border transition-all ${
                  placement === 'hero'
                    ? 'bg-blue-600/15 border-blue-500 text-white shadow-sm'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <Layers className="w-3.5 h-3.5 text-cyan-400" />
                  Cover Utama
                </div>
                <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                  Otomatis menggantikan banner cover bawaan artikel.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPlacement('inline')}
                className={`text-left p-3 rounded-xl border transition-all ${
                  placement === 'inline'
                    ? 'bg-blue-600/15 border-blue-500 text-white shadow-sm'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <Code2 className="w-3.5 h-3.5 text-emerald-400" />
                  Sisip di Materi
                </div>
                <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                  Tampil di tengah paragraf lengkap dengan caption.
                </p>
              </button>
            </div>
          </div>

          {/* Content / Material Input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-200">
                Ringkasan / Poin Materi Teori
              </label>
              <span className="text-[11px] text-slate-500 font-mono">
                {content.length}/12000
              </span>
            </div>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={6}
              required
              maxLength={12000}
              placeholder="Tempelkan paragraf penjelasan atau poin konsep inti materi dari artikel Blogger..."
              className="w-full rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:outline-none px-3.5 py-2.5 text-xs leading-relaxed text-slate-100 placeholder-slate-500"
            />
          </div>

          {hasSheetMention && (
            <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-700/40 text-xs text-amber-200 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                Teks terdeteksi menyebut tautan Google Sheets. Fitur SVG AI ini dirancang khusus
                untuk artikel modul teori (tanpa embed Google Sheet).
              </span>
            </div>
          )}

          {/* Optional Revision Instructions */}
          <div>
            <label className="block text-xs font-bold text-slate-200 mb-1.5">
              Instruksi Revisi (Opsional)
            </label>
            <input
              type="text"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              maxLength={600}
              placeholder="Mis. Tambahkan alamat IP 192.168.10.1 atau ubah jadi 4 blok utama"
              className="w-full rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:outline-none px-3.5 py-2 text-xs text-white placeholder-slate-500"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-bold shadow-lg shadow-blue-500/20 transition-all"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                AI Sedang Merancang Diagram SVG...
              </>
            ) : result ? (
              <>
                <Wand2 className="w-4 h-4" />
                {feedback.trim() ? 'Perbarui SVG Sesuai Revisi' : 'Buat Variasi SVG Baru'}
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Buat SVG dengan AI
              </>
            )}
          </button>

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-700/50 text-xs text-rose-200 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div className="leading-relaxed">{errorMsg}</div>
            </div>
          )}
        </form>

        {/* RIGHT COLUMN: ADAPTIVE PREVIEW & EXPORT */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
            {/* Preview Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white">Pratinjau Adaptif Tema Blog</h3>
                <p className="text-[11px] text-slate-400">
                  Cek keterbacaan teks &amp; kontras di Mode Gelap maupun Mode Terang sebelum disalin.
                </p>
              </div>

              <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setPreviewTheme('both')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-semibold transition-colors ${
                    previewTheme === 'both'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Columns2 className="w-3.5 h-3.5" />
                  Keduanya
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTheme('dark')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-semibold transition-colors ${
                    previewTheme === 'dark'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  Gelap
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTheme('light')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-semibold transition-colors ${
                    previewTheme === 'light'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  Terang
                </button>
              </div>
            </div>

            {/* Preview Canvas */}
            {!result ? (
              <div className="rounded-xl border border-dashed border-slate-700 bg-slate-950/60 p-10 text-center space-y-3">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div className="space-y-1 max-w-md mx-auto">
                  <h4 className="text-sm font-bold text-slate-200">
                    Siap Membuat Ilustrasi SVG Artikel Teori
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Pilih salah satu contoh cepat di atas atau masukkan judul serta ringkasan
                    materi di panel kiri, lalu klik <strong className="text-cyan-300">Buat SVG dengan AI</strong>.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Result Metadata */}
                <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        {result.diagramType}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        viewBox: {result.viewBox}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300">{result.conceptSummary}</p>
                  </div>
                </div>

                {/* Dark / Light Preview Panels */}
                <div className="space-y-3">
                  {(previewTheme === 'both' || previewTheme === 'dark') && (
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-400">
                        <Moon className="w-3.5 h-3.5" />
                        Tampilan Network Ops Gelap
                      </div>
                      <SvgSandboxPreview svg={result.svg} mode="dark" />
                    </div>
                  )}

                  {(previewTheme === 'both' || previewTheme === 'light') && (
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-400">
                        <Sun className="w-3.5 h-3.5" />
                        Tampilan Mode Terang
                      </div>
                      <SvgSandboxPreview svg={result.svg} mode="light" />
                    </div>
                  )}
                </div>

                {placement === 'inline' && result.caption && (
                  <div className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300 text-center">
                    <span className="text-slate-500 mr-1.5">Caption:</span>
                    {result.caption}
                  </div>
                )}

                {/* Export Actions */}
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleCopySnippet}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition-colors"
                  >
                    {copiedHtml ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copiedHtml ? 'Kode HTML+SVG Tersalin!' : 'Salin HTML+SVG (Blogger)'}
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadSvg}
                    className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-bold border border-slate-700 transition-colors"
                  >
                    <Download className="w-4 h-4 text-cyan-400" />
                    Unduh .SVG
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowCodeBox((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 text-xs font-semibold border border-slate-800 ml-auto transition-colors"
                  >
                    <Code2 className="w-4 h-4 text-slate-400" />
                    {showCodeBox ? 'Sembunyikan HTML' : 'Lihat Kode HTML'}
                    {showCodeBox ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {showCodeBox && (
                  <pre className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-cyan-200 overflow-x-auto max-h-64 whitespace-pre-wrap break-all">
                    {bloggerHtmlSnippet}
                  </pre>
                )}
              </div>
            )}
          </div>

          {/* Blogger Paste Instructions */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-xs text-slate-300 space-y-2">
            <div className="flex items-center gap-2 font-bold text-white">
              <Info className="w-4 h-4 text-cyan-400 shrink-0" />
              Cara Menempelkan ke Artikel Teori di Blogger
            </div>
            <ol className="list-decimal list-inside space-y-1 text-slate-400 leading-relaxed">
              <li>
                Pastikan template <strong className="text-slate-200">.XML</strong> terbaru dari studio
                ini sudah terpasang di <strong className="text-slate-200">Blogger → Tema → Edit HTML</strong>.
              </li>
              <li>
                Buka artikel teori di dashboard Blogger lalu ubah editor ke{' '}
                <strong className="text-slate-200">Tampilan HTML</strong> (ikon pensil /{' '}
                <code className="text-cyan-300">&lt;&gt;</code>).
              </li>
              <li>
                Untuk pilihan <strong className="text-slate-200">Cover Utama</strong>, tempel di baris
                paling atas artikel; untuk <strong className="text-slate-200">Sisip di Materi</strong>,
                tempel di bawah paragraf penjelasan terkait.
              </li>
              <li>
                Klik <strong className="text-slate-200">Perbarui / Publikasikan</strong> dan selesai.
              </li>
            </ol>
          </div>
        </div>
      </div>
      )}
    </div>
  );
}
