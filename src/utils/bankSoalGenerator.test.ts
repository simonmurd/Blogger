import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyBankSoalToPost,
  buildTeacherAnswerKeyText,
  normalizeGeneratedBankSoal,
  parsePraktikStringToTasks,
} from './bankSoalGenerator';
import { normalizeLoadedCmsPost } from './appsScriptSync';
import { INITIAL_ERLANGGA_POSTS } from '../data/erlanggaInitialPosts';

test('normalizeGeneratedBankSoal normalizes 10 MCQs (a-e), 5 rubric essays, and 2 project tasks cleanly', () => {
  const rawMock = {
    ringkasan_cakupan: 'Evaluasi konfigurasi VLAN IEEE 802.1Q dan port trunking.',
    pilihan_ganda: Array.from({ length: 10 }, (_, idx) => ({
      nomor: idx + 1,
      pertanyaan: `Soal VLAN #${idx + 1}`,
      opsi: ['a. Opsi 1', 'b) Opsi 2', 'c. Opsi 3', 'd. Opsi 4', 'e. Opsi 5'],
      kunci: idx % 2 === 0 ? 'C' : 'z',
      pembahasan: `Pembahasan soal #${idx + 1}`,
    })),
    esai: Array.from({ length: 5 }, (_, idx) => ({
      nomor: idx + 1,
      pertanyaan: `Esai VLAN #${idx + 1}`,
      kunci_jawaban: `Kunci jawaban esai #${idx + 1}`,
      rubrik_penilaian: `Skor 4 jika lengkap #${idx + 1}`,
    })),
    praktik_detail: [
      {
        nomor: 1,
        judul: 'Simulasi VLAN 10 & 20',
        instruksi: 'Konfigurasikan dua VLAN di switch terkelola dan uji konektivitasnya.',
        panduan_kerja: '1) Buat VLAN 10/20; 2) Tetapkan access port; 3) Uji ping.',
        rubrik_penilaian: 'Ketepatan CLI (50%), Pengujian Ping (30%), Dokumentasi (20%).',
      },
      {
        nomor: 2,
        judul: 'Troubleshooting Port Trunk 802.1Q',
        instruksi: 'Analisis kegagalan komunikasi lintas switch melalui kabel trunk.',
        panduan_kerja: '1) Cek show interfaces trunk; 2) Cocokkan allowed VLAN; 3) Catat hasil.',
        rubrik_penilaian: 'Diagnosa (40%), Perbaikan (40%), Laporan SOP (20%).',
      },
    ],
  };

  const { ulanganAkhir, ringkasanCakupan } = normalizeGeneratedBankSoal(rawMock, 'VLAN 802.1Q');
  assert.match(ringkasanCakupan, /VLAN IEEE 802\.1Q/);
  assert.equal(ulanganAkhir.pilihan_ganda.length, 10);
  assert.equal(ulanganAkhir.pilihan_ganda[0].opsi[0], 'Opsi 1');
  assert.equal(ulanganAkhir.pilihan_ganda[0].opsi[1], 'Opsi 2');
  assert.equal(ulanganAkhir.pilihan_ganda[0].kunci, 'c');
  assert.equal(ulanganAkhir.pilihan_ganda[1].kunci, 'a'); // sanitized invalid key fallback

  assert.equal(ulanganAkhir.esai.length, 5);
  assert.match(ulanganAkhir.esai[0].rubrik_penilaian || '', /Skor 4/);

  assert.equal(ulanganAkhir.praktik_detail?.length, 2);
  const praktikLines = ulanganAkhir.praktik.split('\n');
  assert.equal(praktikLines.length, 2);
  assert.match(praktikLines[0], /^1\. Simulasi VLAN 10 & 20:/);
  assert.match(praktikLines[1], /^2\. Troubleshooting Port Trunk 802\.1Q:/);
});

test('applyBankSoalToPost updates only ulangan_akhir without mutating meta, pendahuluan, sub_bab, rangkuman, or visual_assets', () => {
  const original = structuredClone(INITIAL_ERLANGGA_POSTS[1]); // Bab 2 VLAN
  original.blogger_post_id = '999888777';
  original.status = 'published';

  const generated = normalizeGeneratedBankSoal(
    {
      pilihan_ganda: [{ nomor: 1, pertanyaan: 'Q1', opsi: ['A', 'B', 'C', 'D', 'E'], kunci: 'b', pembahasan: 'P1' }],
      esai: [{ nomor: 1, pertanyaan: 'E1', kunci_jawaban: 'K1', rubrik_penilaian: 'R1' }],
      praktik_detail: [
        { nomor: 1, judul: 'Tugas 1', instruksi: 'Instruksi 1', panduan_kerja: 'Panduan 1', rubrik_penilaian: 'Rubrik 1' },
        { nomor: 2, judul: 'Tugas 2', instruksi: 'Instruksi 2', panduan_kerja: 'Panduan 2', rubrik_penilaian: 'Rubrik 2' },
      ],
    },
    'VLAN'
  ).ulanganAkhir;

  const updated = applyBankSoalToPost(original, generated);

  assert.deepEqual(updated.meta, original.meta);
  assert.deepEqual(updated.pendahuluan, original.pendahuluan);
  assert.deepEqual(updated.sub_bab, original.sub_bab);
  assert.deepEqual(updated.rangkuman, original.rangkuman);
  assert.deepEqual(updated.visual_assets, original.visual_assets);
  assert.equal(updated.status, 'needs_sync');
  assert.equal(updated.ulangan_akhir.pilihan_ganda[0].pertanyaan, 'Q1');
  assert.equal(updated.ulangan_akhir.praktik_detail?.length, 2);
});

test('normalizeLoadedCmsPost and buildTeacherAnswerKeyText preserve essay and project rubrics cleanly', () => {
  const sample = structuredClone(INITIAL_ERLANGGA_POSTS[0]);
  sample.ulangan_akhir.esai[0].rubrik_penilaian = 'Bobot 20 poin jika menyebut K3 vs Kesehatan.';
  sample.ulangan_akhir.praktik_detail = parsePraktikStringToTasks(sample.ulangan_akhir.praktik);
  sample.ulangan_akhir.praktik_detail[0].panduan_kerja = 'Siapkan form observasi 10 titik.';
  sample.ulangan_akhir.praktik_detail[0].rubrik_penilaian = 'Kelengkapan 10 titik (100%).';

  const roundtrip = normalizeLoadedCmsPost(JSON.parse(JSON.stringify(sample)));
  assert.ok(roundtrip);
  assert.equal(roundtrip.ulangan_akhir.esai[0].rubrik_penilaian, 'Bobot 20 poin jika menyebut K3 vs Kesehatan.');
  assert.equal(roundtrip.ulangan_akhir.praktik_detail?.[0].panduan_kerja, 'Siapkan form observasi 10 titik.');

  const exportText = buildTeacherAnswerKeyText(roundtrip.meta, roundtrip.ulangan_akhir);
  assert.match(exportText, /Rubrik Penilaian: Bobot 20 poin/);
  assert.match(exportText, /Panduan Kerja: Siapkan form observasi 10 titik/);
  assert.match(exportText, /C\. TUGAS PROYEK & PRAKTIK/);
});
