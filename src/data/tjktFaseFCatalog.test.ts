import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  TJKT_FASE_F_BOOKS,
  TJKT_FASE_F_CATALOG,
  buildStarterPostFromCatalogItem,
  matchCatalogItemToPost,
} from './tjktFaseFCatalog.ts';
import { INITIAL_ERLANGGA_POSTS } from './erlanggaInitialPosts.ts';
import { renderToBloggerHTML } from '../utils/erlanggaHtmlRenderer.ts';

describe('TJKT Fase F 5-Book 45-Chapter Catalog', () => {
  it('defines 5 books totaling 45 unique chapters with exact per-book counts (8+9+9+9+10)', () => {
    assert.equal(TJKT_FASE_F_BOOKS.length, 5);
    assert.equal(TJKT_FASE_F_CATALOG.length, 45);

    const expectedCounts: Record<number, number> = {
      1: 8,
      2: 9,
      3: 9,
      4: 9,
      5: 10,
    };

    for (const [bookNumStr, expected] of Object.entries(expectedCounts)) {
      const bookNum = Number(bookNumStr);
      const chapters = TJKT_FASE_F_CATALOG.filter((c) => c.bookNumber === bookNum);
      assert.equal(chapters.length, expected, `Buku ${bookNum} should have ${expected} chapters`);
    }

    const uniqueIds = new Set(TJKT_FASE_F_CATALOG.map((c) => c.id));
    assert.equal(uniqueIds.size, 45);

    for (const ch of TJKT_FASE_F_CATALOG) {
      assert.ok(ch.title.length >= 10);
      assert.ok(ch.focus.length >= 15);
      assert.ok(ch.diagramHint.length >= 20);
      assert.equal(ch.subBabOutline.length, 3);
      assert.ok(ch.labels.includes(ch.primaryLabel));
    }
  });

  it('matches existing seeded VLAN chapter in INITIAL_ERLANGGA_POSTS to Buku 4 Bab 2', () => {
    const vlanCatalog = TJKT_FASE_F_CATALOG.find(
      (c) => c.bookNumber === 4 && c.chapterNumber === 2
    );
    assert.ok(vlanCatalog);
    const matched = matchCatalogItemToPost(vlanCatalog, INITIAL_ERLANGGA_POSTS);
    assert.ok(matched, 'Should match existing VLAN post in INITIAL_ERLANGGA_POSTS');
    assert.equal(matched.id, 'bab-2-vlan-xi-tjkt');
  });

  it('builds valid Blogger-ready starter posts with <!--more--> Jump Break and hero SVG for every chapter', () => {
    for (const ch of TJKT_FASE_F_CATALOG) {
      const post = buildStarterPostFromCatalogItem(ch);
      assert.equal(post.id, ch.id);
      assert.equal(post.sub_bab.length, 3);
      assert.equal(post.visual_assets.length, 1);

      const html = renderToBloggerHTML(post);
      assert.ok(html.includes('<!--more-->'), `HTML for ${ch.id} should contain <!--more-->`);
      assert.ok(html.includes('<svg'), `HTML for ${ch.id} should contain hero SVG`);
      assert.ok(html.includes(ch.title));
    }
  });
});
