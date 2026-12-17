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

describe('TJKT & KKA Fase E & Fase F 8-Book 72-Chapter Catalog', () => {
  it('defines 8 books totaling 72 unique chapters with exact per-book counts (8+9+9+9+10+14+7+6)', () => {
    assert.equal(TJKT_FASE_F_BOOKS.length, 8);
    assert.equal(TJKT_FASE_F_CATALOG.length, 72);

    const expectedCounts: Record<number, number> = {
      1: 8,
      2: 9,
      3: 9,
      4: 9,
      5: 10,
      6: 14,
      7: 7,
      8: 6,
    };

    for (const [bookNumStr, expected] of Object.entries(expectedCounts)) {
      const bookNum = Number(bookNumStr);
      const chapters = TJKT_FASE_F_CATALOG.filter((c) => c.bookNumber === bookNum);
      assert.equal(chapters.length, expected, `Buku ${bookNum} should have ${expected} chapters`);
    }

    const uniqueIds = new Set(TJKT_FASE_F_CATALOG.map((c) => c.id));
    assert.equal(uniqueIds.size, 72);

    const kkaBook = TJKT_FASE_F_BOOKS.find((b) => b.bookNumber === 6);
    assert.ok(kkaBook, 'Buku 6 (KKA Fase F - TKJ) must be registered');
    assert.equal(kkaBook.title, 'Buku KKA Fase F - TKJ');

    const kkaChapters = TJKT_FASE_F_CATALOG.filter((c) => c.bookNumber === 6);
    assert.equal(kkaChapters.length, 14);
    assert.equal(kkaChapters[0].id, 'fase-f-b6-bab-1');
    assert.ok(kkaChapters[0].title.includes('Pemodelan Objek & Class'));
    assert.equal(kkaChapters[13].id, 'fase-f-b6-bab-14');
    assert.ok(kkaChapters[13].title.includes('Proyek Terintegrasi AI-TKJ & Diseminasi'));

    const dasarTjktBook = TJKT_FASE_F_BOOKS.find((b) => b.bookNumber === 7);
    assert.ok(dasarTjktBook, 'Buku 7 (Dasar-Dasar TJKT Fase E) must be registered');
    assert.equal(dasarTjktBook.phase, 'fase_e');
    assert.equal(dasarTjktBook.id, 'buku-7-dasar-tjkt-fase-e');

    const dasarChapters = TJKT_FASE_F_CATALOG.filter((c) => c.bookNumber === 7);
    assert.equal(dasarChapters.length, 7);
    assert.equal(dasarChapters[0].id, 'fase-e-b7-bab-1');
    assert.ok(dasarChapters[0].title.includes('Proses Bisnis'));
    assert.equal(dasarChapters[6].id, 'fase-e-b7-bab-7');
    assert.ok(dasarChapters[6].title.includes('Profesi Industri'));

    const kkaUmumBook = TJKT_FASE_F_BOOKS.find((b) => b.bookNumber === 8);
    assert.ok(kkaUmumBook, 'Buku 8 (KKA Fase F Versi Umum) must be registered');
    assert.equal(kkaUmumBook.phase, 'fase_f');
    assert.equal(kkaUmumBook.id, 'buku-8-kka-fase-f-umum');

    const kkaUmumChapters = TJKT_FASE_F_CATALOG.filter((c) => c.bookNumber === 8);
    assert.equal(kkaUmumChapters.length, 6);
    assert.equal(kkaUmumChapters[0].id, 'fase-f-b8-bab-1');
    assert.ok(kkaUmumChapters[0].title.includes('Berpikir Komputasional'));
    assert.equal(kkaUmumChapters[5].id, 'fase-f-b8-bab-6');
    assert.ok(kkaUmumChapters[5].title.includes('Etika'));

    for (const ch of TJKT_FASE_F_CATALOG) {
      assert.ok(ch.title.length >= 10);
      assert.ok(ch.focus.length >= 15);
      assert.ok(ch.diagramHint.length >= 20);
      assert.equal(ch.subBabOutline.length, 3);
      assert.ok(ch.labels.includes(ch.primaryLabel));
    }
  });

  it('does not collide Buku 7 or Buku 8 chapters with legacy INITIAL_ERLANGGA_POSTS or Buku 6 KKA TKJ', () => {
    const dasarChapters = TJKT_FASE_F_CATALOG.filter((c) => c.bookNumber === 7);
    for (const ch of dasarChapters) {
      const matched = matchCatalogItemToPost(ch, INITIAL_ERLANGGA_POSTS);
      assert.equal(
        matched,
        null,
        `Buku 7 chapter ${ch.id} should start clean and not collide with legacy seed post`
      );
      const starter = buildStarterPostFromCatalogItem(ch);
      assert.equal(matchCatalogItemToPost(ch, [starter])?.id, ch.id);
    }

    const kkaTkjStarters = TJKT_FASE_F_CATALOG.filter((c) => c.bookNumber === 6).map((c) =>
      buildStarterPostFromCatalogItem(c)
    );
    const kkaUmumChapters = TJKT_FASE_F_CATALOG.filter((c) => c.bookNumber === 8);
    for (const ch of kkaUmumChapters) {
      const matched = matchCatalogItemToPost(ch, [...INITIAL_ERLANGGA_POSTS, ...kkaTkjStarters]);
      assert.equal(
        matched,
        null,
        `Buku 8 chapter ${ch.id} should not collide with Buku 6 KKA TKJ or legacy seed posts`
      );
      const starter = buildStarterPostFromCatalogItem(ch);
      assert.equal(matchCatalogItemToPost(ch, [starter])?.id, ch.id);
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
