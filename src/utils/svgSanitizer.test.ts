import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeTheorySvg,
  buildBloggerSvgSnippet,
  repairBloggerMangledSvgMarkup,
  detectMangledSvgIssues,
  auditTheorySvgQuality,
  normalizeSvgScientificUnits,
} from './svgSanitizer.ts';

test('sanitizeTheorySvg strips scripts, event handlers, normalizes viewBox, and emits explicit closing tags', () => {
  const dirty = [
    '```svg',
    '<svg width="1200" height="600" onload="alert(1)" viewBox="0 0 800 360">',
    '  <script>alert("xss")</script>',
    '  <foreignObject><div>bad</div></foreignObject>',
    '  <rect x="20" y="20" width="120" height="60" onclick="evil()" fill="var(--cov-card)" stroke="var(--cov-blue)"/>',
    '  <circle cx="80" cy="50" r="10" fill="var(--cov-emerald)"/>',
    '  <a href="javascript:alert(1)"><text x="40" y="55" fill="var(--cov-text)">OSI Layer</text></a>',
    '</svg>',
    '```',
  ].join('\n');

  const res = sanitizeTheorySvg(dirty);
  assert.equal(res.viewBox, '0 0 800 360');
  assert.ok(!/<script/i.test(res.svg));
  assert.ok(!/<foreignObject/i.test(res.svg));
  assert.ok(!/onload=/i.test(res.svg));
  assert.ok(!/onclick=/i.test(res.svg));
  assert.ok(!/javascript:/i.test(res.svg));
  assert.ok(res.svg.includes('xmlns="http://www.w3.org/2000/svg"'));
  assert.ok(res.svg.includes('viewBox="0 0 800 360"'));
  assert.ok(res.svg.includes('var(--cov-text)'));
  // Explicit closing tags prevent Blogger HTML5 editor from nesting subsequent shapes
  assert.ok(res.svg.includes('</rect>'));
  assert.ok(res.svg.includes('</circle>'));
});

test('sanitizeTheorySvg repairs Blogger-mangled nested SVG leaf shapes and restores camelCase attributes', () => {
  const mangled = `<svg viewbox="0 0 800 420" preserveaspectratio="xMidYMid meet">
    <defs><marker id="arr" markerwidth="6" markerheight="6" refx="8" refy="5"><path d="M0 0 L8 5 L0 10 z"></path></marker></defs>
    <circle cx="180" cy="210" r="150"><rect x="28" y="78" width="332" height="294"><text x="194" y="110">K3LH</text></rect></circle>
  </svg>`;

  const res = sanitizeTheorySvg(mangled);
  assert.equal(res.viewBox, '0 0 800 420');
  assert.ok(res.svg.includes('markerWidth="6"'));
  assert.ok(res.svg.includes('refX="8"'));
  // <circle> must be closed BEFORE <rect>, and <rect> closed BEFORE <text>
  assert.ok(res.svg.includes('<circle cx="180" cy="210" r="150"></circle><rect x="28" y="78" width="332" height="294"></rect><text x="194" y="110">K3LH</text>'));
});

test('repairBloggerMangledSvgMarkup unwraps filter feGaussianBlur and feMerge cleanly', () => {
  const mangledFilter =
    '<filter id="g"><fegaussianblur stddeviation="2"><femerge><femergenode in="a"><femergenode in="b"></femergenode></femergenode></femerge></fegaussianblur></filter>';
  const repaired = repairBloggerMangledSvgMarkup(mangledFilter);
  assert.equal(
    repaired,
    '<filter id="g"><feGaussianBlur stdDeviation="2"></feGaussianBlur><feMerge><feMergeNode in="a"></feMergeNode><feMergeNode in="b"></feMergeNode></feMerge></filter>'
  );
});

test('sanitizeTheorySvg rejects dead SVG containing only escaped sm-auto-svg shortcode', () => {
  const deadSvg =
    '<svg viewBox="0 0 800 360">&lt;div class="sm-auto-svg" data-api="https://ais-dev-x.run.app/api/public/auto-svg"&gt;&lt;/div&gt;</svg>';
  assert.throws(() => sanitizeTheorySvg(deadSvg));
});

test('detectMangledSvgIssues flags nested shapes, trapped shortcodes, and duplicate heroes', () => {
  const brokenHtml = `
    <div class="sm-ai-diagram sm-ai-hero" data-sm-role="hero"><svg viewBox="0 0 800 360"><rect width="10" height="10"><text x="1" y="2">Hi</text></rect></svg></div>
    <div class="sm-ai-diagram sm-ai-hero" data-sm-role="hero"><svg viewBox="0 0 800 360">&lt;div class="sm-auto-svg" data-api="https://ais-dev-foo/api/public/auto-svg"&gt;&lt;/div&gt;</svg></div>
  `;
  const report = detectMangledSvgIssues(brokenHtml);
  assert.equal(report.mangledNestedSvgCount, 1);
  assert.equal(report.brokenShortcodeInsideSvgCount, 1);
  assert.equal(report.duplicateHeroCount, 1);
});

