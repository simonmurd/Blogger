import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeTheorySvg, buildBloggerSvgSnippet } from './svgSanitizer.ts';

test('sanitizeTheorySvg strips scripts, event handlers, and normalizes viewBox', () => {
  const dirty = [
    '```svg',
    '<svg width="1200" height="600" onload="alert(1)" viewBox="0 0 800 360">',
    '  <script>alert("xss")</script>',
    '  <foreignObject><div>bad</div></foreignObject>',
    '  <rect x="20" y="20" width="120" height="60" onclick="evil()" fill="var(--cov-card)" stroke="var(--cov-blue)"/>',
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
