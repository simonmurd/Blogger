import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyActivityLink,
  cleanActivityLine,
  parseKegiatanHeading,
  parseRawKegiatanHtml,
  splitInlineCodeTokens,
  upgradeBloggerImageUrl,
} from './activityParser';

test('parseKegiatanHeading parses standard and split-whitespace headings', () => {
  assert.deepEqual(parseKegiatanHeading('Kegiatan 9 -  7 September 2026'), {
    number: 9,
    date: '7 September 2026',
  });
  assert.deepEqual(parseKegiatanHeading('Kegiatan\u00A0 11 -\u00A0 14 September 2026'), {
    number: 11,
    date: '14 September 2026',
  });
  assert.equal(parseKegiatanHeading('Pendahuluan Materi KKA'), null);
});

test('upgradeBloggerImageUrl upgrades /s320/ and /w160-h400/ thumbnails to /s1600/', () => {
  assert.equal(
    upgradeBloggerImageUrl(
      'https://blogger.googleusercontent.com/img/b/R29vZ2xl/abc/s320/1000253309.png'
    ),
    'https://blogger.googleusercontent.com/img/b/R29vZ2xl/abc/s1600/1000253309.png'
  );
  assert.equal(
    upgradeBloggerImageUrl(
      'https://blogger.googleusercontent.com/img/b/R29vZ2xl/xyz/w160-h400/1000260210.png'
    ),
    'https://blogger.googleusercontent.com/img/b/R29vZ2xl/xyz/s1600/1000260210.png'
  );
});

test('classifyActivityLink classifies Forms, Modul, LKPD, Essay, and Materi', () => {
  assert.deepEqual(classifyActivityLink('https://forms.gle/ZuzzRPUzNLQDKWT89', 'Link kumpulkan :'), {
    label: 'Kumpulkan Tugas',
    url: 'https://forms.gle/ZuzzRPUzNLQDKWT89',
    kind: 'submit',
  });
  assert.deepEqual(
    classifyActivityLink('https://simonmurd.github.io/Koding-dan-Kecerdasan-Artificial/modul_2.html', ''),
    {
      label: 'Buka Modul 2',
      url: 'https://simonmurd.github.io/Koding-dan-Kecerdasan-Artificial/modul_2.html',
      kind: 'module',
    }
  );
  assert.deepEqual(
    classifyActivityLink('https://simonmurd.github.io/EssayPemograman/lkpd_web_1.html', 'Kerjakan Essay :'),
    {
      label: 'Kerjakan Essay',
      url: 'https://simonmurd.github.io/EssayPemograman/lkpd_web_1.html',
      kind: 'essay',
    }
  );
  assert.deepEqual(
    classifyActivityLink('https://www.simonmurd.com/2024/04/pemrograman-web-format-text-dengan-html.html', 'Materi :'),
    {
      label: 'Materi Dasar',
      url: 'https://www.simonmurd.com/2024/04/pemrograman-web-format-text-dengan-html.html',
      kind: 'material',
    }
  );
});

test('cleanActivityLine strips bullet symbol and dangling Blogger colon', () => {
  assert.equal(
    cleanActivityLine('•Validasi kustom pada input formulir.: '),
    'Validasi kustom pada input formulir.'
  );
});

test('splitInlineCodeTokens highlights function calls and HTML tags', () => {
  const tokens = splitInlineCodeTokens('Pengaturan batas garis visual (stroke(), lineWidth) dan tag <ol>.');
  assert.deepEqual(
    tokens.filter((t) => t.isCode).map((t) => t.text),
    ['stroke()', 'lineWidth', '<ol>']
  );
});