test('auditTheorySvgQuality detects line-over-text intersections and narrow box overflows', () => {
  const buggySvg = `<svg viewBox="0 0 800 360">
    <text x="40" y="45" font-size="14">KATALOG SIMBOL K3LH // LAB-TJKT</text>
    <path d="M16 40h768" stroke="#334155"></path>
    <rect x="350" y="320" width="100" height="25" rx="4"></rect>
    <text x="400" y="337" text-anchor="middle" font-size="12">UU KESELAMATAN KERJA</text>
  </svg>`;

  const audit = auditTheorySvgQuality(buggySvg);
  assert.equal(audit.ok, false);
  assert.ok(audit.issues.some((i) => i.code === 'line-over-text'));
  assert.ok(audit.issues.some((i) => i.code === 'box-overflow'));

  const cleanSvg = `<svg viewBox="0 0 800 360">
    <text x="40" y="36" font-size="14">KATALOG SIMBOL K3LH</text>
    <line x1="36" y1="54" x2="764" y2="54" stroke="#334155"></line>
    <rect x="280" y="100" width="240" height="44" rx="8"></rect>
    <text x="400" y="126" text-anchor="middle" font-size="12">UU KESELAMATAN KERJA</text>
  </svg>`;
  const cleanAudit = auditTheorySvgQuality(cleanSvg);
  assert.equal(cleanAudit.ok, true);
  assert.equal(cleanAudit.warnings.length, 0);
});

test('normalizeSvgScientificUnits formats m2/cm3/CO2 in text nodes while preserving attributes and M.2 NVMe', () => {
  const rawSvg = `<svg viewBox="0 0 800 360" data-m2="keep-attr">
    <text x="40" y="48" font-size="13">Minimal luas lab 2 m2, volume 10 cm3, APAR CO2, dan slot M.2 NVMe.</text>
  </svg>`;

  const preAudit = auditTheorySvgQuality(rawSvg);
  assert.equal(preAudit.ok, false);
  assert.ok(preAudit.issues.some((i) => i.code === 'unformatted-unit'));

  const normalized = normalizeSvgScientificUnits(rawSvg);
  assert.ok(normalized.includes('2 m&#178;'));
  assert.ok(normalized.includes('10 cm&#179;'));
  assert.ok(normalized.includes('CO&#8322;'));
  assert.ok(normalized.includes('M.2 NVMe'));
  assert.ok(normalized.includes('data-m2="keep-attr"'));

  const sanitized = sanitizeTheorySvg(rawSvg);
  assert.ok(sanitized.svg.includes('2 m&#178;'));
  assert.ok(sanitized.svg.includes('CO&#8322;'));

  const postAudit = auditTheorySvgQuality(sanitized.svg);
  assert.equal(postAudit.issues.some((i) => i.code === 'unformatted-unit'), false);
});

test('sanitizeTheorySvg throws on empty or non-SVG output', () => {
  assert.throws(() => sanitizeTheorySvg('Hello world'));
  assert.throws(() => sanitizeTheorySvg(''));
});

test('buildBloggerSvgSnippet builds hero and inline Blogger snippets safely', () => {
  const sampleSvg = '<svg viewBox="0 0 800 340"><rect x="10" y="10" width="100" height="50"/></svg>';

  const heroHtml = buildBloggerSvgSnippet({
    svg: sampleSvg,
    title: 'Konsep "OSI Layer" & TCP/IP',
    placement: 'hero',
  });
  assert.ok(heroHtml.includes('class="sm-ai-diagram sm-ai-hero"'));
  assert.ok(heroHtml.includes('data-sm-role="hero"'));
  assert.ok(heroHtml.includes('&quot;OSI Layer&quot; &amp; TCP/IP'));

  const inlineHtml = buildBloggerSvgSnippet({
    svg: sampleSvg,
    title: 'Diagram VLAN',
    caption: 'Pemisahan broadcast domain memakai 802.1Q.',
    placement: 'inline',
  });
  assert.ok(inlineHtml.includes('<figure class="sm-ai-diagram"'));
  assert.ok(inlineHtml.includes('<figcaption class="sm-ai-caption">Pemisahan broadcast domain memakai 802.1Q.</figcaption>'));
});
