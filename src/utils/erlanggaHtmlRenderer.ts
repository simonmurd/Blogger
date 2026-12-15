import type {
  ErlanggaCmsPost,
  ErlanggaSubBab,
  ErlanggaVisualAsset,
} from '../types/erlanggaCms';
import { sanitizeTheorySvg } from './svgSanitizer';

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeMultilineHtml(value: unknown): string {
  return escapeHtml(value).replace(/\r?\n/g, '<br/>');
}

export function sanitizeInlineBodyHtml(rawHtml: string): string {
  return String(rawHtml || '')
    .replace(/<(script|style|iframe|object|embed|form|link|meta)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|style|iframe|object|embed|form|link|meta)\b[^>]*\/?>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/href\s*=\s*["']\s*javascript:[^"']*["']/gi, 'href="#"')
    .replace(/src\s*=\s*["']\s*(?:javascript:|data:text\/html)[^"']*["']/gi, 'src=""')
    .trim();
}

function isSafeHttpImageUrl(url: string | undefined): boolean {
  const clean = String(url || '').trim();
  return /^https?:\/\/[^\s"'<>]+$/i.test(clean);
}

function renderVisualAssetHtml(asset: ErlanggaVisualAsset): string {
  const safeTitle = escapeHtml(asset.judul || 'Ilustrasi Materi');
  const safeCaption = escapeHtml(asset.caption || '');
  const isHero = asset.placement === 'hero';

  if (asset.type === 'SVG' && asset.svg_code) {
    let cleanSvg = asset.svg_code;
    try {
      cleanSvg = sanitizeTheorySvg(asset.svg_code).svg;
    } catch {
      // Keep original if sanitization fails on partial draft
      cleanSvg = sanitizeInlineBodyHtml(asset.svg_code);
    }

    if (isHero) {
      return [
        `<div class="sm-ai-diagram sm-ai-hero" data-sm-role="hero" aria-label="${safeTitle}" style="margin:0 0 22px 0;padding:12px;border-radius:14px;border:1px solid rgba(148,163,184,0.28);background:rgba(15,23,42,0.04);">`,
        cleanSvg,
        safeCaption
          ? `<p style="margin:10px 0 0 0;text-align:center;font-size:13px;line-height:1.5;color:#475569;"><strong>Gambar Pembuka:</strong> ${safeCaption}</p>`
          : '',
        `</div>`,
      ]
        .filter(Boolean)
        .join('\n');
    }

    return [
      `<figure class="sm-ai-diagram" data-sm-role="inline" aria-label="${safeTitle}" style="margin:20px 0;padding:12px;border-radius:12px;border:1px solid rgba(148,163,184,0.28);background:rgba(15,23,42,0.03);">`,
      cleanSvg,
      safeCaption
        ? `<figcaption class="sm-ai-caption" style="margin:10px 0 0 0;text-align:center;font-size:13px;line-height:1.5;color:#475569;"><strong>${safeTitle}:</strong> ${safeCaption}</figcaption>`
        : '',
      `</figure>`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (asset.type === 'MOCKUP_HTML' && asset.mockup_html) {
    const cleanMockup = sanitizeInlineBodyHtml(asset.mockup_html);
    return [
      `<figure style="margin:20px 0;padding:0;border:1px solid #cbd5e1;border-radius:12px;overflow:hidden;background:#ffffff;">`,
      `<div style="padding:10px 14px;background:#0f172a;color:#f8fafc;font-size:13px;font-weight:700;border-bottom:1px solid #1e293b;">${safeTitle}</div>`,
      `<div style="padding:14px;overflow-x:auto;">${cleanMockup}</div>`,
      safeCaption
        ? `<figcaption style="padding:10px 14px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:13px;color:#475569;"><strong>Keterangan:</strong> ${safeCaption}</figcaption>`
        : '',
      `</figure>`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (asset.type === 'RASTER_DRIVE' && isSafeHttpImageUrl(asset.drive_url)) {
    const safeSrc = escapeHtml(asset.drive_url);
    return [
      `<figure style="margin:20px 0;padding:12px;border:1px solid #cbd5e1;border-radius:12px;background:#ffffff;text-align:center;">`,
      `<img src="${safeSrc}" alt="${safeTitle}" referrerpolicy="no-referrer" loading="lazy" style="max-width:100%;height:auto;display:block;margin:0 auto;border-radius:8px;" />`,
      safeCaption
        ? `<figcaption style="margin-top:10px;font-size:13px;line-height:1.5;color:#475569;"><strong>${safeTitle}:</strong> ${safeCaption}</figcaption>`
        : '',
      `</figure>`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  return '';
}

function renderZonaAktivitasHtml(sub: ErlanggaSubBab): string {
  const { uji_pengetahuan, praktikum, eksperimen } = sub.zona_aktivitas;
  const hasAny = uji_pengetahuan.length > 0 || praktikum.length > 0 || eksperimen.length > 0;
  if (!hasAny) return '';

  const renderGroup = (title: string, items: string[], accent: string) => {
    if (items.length === 0) return '';
    return [
      `<div style="margin-top:10px;">`,
      `<h4 style="margin:0 0 6px 0;font-size:14px;font-weight:700;color:${accent};">${escapeHtml(title)}</h4>`,
      `<ol style="margin:0;padding-left:20px;line-height:1.65;">`,
      ...items.map((item) => `<li style="margin-bottom:4px;">${escapeHtml(item)}</li>`),
      `</ol>`,
      `</div>`,
    ].join('\n');
  };

  return [
    `<div style="margin:18px 0;padding:16px 18px;border:1px solid #0284c7;border-radius:12px;background:#f0f9ff;color:#0f172a;">`,
    `<div style="font-size:13px;font-weight:800;letter-spacing:0.04em;text-transform:uppercase;color:#0369a1;margin-bottom:6px;">Zona Aktivitas — Sub-bab ${escapeHtml(sub.kode_sub)}</div>`,
    renderGroup('A. Uji Pengetahuan', uji_pengetahuan, '#0f172a'),
    renderGroup('B. Praktikum / Observasi', praktikum, '#0f172a'),
    renderGroup('C. Eksperimen Mandiri', eksperimen, '#0f172a'),
    `</div>`,
  ].join('\n');
}

/**
 * Renders structured Simonmurd AI CMS JSON into a single clean HTML fragment
 * using textbook inline styles (no <html>/<body> wrappers or external Tailwind classes).
 */
export function renderToBloggerHTML(postData: ErlanggaCmsPost): string {
  const parts: string[] = [];

  const heroAssets = postData.visual_assets.filter((v) => v.placement === 'hero');
  for (const hero of heroAssets) {
    const rendered = renderVisualAssetHtml(hero);
    if (rendered) parts.push(rendered);
  }

  // Textbook Chapter Header + KD Rubric Box
  parts.push(
    `<div style="margin:0 0 22px 0;padding:18px 20px;border:1px solid #1e3a8a;border-radius:12px;background:#eff6ff;color:#0f172a;">
  <div style="font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#1d4ed8;margin-bottom:4px;">${escapeHtml(postData.meta.mapel)} · ${escapeHtml(postData.meta.nomor_bab)}</div>
  <h2 style="margin:0 0 12px 0;font-size:22px;font-weight:800;line-height:1.3;color:#0f172a;">${escapeHtml(postData.meta.judul_bab)}</h2>
  <table style="width:100%;border-collapse:collapse;font-size:13.5px;line-height:1.55;background:#ffffff;border:1px solid #bfdbfe;">
    <tbody>
      <tr>
        <th style="width:185px;text-align:left;vertical-align:top;padding:9px 12px;border:1px solid #bfdbfe;background:#dbeafe;color:#1e3a8a;font-weight:700;">Kompetensi Pengetahuan</th>
        <td style="padding:9px 12px;border:1px solid #bfdbfe;color:#1e293b;">${escapeHtml(postData.meta.kd_pengetahuan || '-')}</td>
      </tr>
      <tr>
        <th style="width:185px;text-align:left;vertical-align:top;padding:9px 12px;border:1px solid #bfdbfe;background:#dbeafe;color:#1e3a8a;font-weight:700;">Kompetensi Keterampilan</th>
        <td style="padding:9px 12px;border:1px solid #bfdbfe;color:#1e293b;">${escapeHtml(postData.meta.kd_keterampilan || '-')}</td>
      </tr>
    </tbody>
  </table>
</div>`
  );

  // Pendahuluan & Pertanyaan Pemantik
  if (postData.pendahuluan.teks_pengantar || postData.pendahuluan.pertanyaan_pemantik) {
    parts.push(`<h2 style="margin:24px 0 10px 0;font-size:20px;font-weight:800;color:#0f172a;border-bottom:2px solid #e2e8f0;padding-bottom:6px;">Pendahuluan</h2>`);
    if (postData.pendahuluan.teks_pengantar) {
      parts.push(`<p style="margin:0 0 14px 0;line-height:1.75;text-align:justify;">${escapeHtml(postData.pendahuluan.teks_pengantar)}</p>`);
    }
    if (postData.pendahuluan.pertanyaan_pemantik) {
      parts.push(
        `<div style="margin:0 0 20px 0;padding:14px 18px;border:1px solid #f59e0b;border-radius:10px;background:#fffbeb;color:#451a03;">
  <div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:#b45309;margin-bottom:4px;">Pertanyaan Pemantik</div>
  <p style="margin:0;line-height:1.65;font-weight:500;">${escapeHtml(postData.pendahuluan.pertanyaan_pemantik)}</p>
</div>`
      );
    }
  }

  // Blogger Jump Break prevents server-side auto-pagination (~150 KB cap) from cutting homepage feeds down to 3 posts
  parts.push(`<!--more-->`);

  // Sub-bab loop
  for (const sub of postData.sub_bab) {
    const cleanUraian = sanitizeInlineBodyHtml(sub.uraian_html);
    parts.push(
      `<h2 style="margin:28px 0 12px 0;font-size:20px;font-weight:800;color:#0f172a;border-bottom:2px solid #e2e8f0;padding-bottom:6px;">${escapeHtml(sub.kode_sub)}. ${escapeHtml(sub.judul_sub)}</h2>`
    );
    if (cleanUraian) {
      parts.push(`<div style="line-height:1.75;">${cleanUraian}</div>`);
    }

    // Inline visual assets mapped to this sub-bab
    const subVisuals = postData.visual_assets.filter(
      (v) => v.placement === 'inline' && String(v.target_sub_kode || '').toUpperCase() === sub.kode_sub.toUpperCase()
    );
    for (const vis of subVisuals) {
      const rendered = renderVisualAssetHtml(vis);
      if (rendered) parts.push(rendered);
    }

    // Info TIK Callout
    if (sub.info_tik && sub.info_tik.trim()) {
      parts.push(
        `<div style="margin:16px 0;padding:14px 18px;border:1px solid #0ea5e9;border-radius:10px;background:#f0f9ff;color:#0c4a6e;">
  <div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:#0369a1;margin-bottom:4px;">Info TIK</div>
  <p style="margin:0;line-height:1.65;">${escapeHtml(sub.info_tik)}</p>
</div>`
      );
    }

    // Arti Kata Glossary
    if (sub.arti_kata.length > 0) {
      parts.push(
        `<div style="margin:16px 0;padding:14px 18px;border:1px solid #6366f1;border-radius:10px;background:#eef2ff;color:#1e1b4b;">
  <div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:#4338ca;margin-bottom:8px;">Arti Kata</div>
  <dl style="margin:0;display:grid;gap:8px;">
    ${sub.arti_kata
      .map(
        (ak) =>
          `<div><dt style="font-weight:700;color:#312e81;display:inline;">${escapeHtml(ak.istilah)}: </dt><dd style="margin:0;display:inline;line-height:1.6;color:#334155;">${escapeHtml(ak.definisi)}</dd></div>`
      )
      .join('\n    ')}
  </dl>
</div>`
      );
    }

    // Contoh Soal & Penyelesaian
    const kasusSoal = sub.contoh_soal?.soal?.trim() || '';
    const kasusPenyelesaian = sub.contoh_soal?.penyelesaian?.trim() || '';
    if (kasusSoal || kasusPenyelesaian) {
      parts.push(
        `<div style="margin:16px 0;padding:15px 18px;border:1px solid #10b981;border-radius:10px;background:#ecfdf5;color:#064e3b;">
  <div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:#047857;margin-bottom:6px;">Contoh &amp; Penyelesaian</div>
  ${kasusSoal ? `<p style="margin:0 0 8px 0;font-weight:600;line-height:1.65;"><strong>Kasus / Soal:</strong> ${escapeMultilineHtml(kasusSoal)}</p>` : ''}
  ${kasusPenyelesaian ? `<p style="margin:0;line-height:1.65;color:#065f46;"><strong>Penyelesaian:</strong> ${escapeMultilineHtml(kasusPenyelesaian)}</p>` : ''}
</div>`
      );
    }

    // Zona Aktivitas
    const zonaHtml = renderZonaAktivitasHtml(sub);
    if (zonaHtml) parts.push(zonaHtml);
  }

  // Unassigned inline visual assets (whose target_sub_kode doesn't match any existing sub_bab)
  const knownCodes = new Set(postData.sub_bab.map((s) => s.kode_sub.toUpperCase()));
  const orphanVisuals = postData.visual_assets.filter(
    (v) => v.placement === 'inline' && !knownCodes.has(String(v.target_sub_kode || '').toUpperCase())
  );
  for (const vis of orphanVisuals) {
    const rendered = renderVisualAssetHtml(vis);
    if (rendered) parts.push(rendered);
  }

  // Rangkuman
  if (postData.rangkuman.length > 0) {
    parts.push(
      `<div style="margin:26px 0 20px 0;padding:18px 20px;border:1px solid #334155;border-radius:12px;background:#f8fafc;color:#0f172a;">
  <h2 style="margin:0 0 10px 0;font-size:19px;font-weight:800;color:#0f172a;">Rangkuman</h2>
  <ol style="margin:0;padding-left:20px;line-height:1.7;">
    ${postData.rangkuman.map((r) => `<li style="margin-bottom:6px;">${escapeHtml(r)}</li>`).join('\n    ')}
  </ol>
</div>`
    );
  }

  // Ulangan Akhir Bab
  const { pilihan_ganda, esai, praktik, praktik_detail } = postData.ulangan_akhir;
  const fallbackPraktikFromDetail = Array.isArray(praktik_detail)
    ? praktik_detail
        .map((t, idx) => {
          const judul = String(t?.judul || '').trim();
          const instruksi = String(t?.instruksi || '').trim();
          if (!judul && !instruksi) return '';
          if (judul && instruksi && !instruksi.toLowerCase().startsWith(judul.toLowerCase())) {
            return `${idx + 1}. ${judul}: ${instruksi}`;
          }
          return `${idx + 1}. ${instruksi || judul}`;
        })
        .filter(Boolean)
        .join('\n')
    : '';
  const effectivePraktik = praktik.trim() || fallbackPraktikFromDetail;

  if (pilihan_ganda.length > 0 || esai.length > 0 || effectivePraktik.trim()) {
    parts.push(
      `<h2 style="margin:28px 0 12px 0;font-size:20px;font-weight:800;color:#0f172a;border-bottom:2px solid #e2e8f0;padding-bottom:6px;">Ulangan Akhir ${escapeHtml(postData.meta.nomor_bab || 'Bab')}</h2>`
    );

    if (pilihan_ganda.length > 0) {
      parts.push(`<h3 style="margin:14px 0 10px 0;font-size:16px;font-weight:700;color:#1e293b;">A. Pilihlah salah satu jawaban yang tepat.</h3>`);
      parts.push(`<ol style="padding-left:22px;line-height:1.7;">`);
      for (const q of pilihan_ganda) {
        const cleanKey = (q.kunci || 'a').toLowerCase().replace(/[^a-e]/g, '').slice(0, 1) || 'a';
        const explainAttr = q.pembahasan ? ` data-explain="${escapeHtml(q.pembahasan)}"` : '';
        const cleanedOptions = q.opsi.map((opt) =>
          String(opt || '')
            .replace(/^[a-eA-E]\s*[.)\]:-]\s*/, '')
            .trim()
        );
        parts.push(
          `  <li data-answer="${cleanKey}"${explainAttr} style="margin-bottom:14px;">
    <div>${escapeMultilineHtml(q.pertanyaan)}</div>
    <ol type="a" style="margin-top:6px;padding-left:20px;">
      ${cleanedOptions.map((opt) => `<li style="margin-bottom:3px;">${escapeHtml(opt)}</li>`).join('\n      ')}
    </ol>
  </li>`
        );
      }
      parts.push(`</ol>`);
    }

    if (esai.length > 0) {
      parts.push(`<h3 style="margin:18px 0 10px 0;font-size:16px;font-weight:700;color:#1e293b;">B. Jawablah pertanyaan-pertanyaan berikut dengan benar.</h3>`);
      parts.push(`<ol style="padding-left:22px;line-height:1.7;">`);
      for (const e of esai) {
        parts.push(`  <li style="margin-bottom:8px;">${escapeMultilineHtml(e.pertanyaan)}</li>`);
      }
      parts.push(`</ol>`);
    }

    if (effectivePraktik.trim()) {
      const praktikLines = effectivePraktik
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
      const praktikBodyHtml =
        praktikLines.length > 1
          ? `<ol style="margin:0;padding-left:20px;line-height:1.7;">
    ${praktikLines
      .map((line) => `<li style="margin-bottom:6px;">${escapeHtml(line.replace(/^\d+[.)]\s*/, ''))}</li>`)
      .join('\n    ')}
  </ol>`
          : `<p style="margin:0;line-height:1.65;">${escapeMultilineHtml(effectivePraktik)}</p>`;

      parts.push(
        `<div style="margin:16px 0 0 0;padding:15px 18px;border:1px solid #7c3aed;border-radius:10px;background:#f5f3ff;color:#2e1065;">
  <h3 style="margin:0 0 8px 0;font-size:15px;font-weight:800;color:#5b21b6;">C. Tugas Proyek &amp; Praktik</h3>
  ${praktikBodyHtml}
</div>`
      );
    }
  }

  return parts.join('\n\n').trim();
}

export type MockupTemplateKind = 'cli-terminal' | 'spec-table' | 'checklist-sop' | 'ip-subnet-card';

/**
 * Generates clean inline-styled HTML mockups at ZERO AI image token cost.
 */
export function buildHtmlMockupSnippet(params: {
  kind: MockupTemplateKind;
  title: string;
  subtitle?: string;
  linesText: string;
}): string {
  const lines = String(params.linesText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (params.kind === 'cli-terminal') {
    return `<div style="font-family:'Fira Code',monospace;background:#090d16;color:#e2e8f0;padding:14px 16px;border-radius:8px;border:1px solid #1e293b;font-size:12.5px;line-height:1.65;">
  <div style="color:#38bdf8;font-weight:700;margin-bottom:8px;border-bottom:1px solid #1e293b;padding-bottom:6px;">$ ${escapeHtml(params.title || 'CLI Configuration')}</div>
  ${lines.map((l) => `<div>${escapeHtml(l)}</div>`).join('\n  ')}
</div>`;
  }

  if (params.kind === 'spec-table') {
    return `<table style="width:100%;border-collapse:collapse;font-size:13px;line-height:1.55;border:1px solid #cbd5e1;">
  <thead>
    <tr style="background:#0f172a;color:#f8fafc;">
      <th style="padding:8px 12px;text-align:left;border:1px solid #334155;">Parameter / Komponen</th>
      <th style="padding:8px 12px;text-align:left;border:1px solid #334155;">Spesifikasi / Nilai</th>
    </tr>
  </thead>
  <tbody>
    ${lines
      .map((line, idx) => {
        const [k, ...rest] = line.split(/[:|]/);
        const val = rest.join(':').trim() || '-';
        const bg = idx % 2 === 0 ? '#ffffff' : '#f8fafc';
        return `<tr style="background:${bg};color:#0f172a;"><td style="padding:8px 12px;border:1px solid #e2e8f0;font-weight:600;">${escapeHtml(k.trim())}</td><td style="padding:8px 12px;border:1px solid #e2e8f0;">${escapeHtml(val)}</td></tr>`;
      })
      .join('\n    ')}
  </tbody>
</table>`;
  }

  if (params.kind === 'ip-subnet-card') {
    return `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;font-size:12.5px;">
  ${lines
    .map((line, idx) => {
      const [label, ...rest] = line.split(/[:|]/);
      const val = rest.join(':').trim() || line;
      return `<div style="padding:10px 12px;border:1px solid #bae6fd;border-radius:8px;background:#f0f9ff;color:#0f172a;">
      <div style="font-size:11px;font-weight:700;color:#0369a1;text-transform:uppercase;">Node #${idx + 1} · ${escapeHtml(label.trim())}</div>
      <div style="font-family:'Fira Code',monospace;font-weight:700;margin-top:4px;color:#0f172a;">${escapeHtml(val)}</div>
    </div>`;
    })
    .join('\n  ')}
</div>`;
  }

  // checklist-sop
  return `<div style="padding:12px 14px;border:1px solid #a7f3d0;border-radius:8px;background:#ecfdf5;color:#064e3b;font-size:13px;line-height:1.6;">
  <div style="font-weight:800;margin-bottom:8px;color:#065f46;">${escapeHtml(params.subtitle || 'Daftar Periksa Prosedur Standar')}</div>
  <ol style="margin:0;padding-left:20px;">
    ${lines.map((l) => `<li style="margin-bottom:4px;">${escapeHtml(l)}</li>`).join('\n    ')}
  </ol>
</div>`;
}
