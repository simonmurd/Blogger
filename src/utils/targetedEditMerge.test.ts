import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_ERLANGGA_POSTS } from '../data/erlanggaInitialPosts.ts';
import {
  MalformedAiJsonError,
  applyTargetedEditPatch,
  parseStructuredJsonObject,
} from './targetedEditMerge.ts';

test('parseStructuredJsonObject handles plain JSON, markdown fences, and rejects malformed text', () => {
  const plain = parseStructuredJsonObject<{ changeSummary: string }>('{"changeSummary":"OK"}');
  assert.equal(plain.changeSummary, 'OK');

  const fenced = parseStructuredJsonObject<{ changeSummary: string }>(
    '```json\n{"changeSummary":"Dengan pagar markdown"}\n```'
  );
  assert.equal(fenced.changeSummary, 'Dengan pagar markdown');

  const wrapped = parseStructuredJsonObject<{ ok: boolean }>('Hasil:\n{"ok":true}\nSelesai.');
  assert.equal(wrapped.ok, true);

  assert.throws(
    () => parseStructuredJsonObject('{"changeSummary":"terpotong'),
    (err: unknown) => err instanceof MalformedAiJsonError
  );
});

test('applyTargetedEditPatch surgically merges single sub_bab_updates without disturbing untouched sub-babs or visuals', () => {
  const base = INITIAL_ERLANGGA_POSTS[0];
  const originalSubA = base.sub_bab[0];
  const originalSubB = base.sub_bab[1];

  const updated = applyTargetedEditPatch(
    base,
    {
      sub_bab_updates: [
        {
          kode_sub: 'b',
          uraian_html: '<p>Paragraf ringkas yang diperbarui.</p>',
        },
      ],
    },
    '2026-12-11T00:00:00.000Z'
  );

  assert.equal(updated.updated_at, '2026-12-11T00:00:00.000Z');
  assert.equal(updated.sub_bab.length, base.sub_bab.length);
  assert.deepEqual(updated.sub_bab[0], originalSubA);
  assert.equal(updated.sub_bab[1].uraian_html, '<p>Paragraf ringkas yang diperbarui.</p>');
  assert.equal(updated.sub_bab[1].judul_sub, originalSubB.judul_sub);
  assert.deepEqual(updated.sub_bab[1].zona_aktivitas, originalSubB.zona_aktivitas);
  assert.deepEqual(updated.visual_assets, base.visual_assets);
});

test('applyTargetedEditPatch updates visual captions while preserving SVG codes', () => {
  const base = INITIAL_ERLANGGA_POSTS[0];
  const targetAsset = base.visual_assets[0];
  const updated = applyTargetedEditPatch(base, {
    visual_caption_updates: [
      {
        id: targetAsset.id,
        caption: 'Caption baru yang lebih deskriptif.',
      },
    ],
  });

  assert.equal(updated.visual_assets[0].caption, 'Caption baru yang lebih deskriptif.');
  assert.equal(updated.visual_assets[0].svg_code, targetAsset.svg_code);
  assert.equal(updated.visual_assets[0].judul, targetAsset.judul);
});

test('applyTargetedEditPatch preserves non-empty contoh_soal and ulangan_akhir fields on partial updates', () => {
  const base = structuredClone(INITIAL_ERLANGGA_POSTS[0]);
  const updated = applyTargetedEditPatch(base, {
    sub_bab_updates: [
      {
        kode_sub: 'A',
        contoh_soal: { soal: '', penyelesaian: 'Penyelesaian baru yang lebih terperinci untuk Sub-Bab A.' },
      },
    ],
    ulangan_akhir: {
      pilihan_ganda: [],
      esai: base.ulangan_akhir.esai,
    },
  });

  assert.equal(updated.sub_bab[0].contoh_soal.soal, base.sub_bab[0].contoh_soal.soal);
  assert.equal(
    updated.sub_bab[0].contoh_soal.penyelesaian,
    'Penyelesaian baru yang lebih terperinci untuk Sub-Bab A.'
  );
  assert.equal(updated.ulangan_akhir.pilihan_ganda.length, base.ulangan_akhir.pilihan_ganda.length);
  assert.equal(updated.ulangan_akhir.praktik, base.ulangan_akhir.praktik);
});

test('applyTargetedEditPatch matches normalized kode_sub values like "Sub-Bab A" or "a."', () => {
  const base = structuredClone(INITIAL_ERLANGGA_POSTS[0]);
  const updated = applyTargetedEditPatch(base, {
    sub_bab_updates: [
      {
        kode_sub: 'Sub-Bab A',
        contoh_soal: {
          soal: 'Kasus baru terkait keselamatan kerja perakitan PC di lab TJKT.',
          penyelesaian: 'Gunakan gelang antistatik ESD dan matikan sumber listrik PLN terlebih dahulu.',
        },
      },
    ],
  });

  assert.equal(updated.sub_bab.length, base.sub_bab.length);
  assert.equal(
    updated.sub_bab[0].contoh_soal.soal,
    'Kasus baru terkait keselamatan kerja perakitan PC di lab TJKT.'
  );
  assert.equal(updated.sub_bab[0].kode_sub, base.sub_bab[0].kode_sub);
});

test('parseStructuredJsonObject repairs trailing commas and unescaped raw newlines inside strings', () => {
  const repaired = parseStructuredJsonObject<{ changeSummary: string; items: string[] }>(
    '{"changeSummary": "Baris 1\nBaris 2", "items": ["a", "b",],}'
  );
  assert.equal(repaired.changeSummary, 'Baris 1\nBaris 2');
  assert.deepEqual(repaired.items, ['a', 'b']);
});

test('parseStructuredJsonObject strips <think> blocks and repairs invalid backslash escapes', () => {
  const parsed = parseStructuredJsonObject<{ judul: string; catatan: string }>(
    '<think>Menyusun struktur JSON...</think>\n```json\n{"judul":"Keamanan DMZ", "catatan":"Gunakan aturan \\\'ALLOW\\\' seperlunya"}\n```'
  );
  assert.equal(parsed.judul, 'Keamanan DMZ');
  assert.equal(parsed.catatan, "Gunakan aturan 'ALLOW' seperlunya");
});
