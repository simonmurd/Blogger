import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeBloggerHtmlToPro,
  extractProtectedBlocks,
  restoreProtectedBlocks,
} from './bloggerHtmlProCleaner.ts';

test('extractProtectedBlocks preserves nested sm-ai-diagram SVG and restores it intact', () => {
  const sampleDiagram =
    '<figure class="sm-ai-diagram" data-sm-role="inline" aria-label="Test"><div class="inner"><svg viewBox="0 0 800 360"><rect width="10" height="10"/></svg></div><figcaption class="sm-ai-caption">Caption</figcaption></figure>';
  const html = `<div style="text-align: justify;">Paragraf</div>${sampleDiagram}<div style="text-align: justify;"><br/></div>`;

  const { maskedHtml, blocks } = extractProtectedBlocks(html);
  assert.equal(blocks.length, 1);
  assert.equal(blocks[0], sampleDiagram);
  assert.ok(maskedHtml.includes('[[SM_PROTECTED_0]]'));

  const restored = restoreProtectedBlocks(maskedHtml, blocks);
  assert.ok(restored.includes(sampleDiagram));
});

test('normalizeBloggerHtmlToPro cleans messy Blogger divs, white background spans, glued MCQs, and inconsistent headings', () => {
  const messyHtml = `
    <div class="sm-ai-diagram sm-ai-hero" data-sm-role="hero" aria-label="Hero SVG"><svg viewBox="0 0 800 360"><text fill="var(--cov-text)">Hero</text></svg></div>
    <div style="text-align: justify;"><br /></div>
    <div style="text-align: left;"><span style="color: #ffa400;"><b>(B) K3LH Di Lingkungan Sekolah</b></span></div>
    <div style="text-align: center;"><span style="color: #ffa400;"><br /></span></div>
    <div style="text-align: justify;">Paragraf pembuka menjelaskan rasio 2 m<span face="&quot;Segoe UI&quot;, sans-serif" style="background-color: white; color: #222222;">&#178;</span> per siswa.&nbsp;</div>
    <div style="text-align: justify;"><span style="color: #ffa400;">1. Aspek Pekerjaan atau Praktikum</span></div>
    <div style="text-align: justify;">Menjalankan SOP dengan tertib. 2. Memastikan keselamatan alat.</div>
    <div style="text-align: center;"><span style="color: #ffa400; font-size: large;"><b>Ulangan Akhir Bab 1</b></span></div>
    <div style="text-align: justify;"><span style="color: #ffa400;"><b>A. Pilihlah salah satu jawaban yang tepat.</b></span></div>
    <div style="text-align: justify;">1. Peraturan perundangan keselamatan kerja adalah .... a. Pancasila&nbsp;</div>
    <div style="text-align: justify;">b. UU No. 1 Tahun 1970&nbsp;</div>
    <div style="text-align: justify;"><p class="MsoNormal">2. Ukuran standar ruang lab adalah ...&nbsp;</p></div>
    <div style="text-align: justify;">a. 2 m<span style="background-color: white; color: #222222;">&#178;</span></div>
  `;

  const result = normalizeBloggerHtmlToPro(messyHtml);

  // Diagram preserved intact
  assert.ok(result.html.includes('class="sm-ai-diagram sm-ai-hero"'));
  assert.equal(result.stats.diagramsPreserved, 1);

  // Broken inline styles & white backgrounds gone
  assert.ok(!result.html.includes('background-color: white'));
  assert.ok(!result.html.includes('color: #ffa400'));
  assert.ok(!result.html.includes('MsoNormal'));
  assert.ok(result.html.includes('2 m<sup>2</sup>'));

  // Headings upgraded to semantic <h2> / <h3> and (B) normalized to B.
  assert.ok(result.html.includes('<h2>B. K3LH Di Lingkungan Sekolah</h2>'));
  assert.ok(result.html.includes('<h3>1. Aspek Pekerjaan atau Praktikum</h3>'));
  assert.ok(result.html.includes('<h2>Ulangan Akhir Bab 1</h2>'));
  assert.ok(result.html.includes('<h3>A. Pilihlah salah satu jawaban yang tepat.</h3>'));

  // Glued MCQ option a. Pancasila separated cleanly into nested <ol type="a">
  assert.ok(result.html.includes('<ol>'));
  assert.ok(result.html.includes('<ol type="a">'));
  assert.ok(result.html.includes('<li>Pancasila</li>'));
  assert.ok(result.html.includes('<li>UU No. 1 Tahun 1970</li>'));
});

test('normalizeBloggerHtmlToPro repairs Blogger-mangled nested SVGs, rescues trapped shortcodes, normalizes ais-dev URLs, and deduplicates hero blocks', () => {
  const mangledPostHtml = `
    <div class="sm-ai-diagram sm-ai-hero" data-sm-role="hero" aria-label="Hero 1">
      <svg viewbox="0 0 800 360"><rect width="800" height="360" fill="transparent"><text x="40" y="48">Hero 1</text></rect></svg>
    </div>
    <div aria-label="Broken Hero Shortcode" class="sm-ai-diagram sm-ai-hero" data-sm-role="hero">
      <svg preserveaspectratio="xMidYMid meet" viewbox="0 0 800 360">&lt;div class="sm-auto-svg" data-api="https://ais-dev-abc.asia-northeast1.run.app/api/public/auto-svg" data-scope="replace-consolidated" data-clean-prose="true"&gt;&lt;/div&gt;</svg>
    </div>
    <figure class="sm-ai-diagram" data-sm-role="inline" aria-label="Inline Mangled">
      <svg viewbox="0 0 800 360"><circle cx="100" cy="100" r="30"><rect x="10" y="10" width="50" height="20"><text x="20" y="25">OK</text></rect></circle></svg>
      <figcaption class="sm-ai-caption">Test</figcaption>
    </figure>
    <p>Paragraf materi normal.</p>
  `;

  const result = normalizeBloggerHtmlToPro(mangledPostHtml);

  // Only 1 hero + 1 inline diagram preserved (broken duplicate hero removed)
  assert.equal(result.stats.diagramsPreserved, 2);
  assert.ok(result.stats.repairedDiagrams >= 2);
  assert.equal(result.stats.extractedShortcodes, 1);

  // Rescued shortcode uses public ais-pre- domain and is outside <svg>
  assert.ok(
    result.html.includes(
      '<div class="sm-auto-svg" data-api="https://ais-pre-abc.asia-northeast1.run.app/api/public/auto-svg" data-scope="replace-consolidated" data-clean-prose="true"></div>'
    )
  );
  assert.ok(!result.html.includes('ais-dev-'));
  assert.ok(!result.html.includes('&lt;div class="sm-auto-svg"'));

  // Inline SVG leaf shapes are properly unwrapped and explicitly closed
  assert.ok(
    result.html.includes(
      '<circle cx="100" cy="100" r="30"></circle><rect x="10" y="10" width="50" height="20"></rect><text x="20" y="25">OK</text>'
    )
  );
});
