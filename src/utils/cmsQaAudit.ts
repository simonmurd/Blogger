import type {
  Below100DivisionTarget,
  Below100ScanSummary,
  Below100WorkSuggestion,
  ErlanggaAuditNote,
  ErlanggaCmsPost,
  FiveGateQcReport,
  FiveGateScoreBreakdown,
  FiveGateStatusItem,
  MediaAuditStatusLabel,
  ProBloggerAuditReport,
  ProMediaAuditItem,
} from '../types/erlanggaCms';
import { TJKT_FASE_F_CATALOG, matchCatalogItemToPost } from '../data/tjktFaseFCatalog';

export interface DeterministicRubricReport {
  completedRubrics: number;
  totalRubrics: number;
  notes: ErlanggaAuditNote[];
}

const GENERIC_ALT_PATTERNS = /^(|image|img|foto|gambar|picture|photo|screenshot|untitled|diagram|pasted image|\d+)$/i;
const LOW_RES_BLOGGER_PATH_RE = /\/(?:s(?:120|160|200|240|320|400|480)|w(?:160|200|320|400)-h\d+)(?:-c)?\//i;
const TECHNICAL_DIAGRAM_KEYWORD_RE =
  /\b(topologi|vlan|trunk|k3lh|subnet|routing|osi|tcp\/ip|kabel|crimping|rj45|server|prosedur|alur kerja|flowchart|mikrotik|switch|router|firewall|arsitektur|algoritma)\b/i;

function getAttr(tag: string, attrName: string): string {
  const re = new RegExp(`\\b${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i');
  const m = tag.match(re);
  return (m?.[1] ?? m?.[2] ?? m?.[3] ?? '').trim();
}

function stripTags(html: string): string {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function auditHtmlMediaTags(
  html: string,
  sectionLabel = 'Konten Artikel'
): ProMediaAuditItem[] {
  const items: ProMediaAuditItem[] = [];
  const rawHtml = String(html || '');

  // Inspect every <img> tag
  const imgMatches = rawHtml.match(/<img\b[^>]*>/gi) || [];
  imgMatches.forEach((imgTag, idx) => {
    const src = getAttr(imgTag, 'src');
    const alt = getAttr(imgTag, 'alt');
    const widthRaw = Number(getAttr(imgTag, 'width')) || 0;
    const heightRaw = Number(getAttr(imgTag, 'height')) || 0;
    const reasons: string[] = [];
    let statusLabel: MediaAuditStatusLabel = 'OK';

    const isBase64 = /^data:image\//i.test(src);
    const isLowResBloggerUrl = LOW_RES_BLOGGER_PATH_RE.test(src);
    const isTinyDimension =
      (widthRaw > 0 && widthRaw < 480) || (heightRaw > 0 && heightRaw < 240);
    const isOversizedDimension = widthRaw > 800;
    const hasWeakAlt = !alt || GENERIC_ALT_PATTERNS.test(alt) || alt.length < 8;

    if (!src) {
      statusLabel = 'PERLU UPGRADE GAMBAR';
      reasons.push('Tag <img> tidak memiliki atribut src yang valid.');
    } else {
      if (isLowResBloggerUrl || isTinyDimension) {
        statusLabel = 'PERLU UPGRADE GAMBAR';
        reasons.push(
          'Resolusi gambar terlalu kecil/berpotensi buram atau pecah saat tampil penuh di layar modern maupun ponsel.'
        );
      }
      if (hasWeakAlt) {
        if (statusLabel === 'OK') statusLabel = 'PERLU UPGRADE GAMBAR';
        reasons.push(
          'Teks alt kosong atau belum deskriptif (penting untuk SEO gambar & aksesibilitas siswa).'
        );
      }
      if (isBase64) {
        const approxBytes = Math.floor((src.length * 3) / 4);
        statusLabel = 'PERLU KOMPRESI/RESIZE';
        reasons.push(
          `Gambar masih berbentuk base64 inline (~${Math.max(1, Math.round(approxBytes / 1024))} KB) yang memperlambat Blogger; optimasi maks 800px lalu unggah ke Drive.`
        );
      } else if (isOversizedDimension) {
        if (statusLabel === 'OK') statusLabel = 'PERLU KOMPRESI/RESIZE';
        reasons.push(
          `Lebar gambar (${widthRaw}px) melebihi standar 800px; disarankan kompresi Canvas maks 800px agar ringan di jaringan seluler.`
        );
      }
    }

    if (reasons.length === 0) {
      reasons.push('Alt teks deskriptif tersedia dan ukuran gambar proporsional.');
    }

    items.push({
      id: `media-img-${sectionLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${idx + 1}`,
      sourceType: 'IMG_HTML',
      title: alt || `Gambar Inline #${idx + 1}`,
      sectionLabel,
      srcPreview: isBase64 ? 'data:image/... (base64 inline)' : src.slice(0, 120),
      altText: alt,
      statusLabel,
      reasons,
      recommendedAction:
        statusLabel === 'OK'
          ? 'Media sudah layak tayang.'
          : statusLabel === 'PERLU KOMPRESI/RESIZE'
          ? 'Kompres maks 800px & unggah via Studio Visual & Gambar ke Google Drive.'
          : 'Ganti dengan SVG Diagram (0 token) atau gambar resolusi tajam + isi alt deskriptif.',
      quickTarget: 'visuals',
    });
  });

  // Inspect inline <svg> blocks in raw HTML
  const svgMatches = rawHtml.match(/<svg\b[\s\S]*?<\/svg>/gi) || [];
  svgMatches.forEach((svgBlock, idx) => {
    const ariaLabel = getAttr(svgBlock, 'aria-label');
    const hasViewBox = /\bviewBox\s*=\s*["'][^"']+["']/i.test(svgBlock);
    const hasTrappedShortcode = /sm-auto-svg|&lt;svg/i.test(svgBlock);
    const reasons: string[] = [];
    let statusLabel: MediaAuditStatusLabel = 'OK';

    if (hasTrappedShortcode) {
      statusLabel = 'PERLU UPGRADE GAMBAR';
      reasons.push('SVG mengandung shortcode atau tag ter-escape yang rusak dari editor Blogger.');
    } else if (!hasViewBox) {
      statusLabel = 'PERLU KOMPRESI/RESIZE';
      reasons.push('SVG belum memiliki atribut viewBox sehingga berisiko terpotong di layar mobile.');
    }
    if (!ariaLabel) {
      if (statusLabel === 'OK') statusLabel = 'PERLU UPGRADE GAMBAR';
      reasons.push('SVG belum memiliki aria-label atau caption penjelas konsep.');
    }
    if (reasons.length === 0) {
      reasons.push('Diagram SVG responsif dengan viewBox dan label aksesibilitas lengkap.');
    }

    items.push({
      id: `media-svg-${sectionLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${idx + 1}`,
      sourceType: 'SVG_HTML',
      title: ariaLabel || `Diagram SVG #${idx + 1}`,
      sectionLabel,
      srcPreview: '<svg> inline vector',
      altText: ariaLabel,
      statusLabel,
      reasons,
      recommendedAction:
        statusLabel === 'OK'
          ? 'Diagram vektor tajam dan hemat bandwidth.'
          : 'Perbaiki atau regenerasi ulang via Studio Visual & Gambar (SVG 0-token).',
      quickTarget: 'visuals',
    });
  });

  return items;
}

