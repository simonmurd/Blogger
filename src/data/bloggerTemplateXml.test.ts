import test from 'node:test';
import assert from 'node:assert/strict';
import { BLOGGER_FULL_XML, SEO_HEAD_SNIPPET } from './bloggerTemplate.ts';
import { SAMPLE_POSTS } from './blogData.ts';

test('BLOGGER_FULL_XML maintains valid XML structure, CDATA boundaries, and Ide #1 + #2 features', () => {
  assert.ok(BLOGGER_FULL_XML.startsWith('<?xml version="1.0" encoding="UTF-8" ?>'));
  assert.ok(BLOGGER_FULL_XML.includes("<meta content='' name='sm-auto-svg-api'/>"));
  assert.ok(BLOGGER_FULL_XML.includes("property='og:locale'"));
  assert.ok(BLOGGER_FULL_XML.includes("property='og:description'"));
  assert.ok(BLOGGER_FULL_XML.includes('BlogPosting'));
  assert.ok(BLOGGER_FULL_XML.includes('LearningResource'));
  assert.ok(SEO_HEAD_SNIPPET.includes('LearningResource'));
  assert.ok(SEO_HEAD_SNIPPET.includes("property='og:description'"));
  assert.equal(/ErlanggaPress/i.test(BLOGGER_FULL_XML), false);

  // Check <b:skin><![CDATA[ ... ]]></b:skin> has no extra ]]> inside
  const skinStart = BLOGGER_FULL_XML.indexOf('<b:skin><![CDATA[');
  const skinEnd = BLOGGER_FULL_XML.indexOf(']]></b:skin>');
  assert.ok(skinStart !== -1 && skinEnd > skinStart);
  const skinCss = BLOGGER_FULL_XML.slice(skinStart + '<b:skin><![CDATA['.length, skinEnd);
  assert.equal(skinCss.includes(']]>'), false);
  assert.ok(skinCss.includes('.sm-auto-svg'));
  assert.ok(skinCss.includes("background-color: white"));
  assert.ok(skinCss.includes('.post-cover-visual > svg'));
  assert.ok(skinCss.includes('.sm-svg-zoom-btn svg'));
  assert.ok(skinCss.includes('.post.post-balance-wide'));
  assert.ok(skinCss.includes('@media (max-width: 680px)'));

  // Homepage 8-post standard markup & preview dataset
  assert.ok(BLOGGER_FULL_XML.includes("data-home-post-standard='8'"));
  assert.equal(SAMPLE_POSTS.length, 8);

  // Extract main inline script CDATA block and verify syntax + key functions
  const scriptMarker = "<script type='text/javascript'>\n  //<![CDATA[";
  const scriptStart = BLOGGER_FULL_XML.lastIndexOf(scriptMarker);
  const scriptEnd = BLOGGER_FULL_XML.indexOf('//]]></script>', scriptStart);
  assert.ok(scriptStart !== -1 && scriptEnd > scriptStart);

  const scriptBody = BLOGGER_FULL_XML.slice(scriptStart + scriptMarker.length, scriptEnd);
  assert.equal(scriptBody.includes(']]>'), false);

  // Verify Ide #2 & Ide #1 + Student Reading/Quiz UX + zoom icon symbols + 8-post row balancing & feed hydrator
  assert.ok(scriptBody.includes('function repairMangledPostSvgs('));
  assert.ok(scriptBody.includes('function suppressLeadingLegacyHero('));
  assert.ok(scriptBody.includes('function cleanLegacyInlineProseStyles('));
  assert.ok(scriptBody.includes('function isLegacySectionHeadingText('));
  assert.ok(scriptBody.includes('function initAutoSvgEngine('));
  assert.ok(scriptBody.includes('function applyAutoSvgPayload('));
  assert.ok(scriptBody.includes('function openSvgLightbox('));
  assert.ok(scriptBody.includes('function initSvgZoomHandlers('));
  assert.ok(scriptBody.includes('function upgradeKdCallout('));
  assert.ok(scriptBody.includes('function upgradeInteractiveMcqQuiz('));
  assert.ok(scriptBody.includes('function hydrateEightPostFeed('));
  assert.ok(scriptBody.includes('function buildHydratedPostCard('));
  assert.ok(BLOGGER_FULL_XML.includes("<p><b:if cond='data:post.snippet'><data:post.snippet/><b:else/><data:post.title/></b:if></p>"));
  assert.ok(scriptBody.includes('post-balance-wide'));
  assert.ok(scriptBody.includes('zBtn.innerHTML'));
  assert.ok(scriptBody.includes('tocItems.slice(0, 18)'));
  assert.ok(skinCss.includes('.sm-kd-box'));
  assert.ok(skinCss.includes('.sm-quiz-deck'));
  assert.ok(skinCss.includes('.sm-svg-zoom-btn'));

  // Ensure the extracted JavaScript parses cleanly without syntax errors
  assert.doesNotThrow(() => {
    new Function(scriptBody);
  });
});
