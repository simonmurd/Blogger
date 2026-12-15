import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateBloggerPostUrl,
  isPrivateOrReservedIp,
  extractBloggerPostFromHtml,
} from './bloggerUrlExtractor.ts';

test('validateBloggerPostUrl allows simonmurd.com and blogspot URLs while blocking unsafe hosts', () => {
  const valid1 = validateBloggerPostUrl('https://www.simonmurd.com/2025/02/materi-vlan.html');
  assert.equal(valid1.hostname, 'www.simonmurd.com');

  const valid2 = validateBloggerPostUrl('https://simonmurd.blogspot.com/2025/01/osi.html');
  assert.equal(valid2.hostname, 'simonmurd.blogspot.com');

  assert.throws(() => validateBloggerPostUrl('http://127.0.0.1/admin'));
  assert.throws(() => validateBloggerPostUrl('http://localhost:3000/api/health'));
  assert.throws(() => validateBloggerPostUrl('https://169.254.169.254/latest/meta-data'));
  assert.throws(() => validateBloggerPostUrl('https://evil.example.com/post.html'));
  assert.throws(() => validateBloggerPostUrl('javascript:alert(1)'));
});

test('isPrivateOrReservedIp detects loopback, private RFC1918, metadata, and IPv6 local addresses', () => {
  assert.equal(isPrivateOrReservedIp('127.0.0.1'), true);
  assert.equal(isPrivateOrReservedIp('10.20.30.40'), true);
  assert.equal(isPrivateOrReservedIp('172.16.5.1'), true);
  assert.equal(isPrivateOrReservedIp('192.168.1.10'), true);
  assert.equal(isPrivateOrReservedIp('169.254.169.254'), true);
  assert.equal(isPrivateOrReservedIp('::1'), true);
  assert.equal(isPrivateOrReservedIp('::ffff:127.0.0.1'), true);
  assert.equal(isPrivateOrReservedIp('142.250.190.78'), false);
});

test('extractBloggerPostFromHtml parses title, labels, clean post-body HTML, and flags Google Sheets', () => {
  const sampleHtml = `
    <html>
      <head><title>Materi VLAN dan Trunk 802.1Q | Simonmurd</title></head>
      <body>
        <header>Navigasi</header>
        <article class="post">
          <h1 class="post-title entry-title">Materi VLAN dan Trunk 802.1Q</h1>
          <div class="post-labels-list">
            <a rel="tag" href="/search/label/TJKT">TJKT</a>
            <a rel="tag" href="/search/label/Jaringan">Jaringan</a>
          </div>
          <div class="post-body entry-content">
            <script>console.log("strip me");</script>
            <ins class="adsbygoogle">Ad</ins>
            <p>Virtual LAN membagi satu switch fisik menjadi beberapa domain broadcast terisolasi untuk tiap ruangan.</p>
            <div><h3>Port Trunk IEEE 802.1Q</h3></div>
            <p>Port trunk membawa banyak frame VLAN sekaligus dengan tag ID 4-byte di antara dua switch.</p>
          </div>
        </article>
        <footer>Footer</footer>
      </body>
    </html>
  `;

  const extracted = extractBloggerPostFromHtml(
    sampleHtml,
    'https://www.simonmurd.com/2025/02/materi-vlan.html'
  );

  assert.equal(extracted.title, 'Materi VLAN dan Trunk 802.1Q');
  assert.deepEqual(extracted.labels, ['TJKT', 'Jaringan']);
  assert.equal(extracted.suggestedCategory, 'XI TJKT Jaringan');
  assert.ok(!extracted.postBodyHtml.includes('strip me'));
  assert.ok(!extracted.postBodyHtml.includes('adsbygoogle'));
  assert.ok(extracted.postBodyHtml.includes('Port Trunk IEEE 802.1Q'));
  assert.equal(extracted.hasGoogleSheet, false);
  assert.equal(extracted.metaDescription, '');
  assert.equal(extracted.hasCustomSearchDescription, false);
});

test('extractBloggerPostFromHtml distinguishes custom Search Description from generic theme fallback', () => {
  const customHtml = `
    <html>
      <head>
        <title>K3LH Bab 1 | Simonmurd</title>
        <meta name="description" content="Pelajari prinsip K3LH lab komputer SMK TJKT: UU No 1/1970, jarak monitor, posisi duduk ergonomis, dan kuis interaktif."/>
      </head>
      <body>
        <div class="post-body">
          <p>Materi keselamatan kerja laboratorium komputer sangat penting bagi siswa kelas X TJKT.</p>
        </div>
      </body>
    </html>
  `;
  const customRes = extractBloggerPostFromHtml(customHtml, 'https://www.simonmurd.com/2021/07/k3lh.html');
  assert.equal(customRes.hasCustomSearchDescription, true);
  assert.ok(customRes.metaDescription.includes('prinsip K3LH'));

  const fallbackHtml = `
    <html>
      <head>
        <title>K3LH Bab 1 | Simonmurd</title>
        <meta content="K3LH Bab 1 - Portal Edukasi Kurikulum Merdeka TJKT, Pemrograman Web, Cisco, dan Presensi Siswa SMK bersama Simon Murdani Yusuf." name="description"/>
      </head>
      <body>
        <div class="post-body">
          <p>Materi keselamatan kerja laboratorium komputer sangat penting bagi siswa kelas X TJKT.</p>
        </div>
      </body>
    </html>
  `;
  const fallbackRes = extractBloggerPostFromHtml(fallbackHtml, 'https://www.simonmurd.com/2021/07/k3lh.html');
  assert.equal(fallbackRes.hasCustomSearchDescription, false);
});