export function runDeterministicErlanggaAudit(post: ErlanggaCmsPost): DeterministicRubricReport {
  const notes: ErlanggaAuditNote[] = [];
  let totalRubrics = 0;
  let completedRubrics = 0;

  const checkRubric = (
    ok: boolean,
    category: 'visual' | 'seo_structure' | 'curriculum_quiz',
    section: string,
    severity: 'critical' | 'warning' | 'info',
    message: string,
    suggested_fix: string,
    quick_target: 'visuals' | 'editor'
  ) => {
    totalRubrics += 1;
    if (ok) {
      completedRubrics += 1;
    } else {
      notes.push({
        id: `det-${notes.length + 1}`,
        severity,
        category,
        section,
        message,
        suggested_fix,
        quick_target,
        resolved: false,
      });
    }
  };

  checkRubric(
    Boolean(post.meta.kd_pengetahuan.trim() && post.meta.kd_keterampilan.trim()),
    'curriculum_quiz',
    'Kompetensi Dasar (KD)',
    'critical',
    'KD Pengetahuan atau KD Keterampilan pada metadata bab belum lengkap.',
    'Lengkapi rumusan KD Pengetahuan dan KD Keterampilan sesuai CP Kurikulum Merdeka.',
    'editor'
  );

  checkRubric(
    Boolean(post.pendahuluan.teks_pengantar.trim().length >= 30 && post.pendahuluan.pertanyaan_pemantik.trim()),
    'seo_structure',
    'Pendahuluan',
    'warning',
    'Teks pengantar masih terlalu singkat atau Pertanyaan Pemantik belum diisi.',
    'Tambahkan paragraf konteks nyata dan 1 pertanyaan pemantik di blok Pendahuluan.',
    'editor'
  );

  checkRubric(
    post.sub_bab.length >= 1,
    'seo_structure',
    'Sub-Bab Materi',
    'critical',
    'Belum ada Sub-Bab materi di dalam bab ini.',
    'Tambahkan minimal 1 sub-bab (mis. Sub-Bab A) beserta uraian materi.',
    'editor'
  );

  for (const sub of post.sub_bab) {
    const label = `Sub-Bab ${sub.kode_sub}`;
    checkRubric(
      Boolean(stripTags(sub.uraian_html).length >= 40),
      'curriculum_quiz',
      label,
      'critical',
      `${label} (${sub.judul_sub}) memiliki uraian materi yang terlalu singkat.`,
      `Perkaya uraian materi pada ${label} agar minimal memuat 2 paragraf konsep inti yang mudah dipahami siswa SMK.`,
      'editor'
    );
    checkRubric(
      Boolean(sub.info_tik.trim()),
      'curriculum_quiz',
      label,
      'warning',
      `Kotak "Info TIK" pada ${label} masih kosong.`,
      `Tambahkan 1 kotak wawasan praktis Info TIK yang relevan dengan ${sub.judul_sub}.`,
      'editor'
    );
    checkRubric(
      sub.arti_kata.length >= 1,
      'curriculum_quiz',
      label,
      'info',
      `Glosarium "Arti Kata" pada ${label} belum memiliki istilah teknis.`,
      `Tambahkan 1–2 istilah penting beserta definisi singkatnya pada ${label}.`,
      'editor'
    );
    checkRubric(
      Boolean(
        sub.contoh_soal.soal.trim().length >= 15 &&
        sub.contoh_soal.penyelesaian.trim().length >= 15
      ),
      'curriculum_quiz',
      label,
      'warning',
      `Rubrik "Contoh & Penyelesaian" pada ${label} masih kosong atau terlalu singkat (<15 karakter).`,
      `Tambahkan 1 kasus contoh soal nyata beserta langkah penyelesaian terstruktur di ${label}.`,
      'editor'
    );
    const totalActivity =
      sub.zona_aktivitas.uji_pengetahuan.length +
      sub.zona_aktivitas.praktikum.length +
      sub.zona_aktivitas.eksperimen.length;
    checkRubric(
      totalActivity >= 1,
      'curriculum_quiz',
      label,
      'warning',
      `Rubrik "Zona Aktivitas" pada ${label} masih kosong.`,
      `Tambahkan minimal 1 tugas Uji Pengetahuan atau Praktikum pada ${label}.`,
      'editor'
    );
  }

  checkRubric(
    post.rangkuman.length >= 2,
    'seo_structure',
    'Rangkuman',
    'warning',
    'Poin Rangkuman bab masih kurang dari 2 butir.',
    'Ringkas konsep inti tiap sub-bab menjadi minimal 2–4 poin Rangkuman.',
    'editor'
  );

  const pgList = post.ulangan_akhir.pilihan_ganda || [];
  const esaiList = post.ulangan_akhir.esai || [];
  const validPgCount = pgList.filter((q) => {
    const filledOpts = (q.opsi || []).filter((o) => String(o || '').trim().length > 0).length;
    return (
      String(q.pertanyaan || '').trim().length >= 10 &&
      filledOpts >= 4 &&
      /^[a-e]$/i.test(String(q.kunci || '').trim()) &&
      String(q.pembahasan || '').trim().length >= 5
    );
  }).length;
  const validEsaiCount = esaiList.filter(
    (e) =>
      String(e.pertanyaan || '').trim().length >= 10 &&
      String(e.kunci_jawaban || '').trim().length >= 10
  ).length;
  const hasPraktik =
    String(post.ulangan_akhir.praktik || '').trim().length >= 15 ||
    (post.ulangan_akhir.praktik_detail || []).some(
      (t) => String(t.judul || '').trim().length >= 4 && String(t.instruksi || '').trim().length >= 10
    );

  checkRubric(
    pgList.length >= 5 &&
      validPgCount === pgList.length &&
      esaiList.length >= 3 &&
      validEsaiCount === esaiList.length,
    'curriculum_quiz',
    'Ulangan Akhir Bab',
    'warning',
    `Evaluasi Ulangan Akhir belum lengkap (PG valid ${validPgCount}/${pgList.length}, target minimal 5 PG lengkap opsi/kunci/pembahasan; Esai valid ${validEsaiCount}/${esaiList.length}, target minimal 3 Esai + kunci jawaban).`,
    'Lengkapi atau susun ulang Bank Soal (10 PG a–e + pembahasan & 5 Esai + kunci/rubrik) via Editor Seksi 5 atau tab Bank Soal.',
    'editor'
  );

  checkRubric(
    hasPraktik,
    'curriculum_quiz',
    'Ulangan Akhir — Tugas Praktik',
    'warning',
    'Tugas Proyek & Praktik pada Ulangan Akhir Bab masih kosong atau terlalu singkat.',
    'Tambahkan minimal 1–2 tugas praktik lapangan/simulasi lengkap dengan panduan kerja.',
    'editor'
  );

  // Check visual consistency & Drive URL readiness
  if (post.visual_assets.length === 0) {
    notes.push({
      id: `det-vis-none`,
      severity: 'warning',
      category: 'visual',
      section: 'Studio Visual',
      message: 'Bab belum memiliki aset visual (Hero SVG atau ilustrasi sub-bab).',
      suggested_fix: 'Buat minimal 1 Hero SVG (0 token) di tab Studio Visual & Gambar.',
      quick_target: 'visuals',
      resolved: false,
    });
  } else {
    for (const vis of post.visual_assets) {
      if (vis.type === 'RASTER_DRIVE' && (!vis.drive_url || !/^https?:\/\//i.test(vis.drive_url))) {
        notes.push({
          id: `det-vis-drive-${vis.id}`,
          severity: 'critical',
          category: 'visual',
          section: 'Studio Visual',
          message: `Gambar raster "${vis.judul}" belum diunggah ke Google Drive (URL Drive kosong).`,
          suggested_fix: `Unggah gambar "${vis.judul}" ke Google Drive via tab Studio Visual agar Blogger memakai link Drive ringan.`,
          quick_target: 'visuals',
          resolved: false,
        });
      }
      if (!vis.caption.trim()) {
        notes.push({
          id: `det-vis-cap-${vis.id}`,
          severity: 'info',
          category: 'visual',
          section: 'Studio Visual',
          message: `Aset visual "${vis.judul}" belum memiliki keterangan/caption gambar.`,
          suggested_fix: `Tambahkan keterangan singkat yang menghubungkan "${vis.judul}" dengan sub-bab terkait.`,
          quick_target: 'visuals',
          resolved: false,
        });
      }
    }
  }

  return {
    completedRubrics,
    totalRubrics,
    notes,
  };
}

export function buildProBloggerAuditReport(post: ErlanggaCmsPost): ProBloggerAuditReport {
  const det = runDeterministicErlanggaAudit(post);
  const mediaAudit: ProMediaAuditItem[] = [];
  const visualsAndMedia: ErlanggaAuditNote[] = [];
  const contentAndSeo: ErlanggaAuditNote[] = [];
  const curriculumAndQuiz: ErlanggaAuditNote[] = [];
  const missingDiagramSuggestions: string[] = [];

  for (const n of det.notes) {
    if (n.category === 'visual') visualsAndMedia.push(n);
    else if (n.category === 'seo_structure') contentAndSeo.push(n);
    else curriculumAndQuiz.push(n);
  }

  // 1. Audit structured visual_assets
  for (const vis of post.visual_assets) {
    const sectionLabel =
      vis.placement === 'hero' ? 'Cover Utama Bab' : `Sub-Bab ${vis.target_sub_kode || '?'}`;

    if (vis.type === 'RASTER_DRIVE') {
      const hasValidDrive = Boolean(vis.drive_url && /^https?:\/\/[^\s"'<>]+$/i.test(vis.drive_url));
      const oversized = Boolean(vis.width && vis.width > 800);
      const lowRes = Boolean(vis.width && vis.width > 0 && vis.width < 480) || LOW_RES_BLOGGER_PATH_RE.test(vis.drive_url || '');
      const weakAlt = !vis.caption.trim() || vis.caption.trim().length < 10;

      let statusLabel: MediaAuditStatusLabel = 'OK';
      const reasons: string[] = [];

      if (!hasValidDrive || lowRes || weakAlt) {
        statusLabel = 'PERLU UPGRADE GAMBAR';
        if (!hasValidDrive) reasons.push('URL gambar Google Drive belum tersedia.');
        if (lowRes) reasons.push('Dimensi gambar berisiko buram/pecah di layar modern.');
        if (weakAlt) reasons.push('Caption/alt deskriptif masih kosong atau terlalu singkat.');
      } else if (oversized) {
        statusLabel = 'PERLU KOMPRESI/RESIZE';
        reasons.push(`Lebar gambar (${vis.width}px) melebihi batas ringan 800px.`);
      } else {
        reasons.push('Gambar Drive terkompresi optimal dan memiliki caption deskriptif.');
      }

      mediaAudit.push({
        id: `asset-${vis.id}`,
        sourceType: 'RASTER_DRIVE',
        title: vis.judul,
        sectionLabel,
        srcPreview: vis.drive_url || '(belum diunggah)',
        altText: vis.caption,
        statusLabel,
        reasons,
        recommendedAction:
          statusLabel === 'OK'
            ? 'Aset gambar sudah layak publikasi.'
            : 'Kompres & unggah ulang lewat Studio Visual & Gambar (maks 800px JPEG).',
        quickTarget: 'visuals',
      });
    } else if (vis.type === 'SVG') {
      const hasViewBox = /\bviewBox\s*=/i.test(vis.svg_code || '');
      const weakCaption = !vis.caption.trim();
      const statusLabel: MediaAuditStatusLabel =
        !vis.svg_code || !hasViewBox || weakCaption ? 'PERLU UPGRADE GAMBAR' : 'OK';
      const reasons =
        statusLabel === 'OK'
          ? ['Diagram SVG vektor tajam di semua resolusi (0 token gambar).']
          : [
              !vis.svg_code ? 'Kode SVG kosong.' : '',
              !hasViewBox ? 'SVG belum memiliki viewBox responsif.' : '',
              weakCaption ? 'Caption penjelas diagram belum diisi.' : '',
            ].filter(Boolean);

      mediaAudit.push({
        id: `asset-${vis.id}`,
        sourceType: 'SVG',
        title: vis.judul,
        sectionLabel,
        srcPreview: 'Diagram Vektor SVG (0 Token)',
        altText: vis.caption,
        statusLabel,
        reasons,
        recommendedAction:
          statusLabel === 'OK'
            ? 'SVG siap tayang.'
            : 'Perbarui diagram & caption melalui Studio Visual & Gambar.',
        quickTarget: 'visuals',
      });
    } else {
      mediaAudit.push({
        id: `asset-${vis.id}`,
        sourceType: 'MOCKUP_HTML',
        title: vis.judul,
        sectionLabel,
        srcPreview: 'Mockup HTML Inline (0 Token)',
        altText: vis.caption,
        statusLabel: vis.mockup_html ? 'OK' : 'PERLU UPGRADE GAMBAR',
        reasons: vis.mockup_html
          ? ['Mockup tabel/CLI HTML ringan dan tajam di mobile.']
          : ['Konten mockup HTML kosong.'],
        recommendedAction: vis.mockup_html ? 'Siap tayang.' : 'Isi ulang mockup di Studio Visual.',
        quickTarget: 'visuals',
      });
    }
  }

  // 2. Scan embedded <img> and <svg> tags inside sub_bab.uraian_html + detect technical sections lacking visuals
  for (const sub of post.sub_bab) {
    const inlineMedia = auditHtmlMediaTags(sub.uraian_html, `Sub-Bab ${sub.kode_sub}`);
    for (const item of inlineMedia) {
      mediaAudit.push(item);
      if (item.statusLabel !== 'OK') {
        visualsAndMedia.push({
          id: `note-${item.id}`,
          severity: item.statusLabel === 'PERLU UPGRADE GAMBAR' ? 'warning' : 'critical',
          category: 'visual',
          section: item.sectionLabel,
          message: `[${item.statusLabel}] ${item.title}: ${item.reasons.join(' ')}`,
          suggested_fix: item.recommendedAction,
          quick_target: 'visuals',
          resolved: false,
        });
      }
    }

    const plain = stripTags(sub.uraian_html);
    const hasVisualForSub =
      post.visual_assets.some(
        (v) =>
          v.placement === 'inline' &&
          String(v.target_sub_kode || '').toUpperCase() === sub.kode_sub.toUpperCase()
      ) || inlineMedia.length > 0;

    if (!hasVisualForSub && TECHNICAL_DIAGRAM_KEYWORD_RE.test(`${sub.judul_sub} ${plain}`)) {
      const suggestion = `Sub-Bab ${sub.kode_sub} (${sub.judul_sub}) membahas konsep teknis visual; sangat disarankan menambahkan diagram SVG atau ilustrasi agar siswa mudah memahami alurnya.`;
      missingDiagramSuggestions.push(suggestion);
      visualsAndMedia.push({
        id: `vis-missing-diag-${sub.kode_sub}`,
        severity: 'warning',
        category: 'visual',
        section: `Sub-Bab ${sub.kode_sub}`,
        message: `[PERLU UPGRADE GAMBAR] ${suggestion}`,
        suggested_fix: `Buat diagram SVG konseptual (0 token) untuk Sub-Bab ${sub.kode_sub} di Studio Visual & Gambar.`,
        quick_target: 'visuals',
        resolved: false,
      });
    }

    // Check paragraph readability (long wall-of-text > 105 words)
    const pMatches = sub.uraian_html.match(/<p\b[^>]*>[\s\S]*?<\/p>/gi) || [];
    const hasWallOfText = pMatches.some((p) => stripTags(p).split(/\s+/).length > 105);
    if (hasWallOfText || (plain.length > 500 && !/<(ul|ol|table|h3)\b/i.test(sub.uraian_html))) {
      contentAndSeo.push({
        id: `seo-readability-${sub.kode_sub}`,
        severity: 'info',
        category: 'seo_structure',
        section: `Sub-Bab ${sub.kode_sub}`,
        message: `Paragraf pada Sub-Bab ${sub.kode_sub} cukup panjang atau belum dipecah ke poin/sub-heading H3/tabel ringkas.`,
        suggested_fix: `Pecah uraian panjang di Sub-Bab ${sub.kode_sub} menjadi paragraf pendek (2–4 kalimat / < 90 kata), daftar poin, atau tabel perbandingan.`,
        quick_target: 'editor',
        resolved: false,
      });
    }
  }

  // 3. SEO & Metadata checks (Title, Meta Description, Labels)
  const titleLen = post.meta.judul_bab.trim().length;
  if (titleLen < 25 || titleLen > 80) {
    contentAndSeo.push({
      id: 'seo-title-len',
      severity: 'warning',
      category: 'seo_structure',
      section: 'Metadata SEO',
      message: `Panjang judul (${titleLen} karakter) kurang ideal untuk hasil pencarian Google (target 30–75 karakter).`,
      suggested_fix: 'Pertajam judul bab agar mengandung kata kunci utama TJKT/KKA dan tetap ringkas di mobile.',
      quick_target: 'editor',
      resolved: false,
    });
  }

  const seoDescLen = (post.meta.seo_description || '').trim().length;
  if (seoDescLen < 70 || seoDescLen > 165) {
    contentAndSeo.push({
      id: 'seo-meta-desc',
      severity: 'warning',
      category: 'seo_structure',
      section: 'Meta Description',
      message:
        seoDescLen === 0
          ? 'Ringkasan / Meta Description SEO belum diisi.'
          : `Panjang Meta Description (${seoDescLen} karakter) sebaiknya berada di kisaran 90–155 karakter.`,
      suggested_fix: 'Tambahkan ringkasan SEO padat 120–150 karakter yang merangkum manfaat belajar bab ini.',
      quick_target: 'editor',
      resolved: false,
    });
  }

  if (post.meta.labels.length < 2) {
    contentAndSeo.push({
      id: 'seo-labels-min',
      severity: 'info',
      category: 'seo_structure',
      section: 'Label Blogger',
      message: 'Label/kategori Blogger masih kurang dari 2 tag.',
      suggested_fix: 'Sertakan 2–5 label spesifik seperti TJKT, Kurikulum Merdeka, Kelas X, atau topik inti bab.',
      quick_target: 'editor',
      resolved: false,
    });
  }

  // Calculate 0–100 Publication Readiness Score
  const mediaTotal = Math.max(1, mediaAudit.length);
  const mediaOkCount = mediaAudit.filter((m) => m.statusLabel === 'OK').length;
  const mediaUpgradePenalty = mediaAudit.filter((m) => m.statusLabel !== 'OK').length * 6;
  const missingDiagPenalty = missingDiagramSuggestions.length * 5;
  const rawVisualScore =
    post.visual_assets.length === 0 && mediaAudit.length === 0
      ? 14
      : Math.round((mediaOkCount / mediaTotal) * 35) - Math.min(18, mediaUpgradePenalty + missingDiagPenalty);
  const visualScore = Math.max(0, Math.min(35, rawVisualScore));

  const seoDeductions = contentAndSeo.reduce(
    (sum, n) => sum + (n.severity === 'critical' ? 10 : n.severity === 'warning' ? 5 : 3),
    0
  );
  const seoStructureScore = Math.max(0, Math.min(35, 35 - seoDeductions));

  const rubricRatio = det.totalRubrics > 0 ? det.completedRubrics / det.totalRubrics : 1;
  const quizDeductions = curriculumAndQuiz.reduce(
    (sum, n) => sum + (n.severity === 'critical' ? 6 : n.severity === 'warning' ? 3 : 1),
    0
  );
  const curriculumQuizScore = Math.max(
    0,
    Math.min(30, Math.round(rubricRatio * 30) - Math.min(12, quizDeductions))
  );

  const publicationScore = Math.max(
    0,
    Math.min(100, visualScore + seoStructureScore + curriculumQuizScore)
  );

  const baseReport: ProBloggerAuditReport = {
    publicationScore,
    scoreBreakdown: {
      visualScore,
      seoStructureScore,
      curriculumQuizScore,
    },
    mediaAudit,
    groupedIssues: {
      visualsAndMedia,
      contentAndSeo,
      curriculumAndQuiz,
    },
    missingDiagramSuggestions,
    auditedAt: new Date().toISOString(),
  };

  return {
    ...baseReport,
    fiveGateQc: evaluateFiveGateQc(post, {
      revisionCyclesUsed: post.last_audit_report?.fiveGateQc?.revisionCyclesUsed ?? 0,
      writerEngine: post.last_audit_report?.fiveGateQc?.writerEngine,
      writerSlotId: post.last_audit_report?.fiveGateQc?.writerSlotId,
      auditorEngine: post.last_audit_report?.fiveGateQc?.auditorEngine,
      auditorSlotId: post.last_audit_report?.fiveGateQc?.auditorSlotId,
      editorialNotes: post.last_audit_report?.fiveGateQc?.editorialNotes,
      baseReport,
    }),
    ...(post.last_audit_report?.legacySnapshot
      ? { legacySnapshot: post.last_audit_report.legacySnapshot }
      : {}),
  };
}

export function countPostWords(post: ErlanggaCmsPost): number {
  const chunks: string[] = [
    post.meta.judul_bab,
    post.meta.kd_pengetahuan,
    post.meta.kd_keterampilan,
    post.pendahuluan.teks_pengantar,
    post.pendahuluan.pertanyaan_pemantik,
    ...post.rangkuman,
    post.ulangan_akhir.praktik,
  ];
  for (const sub of post.sub_bab) {
    chunks.push(sub.judul_sub, stripTags(sub.uraian_html), sub.info_tik);
    chunks.push(sub.contoh_soal?.soal || '', sub.contoh_soal?.penyelesaian || '');
    for (const ak of sub.arti_kata || []) {
      chunks.push(ak.istilah, ak.definisi);
    }
  }
  return chunks
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export function evaluateFiveGateQc(
  post: ErlanggaCmsPost,
  options?: {
    revisionCyclesUsed?: number;
    writerEngine?: string;
    writerSlotId?: string;
    auditorEngine?: string;
    auditorSlotId?: string;
    editorialNotes?: string[];
    aiBreakdownOverride?: Partial<FiveGateScoreBreakdown>;
    baseReport?: ProBloggerAuditReport;
  }
): FiveGateQcReport {
  const wordCount = countPostWords(post);
  const allSubHtml = post.sub_bab.map((s) => s.uraian_html || '').join('\n');
  const hasCliBlock = /<pre\b[^>]*>[\s\S]*?<code\b|<code\b/i.test(allSubHtml);
  const hasComparisonTable = /<table\b[\s\S]*?<tr\b/i.test(allSubHtml);

  const validSvgAssets = post.visual_assets.filter((v) => {
    if (v.type !== 'SVG' || !v.svg_code) return false;
    const code = v.svg_code;
    return (
      /<svg\b/i.test(code) &&
      /<\/svg>/i.test(code) &&
      /\bviewBox\s*=\s*["'][^"']+["']/i.test(code)
    );
  });
  const hasValidSvg = validSvgAssets.length >= 1;

  const pgList = post.ulangan_akhir?.pilihan_ganda || [];
  const mcCount = pgList.length;
  const esaiCount = (post.ulangan_akhir?.esai || []).length;
  const praktikCount = (post.ulangan_akhir?.praktik_detail || []).length;

  // 1. Akurasi Teknis (max 25)
  let akurasiTeknis = 0;
  if (post.meta.kd_pengetahuan.trim() && post.meta.kd_keterampilan.trim()) akurasiTeknis += 6;
  if (post.sub_bab.length >= 3) akurasiTeknis += 6;
  else if (post.sub_bab.length >= 1) akurasiTeknis += 3;
  if (hasCliBlock) akurasiTeknis += 7;
  const exampleCount = post.sub_bab.filter(
    (s) => s.contoh_soal?.soal?.trim().length >= 15 && s.contoh_soal?.penyelesaian?.trim().length >= 15
  ).length;
  if (exampleCount >= 2) akurasiTeknis += 6;
  else if (exampleCount === 1) akurasiTeknis += 4;

  // 2. Pedagogi Erlangga (max 20)
  let pedagogiErlangga = 0;
  if (
    post.pendahuluan.teks_pengantar.trim().length >= 50 &&
    post.pendahuluan.pertanyaan_pemantik.trim().length >= 10
  ) {
    pedagogiErlangga += 5;
  }
  if (hasComparisonTable) pedagogiErlangga += 5;
  const infoTikCount = post.sub_bab.filter((s) => s.info_tik?.trim().length >= 15).length;
  if (infoTikCount >= 2) pedagogiErlangga += 4;
  else if (infoTikCount === 1) pedagogiErlangga += 2;
  const glosCount = post.sub_bab.filter((s) => (s.arti_kata || []).length >= 1).length;
  if (glosCount >= 2) pedagogiErlangga += 2;
  if ((post.rangkuman || []).filter((r) => r.trim().length >= 10).length >= 4) {
    pedagogiErlangga += 4;
  } else if ((post.rangkuman || []).length >= 2) {
    pedagogiErlangga += 2;
  }

  // 3. Validitas SVG (max 20)
  let validitasSvg = 0;
  if (hasValidSvg) {
    validitasSvg += 15;
    if (validSvgAssets.every((v) => v.judul?.trim() && v.caption?.trim())) {
      validitasSvg += 5;
    } else {
      validitasSvg += 2;
    }
  } else if (post.visual_assets.length > 0) {
    validitasSvg += 6;
  }

  // 4. Bahasa Baku & HTML (max 15)
  let bahasaHtml = 0;
  const hasCleanHeadings = /<h3\b/i.test(allSubHtml) && /<(ul|ol)\b/i.test(allSubHtml);
  const hasUnsafeTags = /<(script|font|marquee)\b/i.test(allSubHtml);
  if (!hasUnsafeTags) bahasaHtml += 3;
  if (hasCleanHeadings) bahasaHtml += 4;
  else if (/<p\b/i.test(allSubHtml)) bahasaHtml += 2;
  if (wordCount >= 1450) bahasaHtml += 8;
  else if (wordCount >= 1000) bahasaHtml += 6;
  else if (wordCount >= 600) bahasaHtml += 4;
  else if (wordCount >= 250) bahasaHtml += 2;

  // 5. Kualitas 15 Soal (max 20)
  let kualitasSoal = 0;
  if (mcCount >= 15) kualitasSoal += 10;
  else if (mcCount >= 10) kualitasSoal += 7;
  else if (mcCount >= 5) kualitasSoal += 4;
  const completeMc = pgList.filter(
    (q) =>
      q.pertanyaan?.trim().length >= 10 &&
      Array.isArray(q.opsi) &&
      q.opsi.length >= 4 &&
      Boolean(q.kunci?.trim()) &&
      Boolean(q.pembahasan?.trim().length >= 10)
  ).length;
  if (completeMc >= 15) kualitasSoal += 6;
  else if (completeMc >= 10) kualitasSoal += 4;
  else if (completeMc >= 5) kualitasSoal += 2;
  if (esaiCount >= 3 || praktikCount >= 1 || post.ulangan_akhir.praktik?.trim().length >= 30) {
    kualitasSoal += 4;
  }

  const aiOv = options?.aiBreakdownOverride;
  const breakdown: FiveGateScoreBreakdown = {
    akurasiTeknis: Math.min(25, Math.max(0, aiOv?.akurasiTeknis ?? akurasiTeknis)),
    pedagogiErlangga: Math.min(20, Math.max(0, aiOv?.pedagogiErlangga ?? pedagogiErlangga)),
    validitasSvg: Math.min(20, Math.max(0, aiOv?.validitasSvg ?? validitasSvg)),
    bahasaHtml: Math.min(15, Math.max(0, aiOv?.bahasaHtml ?? bahasaHtml)),
    kualitasSoal: Math.min(20, Math.max(0, aiOv?.kualitasSoal ?? kualitasSoal)),
  };

  const totalScore = Math.max(
    0,
    Math.min(
      100,
      breakdown.akurasiTeknis +
        breakdown.pedagogiErlangga +
        breakdown.validitasSvg +
        breakdown.bahasaHtml +
        breakdown.kualitasSoal
    )
  );
  const passed = totalScore >= 95;
  const editorialStatus: FiveGateQcReport['editorialStatus'] = passed
    ? 'LOLOS_TERBIT'
    : 'REVISI_REDAKSI';

  const dimensions: Array<{ key: string; ratio: number; label: string }> = [
    { key: 'materi_cli', ratio: breakdown.akurasiTeknis / 25, label: 'Akurasi Teknis & CLI' },
    { key: 'pedagogi', ratio: breakdown.pedagogiErlangga / 20, label: 'Pedagogi Erlangga & Tabel' },
    { key: 'svg', ratio: breakdown.validitasSvg / 20, label: 'Validitas Diagram SVG' },
    { key: 'bahasa_kata', ratio: breakdown.bahasaHtml / 15, label: 'Panjang Kata (1.500–2.500) & HTML' },
    { key: 'soal_15', ratio: breakdown.kualitasSoal / 20, label: 'Kelengkapan 15 Soal HOTS' },
  ];
  dimensions.sort((a, b) => a.ratio - b.ratio);
  const weakestArea = dimensions[0] && dimensions[0].ratio < 1 ? dimensions[0].label : undefined;

  const autoNotes: string[] = [...(options?.editorialNotes || [])];
  if (!hasCliBlock) autoNotes.push('Tambahkan blok perintah CLI MikroTik/Linux/Cisco (<pre><code>) agar Akurasi Teknis maksimal.');
  if (!hasComparisonTable) autoNotes.push('Tambahkan minimal 1 tabel perbandingan (<table>) pada sub-bab materi.');
  if (wordCount < 1450) autoNotes.push(`Total kata saat ini ${wordCount} kata; target standar buku Erlangga 1.500–2.500 kata.`);
  if (!hasValidSvg) autoNotes.push('Tambahkan minimal 1 diagram <svg viewBox="..."> dengan tag penutup valid.');
  if (mcCount < 15) autoNotes.push(`Baru tersedia ${mcCount} soal Pilihan Ganda; lengkapi menjadi 15 soal (5 C1–C2, 6 C3–C4, 4 C5).`);

  const gates: FiveGateStatusItem[] = [
    {
      gate: 1,
      name: 'Gerbang 1 · Validasi Bahan & Silabus',
      passed: Boolean(post.meta.judul_bab.trim() && post.meta.kd_pengetahuan.trim() && post.sub_bab.length >= 3),
      scoreLabel: post.sub_bab.length >= 3 ? `${post.sub_bab.length} Sub-Bab` : `${post.sub_bab.length}/3 Sub-Bab`,
      detail:
        post.sub_bab.length >= 3
          ? `Judul, CP/TP, dan ${post.sub_bab.length} sub-bab terstruktur (standar 3–5 sub-bab) sudah lengkap.`
          : 'Lengkapi minimal 3–5 sub-bab terstruktur dan rumusan KD/CP.',
    },
    {
      gate: 2,
      name: 'Gerbang 2 · Penulisan Pedagogis & Teknis',
      passed: wordCount >= 1450 && hasCliBlock && hasComparisonTable && (post.rangkuman || []).length >= 4,
      scoreLabel: `${wordCount} kata`,
      detail: `Kata: ${wordCount} (target 1.500–2.500) · CLI: ${hasCliBlock ? 'Ada' : 'Belum'} · Tabel: ${hasComparisonTable ? 'Ada' : 'Belum'}`,
      executorEngine: options?.writerEngine,
      executorSlotId: options?.writerSlotId,
    },
    {
      gate: 3,
      name: 'Gerbang 3 · Verifikasi Visual & SVG',
      passed: hasValidSvg,
      scoreLabel: `${validSvgAssets.length} SVG valid`,
      detail: hasValidSvg
        ? 'Diagram <svg> responsif (viewBox) tervalidasi dengan tag penutup bersih.'
        : 'Belum ada diagram <svg> responsif ber-viewBox yang valid.',
    },
    {
      gate: 4,
      name: 'Gerbang 4 · Uji Kompetensi (15 Soal HOTS)',
      passed: mcCount >= 15 && completeMc >= 15,
      scoreLabel: `${mcCount}/15 PG`,
      detail: `${mcCount} Pilihan Ganda (${completeMc} lengkap kunci + pembahasan), ${esaiCount} Esai.`,
    },
    {
      gate: 5,
      name: 'Gerbang 5 · Sidang Redaksi (≥ 95/100)',
      passed,
      scoreLabel: `${totalScore}/100`,
      detail: passed
        ? 'Memenuhi standar mutu buku teks Erlangga (Lolos Terbit).'
        : `Skor ${totalScore}/100 (< 95) -> Status Revisi Redaksi (${weakestArea || 'optimasi konten'}).`,
      executorEngine: options?.auditorEngine,
      executorSlotId: options?.auditorSlotId,
    },
  ];

  return {
    totalScore,
    passed,
    editorialStatus,
    revisionCyclesUsed: options?.revisionCyclesUsed ?? 0,
    writerEngine: options?.writerEngine,
    writerSlotId: options?.writerSlotId,
    auditorEngine: options?.auditorEngine,
    auditorSlotId: options?.auditorSlotId,
    wordCount,
    mcCount,
    hasCliBlock,
    hasComparisonTable,
    hasValidSvg,
    breakdown,
    gates,
    weakestArea,
    editorialNotes: Array.from(new Set(autoNotes)).slice(0, 8),
    evaluatedAt: new Date().toISOString(),
  };
}

/**
 * Evaluates a live or raw Blogger HTML article in read-only mode without mutating it.
 */
export function auditRawBloggerPostHtml(input: {
  id: string;
  title: string;
  url?: string;
  labels?: string[];
  contentHtml: string;
  seoDescription?: string;
}): ProBloggerAuditReport {
  const html = String(input.contentHtml || '');
  const plainText = stripTags(html);
  const mediaAudit = auditHtmlMediaTags(html, 'Artikel Blogger');
  const visualsAndMedia: ErlanggaAuditNote[] = [];
  const contentAndSeo: ErlanggaAuditNote[] = [];
  const curriculumAndQuiz: ErlanggaAuditNote[] = [];
  const missingDiagramSuggestions: string[] = [];

  mediaAudit.forEach((item) => {
    if (item.statusLabel !== 'OK') {
      visualsAndMedia.push({
        id: `raw-${item.id}`,
        severity: item.statusLabel === 'PERLU UPGRADE GAMBAR' ? 'warning' : 'critical',
        category: 'visual',
        section: item.sectionLabel,
        message: `[${item.statusLabel}] ${item.title}: ${item.reasons.join(' ')}`,
        suggested_fix: item.recommendedAction,
        quick_target: 'visuals',
        resolved: false,
      });
    }
  });

  if (mediaAudit.length === 0 && TECHNICAL_DIAGRAM_KEYWORD_RE.test(`${input.title} ${plainText.slice(0, 2500)}`)) {
    const sug = 'Artikel membahas topik teknis (topologi/jaringan/prosedur/K3LH) namun belum memiliki ilustrasi atau diagram SVG.';
    missingDiagramSuggestions.push(sug);
    visualsAndMedia.push({
      id: 'raw-vis-none',
      severity: 'warning',
      category: 'visual',
      section: 'Media Artikel',
      message: `[PERLU UPGRADE GAMBAR] ${sug}`,
      suggested_fix: 'Impor ke Studio lalu buat Hero/Diagram SVG (0 token) di Studio Visual & Gambar.',
      quick_target: 'visuals',
      resolved: false,
    });
  }

  // Heading structure H2/H3
  const h2Count = (html.match(/<h2\b/gi) || []).length;
  const h3Count = (html.match(/<h3\b/gi) || []).length;
  if (h2Count < 2) {
    contentAndSeo.push({
      id: 'raw-seo-h2',
      severity: 'warning',
      category: 'seo_structure',
      section: 'Struktur Heading',
      message: `Artikel baru memakai ${h2Count} heading H2 (${h3Count} H3); pembaca mobile sulit memindai struktur materi.`,
      suggested_fix: 'Susun ulang menjadi sub-bab H2 & sub-topik H3 berjenjang melalui Editor Terstruktur.',
      quick_target: 'editor',
      resolved: false,
    });
  }

  const pMatches = html.match(/<p\b[^>]*>[\s\S]*?<\/p>/gi) || [];
  const wallCount = pMatches.filter((p) => stripTags(p).split(/\s+/).length > 120).length;
  if (wallCount > 0 || (plainText.length > 800 && !/<(ul|ol|table)\b/i.test(html))) {
    contentAndSeo.push({
      id: 'raw-seo-readability',
      severity: 'info',
      category: 'seo_structure',
      section: 'Keterbacaan Mobile',
      message: 'Ditemukan paragraf panjang atau minim daftar poin/tabel ringkas untuk pembaca smartphone.',
      suggested_fix: 'Pecah paragraf panjang dan sajikan langkah/perbandingan dalam daftar bernomor atau tabel.',
      quick_target: 'editor',
      resolved: false,
    });
  }

  const labels = Array.isArray(input.labels) ? input.labels : [];
  if (labels.length < 2) {
    contentAndSeo.push({
      id: 'raw-seo-labels',
      severity: 'info',
      category: 'seo_structure',
      section: 'Label Blogger',
      message: `Baru ada ${labels.length} label pada artikel ini.`,
      suggested_fix: 'Tambahkan 2–5 label relevan (mis. TJKT, Kurikulum Merdeka, K3LH/VLAN).',
      quick_target: 'editor',
      resolved: false,
    });
  }

  if (input.title.trim().length < 25 || input.title.trim().length > 80) {
    contentAndSeo.push({
      id: 'raw-seo-title',
      severity: 'warning',
      category: 'seo_structure',
      section: 'Judul SEO',
      message: `Panjang judul (${input.title.trim().length} karakter) kurang optimal untuk tampilan hasil pencarian.`,
      suggested_fix: 'Sesuaikan judul ke rentang 30–75 karakter dengan kata kunci pembelajaran yang jelas.',
      quick_target: 'editor',
      resolved: false,
    });
  }

  const hasQuizOrActivity = /ulangan|soal|latihan|uji pengetahuan|zona aktivitas|contoh/i.test(plainText);
  if (!hasQuizOrActivity) {
    curriculumAndQuiz.push({
      id: 'raw-curr-quiz',
      severity: 'warning',
      category: 'curriculum_quiz',
      section: 'Evaluasi & Latihan',
      message: 'Artikel belum menyertakan blok Contoh Soal, Zona Aktivitas, atau Latihan Evaluasi untuk siswa.',
      suggested_fix: 'Impor artikel menjadi JSON terstruktur lalu lengkapi rubrik Contoh Soal dan Ulangan Akhir.',
      quick_target: 'editor',
      resolved: false,
    });
  }

  if (plainText.length < 300) {
    curriculumAndQuiz.push({
      id: 'raw-curr-depth',
      severity: 'critical',
      category: 'curriculum_quiz',
      section: 'Kedalaman Materi',
      message: `Panjang teks materi (${plainText.length} karakter) terlalu ringkas untuk standar modul ajar kejuruan.`,
      suggested_fix: 'Kembangkan penjelasan konsep inti, contoh kasus praktik, dan rangkuman.',
      quick_target: 'editor',
      resolved: false,
    });
  }

  const mediaTotal = Math.max(1, mediaAudit.length);
  const mediaOk = mediaAudit.filter((m) => m.statusLabel === 'OK').length;
  const mediaPenalty = mediaAudit.filter((m) => m.statusLabel !== 'OK').length * 6;
  const visualScore = Math.max(
    0,
    Math.min(
      35,
      (mediaAudit.length === 0 ? 15 : Math.round((mediaOk / mediaTotal) * 35)) -
        Math.min(18, mediaPenalty + missingDiagramSuggestions.length * 6)
    )
  );
  const seoDeductions = contentAndSeo.reduce(
    (sum, n) => sum + (n.severity === 'critical' ? 10 : n.severity === 'warning' ? 5 : 3),
    0
  );
  const seoStructureScore = Math.max(0, Math.min(35, 35 - seoDeductions));
  const currDeductions = curriculumAndQuiz.reduce(
    (sum, n) => sum + (n.severity === 'critical' ? 12 : n.severity === 'warning' ? 6 : 3),
    0
  );
  const curriculumQuizScore = Math.max(0, Math.min(30, 30 - currDeductions));

  return {
    publicationScore: Math.max(0, Math.min(100, visualScore + seoStructureScore + curriculumQuizScore)),
    scoreBreakdown: {
      visualScore,
      seoStructureScore,
      curriculumQuizScore,
    },
    mediaAudit,
    groupedIssues: {
      visualsAndMedia,
      contentAndSeo,
      curriculumAndQuiz,
    },
    missingDiagramSuggestions,
    auditedAt: new Date().toISOString(),
  };
}

export interface ScoreGapItem {
  id: string;
  pillar: 'visual' | 'seo_structure' | 'curriculum_quiz';
  section: string;
  pointsLost: number;
  reason: string;
  fixTool: 'ai_text_seo' | 'ai_svg_diagram' | 'ai_bank_soal' | 'visual_compress';
  targetSubKode?: string;
}

export function buildScore100ActionPlan(post: ErlanggaCmsPost): {
  report: ProBloggerAuditReport;
  gaps: ScoreGapItem[];
  potentialGain: number;
} {
  const report = buildProBloggerAuditReport(post);
  const gaps: ScoreGapItem[] = [];

  if (report.scoreBreakdown.visualScore < 35) {
    if (post.visual_assets.length === 0 && report.mediaAudit.length === 0) {
      gaps.push({
        id: 'gap-vis-hero',
        pillar: 'visual',
        section: 'Cover Utama (Hero SVG)',
        pointsLost: Math.max(5, 35 - report.scoreBreakdown.visualScore),
        reason: 'Belum ada diagram Hero SVG atau aset visual pembuka bab.',
        fixTool: 'ai_svg_diagram',
        targetSubKode: 'hero',
      });
    }
    for (const m of report.mediaAudit) {
      if (m.statusLabel !== 'OK') {
        gaps.push({
          id: `gap-media-${m.id}`,
          pillar: 'visual',
          section: m.sectionLabel,
          pointsLost: 6,
          reason: `${m.title}: ${m.reasons.join(' ')}`,
          fixTool: m.statusLabel === 'PERLU KOMPRESI/RESIZE' ? 'visual_compress' : 'ai_svg_diagram',
          targetSubKode: m.sectionLabel.match(/Sub-Bab\s+([A-Z])/i)?.[1],
        });
      }
    }
    for (const sub of post.sub_bab) {
      const hasMissing = report.groupedIssues.visualsAndMedia.some(
        (n) => n.id === `vis-missing-diag-${sub.kode_sub}`
      );
      if (hasMissing) {
        gaps.push({
          id: `gap-sub-diag-${sub.kode_sub}`,
          pillar: 'visual',
          section: `Sub-Bab ${sub.kode_sub} (${sub.judul_sub})`,
          pointsLost: 5,
          reason: `Sub-Bab ${sub.kode_sub} membahas topik teknis visual tetapi belum memiliki diagram SVG inline.`,
          fixTool: 'ai_svg_diagram',
          targetSubKode: sub.kode_sub,
        });
      }
    }
  }

  for (const n of report.groupedIssues.contentAndSeo) {
    const pts = n.severity === 'critical' ? 10 : n.severity === 'warning' ? 5 : 3;
    gaps.push({
      id: `gap-seo-${n.id}`,
      pillar: 'seo_structure',
      section: n.section,
      pointsLost: pts,
      reason: n.message,
      fixTool: 'ai_text_seo',
      targetSubKode: n.section.match(/Sub-Bab\s+([A-Z])/i)?.[1],
    });
  }

  for (const n of report.groupedIssues.curriculumAndQuiz) {
    const pts = n.severity === 'critical' ? 6 : n.severity === 'warning' ? 3 : 1;
    gaps.push({
      id: `gap-curr-${n.id}`,
      pillar: 'curriculum_quiz',
      section: n.section,
      pointsLost: pts,
      reason: n.message,
      fixTool: n.section.includes('Ulangan') ? 'ai_bank_soal' : 'ai_text_seo',
      targetSubKode: n.section.match(/Sub-Bab\s+([A-Z])/i)?.[1],
    });
  }

  return {
    report,
    gaps,
    potentialGain: Math.max(0, 100 - report.publicationScore),
  };
}

export function resolveBookOrClassLabel(post: ErlanggaCmsPost): string {
  const idMatch = String(post.id || '').match(/^fase-f-b([1-5])-bab-\d+/i);
  if (idMatch) {
    return `Buku ${idMatch[1]} Fase F`;
  }
  const catMatch = TJKT_FASE_F_CATALOG.find(
    (item) => item.id === post.id || Boolean(matchCatalogItemToPost(item, [post]))
  );
  if (catMatch) {
    return `Buku ${catMatch.bookNumber} Fase F`;
  }
  if (post.blogger_post_id || /^blogger-/i.test(post.id)) {
    return `Blogger Pro · ${post.meta.labels?.[0] || 'Artikel'}`;
  }
  const combined = `${post.meta.mapel || ''} ${post.meta.judul_bab || ''} ${(post.meta.labels || []).join(' ')}`;
  if (/kelas\s*xii/i.test(combined)) return 'Kelas XII · TJKT';
  if (/kelas\s*xi\b/i.test(combined)) return 'Kelas XI · TJKT';
  if (/kelas\s*x\b|kjd|ddpk|dasar-dasar|k3lh|perakitan|sistem operasi/i.test(combined)) {
    return 'Kelas X · Dasar TJKT';
  }
  return post.meta.mapel ? post.meta.mapel.split('(')[0].trim().slice(0, 32) : 'Modul TJKT';
}

export function hasChapterAuditEvidence(post: ErlanggaCmsPost): boolean {
  if (typeof post.last_audit_score === 'number' && Number.isFinite(post.last_audit_score)) {
    return true;
  }
  if (
    post.last_audit_report?.auditedAt ||
    post.last_audit_report?.fiveGateQc?.evaluatedAt ||
    post.last_audit_report?.fiveGateQc ||
    post.last_audit_report?.legacySnapshot
  ) {
    return true;
  }
  if (Array.isArray(post.catatan_audit_ai) && post.catatan_audit_ai.length > 0) {
    return true;
  }
  return false;
}

export function scanChaptersBelow100(
  posts: ErlanggaCmsPost[],
  roundNumber = 1,
  options?: {
    repairedInSessionIds?: Iterable<string>;
    auditedInSessionIds?: Iterable<string>;
  }
): Below100ScanSummary {
  const repairedSet = new Set<string>(options?.repairedInSessionIds || []);
  const auditedSet = new Set<string>(options?.auditedInSessionIds || []);
  const suggestions: Below100WorkSuggestion[] = [];
  let perfectCount = 0;
  let unauditedCount = 0;
  let auditedBelow100Count = 0;
  let repairedInSessionCount = 0;
  let readyToFinishCount = 0;

  for (const post of posts) {
    const plan = buildScore100ActionPlan(post);
    const proScore = plan.report.publicationScore;
    const fiveGate = evaluateFiveGateQc(post, {
      revisionCyclesUsed: post.last_audit_report?.fiveGateQc?.revisionCyclesUsed ?? 0,
      writerEngine: post.last_audit_report?.fiveGateQc?.writerEngine,
      writerSlotId: post.last_audit_report?.fiveGateQc?.writerSlotId,
      auditorEngine: post.last_audit_report?.fiveGateQc?.auditorEngine,
      auditorSlotId: post.last_audit_report?.fiveGateQc?.auditorSlotId,
    });
    const fiveGateScore = fiveGate.totalScore;
    const isRepairedInSession = repairedSet.has(post.id);
    const isAuditedInSession = auditedSet.has(post.id);
    const hasAuditRecord = hasChapterAuditEvidence(post) || isRepairedInSession || isAuditedInSession;
    const unaudited = !hasAuditRecord;

    const currentScore =
      typeof post.last_audit_score === 'number' && Number.isFinite(post.last_audit_score)
        ? Math.min(post.last_audit_score, proScore, fiveGateScore)
        : Math.min(proScore, fiveGateScore);

    const isTruly100 =
      hasAuditRecord && currentScore >= 100 && proScore >= 100 && fiveGateScore >= 100;
    if (isTruly100) {
      perfectCount += 1;
      continue;
    }

    if (unaudited) {
      unauditedCount += 1;
    } else {
      auditedBelow100Count += 1;
      if (isRepairedInSession) repairedInSessionCount += 1;
    }
    if (currentScore >= 95) {
      readyToFinishCount += 1;
    }

    const processStatus: Below100WorkSuggestion['processStatus'] = isRepairedInSession
      ? 'repaired_session_below_100'
      : hasAuditRecord
      ? 'audited_below_100'
      : 'unaudited';

    const statusLabel =
      processStatus === 'repaired_session_below_100'
        ? 'Sudah Diperbaiki Sesi Ini'
        : processStatus === 'audited_below_100'
        ? 'Sudah Diaudit'
        : 'Belum Diaudit';

    const svgGaps = plan.gaps.filter((g) => g.fixTool === 'ai_svg_diagram');
    const needsSvg = !fiveGate.hasValidSvg || fiveGate.breakdown.validitasSvg < 20 || svgGaps.length > 0;

    const textGaps = plan.gaps.filter((g) => g.fixTool === 'ai_text_seo');
    const needsMateri =
      post.sub_bab.length < 3 ||
      fiveGate.wordCount < 1450 ||
      !fiveGate.hasCliBlock ||
      !fiveGate.hasComparisonTable ||
      (post.rangkuman || []).length < 4 ||
      fiveGate.breakdown.akurasiTeknis < 25 ||
      fiveGate.breakdown.pedagogiErlangga < 20 ||
      fiveGate.breakdown.bahasaHtml < 15 ||
      textGaps.length > 0;

    const quizGaps = plan.gaps.filter((g) => g.fixTool === 'ai_bank_soal');
    const needsQuiz =
      fiveGate.mcCount < 15 ||
      fiveGate.breakdown.kualitasSoal < 20 ||
      (post.ulangan_akhir?.esai || []).length < 3 ||
      quizGaps.length > 0;

    const issues: string[] = [];
    if (unaudited) {
      issues.push('Belum diaudit / belum diproses secara resmi.');
    }
    if (!fiveGate.hasValidSvg) {
      issues.push('Diagram Hero <svg> responsif ber-viewBox belum valid atau hilang.');
    } else if (svgGaps.length > 0) {
      issues.push(`${svgGaps.length} diagram SVG inline/caption sub-bab perlu dilengkapi.`);
    }
    if (post.sub_bab.length < 3) {
      issues.push(`Baru memiliki ${post.sub_bab.length}/3 sub-bab terstruktur (target 3–5 sub-bab).`);
    }
    if (fiveGate.wordCount < 1450) {
      issues.push(`Panjang materi ${fiveGate.wordCount} kata (target 1.500–2.500 kata Erlangga).`);
    }
    if (!fiveGate.hasCliBlock) {
      issues.push('Belum memiliki blok perintah CLI MikroTik/Linux/Cisco (<pre><code>).');
    }
    if (!fiveGate.hasComparisonTable) {
      issues.push('Belum memiliki tabel perbandingan teknis (<table>).');
    }
    for (const g of textGaps.slice(0, 3)) {
      if (!issues.includes(g.reason)) issues.push(g.reason);
    }
    if (fiveGate.mcCount < 15 || fiveGate.breakdown.kualitasSoal < 20) {
      issues.push(
        `Bank Soal baru ${fiveGate.mcCount}/15 PG HOTS atau pembahasan/esai/praktik belum lengkap.`
      );
    }
    if (issues.length === 0) {
      issues.push(
        `Skor tersimpan ${post.last_audit_score ?? currentScore}/100 perlu verifikasi & sinkronisasi ulang menuju 100/100.`
      );
    }

    const activePillars: Array<{ id: Below100DivisionTarget; label: string }> = [];
    if (needsMateri) activePillars.push({ id: 'materi_seo', label: 'Divisi Editor Materi & SEO' });
    if (needsSvg) activePillars.push({ id: 'visual_svg', label: 'Divisi Visual & SVG Lab' });
    if (needsQuiz) activePillars.push({ id: 'qa_bank_soal', label: 'Divisi Bank Soal' });

    let recommendedDivision: Below100DivisionTarget = 'qa_auditor';
    let recommendedDivisionLabel = 'Divisi AI QA Auditor';
    let recommendedAction: Below100WorkSuggestion['recommendedAction'] = 'audit';

    if (activePillars.length === 1) {
      recommendedDivision = activePillars[0].id;
      recommendedDivisionLabel = activePillars[0].label;
      recommendedAction =
        recommendedDivision === 'visual_svg'
          ? 'fix_svg'
          : recommendedDivision === 'qa_bank_soal'
          ? 'bank_soal'
          : 'optimize_materi_seo';
    } else if (activePillars.length > 1) {
      recommendedDivision = activePillars[0].id;
      recommendedDivisionLabel = activePillars.map((p) => p.label.replace(/^Divisi\s+/, '')).join(' + ');
      recommendedAction = 'five_gate_upgrade';
    }

    const bookOrClassLabel = resolveBookOrClassLabel(post);

    const suggestedInstruction =
      activePillars.length > 1
        ? `Tuntaskan ${bookOrClassLabel} · ${post.meta.nomor_bab} (${post.meta.judul_bab}) dari ${currentScore}/100 menjadi 100/100 dengan memperbaiki: ${issues.slice(0, 4).join('; ')}`
        : recommendedAction === 'fix_svg'
        ? `Perbaiki diagram <svg> responsif ber-viewBox & caption pada ${bookOrClassLabel} · ${post.meta.nomor_bab} (${post.meta.judul_bab}) via Divisi Visual & SVG Lab hingga 100/100.`
        : recommendedAction === 'bank_soal'
        ? `Lengkapi 15 Pilihan Ganda HOTS + pembahasan, 5 Esai, dan 2 Praktik pada ${bookOrClassLabel} · ${post.meta.nomor_bab} (${post.meta.judul_bab}) via Divisi Bank Soal hingga 100/100.`
        : recommendedAction === 'optimize_materi_seo'
        ? `Perkaya struktur 3–5 sub-bab HTML, CLI <pre><code>, tabel <table>, 1.500–2.500 kata, contoh soal & SEO pada ${bookOrClassLabel} · ${post.meta.nomor_bab} (${post.meta.judul_bab}) via Divisi Editor Materi & SEO hingga 100/100.`
        : `Jalankan audit final cross-model dan sinkronkan skor 100/100 untuk ${bookOrClassLabel} · ${post.meta.nomor_bab} (${post.meta.judul_bab}) ke Firebase Firestore.`;

    suggestions.push({
      chapterId: post.id,
      bookOrClassLabel,
      nomorBab: post.meta.nomor_bab,
      judulBab: post.meta.judul_bab,
      mapel: post.meta.mapel,
      currentScore,
      proScore,
      fiveGateScore,
      unaudited,
      processStatus,
      statusLabel,
      targetScore: 100,
      recommendedDivision,
      recommendedDivisionLabel,
      recommendedAction,
      primaryIssue: issues[0],
      issues: issues.slice(0, 5),
      suggestedInstruction,
      priorityRank: 0,
    });
  }

  suggestions.sort((a, b) => {
    if (a.unaudited !== b.unaudited) return a.unaudited ? 1 : -1;
    return a.currentScore - b.currentScore;
  });
  suggestions.forEach((s, idx) => {
    s.priorityRank = idx + 1;
  });

  return {
    scannedAtIso: new Date().toISOString(),
    totalChapters: posts.length,
    perfectCount,
    below100Count: suggestions.length,
    unauditedCount,
    auditedBelow100Count,
    repairedInSessionCount,
    readyToFinishCount,
    roundNumber,
    suggestions,
  };
}


