export interface ContextualSvgFallbackParams {
  title: string;
  subtitle?: string;
  mapel?: string;
  kodeSub?: string;
  focus?: string;
}

interface TopologyDomainTemplate {
  tag: string;
  accent: string;
  secondary: string;
  tertiary: string;
  nodes: [
    { label: string; title: string; line1: string; line2: string },
    { label: string; title: string; line1: string; line2: string },
    { label: string; title: string; line1: string; line2: string },
  ];
  footer: string;
}

function escXml(val: string): string {
  return String(val || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function truncateClean(val: string, maxLen: number): string {
  const clean = String(val || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, Math.max(0, maxLen - 1)).trim()}…`;
}

function selectDomainTemplate(text: string): TopologyDomainTemplate {
  const lower = text.toLowerCase();

  if (/\b(firewall|acl|dmz|ufw|iptables|snort|ids|ips|ssl|tls|hardening|radius|tacacs|aaa|siber|ddos|cia triad|keamanan)\b/i.test(lower)) {
    return {
      tag: 'ARSITEKTUR KEAMANAN & FILTERING',
      accent: '#fb7185',
      secondary: '#38bdf8',
      tertiary: '#34d399',
      nodes: [
        {
          label: 'ZONA EKSTERNAL',
          title: 'WAN / Trafik Klien',
          line1: 'Paket Masuk / Request',
          line2: 'Deteksi Anomali & Port',
        },
        {
          label: 'GERBANG KEBIJAKAN',
          title: 'Firewall / ACL / DMZ',
          line1: 'Filter Rules & Stateful',
          line2: 'Enkripsi TLS & AAA Auth',
        },
        {
          label: 'ASET TERPROTEKSI',
          title: 'LAN & Server Internal',
          line1: 'Akses Least Privilege',
          line2: 'Log Audit & IDS Alert',
        },
      ],
      footer: 'ALUR KEAMANAN: FILTERING PERIMETER -> ISOLASI ZONA -> VERIFIKASI LOG',
    };
  }

  if (/\b(vlan|trunk|802\.1q|stp|spanning tree|switch|switching|mac address|broadcast)\b/i.test(lower)) {
    return {
      tag: 'TOPOLOGI SWITCHING & VLAN 802.1Q',
      accent: '#34d399',
      secondary: '#22d3ee',
      tertiary: '#a78bfa',
      nodes: [
        {
          label: 'ACCESS LAYER',
          title: 'Port Access VLAN',
          line1: 'Segmen VLAN 10 / 20',
          line2: 'Isolasi Broadcast Domain',
        },
        {
          label: 'CORE / TRUNK LINK',
          title: 'Switch & Tag 802.1Q',
          line1: 'Trunk Multi-VLAN + STP',
          line2: 'Pencegahan L2 Loop',
        },
        {
          label: 'ROUTING L3',
          title: 'Inter-VLAN Gateway',
          line1: 'Sub-Interface / SVI L3',
          line2: 'Uji Ping Antar-Segmen',
        },
      ],
      footer: 'SEGMENTASI LAYER 2: ACCESS PORT -> TRUNK 802.1Q -> INTER-VLAN ROUTING',
    };
  }

  if (/\b(ospf|routing|static route|default route|nat|masquerade|port forwarding|load balancing|pcc|failover|subnet|vlsm|cidr|ipv4|ipv6|bandwidth|qos|pcq|proxy|squid)\b/i.test(lower)) {
    return {
      tag: 'TOPOLOGI ROUTING & MANAJEMEN TRAFIK',
      accent: '#38bdf8',
      secondary: '#22d3ee',
      tertiary: '#34d399',
      nodes: [
        {
          label: 'SEGMEN LOKAL',
          title: 'Subnet & Klien LAN',
          line1: 'Pengalamatan IP / VLSM',
          line2: 'Default Gateway Lokal',
        },
        {
          label: 'MESIN ROUTING',
          title: 'Router Core / NAT',
          line1: 'Tabel Rute / OSPF / PCC',
          line2: 'QoS Queue & Translasi IP',
        },
        {
          label: 'UPLINK & BACKBONE',
          title: 'ISP / Area Backbone',
          line1: 'Jalur Redundan Failover',
          line2: 'Verifikasi Traceroute',
        },
      ],
      footer: 'ALUR PAKET LAYER 3: SUBNET KLIEN -> TABEL ROUTING & NAT -> UPLINK ISP',
    };
  }

  if (/\b(linux|debian|ubuntu|server|ssh|systemd|netplan|dhcp|dns|bind9|samba|sftp|nginx|apache|mariadb|postfix|dovecot|proxmox|docker|zabbix|snmp|lvm|raid)\b/i.test(lower)) {
    return {
      tag: 'ARSITEKTUR ADMINISTRASI SISTEM SERVER',
      accent: '#a78bfa',
      secondary: '#38bdf8',
      tertiary: '#34d399',
      nodes: [
        {
          label: 'KLIEN / ADMIN',
          title: 'Workstation / SSH Key',
          line1: 'Permintaan Layanan IP',
          line2: 'Akses Terenkripsi Port',
        },
        {
          label: 'HOST SERVER CLI',
          title: 'Kernel, Storage & Daemon',
          line1: 'Konfigurasi /etc & systemd',
          line2: 'Isolasi Service / Kontainer',
        },
        {
          label: 'PEMANTAUAN',
          title: 'Verifikasi & Monitoring',
          line1: 'systemctl, dig, ss -tulnp',
          line2: 'Log journalctl & Zabbix',
        },
      ],
      footer: 'SIKLUS LAYANAN SERVER: REQUEST -> KONFIGURASI DAEMON -> VERIFIKASI LOG',
    };
  }

  if (/\b(fiber|serat optik|ftth|odp|odc|splicing|opm|otdr|rj45|twisted pair|cat6|wi-fi|wifi|nirkabel|ptp|ptmp|fresnel|voip|sip|asterisk|briker)\b/i.test(lower)) {
    return {
      tag: 'ARSITEKTUR MEDIA TRANSMISI & AKSES',
      accent: '#22d3ee',
      secondary: '#38bdf8',
      tertiary: '#fbbf24',
      nodes: [
        {
          label: 'SISI SUMBER',
          title: 'OLT / AP / PBX Core',
          line1: 'Sinyal Optik / RF / SIP',
          line2: 'Standar Daya & Kanal',
        },
        {
          label: 'JALUR TRANSMISI',
          title: 'Kabel / Serat / Udara',
          line1: 'ODC-ODP / LoS & Fresnel',
          line2: 'Redaman dBm & Terminasi',
        },
        {
          label: 'SISI TERMINASI',
          title: 'ONT / Klien / Uji Alat',
          line1: 'Validasi OPM / OTDR / LAN',
          line2: 'Kualitas Sinyal & Throughput',
        },
      ],
      footer: 'ALUR FISIK & AKSES: SUMBER SINYAL -> MEDIA TRANSMISI -> PENGUJIAN AKHIR',
    };
  }

  return {
    tag: 'KERANGKA IMPLEMENTASI TEKNIS TJKT',
    accent: '#38bdf8',
    secondary: '#22d3ee',
    tertiary: '#34d399',
    nodes: [
      {
        label: '1. ANALISIS',
        title: 'Kebutuhan & Standar',
        line1: 'Identifikasi Topologi',
        line2: 'Parameter & K3LH Lab',
      },
      {
        label: '2. KONFIGURASI',
        title: 'Implementasi Sistem',
        line1: 'Eksekusi CLI & Kebijakan',
        line2: 'Integrasi Antar-Lapisan',
      },
      {
        label: '3. VERIFIKASI',
        title: 'Pengujian & Audit',
        line1: 'Uji Konektivitas & Log',
        line2: 'Dokumentasi Hasil Kerja',
      },
    ],
    footer: 'STANDAR KERJA TJKT: ANALISIS KEBUTUHAN -> KONFIGURASI TERUKUR -> VERIFIKASI',
  };
}

export function buildContextualNetworkSvgFallback(
  params: ContextualSvgFallbackParams
): string {
  const {
    title,
    subtitle = '',
    mapel = 'TJKT SMK',
    kodeSub = 'HERO',
    focus = '',
  } = params;

  const domain = selectDomainTemplate(`${title} ${subtitle} ${mapel} ${focus}`);
  const safeKode = escXml(kodeSub.replace(/[^a-zA-Z0-9_-]/g, '').toUpperCase() || 'HERO');
  const safeBadge = escXml(
    kodeSub.toUpperCase() === 'HERO'
      ? `${domain.tag} · ${truncateClean(mapel.toUpperCase(), 28)}`
      : `DIAGRAM SUB-BAB ${safeKode} · ${domain.tag}`
  );
  const safeTitle = escXml(truncateClean(title, 58));
  const safeSub = escXml(
    truncateClean(subtitle || focus || `Skema teknis dan alur verifikasi ${title}`, 82)
  );
  const ariaLabel = escXml(`Diagram konseptual ${truncateClean(title, 70)}`);
  const markerId = `arr-ctx-${safeKode.toLowerCase()}-${Math.abs(
    Array.from(title).reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7)
  ) % 997}`;

  const [n1, n2, n3] = domain.nodes;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 320" width="100%" height="auto" role="img" aria-label="${ariaLabel}">
  <defs>
    <marker id="${markerId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${domain.secondary}"></path>
    </marker>
  </defs>
  <rect x="12" y="12" width="776" height="296" rx="14" fill="#0f172a" stroke="#334155" stroke-width="1.5"></rect>
  <text x="34" y="38" fill="${domain.accent}" font-family="'Fira Code', monospace" font-size="11" font-weight="700">${safeBadge}</text>
  <text x="34" y="62" fill="#f8fafc" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="17" font-weight="700">${safeTitle}</text>
  <text x="34" y="83" fill="#94a3b8" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="12">${safeSub}</text>
  <line x1="34" y1="97" x2="766" y2="97" stroke="#1e293b" stroke-width="1.2"></line>

  <rect x="38" y="118" width="212" height="134" rx="10" fill="#1e293b" stroke="${domain.accent}" stroke-width="1.6"></rect>
  <text x="144" y="143" text-anchor="middle" fill="${domain.accent}" font-family="'Fira Code', monospace" font-size="11" font-weight="700">${escXml(n1.label)}</text>
  <text x="144" y="170" text-anchor="middle" fill="#f8fafc" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="13.5" font-weight="700">${escXml(truncateClean(n1.title, 24))}</text>
  <text x="144" y="198" text-anchor="middle" fill="#cbd5e1" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="11.5">${escXml(truncateClean(n1.line1, 28))}</text>
  <text x="144" y="218" text-anchor="middle" fill="#94a3b8" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="11">${escXml(truncateClean(n1.line2, 28))}</text>

  <line x1="252" y1="185" x2="290" y2="185" stroke="${domain.secondary}" stroke-width="2.2" marker-end="url(#${markerId})"></line>

  <rect x="294" y="118" width="212" height="134" rx="10" fill="#1e293b" stroke="${domain.secondary}" stroke-width="1.6"></rect>
  <text x="400" y="143" text-anchor="middle" fill="${domain.secondary}" font-family="'Fira Code', monospace" font-size="11" font-weight="700">${escXml(n2.label)}</text>
  <text x="400" y="170" text-anchor="middle" fill="#f8fafc" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="13.5" font-weight="700">${escXml(truncateClean(n2.title, 24))}</text>
  <text x="400" y="198" text-anchor="middle" fill="#cbd5e1" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="11.5">${escXml(truncateClean(n2.line1, 28))}</text>
  <text x="400" y="218" text-anchor="middle" fill="#94a3b8" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="11">${escXml(truncateClean(n2.line2, 28))}</text>

  <line x1="508" y1="185" x2="546" y2="185" stroke="${domain.secondary}" stroke-width="2.2" marker-end="url(#${markerId})"></line>

  <rect x="550" y="118" width="212" height="134" rx="10" fill="#1e293b" stroke="${domain.tertiary}" stroke-width="1.6"></rect>
  <text x="656" y="143" text-anchor="middle" fill="${domain.tertiary}" font-family="'Fira Code', monospace" font-size="11" font-weight="700">${escXml(n3.label)}</text>
  <text x="656" y="170" text-anchor="middle" fill="#f8fafc" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="13.5" font-weight="700">${escXml(truncateClean(n3.title, 24))}</text>
  <text x="656" y="198" text-anchor="middle" fill="#cbd5e1" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="11.5">${escXml(truncateClean(n3.line1, 28))}</text>
  <text x="656" y="218" text-anchor="middle" fill="#94a3b8" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="11">${escXml(truncateClean(n3.line2, 28))}</text>

  <text x="400" y="284" text-anchor="middle" fill="#64748b" font-family="'Fira Code', monospace" font-size="10.5">${escXml(domain.footer)}</text>
</svg>`;
}
