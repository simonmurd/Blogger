import test from 'node:test';
import assert from 'node:assert/strict';
import { BLOGGER_FULL_XML } from './bloggerTemplate.ts';

test('BLOGGER_FULL_XML maintains valid XML structure, CDATA boundaries, and Ide #1 + #2 features', () => {
  assert.ok(BLOGGER_FULL_XML.startsWith('<?xml version="1.0" encoding="UTF-8" ?>'));
  assert.ok(BLOGGER_FULL_XML.includes("<meta content='' name='sm-auto-svg-api'/>"));

  // Check <b:skin><![CDATA[ ... ]]></b:skin> has no extra ]]> inside
  const skinStart = BLOGGER_FULL_XML.indexOf('<b:skin><![CDATA[');
  const skinEnd = BLOGGER_FULL_XML.indexOf(']]></b:skin>');
  assert.ok(skinStart !== -1 && skinEnd > skinStart);
  const skinCss = BLOGGER_FULL_XML.slice(skinStart + '<b:skin><![CDATA['.length, skinEnd);
  assert.equal(skinCss.includes(']]>'), false);
  assert.ok(skinCss.includes('.sm-auto-svg'));
  assert.ok(skinCss.includes("background-color: white"));

  // Extract main inline script CDATA block and verify syntax + key functions
  const scriptMarker = "<script type='text/javascript'>\n  //<![CDATA[";
  const scriptStart = BLOGGER_FULL_XML.lastIndexOf(scriptMarker);
  const scriptEnd = BLOGGER_FULL_XML.indexOf('//]]></script>', scriptStart);
  assert.ok(scriptStart !== -1 && scriptEnd > scriptStart);

  const scriptBody = BLOGGER_FULL_XML.slice(scriptStart + scriptMarker.length, scriptEnd);
  assert.equal(scriptBody.includes(']]>'), false);

  // Verify Ide #2 & Ide #1 + Student Reading/Quiz UX symbols are present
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
  assert.ok(scriptBody.includes('tocItems.slice(0, 18)'));
  assert.ok(skinCss.includes('.sm-kd-box'));
  assert.ok(skinCss.includes('.sm-quiz-deck'));
  assert.ok(skinCss.includes('.sm-svg-zoom-btn'));

  // Ensure the extracted JavaScript parses cleanly without syntax errors
  assert.doesNotThrow(() => {
    new Function(scriptBody);
  });
});