test('parseRawKegiatanHtml handles Kegiatan 9 real Blogger snippet cleanly', () => {
  const html9 = `
    <div>Materi :<a href="https://www.simonmurd.com/2024/04/pemrograman-web-format-text-dengan-html.html">https://www.simonmurd.com/2024/04/pemrograman-web-format-text-dengan-html.html</a></div>
    <div>MODUL 2: Efisiensi Kode &amp; Detail Visual</div>
    <div>🎯 Fokus Utama: Pengorganisasian kode agar tidak berulang dan penambahan batas garis visual.</div>
    <div>Materi Pembahasan:</div>
    <a href="https://simonmurd.github.io/Koding-dan-Kecerdasan-Artificial/modul_2.html">https://simonmurd.github.io/Koding-dan-Kecerdasan-Artificial/modul_2.html</a><br />
    <div>&#8226;Penggunaan fungsi modular (Functions, e.g., gambarPohon(x, y)).</div>
    <div>&#8226;Struktur perulangan (For Loops) untuk penggambaran berulang.</div>
    <div>&#8226;Pengaturan batas garis visual (stroke(), lineWidth).</div>
    <div>Link kumpulkan :&nbsp;<a href="https://forms.gle/ZuzzRPUzNLQDKWT89">https://forms.gle/ZuzzRPUzNLQDKWT89</a></div>
  `;
  const parsed = parseRawKegiatanHtml('Kegiatan 9 - 7 September 2026', html9);
  assert.ok(parsed);
  assert.equal(parsed.number, 9);
  assert.equal(parsed.date, '7 September 2026');
  assert.equal(parsed.moduleTitle, 'MODUL 2: Efisiensi Kode & Detail Visual');
  assert.equal(
    parsed.focusText,
    'Pengorganisasian kode agar tidak berulang dan penambahan batas garis visual.'
  );
  assert.equal(parsed.bullets.length, 3);
  assert.equal(parsed.links.length, 3);
  assert.deepEqual(
    parsed.links.map((l) => l.kind),
    ['material', 'module', 'submit']
  );
});

test('parseRawKegiatanHtml strips AdSense ins boxes and # links while preserving LKPD link', () => {
  const html10 = `
    Bab 1: Teknologi Aplikasi Web<br />
    KD: Memahami &amp; mempresentasikan konsep/teknologi pengembangan aplikasi web.<br />
    Fokus: Pengenalan dunia IT, perangkat lunak web, dan <a href="#">data</a> arsitektur web.
    <ins class="adsbygoogle"><div>Temukan lebih banyak Beli Mikroskop</div></ins>
    <div><a href="https://simonmurd.github.io/PemogramanWeb/lkpd_web_1.html">https://simonmurd.github.io/PemogramanWeb/lkpd_web_1.html</a></div>
  `;
  const parsed = parseRawKegiatanHtml('Kegiatan 10 - 14 September 2026', html10);
  assert.ok(parsed);
  assert.equal(parsed.moduleTitle, 'Bab 1: Teknologi Aplikasi Web');
  assert.equal(parsed.kdText, 'Memahami & mempresentasikan konsep/teknologi pengembangan aplikasi web.');
  assert.equal(parsed.focusText, 'Pengenalan dunia IT, perangkat lunak web, dan data arsitektur web.');
  assert.equal(parsed.links.length, 1);
  assert.equal(parsed.links[0].label, 'Buka LKPD 1');
});

test('parseRawKegiatanHtml deduplicates double numbers and strips Link pengumpulan / bare Hasil Praktik', () => {
  const html3 = `
    <div>C. TUGAS MANDIRI</div>
    <div>1. Sebutkan profesi yang termasuk web master dan jelaskan!</div>
    <div>2. 2. Script Logika Sistem POS</div>
    <div>Hasil Praktik:</div>
    <div>Link pengumpulan</div>
    <div><a href="https://forms.gle/XRTKdmWbJEjwKpHS8">https://forms.gle/XRTKdmWbJEjwKpHS8</a></div>
  `;
  const parsed = parseRawKegiatanHtml('Kegiatan 3 - 4 Agustus 2026', html3);
  assert.ok(parsed);
  assert.equal(parsed.moduleTitle, 'C. TUGAS MANDIRI');
  assert.deepEqual(parsed.bullets, [
    '1. Sebutkan profesi yang termasuk web master dan jelaskan!',
    '2. Script Logika Sistem POS',
  ]);
  assert.deepEqual(parsed.notes, []);
  assert.equal(parsed.links.length, 1);
  assert.equal(parsed.links[0].kind, 'submit');
});

