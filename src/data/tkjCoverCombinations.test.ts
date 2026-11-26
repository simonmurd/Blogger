import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TKJ_COVER_COMBINATIONS,
  TKJ_COVER_CLUSTERS,
  matchTkjCoverIndex,
  resolveCodingVariant,
  buildMatchedArticleCoverSvg
} from './tkjCoverCombinations';

test('contains more than 50 distinct futuristic TKJ cover combinations with valid dual-theme SVGs', () => {
  assert.ok(TKJ_COVER_COMBINATIONS.length > 50, `Expected >50 covers, got ${TKJ_COVER_COMBINATIONS.length}`);
  const ids = new Set<string>();
  const numbers = new Set<string>();
  const clusters = new Set<string>();

  for (const spec of TKJ_COVER_COMBINATIONS) {
    assert.ok(!ids.has(spec.id), `Duplicate id: ${spec.id}`);
    assert.ok(!numbers.has(spec.number), `Duplicate number: ${spec.number}`);
    ids.add(spec.id);
    numbers.add(spec.number);
    clusters.add(spec.cluster);

    if (spec.blueprint.arch === 'cyber-radar') {
      assert.ok(spec.blueprint.sub.length <= 23, `cyber-radar sub too long on ${spec.id}: ${spec.blueprint.sub}`);
      assert.ok(spec.blueprint.center.length <= 24, `cyber-radar center too long on ${spec.id}: ${spec.blueprint.center}`);
    }
    if (spec.blueprint.arch === 'rack-telemetry') {
      assert.ok(spec.blueprint.sub.length <= 28, `rack-telemetry sub too long on ${spec.id}: ${spec.blueprint.sub}`);
    }

    for (const opts of [{ darkMode: true }, { darkMode: false }, { cssVars: true }]) {
      const svg = spec.buildSvgMarkup(opts);
      assert.ok(svg.startsWith('<svg ') && svg.endsWith('</svg>'), `Invalid SVG wrapper for ${spec.id}`);
      assert.ok(!svg.includes('undefined'), `Found undefined in SVG for ${spec.id}`);
      // Ensure zero unescaped XML ampersands
      const badAmp = svg.match(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/g);
      assert.equal(badAmp, null, `Unescaped ampersand in ${spec.id}: ${badAmp}`);
    }
  }

  for (const c of TKJ_COVER_CLUSTERS) {
    assert.ok(clusters.has(c), `Missing cluster ${c}`);
  }
});

test('matches KKA XI article to Koding & AI cover even when label is Absen', () => {
  const idx = matchTkjCoverIndex({
    title: 'Koding dan Kecerdasan Artifisial (KKA) XI TJKT 2627',
    bodyText: 'Mata pelajaran KKA mempelajari koding Pascal dasar, JavaScript, dan Kecerdasan Artifisial (AI).',
    category: 'Absen'
  });
  assert.equal(TKJ_COVER_COMBINATIONS[idx].id, 'tkj-coding-web');
  assert.equal(
    resolveCodingVariant({
      title: 'Koding dan Kecerdasan Artifisial (KKA) XI TJKT 2627',
      bodyText: 'Pascal dan JavaScript serta Kecerdasan Artifisial'
    }),
    'ai-kka'
  );
});

test('matches Pemograman XI article to Web variant rather than calcCIDR', () => {
  const { spec, svgMarkup } = buildMatchedArticleCoverSvg(
    {
      title: 'XI Pemograman TKJ 2627',
      bodyText: 'Peserta didik menerapkan HTML, CSS, pemrograman JavaScript, dan web statis dinamis.',
      category: 'KURIKULUM'
    },
    { cssVars: true }
  );
  assert.equal(spec.id, 'tkj-coding-web');
  assert.match(svgMarkup, /PEMROGRAMAN WEB/);
  assert.match(svgMarkup, /var\(--cov-card\)/);
  assert.doesNotMatch(svgMarkup, /calcCIDR/);
});

test('matches DDPK TKJ 2627 to Dasar Kejuruan & Hardware instead of Portal Sekolah', () => {
  const idx = matchTkjCoverIndex({
    title: 'X Dasar Dasar Produktif Kejuruan - DDPK TKJ 2627',
    bodyText: 'Dasar kejuruan teknik jaringan komputer dan telekomunikasi.',
    category: 'KURIKULUM'
  });
  assert.equal(TKJ_COVER_COMBINATIONS[idx].id, 'tkj-hardware-syscomp');
});

test('matches Kabel dan Nirkabel XI TJKT to Fiber/Kabel/Nirkabel despite Absen label', () => {
  const idx = matchTkjCoverIndex({
    title: 'Teknologi Jaringan Kabel dan Nirkabel XI TJKT 2627',
    bodyText: 'Menginstalasi jaringan kabel dan nirkabel serta fiber optik.',
    category: 'Absen'
  });
  assert.equal(TKJ_COVER_COMBINATIONS[idx].id, 'tkj-fiber-ftth');
});

test('matches explicit Portal Sekolah guide to Portal cover', () => {
  const idx = matchTkjCoverIndex({
    title: 'Panduan Integrasi Portal Siswa & Presensi Digital',
    bodyText: 'Akses Linktree SMKN 1 Singkawang dan SMK Mudita.',
    category: 'Absen & Portal'
  });
  assert.equal(TKJ_COVER_COMBINATIONS[idx].id, 'tkj-portal-ukk');
});

test('routes specialized TJKT modules to dedicated futuristic blueprints', () => {
  const cases: Array<[string, string]> = [
    ['Praktikum Docker Compose & Container Engine', 'tkj-docker-containers'],
    ['Konfigurasi WireGuard VPN Tunnel Site-to-Site', 'tkj-wireguard-vpn'],
    ['Analisis Trafik TCP dengan Wireshark PCAP', 'tkj-wireshark-dpi'],
    ['Instalasi Proxmox VE Hypervisor & KVM', 'tkj-proxmox-kvm'],
    ['Smart Lab IoT ESP32 dan Broker MQTT', 'tkj-esp32-iot-mqtt'],
    ['Fusion Splicing & Pengukuran OTDR Fiber Optic', 'tkj-fusion-splicing'],
    ['Konfigurasi IPv6 Dual-Stack dan SLAAC', 'tkj-ipv6-dualstack'],
    ['Database MySQL & PHP 8 PDO CRUD', 'tkj-php-mysql-db'],
    ['Monitoring Jaringan Zabbix SNMPv3', 'tkj-zabbix-telemetry'],
    ['Otomatisasi Router Python Netmiko CLI', 'tkj-python-netmiko']
  ];
  for (const [title, expectedId] of cases) {
    const idx = matchTkjCoverIndex({ title });
    assert.equal(TKJ_COVER_COMBINATIONS[idx].id, expectedId, `Expected "${title}" -> ${expectedId}`);
  }
});