test('parseRawKegiatanHtml handles DDPK Kegiatan 1 split Bagian heading and glued question + strips screenshot boilerplate', () => {
  const html1 = `
    <div>Materi : <a href="https://www.simonmurd.com/2021/07/komputer-dan-jaringan-dasar-prinsip.html">https://www.simonmurd.com/2021/07/komputer-dan-jaringan-dasar-prinsip.html</a></div>
    <div>Bagian </div>
    <div>1: Definisi, Regulasi, dan Aspek K3LH1. Pertanyaan: Berdasarkan UU No. 1 Tahun 1970, jelaskan ruang lingkup kerja.<br />2. Pertanyaan: Jelaskan indikator fisik sehat untuk bekerja!</div>
    <div class="google-anno-skip google-anno-sc">Mencari Lowongan Kerja Terbaru</div>
    <div>Kirim hasil screenshot ke link Google Form yang disediakan.<br />Link pengumpulan : <a href="https://forms.gle/hb8HveqYjdcdPTHfA">https://forms.gle/hb8HveqYjdcdPTHfA</a></div>
  `;
  const parsed = parseRawKegiatanHtml('Kegiatan 1 - 25 Agustus 2026', html1);
  assert.ok(parsed);
  assert.equal(parsed.number, 1);
  assert.equal(parsed.moduleTitle, 'Bagian 1: Definisi, Regulasi, dan Aspek K3LH');
  assert.deepEqual(parsed.bullets, [
    '1. Pertanyaan: Berdasarkan UU No. 1 Tahun 1970, jelaskan ruang lingkup kerja.',
    '2. Pertanyaan: Jelaskan indikator fisik sehat untuk bekerja!',
  ]);
  assert.deepEqual(parsed.notes, []);
  assert.deepEqual(
    parsed.links.map((l) => l.kind),
    ['material', 'submit']
  );
});

test('parseRawKegiatanHtml handles Kegiatan 22 Asesmen Sumatif CBT snippet cleanly', () => {
  const html22 = `
    <div><b><span>Asesmen Sumatif Akhir Tujuan Pembelajaran&nbsp;</span></b><br />
    Hari ini kita akan melaksanakan Asesmen Sumatif Akhir Tujuan Pembelajaran (SATP).<br />
    Silakan akses ruang ujian CBT melalui tautan berikut:<br />
    👉 Buka CBT Sumatif Koding &amp; Kecerdasan Artificial<br />
    Kerjakan CBT :&nbsp;<a href="https://www.simonmurd.com/2026/07/cbt-koding-dan-kecerdasan-artificial-21.html">https://www.simonmurd.com/2026/07/cbt-koding-dan-kecerdasan-artificial-21.html</a><br />
    Catatan sebelum mulai:<div>Pastikan koneksi internet stabil.<br />Selamat mengerjakan, semoga sukses!</div></div>
  `;
  const parsed = parseRawKegiatanHtml('Kegiatan 22 - 26 November 2026', html22);
  assert.ok(parsed);
  assert.equal(parsed.number, 22);
  assert.equal(parsed.date, '26 November 2026');
  assert.equal(parsed.moduleTitle, 'Asesmen Sumatif Akhir Tujuan Pembelajaran');
  assert.equal(parsed.links.length, 1);
  assert.equal(parsed.links[0].label, 'Kerjakan CBT');
  assert.equal(parsed.links[0].kind, 'essay');
  assert.ok(!parsed.notes.some((n) => n.includes('Buka CBT Sumatif')));
});



