import type { ErlanggaCmsPost } from '../types/erlanggaCms';
import { K3LH_BAB1_PRO_META } from './k3lhBab1ProArticle';
import { TJKT_FASE_E_EXTRA_A } from './tjktFaseEExtraA';
import { TJKT_FASE_E_EXTRA_B } from './tjktFaseEExtraB';
import { applyFaseEBab1To7Upgrades } from './tjktFaseEBab1To7Upgrades';
import { TJKT_FASE_E_BAB_1_7_CATALOG } from './tjktFaseECatalog';

const SVG_K3LH_HERO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360" preserveAspectRatio="xMidYMid meet" role="img" style="width:100%;height:auto;display:block;">
  <rect x="8" y="8" width="784" height="344" rx="18" fill="var(--cov-bg-grad, #0f172a)" stroke="var(--cov-grid, rgba(148,163,184,0.34))" stroke-width="1.5"></rect>
  <text x="40" y="44" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-cyan, #22d3ee)">MODUL X TJKT · BAB 1 K3LH</text>
  <text x="40" y="76" font-family="'Outfit', 'Plus Jakarta Sans', sans-serif" font-size="22" font-weight="800" fill="var(--cov-text, #f8fafc)">Prinsip Keselamatan, Kesehatan &amp; Lingkungan Hidup</text>
  <text x="40" y="100" font-family="'Plus Jakarta Sans', sans-serif" font-size="12.5" fill="var(--cov-muted, #94a3b8)">Standar kerja aman di laboratorium komputer, ruang server, dan praktik lapangan TJKT</text>
  <rect x="40" y="128" width="224" height="190" rx="14" fill="var(--cov-card, #070b14)" stroke="var(--cov-blue, #38bdf8)" stroke-width="1.5"></rect>
  <text x="60" y="165" font-family="'Plus Jakarta Sans', sans-serif" font-size="15" font-weight="800" fill="var(--cov-text, #f8fafc)">1. Keselamatan</text>
  <text x="60" y="185" font-family="'Fira Code', monospace" font-size="11" fill="var(--cov-blue, #38bdf8)">UU No. 1 / 1970</text>
  <text x="60" y="218" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">Pencegahan kecelakaan</text>
  <text x="60" y="238" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">listrik, alat bengkel,</text>
  <text x="60" y="258" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">kepatuhan SOP &amp; APD</text>
  <rect x="288" y="128" width="224" height="190" rx="14" fill="var(--cov-card, #070b14)" stroke="var(--cov-emerald, #34d399)" stroke-width="1.5"></rect>
  <text x="308" y="165" font-family="'Plus Jakarta Sans', sans-serif" font-size="15" font-weight="800" fill="var(--cov-text, #f8fafc)">2. Kesehatan</text>
  <text x="308" y="185" font-family="'Fira Code', monospace" font-size="11" fill="var(--cov-emerald, #34d399)">UU No. 23 / 1992</text>
  <text x="308" y="218" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">Kebugaran jasmani,</text>
  <text x="308" y="238" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">stabilitas rohani,</text>
  <text x="308" y="258" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">ekonomi &amp; sosial kerja</text>
  <rect x="536" y="128" width="224" height="190" rx="14" fill="var(--cov-card, #070b14)" stroke="var(--cov-amber, #fbbf24)" stroke-width="1.5"></rect>
  <text x="556" y="165" font-family="'Plus Jakarta Sans', sans-serif" font-size="15" font-weight="800" fill="var(--cov-text, #f8fafc)">3. Lingkungan</text>
  <text x="556" y="185" font-family="'Fira Code', monospace" font-size="11" fill="var(--cov-amber, #fbbf24)">Permendiknas 24/2007</text>
  <text x="556" y="218" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">Rasio ruang 2 m&#178;/siswa,</text>
  <text x="556" y="238" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">sirkulasi udara, panel MCB</text>
  <text x="556" y="258" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">&amp; rambu bahaya jelas</text>
</svg>`;

const SVG_VLAN_HERO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360" preserveAspectRatio="xMidYMid meet" role="img" style="width:100%;height:auto;display:block;">
  <defs>
    <marker id="vlan-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
      <path d="M0 0 L8 4 L0 8 z" fill="var(--cov-cyan, #22d3ee)"></path>
    </marker>
  </defs>
  <rect x="8" y="8" width="784" height="344" rx="18" fill="var(--cov-bg-grad, #0f172a)" stroke="var(--cov-grid, rgba(148,163,184,0.34))" stroke-width="1.5"></rect>
  <text x="40" y="42" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-cyan, #22d3ee)">XI TJKT // ARSITEKTUR VLAN IEEE 802.1Q</text>
  <text x="40" y="68" font-family="'Outfit', 'Plus Jakarta Sans', sans-serif" font-size="20" font-weight="800" fill="var(--cov-text, #f8fafc)">Segmentasi Broadcast Domain &amp; Port Trunk</text>
  <rect x="44" y="108" width="210" height="190" rx="12" fill="var(--cov-card, #070b14)" stroke="var(--cov-blue, #38bdf8)" stroke-width="1.5"></rect>
  <text x="64" y="140" font-family="'Fira Code', monospace" font-size="12" font-weight="700" fill="var(--cov-blue, #38bdf8)">VLAN 10 · GURU</text>
  <text x="64" y="168" font-family="'Plus Jakarta Sans', sans-serif" font-size="12.5" fill="var(--cov-text, #f8fafc)">Port Access Fa0/1 - Fa0/8</text>
  <text x="64" y="196" font-family="'Fira Code', monospace" font-size="12" fill="var(--cov-muted, #94a3b8)">192.168.10.0/24</text>
  <text x="64" y="232" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">Broadcast terisolasi dari lab</text>
  <rect x="305" y="138" width="190" height="130" rx="12" fill="var(--cov-card, #070b14)" stroke="var(--cov-cyan, #22d3ee)" stroke-width="1.8"></rect>
  <text x="400" y="182" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="15" font-weight="800" fill="var(--cov-text, #f8fafc)">Switch Layer 2</text>
  <text x="400" y="206" text-anchor="middle" font-family="'Fira Code', monospace" font-size="11.5" fill="var(--cov-cyan, #22d3ee)">Trunk Gi0/1 (802.1Q)</text>
  <text x="400" y="234" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" fill="var(--cov-muted, #94a3b8)">Tagging 4-Byte VID</text>
  <rect x="546" y="108" width="210" height="190" rx="12" fill="var(--cov-card, #070b14)" stroke="var(--cov-emerald, #34d399)" stroke-width="1.5"></rect>
  <text x="566" y="140" font-family="'Fira Code', monospace" font-size="12" font-weight="700" fill="var(--cov-emerald, #34d399)">VLAN 20 · LAB SISWA</text>
  <text x="566" y="168" font-family="'Plus Jakarta Sans', sans-serif" font-size="12.5" fill="var(--cov-text, #f8fafc)">Port Access Fa0/9 - Fa0/24</text>
  <text x="566" y="196" font-family="'Fira Code', monospace" font-size="12" fill="var(--cov-muted, #94a3b8)">192.168.20.0/24</text>
  <text x="566" y="232" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">Lalu lintas terpisah ke router</text>
  <line x1="254" y1="203" x2="301" y2="203" stroke="var(--cov-cyan, #22d3ee)" stroke-width="2" marker-end="url(#vlan-arrow)"></line>
  <line x1="495" y1="203" x2="542" y2="203" stroke="var(--cov-cyan, #22d3ee)" stroke-width="2" marker-end="url(#vlan-arrow)"></line>
</svg>`;

const SVG_RAKIT_HERO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360" preserveAspectRatio="xMidYMid meet" role="img" style="width:100%;height:auto;display:block;">
  <defs>
    <marker id="rakit-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
      <path d="M0 0 L8 4 L0 8 z" fill="var(--cov-cyan, #22d3ee)"></path>
    </marker>
  </defs>
  <rect x="8" y="8" width="784" height="344" rx="18" fill="var(--cov-bg-grad, #0f172a)" stroke="var(--cov-grid, rgba(148,163,184,0.34))" stroke-width="1.5"></rect>
  <text x="38" y="42" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-cyan, #22d3ee)">MODUL X TJKT · BAB 2 PERAKITAN KOMPUTER</text>
  <text x="38" y="72" font-family="'Outfit', 'Plus Jakarta Sans', sans-serif" font-size="21" font-weight="800" fill="var(--cov-text, #f8fafc)">Alur Perakitan PC, BIOS/UEFI &amp; Pengujian POST</text>
  <text x="38" y="95" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">Standar instalasi perangkat keras anti-ESD hingga verifikasi sistem siap instalasi OS</text>
  <line x1="38" y1="112" x2="762" y2="112" stroke="var(--cov-grid, rgba(148,163,184,0.28))" stroke-width="1"></line>

  <rect x="38" y="136" width="156" height="168" rx="12" fill="var(--cov-card, #070b14)" stroke="var(--cov-blue, #38bdf8)" stroke-width="1.5"></rect>
  <text x="116" y="166" text-anchor="middle" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-blue, #38bdf8)">TAHAP 01</text>
  <text x="116" y="192" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="14" font-weight="800" fill="var(--cov-text, #f8fafc)">Identifikasi</text>
  <text x="116" y="210" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="14" font-weight="800" fill="var(--cov-text, #f8fafc)">Hardware</text>
  <text x="116" y="242" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">CPU, RAM DDR4/5</text>
  <text x="116" y="260" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">M.2 NVMe &amp; PSU</text>
  <text x="116" y="278" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">Cek kompatibilitas</text>

  <line x1="194" y1="220" x2="222" y2="220" stroke="var(--cov-cyan, #22d3ee)" stroke-width="2" marker-end="url(#rakit-arrow)"></line>

  <rect x="226" y="136" width="156" height="168" rx="12" fill="var(--cov-card, #070b14)" stroke="var(--cov-emerald, #34d399)" stroke-width="1.5"></rect>
  <text x="304" y="166" text-anchor="middle" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-emerald, #34d399)">TAHAP 02</text>
  <text x="304" y="192" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="14" font-weight="800" fill="var(--cov-text, #f8fafc)">Perakitan</text>
  <text x="304" y="210" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="14" font-weight="800" fill="var(--cov-text, #f8fafc)">Anti-ESD</text>
  <text x="304" y="242" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">Gelang ESD 1 M&#937;</text>
  <text x="304" y="260" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">Standoff &amp; Paste</text>
  <text x="304" y="278" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">24-pin + F_PANEL</text>

  <line x1="382" y1="220" x2="410" y2="220" stroke="var(--cov-cyan, #22d3ee)" stroke-width="2" marker-end="url(#rakit-arrow)"></line>

  <rect x="414" y="136" width="156" height="168" rx="12" fill="var(--cov-card, #070b14)" stroke="var(--cov-amber, #fbbf24)" stroke-width="1.5"></rect>
  <text x="492" y="166" text-anchor="middle" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-amber, #fbbf24)">TAHAP 03</text>
  <text x="492" y="192" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="14" font-weight="800" fill="var(--cov-text, #f8fafc)">Konfigurasi</text>
  <text x="492" y="210" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="14" font-weight="800" fill="var(--cov-text, #f8fafc)">BIOS / UEFI</text>
  <text x="492" y="242" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">Mode UEFI &amp; GPT</text>
  <text x="492" y="260" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">Boot Order &amp; XMP</text>
  <text x="492" y="278" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">VT-x / Secure Boot</text>

  <line x1="570" y1="220" x2="598" y2="220" stroke="var(--cov-cyan, #22d3ee)" stroke-width="2" marker-end="url(#rakit-arrow)"></line>

  <rect x="602" y="136" width="160" height="168" rx="12" fill="var(--cov-card, #070b14)" stroke="var(--cov-violet, #a78bfa)" stroke-width="1.5"></rect>
  <text x="682" y="166" text-anchor="middle" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-violet, #a78bfa)">TAHAP 04</text>
  <text x="682" y="192" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="14" font-weight="800" fill="var(--cov-text, #f8fafc)">Uji POST &amp;</text>
  <text x="682" y="210" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="14" font-weight="800" fill="var(--cov-text, #f8fafc)">Diagnosa</text>
  <text x="682" y="242" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">1 Beep = Normal</text>
  <text x="682" y="260" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">EZ Debug LED</text>
  <text x="682" y="278" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">Cek suhu &amp; fan</text>

  <text x="400" y="330" text-anchor="middle" font-family="'Fira Code', monospace" font-size="11" fill="var(--cov-muted, #94a3b8)">INPUT &#8594; PROCESS (CPU/RAM) &#8594; OUTPUT &#8594; STORAGE (NVMe/SATA) &#183; CLEAR CMOS (CR2032 3V)</text>
</svg>`;

const SVG_OS_HERO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360" preserveAspectRatio="xMidYMid meet" role="img" style="width:100%;height:auto;display:block;">
  <defs>
    <marker id="os-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
      <path d="M0 0 L8 4 L0 8 z" fill="var(--cov-cyan, #22d3ee)"></path>
    </marker>
  </defs>
  <rect x="8" y="8" width="784" height="344" rx="18" fill="var(--cov-bg-grad, #0f172a)" stroke="var(--cov-grid, rgba(148,163,184,0.34))" stroke-width="1.5"></rect>
  <text x="38" y="42" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-cyan, #22d3ee)">MODUL X TJKT · BAB 3 SISTEM OPERASI</text>
  <text x="38" y="72" font-family="'Outfit', 'Plus Jakarta Sans', sans-serif" font-size="21" font-weight="800" fill="var(--cov-text, #f8fafc)">Alur Instalasi Sistem Operasi, Driver &amp; Aplikasi</text>
  <text x="38" y="95" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">Pembuatan media bootable, partisi GPT/MBR, konfigurasi driver resmi, hingga verifikasi siap pakai</text>
  <line x1="38" y1="112" x2="762" y2="112" stroke="var(--cov-grid, rgba(148,163,184,0.28))" stroke-width="1"></line>

  <rect x="38" y="136" width="156" height="168" rx="12" fill="var(--cov-card, #070b14)" stroke="var(--cov-blue, #38bdf8)" stroke-width="1.5"></rect>
  <text x="116" y="166" text-anchor="middle" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-blue, #38bdf8)">TAHAP 01</text>
  <text x="116" y="192" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="14" font-weight="800" fill="var(--cov-text, #f8fafc)">Media ISO &amp;</text>
  <text x="116" y="210" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="14" font-weight="800" fill="var(--cov-text, #f8fafc)">Bootable USB</text>
  <text x="116" y="242" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">Cek SHA-256 ISO</text>
  <text x="116" y="260" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">Rufus / Ventoy</text>
  <text x="116" y="278" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">UEFI-GPT / MBR</text>

  <line x1="194" y1="220" x2="222" y2="220" stroke="var(--cov-cyan, #22d3ee)" stroke-width="2" marker-end="url(#os-arrow)"></line>

  <rect x="226" y="136" width="156" height="168" rx="12" fill="var(--cov-card, #070b14)" stroke="var(--cov-emerald, #34d399)" stroke-width="1.5"></rect>
  <text x="304" y="166" text-anchor="middle" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-emerald, #34d399)">TAHAP 02</text>
  <text x="304" y="192" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="14" font-weight="800" fill="var(--cov-text, #f8fafc)">Partisi &amp;</text>
  <text x="304" y="210" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="14" font-weight="800" fill="var(--cov-text, #f8fafc)">Clean Install</text>
  <text x="304" y="242" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">ESP FAT32 &amp; C:</text>
  <text x="304" y="260" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">Linux /, swap, /home</text>
  <text x="304" y="278" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">Setup akun &amp; OOBE</text>

  <line x1="382" y1="220" x2="410" y2="220" stroke="var(--cov-cyan, #22d3ee)" stroke-width="2" marker-end="url(#os-arrow)"></line>

  <rect x="414" y="136" width="156" height="168" rx="12" fill="var(--cov-card, #070b14)" stroke="var(--cov-amber, #fbbf24)" stroke-width="1.5"></rect>
  <text x="492" y="166" text-anchor="middle" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-amber, #fbbf24)">TAHAP 03</text>
  <text x="492" y="192" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="14" font-weight="800" fill="var(--cov-text, #f8fafc)">Instalasi</text>
  <text x="492" y="210" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="14" font-weight="800" fill="var(--cov-text, #f8fafc)">Driver Resmi</text>
  <text x="492" y="242" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">Chipset &#8594; GPU</text>
  <text x="492" y="260" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">LAN/Wi-Fi &amp; Audio</text>
  <text x="492" y="278" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">Cek Device Manager</text>

  <line x1="570" y1="220" x2="598" y2="220" stroke="var(--cov-cyan, #22d3ee)" stroke-width="2" marker-end="url(#os-arrow)"></line>

  <rect x="602" y="136" width="160" height="168" rx="12" fill="var(--cov-card, #070b14)" stroke="var(--cov-violet, #a78bfa)" stroke-width="1.5"></rect>
  <text x="682" y="166" text-anchor="middle" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-violet, #a78bfa)">TAHAP 04</text>
  <text x="682" y="192" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="14" font-weight="800" fill="var(--cov-text, #f8fafc)">Aplikasi &amp;</text>
  <text x="682" y="210" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="14" font-weight="800" fill="var(--cov-text, #f8fafc)">Restore Point</text>
  <text x="682" y="242" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">Office, Browser, IDE</text>
  <text x="682" y="260" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">Update &amp; Antivirus</text>
  <text x="682" y="278" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">Uji audio &amp; jaringan</text>

  <text x="400" y="330" text-anchor="middle" font-family="'Fira Code', monospace" font-size="11" fill="var(--cov-muted, #94a3b8)">WINDOWS (NTFS) &#183; LINUX (ext4) &#183; FLASHDRIVE (exFAT/FAT32) &#183; UJI AMAN VIA VIRTUALBOX</text>
</svg>`;

const SVG_LAN_HERO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360" preserveAspectRatio="xMidYMid meet" role="img" style="width:100%;height:auto;display:block;">
  <defs>
    <marker id="lan-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
      <path d="M0 0 L8 4 L0 8 z" fill="var(--cov-cyan, #22d3ee)"></path>
    </marker>
  </defs>
  <rect x="8" y="8" width="784" height="344" rx="18" fill="var(--cov-bg-grad, #0f172a)" stroke="var(--cov-grid, rgba(148,163,184,0.34))" stroke-width="1.5"></rect>
  <text x="38" y="42" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-cyan, #22d3ee)">MODUL X TJKT · BAB 4 JARINGAN DASAR &amp; LAN</text>
  <text x="38" y="72" font-family="'Outfit', 'Plus Jakarta Sans', sans-serif" font-size="21" font-weight="800" fill="var(--cov-text, #f8fafc)">Topologi Star LAN, Media Transmisi &amp; Standar RJ-45</text>
  <text x="38" y="95" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">Interkoneksi perangkat jaringan lokal memakai kabel UTP T568B, fiber optik, dan Wi-Fi</text>
  <line x1="38" y1="112" x2="762" y2="112" stroke="var(--cov-grid, rgba(148,163,184,0.28))" stroke-width="1"></line>

  <rect x="40" y="152" width="166" height="126" rx="12" fill="var(--cov-card, #070b14)" stroke="var(--cov-amber, #fbbf24)" stroke-width="1.5"></rect>
  <text x="123" y="182" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10.5" font-weight="700" fill="var(--cov-amber, #fbbf24)">GATEWAY / WAN</text>
  <text x="123" y="210" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="15" font-weight="800" fill="var(--cov-text, #f8fafc)">Router Lab</text>
  <text x="123" y="236" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">Layer 3 · Routing IP</text>
  <text x="123" y="254" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10.5" fill="var(--cov-muted, #94a3b8)">Uplink Fiber SMF</text>

  <line x1="206" y1="215" x2="292" y2="215" stroke="var(--cov-cyan, #22d3ee)" stroke-width="2" marker-end="url(#lan-arrow)"></line>
  <rect x="218" y="191" width="64" height="18" rx="4" fill="var(--cov-card, #070b14)" stroke="var(--cov-grid, rgba(148,163,184,0.35))"></rect>
  <text x="250" y="203" text-anchor="middle" font-family="'Fira Code', monospace" font-size="9.5" fill="var(--cov-cyan, #22d3ee)">T568B</text>

  <rect x="296" y="144" width="184" height="142" rx="12" fill="var(--cov-card, #070b14)" stroke="var(--cov-blue, #38bdf8)" stroke-width="1.8"></rect>
  <text x="388" y="176" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10.5" font-weight="700" fill="var(--cov-blue, #38bdf8)">PUSAT TOPOLOGI STAR</text>
  <text x="388" y="206" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="15.5" font-weight="800" fill="var(--cov-text, #f8fafc)">Switch Layer 2</text>
  <text x="388" y="232" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">Full-Duplex · 1 Gbps</text>
  <text x="388" y="252" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10.5" fill="var(--cov-emerald, #34d399)">UTP Cat6 &#8804; 100 m</text>

  <line x1="480" y1="176" x2="564" y2="154" stroke="var(--cov-cyan, #22d3ee)" stroke-width="1.8" marker-end="url(#lan-arrow)"></line>
  <line x1="480" y1="215" x2="564" y2="215" stroke="var(--cov-cyan, #22d3ee)" stroke-width="1.8" marker-end="url(#lan-arrow)"></line>
  <line x1="480" y1="254" x2="564" y2="276" stroke="var(--cov-cyan, #22d3ee)" stroke-width="1.8" marker-end="url(#lan-arrow)"></line>

  <rect x="568" y="128" width="192" height="50" rx="10" fill="var(--cov-card, #070b14)" stroke="var(--cov-emerald, #34d399)" stroke-width="1.4"></rect>
  <text x="664" y="150" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="13" font-weight="700" fill="var(--cov-text, #f8fafc)">PC Siswa (Straight)</text>
  <text x="664" y="167" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10" fill="var(--cov-muted, #94a3b8)">RJ-45 8P8C · Cat6</text>

  <rect x="568" y="190" width="192" height="50" rx="10" fill="var(--cov-card, #070b14)" stroke="var(--cov-violet, #a78bfa)" stroke-width="1.4"></rect>
  <text x="664" y="212" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="13" font-weight="700" fill="var(--cov-text, #f8fafc)">Access Point Wi-Fi</text>
  <text x="664" y="229" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10" fill="var(--cov-muted, #94a3b8)">802.11 · 2,4 &amp; 5 GHz</text>

  <rect x="568" y="252" width="192" height="50" rx="10" fill="var(--cov-card, #070b14)" stroke="var(--cov-teal, #2dd4bf)" stroke-width="1.4"></rect>
  <text x="664" y="274" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="13" font-weight="700" fill="var(--cov-text, #f8fafc)">Switch Gedung Lain</text>
  <text x="664" y="291" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10" fill="var(--cov-muted, #94a3b8)">Fiber MMF/SMF · &gt;100 m</text>

  <text x="400" y="332" text-anchor="middle" font-family="'Fira Code', monospace" font-size="11" fill="var(--cov-muted, #94a3b8)">STRAIGHT: T568B&#8211;T568B &#183; CROSSOVER: T568A&#8211;T568B (1&#8596;3, 2&#8596;6) &#183; UJI LED 1&#8211;8 LAN TESTER</text>
</svg>`;

const SVG_IPV4_HERO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360" preserveAspectRatio="xMidYMid meet" role="img" style="width:100%;height:auto;display:block;">
  <rect x="8" y="8" width="784" height="344" rx="18" fill="var(--cov-bg-grad, #0f172a)" stroke="var(--cov-grid, rgba(148,163,184,0.34))" stroke-width="1.5"></rect>
  <text x="38" y="40" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-cyan, #22d3ee)">MODUL X TJKT · BAB 5 PENGALAMATAN IP &amp; SUBNETTING</text>
  <text x="38" y="68" font-family="'Outfit', 'Plus Jakarta Sans', sans-serif" font-size="20.5" font-weight="800" fill="var(--cov-text, #f8fafc)">Pengalamatan IPv4, Subnetting CIDR &amp; Uji Jaringan</text>
  <text x="38" y="90" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">Contoh anatomi 32-bit (4 oktet) pada alamat 192.168.10.25/26 — Mask 255.255.255.192</text>
  <line x1="38" y1="104" x2="762" y2="104" stroke="var(--cov-grid, rgba(148,163,184,0.28))" stroke-width="1"></line>

  <rect x="38" y="122" width="166" height="72" rx="10" fill="var(--cov-card, #070b14)" stroke="var(--cov-blue, #38bdf8)" stroke-width="1.5"></rect>
  <text x="121" y="144" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10.5" fill="var(--cov-blue, #38bdf8)">OKTET 1 · NETWORK</text>
  <text x="121" y="168" text-anchor="middle" font-family="'Fira Code', monospace" font-size="17" font-weight="700" fill="var(--cov-text, #f8fafc)">192</text>
  <text x="121" y="185" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10.5" fill="var(--cov-muted, #94a3b8)">11000000</text>

  <text x="214" y="167" text-anchor="middle" font-family="'Fira Code', monospace" font-size="20" font-weight="700" fill="var(--cov-cyan, #22d3ee)">.</text>

  <rect x="224" y="122" width="166" height="72" rx="10" fill="var(--cov-card, #070b14)" stroke="var(--cov-blue, #38bdf8)" stroke-width="1.5"></rect>
  <text x="307" y="144" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10.5" fill="var(--cov-blue, #38bdf8)">OKTET 2 · NETWORK</text>
  <text x="307" y="168" text-anchor="middle" font-family="'Fira Code', monospace" font-size="17" font-weight="700" fill="var(--cov-text, #f8fafc)">168</text>
  <text x="307" y="185" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10.5" fill="var(--cov-muted, #94a3b8)">10101000</text>

  <text x="400" y="167" text-anchor="middle" font-family="'Fira Code', monospace" font-size="20" font-weight="700" fill="var(--cov-cyan, #22d3ee)">.</text>

  <rect x="410" y="122" width="166" height="72" rx="10" fill="var(--cov-card, #070b14)" stroke="var(--cov-blue, #38bdf8)" stroke-width="1.5"></rect>
  <text x="493" y="144" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10.5" fill="var(--cov-blue, #38bdf8)">OKTET 3 · NETWORK</text>
  <text x="493" y="168" text-anchor="middle" font-family="'Fira Code', monospace" font-size="17" font-weight="700" fill="var(--cov-text, #f8fafc)">10</text>
  <text x="493" y="185" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10.5" fill="var(--cov-muted, #94a3b8)">00001010</text>

  <text x="586" y="167" text-anchor="middle" font-family="'Fira Code', monospace" font-size="20" font-weight="700" fill="var(--cov-cyan, #22d3ee)">.</text>

  <rect x="596" y="122" width="166" height="72" rx="10" fill="var(--cov-card, #070b14)" stroke="var(--cov-emerald, #34d399)" stroke-width="1.6"></rect>
  <text x="679" y="144" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10.5" fill="var(--cov-emerald, #34d399)">OKTET 4 · 2 NET + 6 HOST</text>
  <text x="679" y="168" text-anchor="middle" font-family="'Fira Code', monospace" font-size="17" font-weight="700" fill="var(--cov-text, #f8fafc)">25</text>
  <text x="679" y="185" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10.5" fill="var(--cov-muted, #94a3b8)">00 | 011001</text>

  <rect x="38" y="218" width="228" height="92" rx="12" fill="var(--cov-card, #070b14)" stroke="var(--cov-blue, #38bdf8)" stroke-width="1.4"></rect>
  <text x="56" y="244" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-blue, #38bdf8)">1. IDENTITAS JARINGAN</text>
  <text x="56" y="266" font-family="'Fira Code', monospace" font-size="12" fill="var(--cov-text, #f8fafc)">Net: 192.168.10.0</text>
  <text x="56" y="286" font-family="'Fira Code', monospace" font-size="12" fill="var(--cov-text, #f8fafc)">Bcast: 192.168.10.63</text>

  <rect x="286" y="218" width="228" height="92" rx="12" fill="var(--cov-card, #070b14)" stroke="var(--cov-emerald, #34d399)" stroke-width="1.4"></rect>
  <text x="304" y="244" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-emerald, #34d399)">2. RENTANG HOST VALID</text>
  <text x="304" y="266" font-family="'Fira Code', monospace" font-size="12" fill="var(--cov-text, #f8fafc)">.1 s.d. .62 (62 Host)</text>
  <text x="304" y="286" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">Rumus: 2&#8310; &#8722; 2 = 62</text>

  <rect x="534" y="218" width="228" height="92" rx="12" fill="var(--cov-card, #070b14)" stroke="var(--cov-amber, #fbbf24)" stroke-width="1.4"></rect>
  <text x="552" y="244" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-amber, #fbbf24)">3. UJI KONEKTIVITAS</text>
  <text x="552" y="266" font-family="'Fira Code', monospace" font-size="11.5" fill="var(--cov-text, #f8fafc)">ipconfig &#183; ping &#183; tracert</text>
  <text x="552" y="286" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" fill="var(--cov-muted, #94a3b8)">127.0.0.1 &#8594; GW &#8594; DNS</text>

  <text x="400" y="334" text-anchor="middle" font-family="'Fira Code', monospace" font-size="11" fill="var(--cov-muted, #94a3b8)">RFC 1918 PRIVAT: 10.0.0.0/8 &#183; 172.16.0.0/12 &#183; 192.168.0.0/16 &#183; DHCP: DISCOVER&#8211;OFFER&#8211;REQUEST&#8211;ACK</text>
</svg>`;

const SVG_CLOUD_SEC_HERO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360" preserveAspectRatio="xMidYMid meet" role="img" style="width:100%;height:auto;display:block;">
  <defs>
    <marker id="cloud-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
      <path d="M0 0 L8 4 L0 8 z" fill="var(--cov-cyan, #22d3ee)"></path>
    </marker>
  </defs>
  <rect x="8" y="8" width="784" height="344" rx="18" fill="var(--cov-bg-grad, #0f172a)" stroke="var(--cov-grid, rgba(148,163,184,0.34))" stroke-width="1.5"></rect>
  <text x="38" y="42" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-cyan, #22d3ee)">MODUL X TJKT · BAB 6 LAYANAN, KEAMANAN &amp; CLOUD</text>
  <text x="38" y="70" font-family="'Outfit', 'Plus Jakarta Sans', sans-serif" font-size="20.5" font-weight="800" fill="var(--cov-text, #f8fafc)">Layanan Jaringan, Keamanan Siber &amp; Komputasi Awan</text>
  <text x="38" y="92" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">Fondasi protokol TCP/UDP, perlindungan berbasis CIA Triad, serta model layanan IaaS, PaaS &amp; SaaS</text>
  <line x1="38" y1="108" x2="762" y2="108" stroke="var(--cov-grid, rgba(148,163,184,0.28))" stroke-width="1"></line>

  <rect x="38" y="130" width="218" height="172" rx="14" fill="var(--cov-card, #070b14)" stroke="var(--cov-blue, #38bdf8)" stroke-width="1.5"></rect>
  <text x="58" y="160" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-blue, #38bdf8)">01 // LAYANAN &amp; PORT</text>
  <text x="58" y="186" font-family="'Plus Jakarta Sans', sans-serif" font-size="14.5" font-weight="800" fill="var(--cov-text, #f8fafc)">Client&#8211;Server</text>
  <text x="58" y="214" font-family="'Fira Code', monospace" font-size="11.5" fill="var(--cov-muted, #94a3b8)">DNS: 53 &#183; DHCP: 67/68</text>
  <text x="58" y="236" font-family="'Fira Code', monospace" font-size="11.5" fill="var(--cov-muted, #94a3b8)">HTTP: 80 &#183; HTTPS: 443</text>
  <text x="58" y="258" font-family="'Fira Code', monospace" font-size="11.5" fill="var(--cov-muted, #94a3b8)">SSH: 22 &#183; FTP: 20/21</text>
  <text x="58" y="280" font-family="'Fira Code', monospace" font-size="11.5" fill="var(--cov-muted, #94a3b8)">SMTP/IMAP &#183; TCP/UDP</text>

  <line x1="256" y1="216" x2="287" y2="216" stroke="var(--cov-cyan, #22d3ee)" stroke-width="2" marker-end="url(#cloud-arrow)"></line>

  <rect x="291" y="130" width="218" height="172" rx="14" fill="var(--cov-card, #070b14)" stroke="var(--cov-emerald, #34d399)" stroke-width="1.5"></rect>
  <text x="311" y="160" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-emerald, #34d399)">02 // KEAMANAN SIBER</text>
  <text x="311" y="186" font-family="'Plus Jakarta Sans', sans-serif" font-size="14.5" font-weight="800" fill="var(--cov-text, #f8fafc)">CIA Triad &amp; Proteksi</text>
  <text x="311" y="214" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">Confidentiality &#183; Integrity</text>
  <text x="311" y="236" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">Availability (Backup 3-2-1)</text>
  <text x="311" y="258" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">Firewall &#183; TLS &#183; WPA2/WPA3</text>
  <text x="311" y="280" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">Anti-Phishing &amp; 2FA/MFA</text>

  <line x1="509" y1="216" x2="540" y2="216" stroke="var(--cov-cyan, #22d3ee)" stroke-width="2" marker-end="url(#cloud-arrow)"></line>

  <rect x="544" y="130" width="218" height="172" rx="14" fill="var(--cov-card, #070b14)" stroke="var(--cov-violet, #a78bfa)" stroke-width="1.5"></rect>
  <text x="564" y="160" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="var(--cov-violet, #a78bfa)">03 // CLOUD COMPUTING</text>
  <text x="564" y="186" font-family="'Plus Jakarta Sans', sans-serif" font-size="14.5" font-weight="800" fill="var(--cov-text, #f8fafc)">Model Layanan</text>
  <text x="564" y="214" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">IaaS: VM, Storage &amp; Net</text>
  <text x="564" y="236" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">PaaS: Platform Deploy App</text>
  <text x="564" y="258" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">SaaS: Docs, Email &amp; LMS</text>
  <text x="564" y="280" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" fill="var(--cov-muted, #94a3b8)">Public &#183; Private &#183; Hybrid</text>

  <text x="400" y="332" text-anchor="middle" font-family="'Fira Code', monospace" font-size="10.8" fill="var(--cov-muted, #94a3b8)">KLIEN &#8594; WPA3 / FIREWALL &#8594; LAYANAN TCP/UDP (DNS/HTTPS/SSH) &#8594; INFRASTRUKTUR CLOUD</text>
</svg>`;

const RAW_INITIAL_ERLANGGA_POSTS: ErlanggaCmsPost[] = [
  {
    id: 'bab-1-k3lh-x-tjkt',
    blogger_post_id: '',
    blogger_url: K3LH_BAB1_PRO_META.url,
    status: 'needs_sync',
    updated_at: '2026-12-10T18:20:00.000Z',
    meta: {
      nomor_bab: 'Bab 1',
      judul_bab: K3LH_BAB1_PRO_META.title,
      mapel: 'Dasar-Dasar TJKT (Kelas X)',
      kd_pengetahuan:
        'Memahami prinsip Keselamatan dan Kesehatan Kerja Lingkungan Hidup (K3LH) sesuai UU No. 1 Tahun 1970 dan UU No. 23 Tahun 1992 di lingkungan praktik komputer dan jaringan.',
      kd_keterampilan:
        'Menerapkan prosedur kerja aman, penggunaan Alat Pelindung Diri (APD), tata ruang laboratorium 2 m²/siswa, serta identifikasi rambu bahaya K3LH.',
      labels: ['X DDPK TJKT', 'K3LH', 'Kurikulum Merdeka'],
      seo_description: K3LH_BAB1_PRO_META.seoDescription,
    },
    pendahuluan: {
      teks_pengantar:
        'Praktik perakitan PC, instalasi kabel jaringan, dan pengelolaan ruang server melibatkan arus listrik AC/DC, komponen sensitif elektrostatik, serta peralatan mekanis. Pemahaman prinsip K3LH menjadi fondasi wajib bagi setiap siswa kelas X TJKT sebelum bekerja di laboratorium maupun industri.',
      pertanyaan_pemantik:
        'Mengapa laboratorium komputer mewajibkan ketersediaan APAR, jalur evakuasi, dan rasio luas minimal 2 m² per siswa sebelum praktik perakitan dimulai?',
    },
    sub_bab: [
      {
        kode_sub: 'A',
        judul_sub: 'Keselamatan Kerja di Laboratorium Komputer',
        uraian_html:
          '<p>Keselamatan kerja merupakan rangkaian usaha menciptakan suasana kerja aman dan bebas kecelakaan berdasarkan <strong>UU No. 1 Tahun 1970</strong>. Dalam praktik TJKT, risiko utama meliputi sengatan listrik, korsleting sumber daya, terjatuh saat instalasi kabel udara, serta kerusakan komponen akibat listrik statis.</p><p>Setiap teknisi wajib mengenakan Alat Pelindung Diri (APD) seperti sepatu antiselip, gelang antistatik, kacamata pelindung, dan sarung tangan isolasi saat menangani perangkat bertegangan.</p>',
        info_tik:
          'Gelang antistatik (ESD wrist strap) memiliki resistor internal sekitar 1 MΩ untuk mengalirkan muatan statis tubuh ke ground secara aman tanpa membahayakan teknisi saat menyentuh motherboard.',
        arti_kata: [
          {
            istilah: 'K3LH',
            definisi: 'Keselamatan dan Kesehatan Kerja serta Lingkungan Hidup dalam aktivitas praktik atau industri.',
          },
          {
            istilah: 'APD',
            definisi: 'Alat Pelindung Diri yang wajib dipakai teknisi untuk meminimalkan dampak bahaya kerja.',
          },
        ],
        contoh_soal: {
          soal: 'Seorang siswa hendak mengganti power supply unit (PSU) dan merakit ulang motherboard di meja praktik lab. Sebutkan 3 langkah keselamatan kerja awal yang wajib dilakukan!',
          penyelesaian:
            '1) Putuskan seluruh sambungan kabel daya AC dari stopkontak; 2) Pasang gelang antistatik ke bagian logam grounding; 3) Gunakan alas kerja kering dan hindari minuman di dekat meja perakitan.',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Jelaskan tujuan utama penerapan UU No. 1 Tahun 1970 di bengkel dan laboratorium sekolah.',
            'Sebutkan 3 jenis APD yang paling relevan untuk teknisi instalasi jaringan LAN.',
          ],
          praktikum: [
            'Periksa kelengkapan APAR, kotak P3K, dan posisi panel MCB di laboratorium TJKT sekolah Anda.',
          ],
          eksperimen: [
            'Rancang daftar periksa (checklist) SOP penyalaan dan pematian perangkat lab secara berurutan.',
          ],
        },
      },
      {
        kode_sub: 'B',
        judul_sub: 'Kesehatan Kerja & Standar Ruang Lab (Permendiknas 24/2007)',
        uraian_html:
          '<p>Menurut <strong>UU No. 23 Tahun 1992</strong>, kesehatan kerja mencakup empat pilar utama: jasmani, rohani, ekonomi, dan sosial. Lingkungan laboratorium yang sehat mencegah keluhan kelelahan mata, nyeri punggung, maupun kecelakaan akibat kejenuhan kerja.</p><p>Sesuai <strong>Permendiknas No. 24 Tahun 2007</strong>, rasio minimum luas ruang laboratorium komputer adalah <strong>2 m<sup>2</sup></strong> per peserta didik dengan lebar ruangan minimal <strong>5 meter</strong> serta sirkulasi udara dan pencahayaan yang cukup.</p>',
        info_tik:
          'Aturan ergonomis 20-20-20 menganjurkan pengguna komputer mengistirahatkan mata setiap 20 menit dengan menatap objek sejauh 20 kaki (6 meter) selama 20 detik.',
        arti_kata: [
          {
            istilah: 'Ergonomi',
            definisi: 'Ilmu penyesuaian postur tubuh, meja, kursi, dan posisi monitor agar kerja aman serta nyaman.',
          },
          {
            istilah: 'APAR CO₂',
            definisi: 'Alat Pemadam Api Ringan berisi karbon dioksida yang aman untuk kebakaran listrik karena tidak meninggalkan residu konduktif.',
          },
        ],
        contoh_soal: {
          soal: 'Sebuah sekolah merencanakan laboratorium TJKT untuk kapasitas 32 siswa dalam satu sesi praktik. Berapakah luas minimum ruangan yang harus disiapkan?',
          penyelesaian:
            'Menggunakan rasio Permendiknas 24/2007 minimal 2 m²/siswa: 32 × 2 m² = 64 m² (dengan lebar ruangan paling sedikit 5 meter).',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Mengapa APAR berbasis air tidak boleh digunakan pada kebakaran panel listrik lab?',
          ],
          praktikum: [
            'Ukur jarak pandang mata ke monitor dan tinggi kursi kerja Anda sesuai prinsip ergonomi.',
          ],
          eksperimen: [],
        },
      },
      {
        kode_sub: 'C',
        judul_sub: 'Simbol & Rambu Peringatan Bahaya K3LH',
        uraian_html:
          '<p>Rambu K3LH dibagi menurut warna dan bentuk standar: <strong>Merah</strong> untuk larangan & peralatan pemadam, <strong>Kuning</strong> untuk peringatan bahaya (misalnya petir tegangan tinggi), <strong>Biru</strong> untuk kewajiban pemakaian APD, dan <strong>Hijau</strong> untuk jalur evakuasi serta P3K.</p>',
        info_tik:
          'Simbol standar internasional ISO 7010 memudahkan siswa dan teknisi mengenali bahaya tegangan tinggi maupun jalur keluar darurat secara instan tanpa kendala bahasa.',
        arti_kata: [
          {
            istilah: 'Rambu Peringatan',
            definisi: 'Simbol berbentuk segitiga berlatar kuning yang memberi tahu potensi bahaya di area kerja.',
          },
        ],
        contoh_soal: {
          soal: 'Apa arti rambu segitiga kuning bergambar petir di dekat rak server atau panel MCB laboratorium?',
          penyelesaian:
            'Rambu tersebut menandakan peringatan bahaya tegangan listrik tinggi agar hanya petugas berwenang dengan APD isolasi yang membuka panel tersebut.',
        },
        zona_aktivitas: {
          uji_pengetahuan: ['Bedakan fungsi warna rambu merah, kuning, biru, dan hijau dalam standar K3LH.'],
          praktikum: ['Petakan titik penempatan simbol bahaya di denah ruang lab sekolah Anda.'],
          eksperimen: ['Buat poster rambu kewajiban penggunaan APD menggunakan desain vektor SVG.'],
        },
      },
    ],
    rangkuman: [
      'K3LH memadukan Keselamatan Kerja (UU No. 1/1970), Kesehatan Kerja (UU No. 23/1992), dan Tata Ruang Aman (Permendiknas 24/2007).',
      'Standar ruang praktik laboratorium komputer menyediakan rasio minimal 2 m² per siswa dengan lebar minimum 5 m.',
      'Penanganan kebakaran kelistrikan wajib memakai APAR CO₂ atau dry chemical serta dilengkapi rambu bahaya standar.',
    ],
    ulangan_akhir: {
      pilihan_ganda: [
        {
          nomor: 1,
          pertanyaan: 'Peraturan perundangan pokok yang mengatur keselamatan kerja di wilayah hukum Indonesia adalah ....',
          opsi: ['Pancasila', 'UU No. 1 Tahun 1970', 'UU No. 1 Tahun 1971', 'UU No. 7 Tahun 1990', 'UU No. 70 Tahun 1970'],
          kunci: 'b',
          pembahasan: 'UU No. 1 Tahun 1970 merupakan landasan hukum utama keselamatan kerja nasional di tempat praktik maupun industri.',
        },
        {
          nomor: 2,
          pertanyaan: 'Menurut UU No. 23 Tahun 1992, cakupan kesehatan kerja yang wajib diperhatikan bagi pekerja dan peserta didik di laboratorium meliputi empat aspek utama, yaitu ....',
          opsi: [
            'fisik, perangkat keras, perangkat lunak, dan jaringan',
            'keselamatan listrik, kebakaran, kebisingan, dan limbah',
            'jasmani, rohani, ekonomi, dan sosial',
            'ergonomi kursi, pencahayaan lampu, suhu AC, dan jarak monitor',
            'pencegahan, pengobatan, rehabilitasi, dan asuransi',
          ],
          kunci: 'c',
          pembahasan: 'UU No. 23 Tahun 1992 menegaskan bahwa kesehatan kerja mencakup aspek jasmani, rohani, ekonomi, dan sosial.',
        },
        {
          nomor: 3,
          pertanyaan: 'Berdasarkan Permendiknas No. 24 Tahun 2007, standar minimum rasio luas ruang laboratorium komputer dan lebar minimal ruangannya adalah ....',
          opsi: [
            '1 m² per siswa dengan lebar minimal 4 m',
            '2 m² per siswa dengan lebar minimal 5 m',
            '2,5 m² per siswa dengan lebar minimal 4,5 m',
            '3 m² per siswa dengan lebar minimal 6 m',
            '4 m² per siswa dengan lebar minimal 8 m',
          ],
          kunci: 'b',
          pembahasan: 'Permendiknas No. 24 Tahun 2007 menetapkan rasio luas minimal 2 m² per peserta didik dengan lebar ruangan paling sedikit 5 meter.',
        },
        {
          nomor: 4,
          pertanyaan: 'Sebuah sekolah merencanakan ruang laboratorium TJKT baru untuk menampung 36 siswa dalam satu sesi praktik sesuai Permendiknas No. 24 Tahun 2007. Luas minimum ruangan yang harus disiapkan adalah ....',
          opsi: ['54 m²', '60 m²', '64 m²', '72 m²', '90 m²'],
          kunci: 'd',
          pembahasan: 'Menggunakan rasio minimum 2 m² per siswa: 36 × 2 m² = 72 m² dengan lebar ruangan minimal 5 meter.',
        },
        {
          nomor: 5,
          pertanyaan: 'Gelang antistatik (ESD wrist strap) yang dikenakan teknisi saat menyentuh motherboard memiliki resistor pengaman internal sekitar ....',
          opsi: ['10 Ω', '100 Ω', '1 kΩ', '1 MΩ', '100 MΩ'],
          kunci: 'd',
          pembahasan: 'Resistor internal 1 MΩ mengalirkan muatan statis tubuh ke ground secara perlahan dan aman tanpa menyetrum teknisi.',
        },
        {
          nomor: 6,
          pertanyaan: 'Jika terjadi percikan api atau kebakaran pada panel MCB maupun power supply PC di laboratorium komputer, jenis alat pemadam api ringan (APAR) yang tepat digunakan adalah ....',
          opsi: [
            'APAR CO₂ atau dry chemical',
            'APAR berbahan dasar air murni',
            'APAR busa (foam) bertekanan tinggi',
            'selang air keran laboratorium',
            'kain pel basah yang disiramkan langsung ke panel',
          ],
          kunci: 'a',
          pembahasan: 'APAR CO₂ dan dry chemical tidak menghantarkan listrik dan tidak meninggalkan residu air konduktif yang memicu korsleting ulang.',
        },
        {
          nomor: 7,
          pertanyaan: 'Rambu berbentuk segitiga berlatar warna kuning dengan simbol petir di dekat panel kelistrikan atau rak server berfungsi memberikan ....',
          opsi: [
            'imbauan menjaga kerapian kabel meja',
            'peringatan bahaya tegangan listrik tinggi',
            'larangan membawa makanan dan minuman',
            'petunjuk lokasi kotak P3K terdekat',
            'kewajiban memakai kacamata antiradiasi',
          ],
          kunci: 'b',
          pembahasan: 'Warna kuning dengan ikon petir pada rambu segitiga merupakan tanda peringatan waspada terhadap bahaya tegangan listrik tinggi.',
        },
        {
          nomor: 8,
          pertanyaan: 'Dalam standar warna rambu K3LH di lingkungan laboratorium TJKT, warna hijau digunakan untuk menandai ....',
          opsi: [
            'larangan masuk bagi selain petugas lab',
            'peringatan lantai licin dan bahan mudah terbakar',
            'kewajiban menggunakan sepatu antiselip',
            'lokasi tombol darurat pemutus daya utama',
            'jalur evakuasi aman serta fasilitas pertolongan pertama (P3K)',
          ],
          kunci: 'e',
          pembahasan: 'Warna hijau pada rambu K3LH menandakan kondisi aman, jalur keluar darurat/evakuasi, serta lokasi kotak P3K.',
        },
        {
          nomor: 9,
          pertanyaan: 'Untuk mencegah kelelahan mata saat bekerja lama di depan layar monitor, aturan ergonomis 20-20-20 menganjurkan siswa mengistirahatkan mata setiap 20 menit dengan cara ....',
          opsi: [
            'mematikan monitor selama 20 menit lalu mencuci muka',
            'menutup mata rapat-rapat selama 20 menit setiap jam',
            'menatap objek sejauh 20 kaki (sekitar 6 meter) selama 20 detik',
            'mengatur kecerahan layar menjadi 20% selama 20 detik',
            'mengubah jarak duduk sejauh 20 cm dari layar selama 20 menit',
          ],
          kunci: 'c',
          pembahasan: 'Aturan 20-20-20 berarti setiap 20 menit menatap layar, alihkan pandangan ke objek berjarak 20 kaki (± 6 meter) selama minimal 20 detik.',
        },
        {
          nomor: 10,
          pertanyaan: 'Sebelum membuka casing PC untuk membongkar pasang power supply unit (PSU) atau motherboard di meja praktik, prosedur keselamatan listrik paling awal yang wajib dilakukan siswa adalah ....',
          opsi: [
            'mematikan daya PC dan mencabut seluruh kabel daya AC dari stopkontak',
            'langsung melepas baut motherboard menggunakan obeng bermagnet',
            'menyemprotkan cairan pembersih ke bagian dalam casing saat PC masih standby',
            'membiarkan kabel power tetap terpasang agar terhubung ke sakelar meja',
            'menyalakan stabilizer pada tegangan tertinggi sebelum melepas RAM',
          ],
          kunci: 'a',
          pembahasan: 'Daya AC harus dimatikan dan kabel power wajib dicabut dari stopkontak sebelum membongkar perangkat agar tidak tersengat listrik atau memicu hubung singkat.',
        },
      ],
      esai: [
        {
          nomor: 1,
          pertanyaan: 'Jelaskan perbedaan mendasar antara keselamatan kerja dan kesehatan kerja di laboratorium TJKT beserta masing-masing satu contoh penerapannya!',
          kunci_jawaban:
            'Keselamatan kerja berfokus pada pencegahan kecelakaan fisik mendadak yang disebabkan bahaya kerja langsung (contoh: memutus kabel AC dan memakai gelang antistatik/sepatu isolasi sebelum merakit PC). Kesehatan kerja berfokus pada pemeliharaan kondisi jasmani, rohani, ekonomi, dan sosial pekerja dalam jangka panjang (contoh: mengatur postur kursi ergonomis, pencahayaan cukup, serta menerapkan aturan 20-20-20 agar terhindar dari kelelahan mata dan nyeri punggung).',
        },
        {
          nomor: 2,
          pertanyaan: 'Jelaskan perbedaan makna warna rambu hijau dan kuning dalam standar K3LH serta berikan contoh lokasi pemasangannya di laboratorium komputer!',
          kunci_jawaban:
            'Rambu hijau bermakna zona aman, petunjuk pertolongan, dan arah evakuasi darurat (contoh: tanda Pintu Keluar/Exit dan kotak P3K di dinding dekat pintu lab). Rambu kuning bermakna peringatan waspada terhadap potensi bahaya aktif (contoh: simbol segitiga petir tegangan tinggi pada panel MCB atau pintu rak server).',
        },
        {
          nomor: 3,
          pertanyaan: 'Mengapa air maupun APAR berbasis air tidak boleh digunakan untuk memadamkan kebakaran akibat korsleting listrik di lab komputer, dan jenis APAR apa yang seharusnya dipakai?',
          kunci_jawaban:
            'Air bersifat konduktor listrik sehingga menyiramkan air pada panel atau perangkat bertegangan dapat mengalirkan arus listrik kembali ke tubuh petugas (sengatan fatal) sekaligus memperluas korsleting. Kebakaran listrik kelas C wajib dipadamkan memakai APAR karbon dioksida (CO₂) atau dry chemical yang bersifat non-konduktif dan tidak merusak komponen dengan residu cair.',
        },
        {
          nomor: 4,
          pertanyaan: 'Sebuah laboratorium TJKT digunakan oleh 30 siswa dalam satu sesi praktik. Hitunglah luas minimum ruangan sesuai standar Permendiknas No. 24 Tahun 2007 dan jelaskan kaitannya dengan ergonomi ruang praktik!',
          kunci_jawaban:
            'Dengan rasio minimal 2 m² per siswa (Permendiknas No. 24 Tahun 2007), luas minimum ruang praktik = 30 × 2 m² = 60 m² dengan lebar ruangan paling sedikit 5 meter. Luas dan lebar minimal ini memastikan jarak antarbaris meja memadai, sirkulasi udara dan pencahayaan merata, ruang gerak kursi ergonomis tidak sempit, serta jalur evakuasi tidak terhambat saat keadaan darurat.',
        },
        {
          nomor: 5,
          pertanyaan: 'Jelaskan risiko Electrostatic Discharge (ESD) saat merakit komputer serta bagaimana tata kelola area kerja dan penataan kabel yang aman di meja praktik!',
          kunci_jawaban:
            'ESD (pelepasan muatan listrik statis dari tubuh atau karpet) dapat merusak sirkuit mikro sensitif pada prosesor, RAM, dan IC motherboard meskipun tegangannya tidak terasa oleh manusia; pencegahan dilakukan dengan memakai gelang antistatik 1 MΩ ke ground dan bekerja di alas kering non-statis. Area kerja harus bebas dari makanan/minuman, menggunakan meja kering dengan kabel daya dan kabel LAN tertata rapi memakai cable tie/tray agar tidak melintang di jalur jalan atau menjuntai di dekat kaki siswa.',
        },
      ],
      praktik:
        '1. Lakukan inspeksi keselamatan 10 titik pada meja praktik laboratorium komputer kelompok Anda (kabel power, stopkontak, grounding, posisi monitor, ergonomi kursi, pencahayaan, jalur kabel LAN, kebersihan meja bebas cairan, akses APAR, dan kondisi panel MCB) lalu susun hasilnya dalam tabel laporan observasi.\n2. Buatlah pemetaan penempatan rambu K3LH (merah, kuning, biru, hijau) pada denah ruang laboratorium TJKT serta susun SOP penanganan awal jika terjadi korsleting listrik atau gangguan perangkat saat praktik.',
    },
    visual_assets: [
      {
        id: 'vis-k3lh-hero',
        placement: 'hero',
        target_sub_kode: 'hero',
        type: 'SVG',
        judul: '3 Pilar Prinsip K3LH Lab TJKT',
        caption: 'Ringkasan landasan hukum keselamatan, kesehatan, dan standar ruang laboratorium komputer.',
        svg_code: SVG_K3LH_HERO,
        token_cost: 0,
        consistency_note: 'Selaras dengan Sub-bab A & B (UU No. 1/1970, UU No. 23/1992, rasio 2 m²/siswa).',
      },
      {
        id: 'vis-k3lh-checklist',
        placement: 'inline',
        target_sub_kode: 'A',
        type: 'MOCKUP_HTML',
        judul: 'Checklist SOP Pra-Praktik Lab TJKT',
        caption: 'Urutan pemeriksaan wajib sebelum menyalakan PC dan perangkat jaringan di laboratorium.',
        mockup_html:
          '<div style="padding:12px 14px;border:1px solid #a7f3d0;border-radius:8px;background:#ecfdf5;color:#064e3b;font-size:13px;line-height:1.6;"><div style="font-weight:800;margin-bottom:6px;">Prosedur 4 Langkah Pra-Praktik</div><ol style="margin:0;padding-left:20px;"><li>Pastikan lantai kering dan kabel power tidak terkelupas.</li><li>Gunakan sepatu antiselip serta gelang antistatik saat membuka casing.</li><li>Periksa posisi sakelar MCB dan APAR terdekat.</li><li>Nyalakan stabilizer/UPS sebelum menyalakan komputer.</li></ol></div>',
        token_cost: 0,
        consistency_note: 'Mendukung langkah penyelesaian contoh soal pada Sub-bab A.',
      },
    ],
    catatan_audit_ai: [],
  },
  {
    id: 'bab-2-vlan-xi-tjkt',
    blogger_post_id: '',
    blogger_url: '',
    status: 'draft',
    updated_at: '2026-12-05T02:00:00.000Z',
    meta: {
      nomor_bab: 'Bab 2',
      judul_bab: 'Arsitektur VLAN & Port Trunk IEEE 802.1Q',
      mapel: 'Administrasi Infrastruktur Jaringan (Kelas XI TJKT)',
      kd_pengetahuan:
        'Menganalisis konsep Virtual LAN (VLAN), domain broadcast, serta mekanisme penandaan frame IEEE 802.1Q.',
      kd_keterampilan:
        'Mengonfigurasi port access dan port trunk antar-switch Layer 2 beserta pengujian konektivitas antar-VLAN.',
      labels: ['XI TJKT Jaringan', 'VLAN', 'Cisco'],
      seo_description:
        'Materi XI TJKT tentang arsitektur VLAN, pemisahan domain broadcast, konfigurasi port access dan trunk IEEE 802.1Q lengkap dengan contoh CLI.',
    },
    pendahuluan: {
      teks_pengantar:
        'Pada jaringan sekolah yang memiliki puluhan PC di ruang guru dan laboratorium praktik, lalu lintas broadcast dari satu ruangan dapat membebani seluruh switch jika berada dalam satu LAN datar. Teknologi Virtual LAN (VLAN) memecah satu switch fisik menjadi beberapa segmen logis terisolasi.',
      pertanyaan_pemantik:
        'Bagaimana satu kabel UTP di antara dua switch tetap mampu membawa lalu lintas VLAN 10 dan VLAN 20 secara terpisah tanpa saling tercampur?',
    },
    sub_bab: [
      {
        kode_sub: 'A',
        judul_sub: 'Konsep Broadcast Domain & Port Access',
        uraian_html:
          '<p><strong>Port Access</strong> pada switch Layer 2 hanya ditetapkan ke satu nomor VLAN (VLAN ID) untuk melayani perangkat akhir seperti PC guru, komputer siswa, atau printer jaringan. Frame yang dikirim ke port access tidak membawa tag 802.1Q saat keluar menuju host.</p>',
        info_tik:
          'Secara default seluruh port pada switch baru berada di VLAN 1 (Native VLAN), sehingga praktik terbaik keamanan jaringan memindahkan port aktif ke VLAN khusus seperti VLAN 10 dan VLAN 20.',
        arti_kata: [
          {
            istilah: 'Broadcast Domain',
            definisi: 'Area jaringan logis tempat seluruh perangkat menerima paket broadcast Layer 2.',
          },
          {
            istilah: 'Port Access',
            definisi: 'Antarmuka switch yang keanggotaannya terikat pada tepat satu VLAN.',
          },
        ],
        contoh_soal: {
          soal: 'Tuliskan perintah CLI untuk membuat VLAN 20 bernama LAB_TJKT dan menetapkan interface Fa0/9 ke VLAN 20.',
          penyelesaian:
            'Masuk ke mode konfigurasi global lalu jalankan: vlan 20 -> name LAB_TJKT -> interface fa0/9 -> switchport mode access -> switchport access vlan 20.',
        },
        zona_aktivitas: {
          uji_pengetahuan: ['Mengapa memisahkan VLAN ruang guru dan lab siswa meningkatkan keamanan jaringan?'],
          praktikum: ['Rancang tabel alokasi IP dan ID VLAN untuk 3 ruangan sekolah pada simulator jaringan.'],
          eksperimen: [],
        },
      },
    ],
    rangkuman: [
      'VLAN mengisolasi broadcast domain secara logis pada switch Layer 2.',
      'Port Access melayani 1 VLAN untuk perangkat akhir, sedangkan Port Trunk IEEE 802.1Q menyalurkan banyak VLAN antar-switch.',
    ],
    ulangan_akhir: {
      pilihan_ganda: [
        {
          nomor: 1,
          pertanyaan: 'Standar IEEE yang menambahkan tag 4-byte pada frame Ethernet di jalur trunk antar-switch adalah ....',
          opsi: ['IEEE 802.3', 'IEEE 802.11ax', 'IEEE 802.1Q', 'IEEE 802.1X', 'IEEE 802.15'],
          kunci: 'c',
          pembahasan: 'IEEE 802.1Q menyisipkan 4-byte VLAN tag (termasuk 12-bit VLAN ID) pada header frame Ethernet di port trunk.',
        },
        {
          nomor: 2,
          pertanyaan: 'Tujuan utama pembagian satu switch fisik menjadi beberapa Virtual LAN (VLAN) adalah ....',
          opsi: [
            'menggabungkan seluruh broadcast domain menjadi satu jaringan besar',
            'memisahkan broadcast domain secara logis demi efisiensi bandwidth dan keamanan',
            'menggantikan fungsi kabel UTP dengan gelombang radio Wi-Fi',
            'menghapus kebutuhan pengalamatan IP pada komputer klien',
            'menurunkan kecepatan port switch menjadi 10 Mbps secara permanen',
          ],
          kunci: 'b',
          pembahasan: 'VLAN membatasi sebaran paket broadcast agar hanya diterima anggota VLAN yang sama sehingga trafik jaringan lebih hemat dan terisolasi.',
        },
        {
          nomor: 3,
          pertanyaan: 'Mode port switch yang dikhususkan untuk terhubung langsung ke perangkat akhir seperti PC siswa, printer jaringan, atau IP Phone tunggal adalah ....',
          opsi: ['Port Trunk', 'Port Mirror', 'Port Access', 'Port Uplink', 'Port EtherChannel'],
          kunci: 'c',
          pembahasan: 'Port Access hanya terikat pada satu VLAN ID dan mengirim frame untagged menuju perangkat akhir.',
        },
        {
          nomor: 4,
          pertanyaan: 'Perhatikan urutan perintah CLI berikut:\nSwitch(config)# vlan 10\nSwitch(config-vlan)# name RUANG_GURU\nFungsi perintah tersebut adalah ....',
          opsi: [
            'menghapus VLAN 10 dari database switch',
            'mengubah VLAN 10 menjadi port trunk antar-router',
            'membuat VLAN ID 10 dan memberinya nama label RUANG_GURU',
            'menutup antarmuka FastEthernet0/10 secara administratif',
            'mengaktifkan protokol DHCP Snooping pada VLAN 10',
          ],
          kunci: 'c',
          pembahasan: 'Perintah `vlan 10` mendaftarkan VLAN ID 10 ke vlan.dat/konfigurasi, sedangkan `name RUANG_GURU` memberi label deskriptif.',
        },
        {
          nomor: 5,
          pertanyaan: 'Pada konfigurasi VLAN default sebuah switch baru sebelum dimodifikasi, seluruh port umumnya tergabung ke dalam ....',
          opsi: ['VLAN 0', 'VLAN 1', 'VLAN 10', 'VLAN 99', 'VLAN 4095'],
          kunci: 'b',
          pembahasan: 'Secara bawaan pabrikan, VLAN 1 adalah default dan native VLAN yang menampung semua port sebelum dipindahkan administrator.',
        },
        {
          nomor: 6,
          pertanyaan: 'Untuk mengonfigurasi antarmuka GigabitEthernet0/1 agar dapat menyalurkan lalu lintas VLAN 10, 20, dan 30 menuju switch lain, kombinasi perintah yang tepat adalah ....',
          opsi: [
            'switchport mode access lalu switchport access vlan 10',
            'switchport mode trunk lalu switchport trunk allowed vlan 10,20,30',
            'no switchport lalu ip address 192.168.10.1 255.255.255.0',
            'shutdown lalu switchport port-security maximum 3',
            'vlan database lalu spanning-tree portfast',
          ],
          kunci: 'b',
          pembahasan: 'Jalur antar-switch multi-VLAN wajib memakai `switchport mode trunk` dan daftar VLAN yang diizinkan via `allowed vlan`.',
        },
        {
          nomor: 7,
          pertanyaan: 'Berapakah ukuran header tag IEEE 802.1Q serta panjang bit untuk VLAN Identifier (VID) di dalamnya?',
          opsi: ['2 byte dan 8 bit', '4 byte dan 12 bit', '8 byte dan 16 bit', '16 byte dan 24 bit', '32 byte dan 32 bit'],
          kunci: 'b',
          pembahasan: 'Tag 802.1Q berukuran 4 byte (32 bit), dengan 12 bit dipakai untuk VLAN ID (rentang 0–4095).',
        },
        {
          nomor: 8,
          pertanyaan: 'Jika Switch A mengonfigurasi Native VLAN pada port trunk sebagai VLAN 99 sementara Switch B masih memakai VLAN 1, dampak yang terjadi adalah ....',
          opsi: [
            'kecepatan trunk berlipat dua menjadi Full Duplex otomatis',
            'terjadi Native VLAN Mismatch yang berisiko kebocoran trafik antar-VLAN dan pesan error CDP',
            'seluruh PC klien otomatis memperoleh alamat IPv6 global',
            'kabel UTP berubah fungsi menjadi kabel crossover secara fisik',
            'switch langsung memformat ulang sistem operasinya',
          ],
          kunci: 'b',
          pembahasan: 'Ketidakcocokan Native VLAN menyebabkan frame untagged dari satu sisi ditafsirkan masuk ke VLAN yang berbeda di switch lawan.',
        },
        {
          nomor: 9,
          pertanyaan: 'Perintah verifikasi pada mode Privileged EXEC untuk melihat daftar seluruh VLAN aktif beserta port anggotanya adalah ....',
          opsi: ['show ip route', 'show vlan brief', 'show arp', 'show running-config interface', 'ping 127.0.0.1'],
          kunci: 'b',
          pembahasan: '`show vlan brief` menampilkan ringkasan VLAN ID, nama VLAN, status aktif/suspend, dan port access yang tergabung.',
        },
        {
          nomor: 10,
          pertanyaan: 'Dua buah PC pada Switch 1 (VLAN 10) dan Switch 2 (VLAN 20) sudah terhubung melalui link trunk, tetapi tidak dapat saling ping langsung tanpa router. Penyebab utamanya adalah ....',
          opsi: [
            'VLAN yang berbeda berada pada broadcast domain dan subnet terpisah sehingga membutuhkan perangkat Layer 3 untuk routing',
            'kabel trunk hanya dapat melewatkan paket ping dari VLAN 1',
            'Switch Layer 2 hanya mendukung alamat MAC sepanjang 16 bit',
            'port access tidak kompatibel dengan protokol ICMP',
            'perangkat PC tidak memiliki kartu jaringan Ethernet',
          ],
          kunci: 'a',
          pembahasan: 'Komunikasi antar-VLAN berbeda tetap memerlukan routing Layer 3 (Router-on-a-Stick atau Switch Layer 3/SVI).',
        },
      ],
      esai: [
        {
          nomor: 1,
          pertanyaan: 'Jelaskan perbedaan fungsi Port Access dan Port Trunk pada switch terkelola beserta contoh penerapannya di jaringan sekolah!',
          kunci_jawaban:
            'Port Access hanya tergabung pada satu VLAN dan mengirim frame tanpa tag 802.1Q, digunakan untuk menghubungkan PC guru, PC lab siswa, atau printer. Port Trunk membawa banyak VLAN sekaligus dengan menyisipkan tag IEEE 802.1Q 4-byte, digunakan sebagai kabel uplink antar-switch atau dari switch menuju router.',
          rubrik_penilaian:
            'Skor 4: Membedakan jumlah VLAN, mekanisme tagging 802.1Q, dan contoh nyata tepat; Skor 3: Benar konsep dasar tanpa detail tagging; Skor 2: Hanya definisi umum; Skor 1: Tidak tepat.',
        },
        {
          nomor: 2,
          pertanyaan: 'Mengapa pemisahan VLAN Ruang Guru (VLAN 10) dan Lab Siswa (VLAN 20) dapat meningkatkan performa sekaligus keamanan jaringan lokal?',
          kunci_jawaban:
            'Dari sisi performa, paket broadcast ARP atau DHCP dari Lab Siswa tertahan hanya di VLAN 20 sehingga CPU perangkat di Ruang Guru tidak terbebani trafik tak relevan. Dari sisi keamanan, perangkat siswa tidak bisa langsung memindai atau menyadap lalu lintas Layer 2 milik server administrasi/guru tanpa melewati kebijakan firewall/router.',
          rubrik_penilaian:
            'Skor 4: Menjelaskan isolasi broadcast domain (performa) dan segmentasi akses Layer 2 (keamanan) secara jelas; Skor 3: Salah satu aspek sangat kuat; Skor 2: Jawaban normatif; Skor 1: Kurang relevan.',
        },
        {
          nomor: 3,
          pertanyaan: 'Tuliskan rangkaian perintah CLI switch Cisco untuk membuat VLAN 10 (GURU) dan VLAN 20 (LAB_TJKT), menetapkan port Fa0/1–Fa0/5 ke VLAN 10, serta mengaktifkan Gi0/1 sebagai Port Trunk!',
          kunci_jawaban:
            'configure terminal -> vlan 10 -> name GURU -> vlan 20 -> name LAB_TJKT -> interface range fa0/1-5 -> switchport mode access -> switchport access vlan 10 -> interface gi0/1 -> switchport mode trunk -> switchport trunk allowed vlan 10,20.',
          rubrik_penilaian:
            'Skor 4: Seluruh blok pembuatan VLAN, interface range access, dan trunk allowed vlan benar; Skor 3: 1 parameter minor terlewat; Skor 2: Hanya sebagian perintah; Skor 1: Sintaks salah.',
        },
        {
          nomor: 4,
          pertanyaan: 'Apa yang dimaksud dengan Native VLAN pada IEEE 802.1Q dan risiko apa yang timbul jika terjadi Native VLAN Mismatch antara dua switch?',
          kunci_jawaban:
            'Native VLAN adalah satu VLAN khusus pada jalur trunk yang frame-nya dikirim tanpa tag 802.1Q. Jika kedua ujung trunk dikonfigurasi dengan Native VLAN ID yang berbeda (mismatch), paket kontrol atau host dari Native VLAN Switch A akan masuk ke VLAN berbeda di Switch B sehingga memicu kebocoran segmen dan gangguan konektivitas.',
          rubrik_penilaian:
            'Skor 4: Definisi untagged trunk frame dan dampak mismatch akurat; Skor 3: Definisi benar tetapi dampak kurang rinci; Skor 2: Sebagian benar; Skor 1: Tidak tepat.',
        },
        {
          nomor: 5,
          pertanyaan: 'Sebuah sekolah memiliki 2 switch berbeda gedung. PC1 di Gedung A (VLAN 20, IP 192.168.20.10/24) gagal ping ke PC2 di Gedung B (VLAN 20, IP 192.168.20.20/24). Jelaskan 3 langkah troubleshooting sistematis yang harus Anda periksa!',
          kunci_jawaban:
            '1) Cek keanggotaan port access PC1 dan PC2 dengan `show vlan brief` untuk memastikan keduanya sama-sama berada di VLAN 20; 2) Periksa status trunk antar-switch memakai `show interfaces trunk` dan pastikan VLAN 20 tercantum dalam `allowed vlan`; 3) Verifikasi lapisan fisik kabel uplink, subnet mask (/24), serta firewall host pada PC1/PC2.',
          rubrik_penilaian:
            'Skor 4: Mencakup 3 verifikasi lengkap (access port, trunk allowed vlan, fisik/IP/firewall) beserta perintah CLI; Skor 3: 2 langkah tepat; Skor 2: 1 langkah umum; Skor 1: Tidak sistematis.',
        },
      ],
      praktik:
        '1. Simulasi Segmentasi VLAN & Trunking 2 Switch: Rancang topologi dua switch terhubung via port trunk GigabitEthernet0/1 untuk VLAN 10 (Ruang Guru) dan VLAN 20 (Lab TJKT), konfigurasikan port access tiap PC, lalu verifikasi ping sesama VLAN dan isolasi antar-VLAN.\n2. Audit & Perbaikan Troubleshooting Trunk 802.1Q: Uji kasus kesalahan allowed VLAN dan mismatch port access pada topologi lab, dokumentasikan output perintah `show vlan brief` serta `show interfaces trunk` sebelum dan sesudah perbaikan.',
      praktik_detail: [
        {
          nomor: 1,
          judul: 'Simulasi Segmentasi VLAN & Trunking 2 Switch',
          instruksi:
            'Rancang topologi dua switch terhubung via port trunk GigabitEthernet0/1 untuk VLAN 10 (Ruang Guru) dan VLAN 20 (Lab TJKT), konfigurasikan port access tiap PC, lalu verifikasi ping sesama VLAN dan isolasi antar-VLAN.',
          panduan_kerja:
            '1) Buat VLAN 10 dan VLAN 20 di kedua switch; 2) Tetapkan port Fa0/1-4 ke VLAN 10 dan Fa0/5-8 ke VLAN 20; 3) Set port Gi0/1 kedua switch ke mode trunk allowed vlan 10,20; 4) Uji ping lintas switch pada VLAN sama (berhasil) dan VLAN berbeda (terisolasi).',
          rubrik_penilaian:
            'Ketepatan Tabel Alokasi & Topologi (20%), Konfigurasi Access & Trunk CLI (40%), Verifikasi Ping & Isolasi (25%), Dokumentasi Laporan (15%).',
        },
        {
          nomor: 2,
          judul: 'Audit & Perbaikan Troubleshooting Trunk 802.1Q',
          instruksi:
            'Uji kasus kesalahan allowed VLAN dan mismatch port access pada topologi lab, dokumentasikan output perintah `show vlan brief` serta `show interfaces trunk` sebelum dan sesudah perbaikan.',
          panduan_kerja:
            '1) Catat gejala kegagalan ping antar-gedung; 2) Jalankan show vlan brief & show interfaces trunk; 3) Perbaiki port access dan daftar allowed VLAN pada trunk; 4) Uji ulang konektivitas dan tulis log perbaikan.',
          rubrik_penilaian:
            'Identifikasi Akar Masalah (30%), Ketepatan Perintah CLI Verifikasi (30%), Keberhasilan Pemulihan Konektivitas (25%), Kerapian Log SOP (15%).',
        },
      ],
    },
    visual_assets: [
      {
        id: 'vis-vlan-hero',
        placement: 'hero',
        target_sub_kode: 'hero',
        type: 'SVG',
        judul: 'Topologi VLAN 10 & VLAN 20 via Trunk 802.1Q',
        caption: 'Pemisahan domain broadcast di switch Layer 2 dengan penandaan frame 4-byte.',
        svg_code: SVG_VLAN_HERO,
        token_cost: 0,
        consistency_note: 'Selaras dengan Sub-bab A tentang Port Access dan Trunk 802.1Q.',
      },
    ],
    catatan_audit_ai: [],
  },
  {
    id: 'bab-2-perakitan-komputer-x-tjkt',
    blogger_post_id: '',
    blogger_url: '',
    status: 'draft',
    updated_at: '2026-12-11T06:15:00.000Z',
    meta: {
      nomor_bab: 'Bab 2',
      judul_bab: 'Perakitan Komputer, BIOS/UEFI & Pengujian POST',
      mapel: 'Dasar-Dasar TJKT (Kelas X)',
      kd_pengetahuan:
        'Menerapkan perakitan komputer, memahami arsitektur serta fungsi perangkat keras utama, dan menganalisis konfigurasi BIOS/UEFI maupun hasil Power-On Self Test (POST).',
      kd_keterampilan:
        'Melakukan perakitan PC sesuai prosedur K3LH/anti-ESD, mengatur urutan boot dan keamanan dasar BIOS/UEFI, serta mendiagnosis gangguan awal melalui kode beep POST dan Debug LED.',
      labels: ['X DDPK TJKT', 'Perakitan Komputer', 'BIOS UEFI', 'Kurikulum Merdeka'],
      seo_description:
        'Panduan Bab 2 Dasar-Dasar TJKT Kelas X: komponen hardware PC, langkah perakitan aman anti-ESD, setting BIOS/UEFI, kode beep POST, dan bank soal.',
    },
    pendahuluan: {
      teks_pengantar:
        'Setelah menguasai prinsip K3LH dan standar keselamatan kerja laboratorium pada Bab 1, kompetensi inti berikutnya bagi siswa kelas X TJKT adalah merakit komputer secara sistematis, aman dari muatan listrik statis (ESD), serta memastikan seluruh perangkat keras terdeteksi normal melalui BIOS/UEFI dan uji Power-On Self Test (POST).',
      pertanyaan_pemantik:
        'Mengapa komputer yang seluruh komponennya baru saja dipasang terkadang menyala kipasnya tetapi layar monitor tetap gelap (no display) dan mengeluarkan bunyi beep berulang?',
    },
    sub_bab: [
      {
        kode_sub: 'A',
        judul_sub: 'Arsitektur & Komponen Utama Perangkat Keras PC',
        uraian_html:
          '<p>Sistem komputer bekerja mengikuti siklus dasar <strong>Input → Process → Output</strong> yang ditopang oleh <strong>Storage</strong> (penyimpanan permanen) dan suplai daya stabil. Sebelum merakit, teknisi wajib memeriksa kecocokan (kompatibilitas) antarkomponen agar tidak terjadi kesalahan fisik maupun kelistrikan.</p><p>Komponen inti yang dirakit meliputi: <strong>Motherboard</strong> (form factor ATX, Micro-ATX, atau Mini-ITX), <strong>Processor/CPU</strong> (sesuaikan soket seperti Intel LGA 1200/1700 atau AMD AM4/AM5), <strong>RAM</strong> (DDR4/DDR5, perhatikan konfigurasi <em>dual-channel</em>), <strong>Media Penyimpanan</strong> (HDD SATA, SSD SATA 2,5", atau SSD M.2 NVMe berbasis jalur PCIe), <strong>Kartu Grafis/GPU</strong> pada slot PCIe x16, serta <strong>Power Supply Unit (PSU)</strong> bersertifikasi efisiensi minimal 80+ dengan konektor utama 24-pin ATX dan 4/8-pin EPS CPU.</p>',
        info_tik:
          'Meskipun bentuk fisiknya sama-sama modul M.2, SSD M.2 NVMe bekerja melalui jalur PCIe dengan kecepatan baca/tulis jauh lebih tinggi (1.500–7.000+ MB/s) dibanding SSD M.2 SATA yang terbatas di kisaran 550 MB/s. Untuk RAM 2 keping pada motherboard 4 slot, pasang di slot A2 dan B2 agar mode dual-channel aktif optimal.',
        arti_kata: [
          {
            istilah: 'Motherboard',
            definisi: 'Papan sirkuit utama (PCB) yang menghubungkan CPU, RAM, penyimpanan, kartu ekspansi, dan daya listrik.',
          },
          {
            istilah: 'NVMe',
            definisi: 'Non-Volatile Memory Express, protokol penyimpanan berkecepatan tinggi yang berjalan langsung di atas jalur PCIe.',
          },
          {
            istilah: 'Chipset',
            definisi: 'Pengendali lalu lintas data pada motherboard yang menentukan dukungan fitur USB, SATA, PCIe, dan overclocking.',
          },
        ],
        contoh_soal: {
          soal: 'Sebuah rancangan PC praktik lab memiliki estimasi konsumsi daya CPU 65 W, motherboard & RAM 55 W, SSD NVMe & kipas casing 25 W, serta GPU 135 W. Jika teknisi menambahkan margin keamanan (headroom) sebesar 30%, berapa kapasitas daya PSU minimal yang disarankan?',
          penyelesaian:
            'Total beban estimasi = 65 + 55 + 25 + 135 = 280 W. Margin 30% = 0,30 × 280 W = 84 W. Total kebutuhan = 280 + 84 = 364 W. Dengan pilihan pasaran standar, disarankan memakai PSU minimal 400 W atau 450 W bersertifikasi 80+.',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Jelaskan mengapa teknisi wajib menyamakan tipe soket prosesor dan generasi RAM sebelum membeli komponen motherboard.',
            'Bandingkan keunggulan dan keterbatasan HDD SATA, SSD SATA, dan SSD M.2 NVMe untuk komputer laboratorium TJKT.',
          ],
          praktikum: [
            'Amati satu unit motherboard di laboratorium, lalu catat merek, form factor, tipe soket CPU, jumlah slot RAM, port SATA, dan slot M.2 dalam lembar kerja.',
          ],
          eksperimen: [
            'Susun simulasi daftar spesifikasi rakitan PC kantor (anggaran efisien) dan PC server praktik lengkap dengan estimasi kebutuhan daya PSU.',
          ],
        },
      },
      {
        kode_sub: 'B',
        judul_sub: 'Prosedur Perakitan Komputer Sesuai Standar K3LH & ESD',
        uraian_html:
          '<p>Perakitan dimulai dengan menyiapkan meja kerja kering non-konduktif, memastikan tidak ada kabel AC tersambung, serta mengenakan <strong>gelang antistatik 1 MΩ</strong> yang dijepit ke rangka logam grounding. Untuk memudahkan pemasangan di ruang sempit, pasang komponen inti (CPU, thermal paste, heatsink/fan, RAM, dan SSD M.2) di atas permukaan kardus motherboard terlebih dahulu.</p><p>Sejajarkan tanda <strong>segitiga emas (pin-1 marker)</strong> pada sudut CPU dengan sudut soket motherboard tanpa menekan paksa. Sebelum memasukkan motherboard ke casing, pasang <strong>I/O shield</strong> dan pastikan baut dudukan kuningan (<strong>brass standoff</strong>) terpasang tepat sesuai lubang baut motherboard agar jalur solder bagian bawah tidak menyentuh pelat logam casing dan memicu korsleting. Setelah itu pasang PSU, sambungkan kabel daya <strong>24-pin ATX</strong>, <strong>4+4-pin EPS CPU</strong>, kabel daya SATA/PCIe, serta pin <strong>Front Panel (F_PANEL)</strong> yang terdiri dari <code>POWER SW</code>, <code>RESET SW</code>, <code>POWER LED</code>, dan <code>HDD LED</code>. Rapikan seluruh kabel dengan <em>cable tie</em> agar sirkulasi udara (<em>airflow</em>) lancar.</p>',
        info_tik:
          'Oleskan thermal paste secukupnya (kira-kira sebesar sebutir kacang polong/pea-sized di tengah permukaan IHS prosesor). Terlalu sedikit membuat panas tidak tersalur merata, sedangkan terlalu banyak dapat meluber ke area pin soket saat heatsink ditekan.',
        arti_kata: [
          {
            istilah: 'Thermal Paste',
            definisi: 'Pasta penghantar panas yang mengisi celah mikroskopik antara permukaan logam CPU (IHS) dan alas heatsink cooler.',
          },
          {
            istilah: 'Brass Standoff',
            definisi: 'Baut penyangga berbahan kuningan yang memberi jarak aman antara bagian belakang motherboard dan pelat logam casing.',
          },
          {
            istilah: 'Front Panel Header',
            definisi: 'Deretan pin pada tepi motherboard tempat menyambungkan kabel tombol Power, Reset, serta lampu indikator LED casing.',
          },
        ],
        contoh_soal: {
          soal: 'Setelah selesai merakit PC dan menekan tombol Power di bagian depan casing, kipas PSU tidak berputar sama sekali. Sebutkan 4 titik pemeriksaan awal secara berurutan!',
          penyelesaian:
            '1) Pastikan kabel daya AC terpasang rapat dan sakelar I/O di belakang PSU sudah pada posisi ON (I); 2) Periksa sambungan kabel 24-pin ATX dan 4+4-pin CPU ke motherboard hingga pengaitnya klik; 3) Verifikasi posisi pin POWER SW pada header F_PANEL sesuai panduan manual motherboard; 4) Pastikan tidak ada standoff berlebih yang menempel di jalur belakang motherboard.',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Apa risiko fatal jika motherboard dibaut langsung menempel ke pelat besi casing tanpa menggunakan brass standoff?',
            'Mengapa penataan kabel (cable management) di belakang tray casing memengaruhi suhu kerja prosesor dan kartu grafis?',
          ],
          praktikum: [
            'Lakukan perakitan ulang satu unit PC praktik bersama kelompok secara bergiliran menggunakan gelang antistatik dan dokumentasikan setiap tahap pemasangan konektor.',
          ],
          eksperimen: [
            'Bandingkan pola pemasangan kipas casing intake (depan/bawah) dan exhaust (belakang/atas) untuk menghasilkan positive airflow yang meminimalkan debu.',
          ],
        },
      },
      {
        kode_sub: 'C',
        judul_sub: 'Konfigurasi BIOS/UEFI, Kode Beep POST & Troubleshooting Awal',
        uraian_html:
          '<p>Saat tombol Power ditekan, firmware papan induk langsung menjalankan <strong>POST (Power-On Self Test)</strong> untuk memeriksa kesehatan CPU, RAM, kartu grafis, dan penyimpanan sebelum memuat sistem operasi. Motherboard lawas memakai <strong>Legacy BIOS</strong> (antarmuka teks 16-bit, partisi <strong>MBR</strong>, batas kapasitas disk boot 2 TB), sedangkan komputer modern menggunakan <strong>UEFI</strong> (antarmuka grafis 32/64-bit, mendukung mouse, partisi <strong>GPT</strong> untuk disk di atas 2 TB, <em>Fast Boot</em>, dan fitur keamanan <em>Secure Boot</em>).</p><p>Pengaturan penting yang rutin dikonfigurasi teknisi TJKT meliputi tanggal/jam sistem, <strong>Boot Priority Order</strong> (saat instalasi OS via flashdisk), mode storage <strong>AHCI/NVMe</strong>, profil kecepatan RAM (<strong>XMP/EXPO</strong>), fitur virtualisasi (<strong>Intel VT-x / AMD-V</strong>) untuk menjalankan mesin virtual seperti VirtualBox, serta <em>Supervisor Password</em>. Seluruh konfigurasi ini tersimpan berkat pasokan daya dari <strong>baterai CMOS CR2032 (3 Volt)</strong>. Jika terjadi kegagalan booting, teknisi membaca <strong>kode beep speaker motherboard</strong> (misal pada AMI BIOS: 1 beep pendek = POST sukses) atau lampu <strong>EZ Debug LED</strong> (CPU, DRAM, VGA, BOOT).</p>',
        info_tik:
          'Jika komputer gagal tampil (no display) akibat salah mengatur frekuensi RAM di UEFI atau lupa kata sandi BIOS, kembalikan pengaturan ke bawaan pabrik melalui prosedur Clear CMOS: matikan dan cabut kabel AC, lalu hubungkan pin jumper CLR_CMOS/JBAT1 selama 5–10 detik atau lepas baterai CR2032 selama 3–5 menit sebelum dipasang kembali.',
        arti_kata: [
          {
            istilah: 'POST',
            definisi: 'Power-On Self Test, rangkaian pemeriksaan mandiri otomatis perangkat keras tepat saat komputer dinyalakan.',
          },
          {
            istilah: 'UEFI',
            definisi: 'Unified Extensible Firmware Interface, firmware modern pengganti Legacy BIOS yang mendukung GPT, disk >2 TB, dan Secure Boot.',
          },
          {
            istilah: 'Baterai CMOS',
            definisi: 'Baterai koin tipe CR2032 bertegangan 3 Volt pada motherboard untuk menjaga pengaturan BIOS/UEFI serta jam waktu nyata (RTC).',
          },
        ],
        contoh_soal: {
          soal: 'Saat dinyalakan pertama kali setelah perakitan, PC dengan AMI BIOS tidak menampilkan gambar di monitor dan lampu indikator EZ Debug LED berhenti menyala di label DRAM. Apa penyebab paling mungkin dan langkah penanganannya?',
          penyelesaian:
            'Indikator DRAM menunjukkan kegagalan inisialisasi RAM. Langkah penanganan: matikan PC dan cabut kabel AC, lepas modul RAM, bersihkan pin tembaga secara lembut dengan penghapus karet bersih/bebas serpihan, pasang kembali hingga kedua pengait mengunci rapat di slot A2/B2, lalu uji satu keping RAM terlebih dahulu bila masih gagal.',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Sebutkan minimal tiga perbedaan utama antara Legacy BIOS (MBR) dan UEFI (GPT).',
            'Gejala apa yang muncul pada komputer apabila tegangan baterai CMOS CR2032 sudah melemah di bawah 2,7 Volt?',
          ],
          praktikum: [
            'Masuk ke menu BIOS/UEFI PC lab (tombol Del/F2/F10), periksa kapasitas RAM, suhu CPU, status AHCI/NVMe, lalu aktifkan Intel VT-x/AMD-V dan catat hasilnya.',
          ],
          eksperimen: [],
        },
      },
    ],
    rangkuman: [
      'Arsitektur komputer bertumpu pada siklus Input → Process → Output dengan dukungan Storage dan PSU yang memiliki margin daya aman sekitar 20–30%.',
      'Perakitan PC wajib mematuhi prinsip anti-ESD (gelang antistatik 1 MΩ), kesejajaran segitiga emas CPU, penggunaan thermal paste secukupnya, pemasangan brass standoff, dan sambungan kabel daya 24-pin ATX serta 4+4-pin CPU yang rapat.',
      'UEFI menggantikan Legacy BIOS dengan dukungan partisi GPT (disk >2 TB), antarmuka grafis, waktu boot lebih cepat, serta keamanan Secure Boot.',
      'Pengujian POST melalui kode beep (1 beep pendek = normal pada AMI BIOS) dan EZ Debug LED memudahkan identifikasi cepat gangguan CPU, DRAM, VGA, maupun perangkat boot.',
    ],
    ulangan_akhir: {
      pilihan_ganda: [
        {
          nomor: 1,
          pertanyaan: 'Urutan siklus dasar pengolahan data pada arsitektur sistem komputer yang tepat adalah ....',
          opsi: [
            'Output → Process → Input → Storage',
            'Input → Process → Output (didukung Storage)',
            'Process → Storage → Input → Output',
            'Storage → Output → Process → Input',
            'BIOS → Output → Input → Process',
          ],
          kunci: 'b',
          pembahasan: 'Komputer menerima data melalui perangkat Input, mengolahnya pada CPU/RAM (Process), menyajikannya lewat Output, dan menyimpannya pada Storage.',
        },
        {
          nomor: 2,
          pertanyaan: 'Fungsi utama pemasangan baut penyangga kuningan (brass standoff) di antara casing dan motherboard adalah ....',
          opsi: [
            'meningkatkan kecepatan clock prosesor secara otomatis',
            'menambah kapasitas slot memori dual-channel',
            'mengalirkan arus listrik AC langsung ke motherboard',
            'mencegah jalur solder bagian bawah motherboard bersentuhan dengan logam casing sehingga tidak korsleting',
            'menggantikan fungsi pasta pendingin pada heatsink CPU',
          ],
          kunci: 'd',
          pembahasan: 'Brass standoff memberi celah aman antara PCB motherboard dan pelat besi casing agar tidak terjadi hubung singkat (korsleting).',
        },
        {
          nomor: 3,
          pertanyaan: 'Pada umumnya, jika teknisi memasang 2 keping RAM identik pada motherboard yang memiliki 4 slot memori (A1, A2, B1, B2) untuk mengaktifkan mode dual-channel secara optimal, slot yang paling direkomendasikan adalah ....',
          opsi: ['A2 dan B2', 'A1 dan A2', 'B1 dan B2', 'A1 saja lalu B1 disimpan', 'bebas tanpa perlu membaca manual'],
          kunci: 'a',
          pembahasan: 'Mayoritas produsen motherboard menempatkan konfigurasi prioritas dual-channel pada pasangan slot A2 dan B2 (daisy-chain topology).',
        },
        {
          nomor: 4,
          pertanyaan: 'Perbedaan utama SSD M.2 NVMe dibandingkan SSD SATA 2,5" maupun HDD SATA adalah ....',
          opsi: [
            'SSD M.2 NVMe masih menggunakan piringan magnetik berputar',
            'SSD M.2 NVMe hanya bisa dipakai pada sistem operasi 16-bit',
            'SSD M.2 NVMe memanfaatkan jalur PCIe sehingga kecepatan baca/tulis jauh lebih tinggi',
            'SSD M.2 NVMe membutuhkan kabel daya SATA 15-pin tambahan dari PSU',
            'SSD M.2 NVMe tidak terdeteksi pada firmware UEFI',
          ],
          kunci: 'c',
          pembahasan: 'Protokol NVMe berjalan langsung di jalur PCIe tanpa bottleneck antarmuka SATA (~6 Gbps), sehingga performanya berkali-kali lipat lebih cepat.',
        },
        {
          nomor: 5,
          pertanyaan: 'Sebuah PC rakitan memiliki total konsumsi daya puncak sekitar 300 Watt. Dengan memperhitungkan margin keamanan (headroom) 30%, kapasitas PSU minimal yang layak dipilih adalah ....',
          opsi: ['250 W', '300 W', '330 W', '350 W', '400 W'],
          kunci: 'e',
          pembahasan: '300 W + (30% × 300 W) = 390 W, sehingga PSU pasaran terdekat yang memenuhi kebutuhan aman adalah 400 W (atau 450 W 80+).',
        },
        {
          nomor: 6,
          pertanyaan: 'Dua konektor daya utama dari Power Supply Unit (PSU) yang wajib terpasang rapat ke motherboard agar PC dapat menyala dan memproses booting adalah ....',
          opsi: [
            'SATA 15-pin dan Molex 4-pin',
            '24-pin ATX dan 4/8-pin EPS CPU',
            'HDMI dan DisplayPort',
            'USB 3.0 header dan HD Audio',
            'RJ-45 dan Front Panel LED',
          ],
          kunci: 'b',
          pembahasan: 'Kabel 24-pin ATX menyuplai daya utama motherboard, sedangkan 4/8-pin EPS khusus memasok daya untuk sirkuit VRM prosesor.',
        },
        {
          nomor: 7,
          pertanyaan: 'Tujuan pengolesan thermal paste secukupnya di permukaan atas prosesor (IHS) sebelum memasang heatsink/fan cooler adalah ....',
          opsi: [
            'merekatkan prosesor secara permanen agar tidak bisa dilepas',
            'mengisolasi prosesor agar tidak menghantarkan panas ke heatsink',
            'mengisi celah mikroskopik udara agar perpindahan panas ke heatsink maksimal',
            'menurunkan tegangan kerja baterai CMOS menjadi 1,5 Volt',
            'melindungi port USB bagian belakang dari listrik statis',
          ],
          kunci: 'c',
          pembahasan: 'Thermal paste menggantikan kantong udara mikroskopik di antara permukaan logam CPU dan heatsink agar konduksi panas berjalan efisien.',
        },
        {
          nomor: 8,
          pertanyaan: 'Keunggulan firmware UEFI dengan skema partisi GPT dibandingkan Legacy BIOS dengan skema partisi MBR adalah ....',
          opsi: [
            'hanya mendukung kapasitas harddisk maksimal 500 GB',
            'tidak mendukung penggunaan mouse pada menu pengaturan',
            'menonaktifkan seluruh fitur keamanan saat proses boot',
            'mendukung kapasitas disk boot di atas 2 TB, antarmuka grafis, dan fitur Secure Boot',
            'hanya dapat dioperasikan menggunakan disket bootable',
          ],
          kunci: 'd',
          pembahasan: 'UEFI/GPT mengatasi batas 2 TB milik MBR, menyediakan antarmuka GUI modern, Fast Boot, serta perlindungan Secure Boot.',
        },
        {
          nomor: 9,
          pertanyaan: 'Pada motherboard yang menggunakan AMI BIOS, bunyi satu kali beep pendek saat proses Power-On Self Test (POST) menandakan bahwa ....',
          opsi: [
            'pengujian perangkat keras selesai dengan normal tanpa galat',
            'modul RAM rusak total atau belum terpasang',
            'kartu grafis tidak menerima suplai daya',
            'baterai CMOS mengalami kebocoran arus',
            'suhu prosesor melebihi batas maksimum',
          ],
          kunci: 'a',
          pembahasan: 'Pada AMI BIOS, 1 beep pendek merupakan sinyal normal bahwa proses POST berhasil dan sistem siap melanjutkan ke bootloader OS.',
        },
        {
          nomor: 10,
          pertanyaan: 'Jika tanggal dan jam komputer selalu kembali ke tahun awal setiap kali kabel listrik AC dicabut serta muncul pesan "CMOS Checksum Bad", komponen yang perlu diperiksa dan diganti adalah ....',
          opsi: [
            'kipas exhaust casing',
            'kabel data SATA',
            'slot ekspansi PCIe x16',
            'lampu indikator HDD LED',
            'baterai CMOS tipe CR2032 (3V)',
          ],
          kunci: 'e',
          pembahasan: 'Baterai CMOS CR2032 memasok daya cadangan 3 Volt bagi memori konfigurasi BIOS/UEFI dan jam RTC ketika komputer tidak terhubung listrik.',
        },
      ],
      esai: [
        {
          nomor: 1,
          pertanyaan: 'Jelaskan tahapan kerja siklus Input → Process → Output → Storage saat seorang siswa mengetik dan menyimpan dokumen praktikum pada komputer!',
          kunci_jawaban:
            'Keyboard/mouse mengirimkan karakter sebagai Input; CPU memproses instruksi aplikasi pengolah kata sementara data kerja aktif disimpan di RAM (Process); monitor menampilkan huruf dan tata letak dokumen secara langsung (Output); ketika siswa menekan Simpan (Save), file ditulis secara permanen ke SSD/HDD (Storage).',
          rubrik_penilaian:
            'Skor 4: Menjelaskan keempat tahap lengkap dengan contoh perangkat tepat; Skor 3: 3 tahap tepat; Skor 2: Hanya menyebut definisi umum; Skor 1: Tidak sesuai konteks.',
        },
        {
          nomor: 2,
          pertanyaan: 'Mengapa pemasangan CPU ke soket motherboard, penggunaan brass standoff, dan manajemen kabel casing sangat menentukan keawetan hasil rakitan PC?',
          kunci_jawaban:
            'Pemasangan CPU sejajar tanda segitiga emas mencegah pin soket/CPU bengkok atau patah. Brass standoff mencegah korsleting antara jalur solder bawah motherboard dan pelat logam casing. Manajemen kabel yang rapi memperlancar airflow dari intake ke exhaust sehingga suhu komponen tetap stabil dan usia pakai lebih panjang.',
          rubrik_penilaian:
            'Skor 4: Menjelaskan ketiga aspek beserta dampak teknisnya secara akurat; Skor 3: 2 aspek akurat; Skor 2: Penjelasan masih singkat; Skor 1: Kurang relevan.',
        },
        {
          nomor: 3,
          pertanyaan: 'Bandingkan Legacy BIOS (MBR) dan UEFI (GPT) dari segi kapasitas disk boot maksimum, jumlah partisi primer, antarmuka pengguna, dan fitur keamanan!',
          kunci_jawaban:
            'Legacy BIOS/MBR terbatas maksimal 2 TB, maksimal 4 partisi primer, antarmuka teks 16-bit tanpa mouse, dan tanpa Secure Boot. UEFI/GPT mendukung disk jauh di atas 2 TB (hingga zettabyte secara teoritis), hingga 128 partisi primer (default Windows), antarmuka grafis mendukung mouse, Fast Boot, serta Secure Boot untuk mencegah rootkit boot.',
          rubrik_penilaian:
            'Skor 4: Keempat parameter perbandingan benar & lengkap; Skor 3: 3 parameter benar; Skor 2: 2 parameter benar; Skor 1: Hanya 1/salah.',
        },
        {
          nomor: 4,
          pertanyaan: 'Sebuah PC baru selesai dirakit; saat dinyalakan semua kipas berputar normal tetapi layar monitor gelap (no display) dan lampu EZ Debug LED menyala di DRAM. Susun langkah troubleshooting sistematis untuk mengatasinya!',
          kunci_jawaban:
            '1) Matikan PC, tekan sakelar PSU ke OFF, dan cabut kabel AC; 2) Pasang gelang antistatik 1 MΩ; 3) Lepas keping RAM dan periksa tidak ada debu/kerusakan di slot; 4) Bersihkan pin kontak tembaga RAM secara lembut; 5) Pasang 1 keping RAM terlebih dahulu di slot prioritas A2 hingga pengait klik; 6) Lakukan Clear CMOS jika sebelumnya profil RAM sempat diubah; 7) Nyalakan ulang dan uji tiap slot/keping secara bergantian.',
          rubrik_penilaian:
            'Skor 4: Memuat langkah aman pemutusan AC/ESD dan alur isolasi RAM sistematis; Skor 3: Alur isolasi benar namun lupa K3LH/ESD; Skor 2: Langkah acak; Skor 1: Tidak tepat.',
        },
        {
          nomor: 5,
          pertanyaan: 'Jelaskan peran fitur Virtualization (Intel VT-x / AMD-V) dan Boot Priority Order pada BIOS/UEFI dalam menunjang kegiatan praktikum siswa TJKT!',
          kunci_jawaban:
            'Boot Priority Order menentukan media pertama yang dibaca saat menyalakan komputer sehingga siswa dapat melakukan booting dari flashdisk installer Linux/Windows atau live USB troubleshooting. Intel VT-x/AMD-V mengaktifkan akselerasi virtualisasi berbasis hardware agar siswa bisa menjalankan sistem operasi tamu 64-bit, MikroTik CHR, atau server lab di dalam VirtualBox/VMware dengan lancar.',
          rubrik_penilaian:
            'Skor 4: Kedua fitur dijelaskan akurat beserta contoh praktik TJKT; Skor 3: Kedua fitur tepat tanpa contoh; Skor 2: Hanya 1 fitur benar; Skor 1: Kurang tepat.',
        },
      ],
      praktik:
        '1. Praktik Perakitan PC Aman & Manajemen Kabel: Lakukan bongkar-pasang 1 unit PC laboratorium mengikuti checklist K3LH/anti-ESD, dokumentasikan posisi konektor utama (24-pin ATX, 4/8-pin EPS, SATA/M.2, dan F_PANEL), serta verifikasi suhu awal dan putaran kipas.\n2. Audit & Konfigurasi Dasar BIOS/UEFI + Uji POST: Catat versi firmware, mode BIOS/UEFI, kapasitas RAM, media penyimpanan terdeteksi, atur Boot Priority Order serta Intel VT-x/AMD-V, lalu buat kartu panduan singkat (troubleshooting sheet) kode beep POST & EZ Debug LED.',
      praktik_detail: [
        {
          nomor: 1,
          judul: 'Praktik Perakitan PC Aman & Manajemen Kabel',
          instruksi:
            'Lakukan bongkar-pasang 1 unit PC laboratorium mengikuti checklist K3LH/anti-ESD, dokumentasikan posisi konektor utama (24-pin ATX, 4/8-pin EPS, SATA/M.2, dan F_PANEL), serta verifikasi suhu awal dan putaran kipas.',
          panduan_kerja:
            '1) Putuskan kabel AC & pakai gelang antistatik 1 MΩ; 2) Inventarisasi spesifikasi tiap komponen; 3) Pasang CPU, thermal paste, HSF, RAM (A2/B2), dan storage; 4) Pasang motherboard di atas brass standoff; 5) Hubungkan kabel daya & F_PANEL lalu rapikan jalur airflow; 6) Minta guru memeriksa sebelum menyalakan daya.',
          rubrik_penilaian:
            'Kepatuhan K3LH & Anti-ESD (25%), Ketepatan Pemasangan Komponen & Pin (35%), Kerapian Cable Management (20%), Dokumentasi & Laporan Observasi (20%).',
        },
        {
          nomor: 2,
          judul: 'Audit & Konfigurasi Dasar BIOS/UEFI + Uji POST',
          instruksi:
            'Catat versi firmware, mode BIOS/UEFI, kapasitas RAM, media penyimpanan terdeteksi, atur Boot Priority Order serta Intel VT-x/AMD-V, lalu buat kartu panduan singkat (troubleshooting sheet) kode beep POST & EZ Debug LED.',
          panduan_kerja:
            '1) Nyalakan PC dan amati indikator POST (bunyi beep/Debug LED); 2) Masuk BIOS/UEFI memakai tombol Del/F2/F10; 3) Catat spesifikasi hardware, suhu CPU, dan status storage AHCI/NVMe; 4) Aktifkan Intel VT-x/AMD-V & atur Boot Priority; 5) Simpan dengan Save & Exit lalu susun tabel panduan troubleshooting.',
          rubrik_penilaian:
            'Ketepatan Pembacaan Data Hardware UEFI (25%), Keberhasilan Pengaturan Boot & Virtualisasi (35%), Akurasi Kartu Panduan POST/Debug LED (25%), Sikap Kerja & Ketepatan Waktu (15%).',
        },
      ],
    },
    visual_assets: [
      {
        id: 'vis-rakit-hero',
        placement: 'hero',
        target_sub_kode: 'hero',
        type: 'SVG',
        judul: 'Alur 4 Tahap Perakitan Komputer & Pengujian POST',
        caption: 'Ringkasan tahapan identifikasi komponen, perakitan anti-ESD, pengaturan BIOS/UEFI, hingga diagnosa POST.',
        svg_code: SVG_RAKIT_HERO,
        token_cost: 0,
        consistency_note: 'Selaras dengan urutan Sub-bab A, B, dan C Bab 2 Dasar-Dasar TJKT.',
      },
      {
        id: 'vis-rakit-checklist',
        placement: 'inline',
        target_sub_kode: 'B',
        type: 'MOCKUP_HTML',
        judul: 'Checklist 8 Langkah Perakitan PC & Pin Front Panel',
        caption: 'Urutan kerja aman anti-ESD dari pemasangan CPU hingga uji nyala awal di laboratorium.',
        mockup_html:
          '<div style="padding:12px 14px;border:1px solid #a7f3d0;border-radius:8px;background:#ecfdf5;color:#064e3b;font-size:13px;line-height:1.6;"><div style="font-weight:800;margin-bottom:6px;">Urutan Perakitan Standar Lab TJKT</div><ol style="margin:0 0 10px 0;padding-left:20px;"><li>Putuskan kabel AC, siapkan meja kering, dan pasang gelang antistatik 1 M&#937;.</li><li>Pasang CPU sejajar tanda segitiga emas tanpa menekan paksa.</li><li>Oleskan thermal paste sebesar kacang polong lalu kunci heatsink/fan (kabel ke <code>CPU_FAN</code>).</li><li>Pasang RAM (slot A2 &amp; B2 untuk 2 keping) dan SSD M.2 NVMe.</li><li>Pasang I/O shield dan cek jumlah <em>brass standoff</em> sesuai lubang baut motherboard.</li><li>Masukkan motherboard, kencangkan baut menyilang, lalu pasang PSU.</li><li>Colokkan kabel <strong>24-pin ATX</strong>, <strong>4+4-pin EPS CPU</strong>, SATA/PCIe, dan header <strong>F_PANEL</strong> (<code>POWER SW</code>, <code>RESET SW</code>, <code>POWER LED +/-</code>, <code>HDD LED +/-</code>).</li><li>Rapikan kabel di belakang tray casing untuk jalur <em>airflow</em>, lalu periksa ulang sebelum menyambung daya AC.</li></ol></div>',
        token_cost: 0,
        consistency_note: 'Mendukung uraian dan contoh soal troubleshooting daya pada Sub-bab B.',
      },
      {
        id: 'vis-rakit-post-table',
        placement: 'inline',
        target_sub_kode: 'C',
        type: 'MOCKUP_HTML',
        judul: 'Referensi Cepat Kode Beep POST (AMI BIOS) & EZ Debug LED',
        caption: 'Panduan diagnosa gangguan awal perangkat keras saat komputer gagal masuk ke sistem operasi.',
        mockup_html:
          '<table style="width:100%;border-collapse:collapse;font-size:12.5px;line-height:1.55;color:#0f172a;background:#ffffff;border:1px solid #cbd5e1;"><thead><tr style="background:#0f172a;color:#f8fafc;"><th style="padding:8px 10px;border:1px solid #334155;text-align:left;">Indikator POST / LED</th><th style="padding:8px 10px;border:1px solid #334155;text-align:left;">Dugaan Gangguan</th><th style="padding:8px 10px;border:1px solid #334155;text-align:left;">Tindakan Awal Teknisi</th></tr></thead><tbody><tr><td style="padding:8px 10px;border:1px solid #cbd5e1;"><strong>1 Beep Pendek</strong></td><td style="padding:8px 10px;border:1px solid #cbd5e1;">Normal (POST sukses)</td><td style="padding:8px 10px;border:1px solid #cbd5e1;">Lanjutkan ke pengaturan UEFI atau booting OS.</td></tr><tr style="background:#f8fafc;"><td style="padding:8px 10px;border:1px solid #cbd5e1;"><strong>LED CPU / 5 Beep Pendek</strong></td><td style="padding:8px 10px;border:1px solid #cbd5e1;">Prosesor / Daya EPS CPU</td><td style="padding:8px 10px;border:1px solid #cbd5e1;">Cek kabel 4/8-pin EPS, posisi segitiga emas CPU, &amp; pin soket.</td></tr><tr><td style="padding:8px 10px;border:1px solid #cbd5e1;"><strong>LED DRAM / 3 Beep Pendek</strong></td><td style="padding:8px 10px;border:1px solid #cbd5e1;">Inisialisasi Memori RAM</td><td style="padding:8px 10px;border:1px solid #cbd5e1;">Lepas, bersihkan pin RAM, pasang klik di slot A2/B2, uji 1 keping.</td></tr><tr style="background:#f8fafc;"><td style="padding:8px 10px;border:1px solid #cbd5e1;"><strong>LED VGA / 1 Panjang 3 Pendek</strong></td><td style="padding:8px 10px;border:1px solid #cbd5e1;">Kartu Grafis / Display</td><td style="padding:8px 10px;border:1px solid #cbd5e1;">Cek dudukan PCIe x16, kabel daya PCIe GPU, &amp; kabel HDMI/DP.</td></tr><tr><td style="padding:8px 10px;border:1px solid #cbd5e1;"><strong>LED BOOT</strong></td><td style="padding:8px 10px;border:1px solid #cbd5e1;">Media Boot / OS belum ada</td><td style="padding:8px 10px;border:1px solid #cbd5e1;">Periksa deteksi SSD/HDD di UEFI dan atur Boot Priority Order.</td></tr></tbody></table>',
        token_cost: 0,
        consistency_note: 'Mendukung materi pembacaan POST dan contoh soal DRAM LED pada Sub-bab C.',
      },
    ],
    catatan_audit_ai: [],
  },
  {
    id: 'bab-3-instalasi-sistem-operasi-x-tjkt',
    blogger_post_id: '',
    blogger_url: '',
    status: 'draft',
    updated_at: '2026-12-11T06:28:00.000Z',
    meta: {
      nomor_bab: 'Bab 3',
      judul_bab: 'Instalasi Sistem Operasi, Driver & Aplikasi Dasar',
      mapel: 'Dasar-Dasar TJKT (Kelas X)',
      kd_pengetahuan:
        'Menerapkan instalasi sistem operasi berbasis GUI maupun CLI, memahami konsep skema partisi MBR/GPT serta file system, dan menganalisis kebutuhan driver perangkat keras maupun aplikasi dasar.',
      kd_keterampilan:
        'Membuat media instalasi USB bootable, melaksanakan clean install sistem operasi (fisik maupun mesin virtual), memasang driver resmi sesuai urutan prioritas, dan memverifikasi kesiapan kerja sistem.',
      labels: ['X DDPK TJKT', 'Sistem Operasi', 'Driver Hardware', 'Kurikulum Merdeka'],
      seo_description:
        'Panduan Bab 3 Dasar-Dasar TJKT Kelas X: konsep OS, partisi GPT/MBR & file system, instalasi via USB bootable/VM, instalasi driver, dan bank soal.',
    },
    pendahuluan: {
      teks_pengantar:
        'Komputer yang sudah selesai dirakit dan lolos uji POST pada Bab 2 belum dapat dipakai bekerja sebelum memiliki perangkat lunak utama. Pada Bab 3 ini, siswa kelas X TJKT akan mempelajari cara kerja sistem operasi, memilih skema partisi serta file system yang tepat, melakukan instalasi sistem operasi secara bersih (clean install), hingga memasang driver resmi dan aplikasi dasar dengan aman.',
      pertanyaan_pemantik:
        'Mengapa setelah selesai menginstal ulang Windows, tampilan layar komputer sering terlihat melebar/buram dan ikon Wi-Fi belum muncul padahal perangkat kerasnya sudah terpasang normal?',
    },
    sub_bab: [
      {
        kode_sub: 'A',
        judul_sub: 'Konsep Sistem Operasi, Skema Partisi & File System',
        uraian_html:
          '<p><strong>Sistem Operasi (OS)</strong> adalah perangkat lunak sistem utama yang menjembatani perangkat keras (hardware), aplikasi, dan pengguna. Inti sistem operasi disebut <strong>kernel</strong>, yang bertugas mengelola proses CPU, alokasi memori RAM, akses penyimpanan/berkas, perangkat I/O, serta keamanan hak akses pengguna.</p><p>Berdasarkan lisensinya, OS dibagi menjadi <strong>closed-source/proprietary</strong> (contoh: Microsoft Windows 10/11, macOS) dan <strong>open-source</strong> (contoh: Linux Ubuntu, Debian, Fedora) yang bebas dipelajari serta dimodifikasi. Untuk komputer modern dengan RAM 4 GB ke atas, wajib memilih arsitektur <strong>64-bit (x64)</strong> karena arsitektur <strong>32-bit (x86)</strong> hanya mampu mengalamatkan memori maksimal sekitar 4 GB. Selain itu, kenali empat <strong>file system</strong> utama: <strong>NTFS</strong> (default Windows modern, mendukung file besar &amp; izin keamanan), <strong>FAT32</strong> (kompatibilitas tinggi tetapi batas 1 file maksimal 4 GB), <strong>exFAT</strong> (cocok untuk flashdisk lintas OS dengan file &gt;4 GB), dan <strong>ext4</strong> (standar distribusi Linux).</p>',
        info_tik:
          'Pada mode booting UEFI/GPT, sistem operasi mewajibkan satu partisi kecil khusus bernama EFI System Partition (ESP) berukuran sekitar 100–512 MB yang berformat FAT32 agar firmware motherboard dapat membaca bootloader Windows maupun GRUB Linux.',
        arti_kata: [
          {
            istilah: 'Kernel',
            definisi: 'Bagian inti sistem operasi yang berkomunikasi langsung dengan CPU, RAM, dan perangkat keras komputer.',
          },
          {
            istilah: 'File System',
            definisi: 'Struktur metode penyimpanan, penamaan, pengindeksan, dan pengaturan hak akses berkas di dalam partisi disk.',
          },
          {
            istilah: 'Open-Source',
            definisi: 'Model lisensi perangkat lunak yang membuka kode sumbernya sehingga boleh digunakan, diaudit, dan dikembangkan secara legal.',
          },
        ],
        contoh_soal: {
          soal: 'Seorang siswa TJKT memiliki SSD 512 GB (kapasitas efektif ±476 GB) dan ingin melakukan dual-boot Windows 11 serta Linux Ubuntu dengan ruang data bersama. Berikan contoh skema pembagian partisi yang rapi pada disk GPT!',
          penyelesaian:
            'Contoh pembagian GPT (±476 GB): 1) EFI System Partition (ESP): 512 MB (FAT32); 2) Sistem Windows (C:): 180 GB (NTFS); 3) Data Bersama (D:): 175 GB (NTFS/exFAT); 4) Root Linux (/): 60 GB (ext4); 5) Home Linux (/home): 52 GB (ext4); 6) Swap Linux: 8 GB (atau gunakan swapfile).',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Jelaskan mengapa komputer ber-RAM 8 GB atau 16 GB akan merugi jika diinstal sistem operasi 32-bit (x86).',
            'Mengapa berkas ISO sistem operasi berukuran 5,8 GB gagal disalin ke flashdisk yang masih berformat FAT32?',
          ],
          praktikum: [
            'Buka Disk Management di Windows (atau perintah lsblk -f di Linux) pada PC lab, lalu catat skema partisi (GPT/MBR), ukuran, dan tipe file system setiap partisi.',
          ],
          eksperimen: [
            'Bandingkan kebutuhan spesifikasi minimum antara Windows 11, Linux Ubuntu Desktop LTS, dan Linux Debian berbasis CLI.',
          ],
        },
      },
      {
        kode_sub: 'B',
        judul_sub: 'Persiapan Media Bootable & Prosedur Instalasi Sistem Operasi',
        uraian_html:
          '<p>Sebelum melakukan instalasi, cadangkan (<em>backup</em>) seluruh data penting pengguna, unduh berkas <strong>image ISO resmi</strong> dari situs Microsoft atau repositori Linux, lalu periksa keaslian serta keutuhannya menggunakan <strong>checksum SHA-256</strong> agar file tidak korup saat diunduh. Selanjutnya buat <strong>USB bootable</strong> (flashdisk minimal 8 GB) memakai aplikasi seperti <strong>Rufus</strong> atau <strong>Ventoy</strong>.</p><p>Sesuaikan pengaturan <em>Partition scheme</em> di Rufus dengan mode firmware komputer tujuan: pilih <strong>GPT (UEFI non-CSM)</strong> untuk PC modern, atau <strong>MBR (BIOS/UEFI-CSM)</strong> untuk perangkat lama. Pada pembelajaran di laboratorium TJKT, uji coba instalasi sangat disarankan dilakukan di mesin virtual (<strong>VirtualBox</strong> atau <strong>VMware</strong>) terlebih dahulu agar disk utama PC lab tetap aman. Tahapan <strong>clean install</strong> meliputi: masuk Boot Menu/UEFI, memilih USB bootable, menentukan bahasa &amp; tata letak keyboard, mengatur partisi tujuan (<code>C:</code> pada Windows atau <code>/</code>, <code>swap</code>, <code>/home</code> pada Linux), menunggu proses penyalinan berkas hingga restart otomatis, mencabut flashdisk saat restart pertama, lalu menyelesaikan konfigurasi awal (<em>OOBE</em>: nama komputer, akun pengguna, kata sandi, dan zona waktu).</p>',
        info_tik:
          'Dengan Ventoy, teknisi cukup memformat flashdisk sekali lalu menyalin beberapa berkas ISO sekaligus (misalnya Windows 11, Ubuntu Desktop, Debian Server, dan Hirens BootCD) layaknya file biasa tanpa perlu flashing ulang setiap ganti sistem operasi. Di VirtualBox, gunakan fitur Snapshot sebelum praktik eksperimen agar sistem bisa dipulihkan dalam hitungan detik.',
        arti_kata: [
          {
            istilah: 'Image ISO',
            definisi: 'Berkas arsip tunggal berekstensi .iso yang berisi salinan identik seluruh struktur dan data media instalasi optik/OS.',
          },
          {
            istilah: 'Bootable USB',
            definisi: 'Flashdisk yang telah ditanami bootloader dan berkas sistem agar komputer dapat melakukan booting langsung darinya.',
          },
          {
            istilah: 'Clean Install',
            definisi: 'Metode instalasi sistem operasi secara bersih dengan memformat partisi sistem lama sehingga bebas dari berkas sampah atau galat terdahulu.',
          },
        ],
        contoh_soal: {
          soal: 'Saat menginstal Windows dalam mode UEFI pada SSD bekas pakai, muncul pesan galat: "Windows cannot be installed to this disk. The selected disk has an MBR partition table." Bagaimana cara mengatasinya dengan aman?',
          penyelesaian:
            '1) Pastikan seluruh data penting di SSD tersebut sudah dicadangkan karena konversi akan menghapus isi disk; 2) Tekan Shift + F10 untuk membuka Command Prompt installer; 3) Jalankan diskpart → list disk → select disk X (sesuai nomor SSD) → clean → convert gpt → exit; 4) Klik Refresh pada jendela partisi lalu lanjutkan instalasi.',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Apa tujuan memeriksa nilai checksum SHA-256 berkas ISO sebelum membuat media instalasi USB bootable?',
            'Bedakan metode instalasi Clean Install, Upgrade (in-place), dan Dual-Boot beserta kapan masing-masing tepat digunakan.',
          ],
          praktikum: [
            'Buat satu mesin virtual di VirtualBox (RAM minimal 2–4 GB, storage 30–40 GB) lalu lakukan clean install Linux Ubuntu/Debian atau Windows hingga masuk ke desktop.',
          ],
          eksperimen: [
            'Buat flashdisk multi-boot menggunakan Ventoy yang memuat minimal dua berkas ISO edukasi/Linux dan uji tampilannya pada Boot Menu PC lab.',
          ],
        },
      },
      {
        kode_sub: 'C',
        judul_sub: 'Instalasi Driver Perangkat Keras, Aplikasi Dasar & Pengujian Sistem',
        uraian_html:
          '<p><strong>Device Driver</strong> adalah perangkat lunak penerjemah yang memungkinkan sistem operasi mengenali dan mengendalikan fitur penuh perangkat keras. Pasang driver dari <strong>situs resmi produsen motherboard/laptop</strong> atau <strong>Windows Update</strong> mengikuti urutan prioritas agar stabil: <strong>1) Chipset</strong> → <strong>2) Storage/SATA/NVMe</strong> → <strong>3) GPU/Display</strong> → <strong>4) LAN/Wi-Fi</strong> → <strong>5) Audio</strong> → <strong>6) Periferal tambahan</strong> (printer, touchpad, Bluetooth). Hindari paket driver pihak ketiga tidak resmi yang berisiko menyisipkan <em>adware/malware</em>.</p><p>Setelah restart, periksa status seluruh perangkat di <strong>Device Manager</strong> (Windows) dan pastikan tidak ada tanda seru kuning, label <code>Unknown device</code>, atau GPU yang masih terbaca sebagai <em>Microsoft Basic Display Adapter</em>. Pada Linux, sebagian besar driver sudah tertanam langsung di kernel dan dapat diverifikasi via terminal dengan perintah <code>lspci</code>, <code>lsusb</code>, dan <code>uname -r</code>. Tahap penutup adalah memasang aplikasi dasar legal/esensial (office suite, peramban web, pembaca PDF, kompresor arsip, editor kode), memperbarui keamanan/antivirus, serta membuat <strong>System Restore Point</strong> sebagai titik pemulihan awal.</p>',
        info_tik:
          'Jika sebuah perangkat tampil sebagai "Unknown device" di Device Manager tanpa label merek, buka Properties → tab Details → pilih Hardware Ids, lalu cari kode Vendor dan Device (misalnya PCI\\VEN_10EC&DEV_8168 untuk LAN Realtek) guna mengunduh driver resmi yang paling akurat.',
        arti_kata: [
          {
            istilah: 'Device Driver',
            definisi: 'Perangkat lunak perantara yang menerjemahkan instruksi sistem operasi agar dapat dijalankan oleh perangkat keras tertentu.',
          },
          {
            istilah: 'Hardware ID',
            definisi: 'Kode identitas unik pabrikan (VEN) dan tipe perangkat (DEV) yang digunakan untuk melacak driver yang tepat.',
          },
          {
            istilah: 'System Restore Point',
            definisi: 'Rekaman kondisi konfigurasi sistem, registry, dan driver pada waktu tertentu untuk memulihkan Windows saat terjadi gangguan.',
          },
        ],
        contoh_soal: {
          soal: 'Setelah install ulang Windows 10 selesai, resolusi monitor terkunci di 800×600 sehingga tampak buram dan opsi koneksi Wi-Fi tidak muncul. Ketika dicek di Device Manager, Display adapters menampilkan "Microsoft Basic Display Adapter" dan ada "Network Controller" bertanda seru kuning. Apa analisis dan solusinya?',
          penyelesaian:
            'Keduanya menandakan driver GPU dan driver WLAN/Wi-Fi belum terpasang (hanya memakai driver generik bawaan). Solusinya: hubungkan sementara PC via kabel LAN atau USB tethering ponsel, pasang driver Chipset terlebih dahulu jika belum, lalu unduh dan instal driver resmi GPU (Intel/AMD/NVIDIA) serta driver Network Controller dari situs vendor laptop/motherboard (atau cek Hardware Ids), kemudian restart komputer.',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Mengapa driver Chipset sebaiknya diinstal lebih dahulu sebelum driver GPU, Audio, maupun periferal lainnya?',
            'Sebutkan dua risiko keamanan jika teknisi terbiasa memakai driver pack bajakan atau installer aplikasi dari situs tidak resmi.',
          ],
          praktikum: [
            'Buka Device Manager (Windows) atau terminal lspci (Linux) pada PC lab, verifikasi status Display, Network, dan Audio adapter, lalu catat versi driver yang terpasang.',
          ],
          eksperimen: [],
        },
      },
    ],
    rangkuman: [
      'Sistem operasi mengelola CPU, RAM, penyimpanan, dan periferal melalui kernel; pilih arsitektur 64-bit (x64) untuk komputer dengan RAM ≥ 4 GB agar seluruh memori termanfaatkan.',
      'Pemilihan skema partisi harus cocok dengan mode firmware (UEFI ↔ GPT dengan partisi ESP FAT32; Legacy BIOS ↔ MBR), sedangkan file system disesuaikan kebutuhan (NTFS untuk Windows, ext4 untuk Linux, exFAT untuk flashdisk lintas OS >4 GB).',
      'Selalu verifikasi berkas ISO resmi dengan checksum SHA-256 sebelum membuat USB bootable (Rufus/Ventoy) dan lakukan simulasi di VirtualBox/VMware bila masih tahap latihan.',
      'Instalasi driver resmi mengikuti urutan prioritas (Chipset → Storage → GPU → LAN/Wi-Fi → Audio → Periferal), diverifikasi lewat Device Manager/lspci, lalu diakhiri instalasi aplikasi dasar dan pembuatan System Restore Point.',
    ],
    ulangan_akhir: {
      pilihan_ganda: [
        {
          nomor: 1,
          pertanyaan: 'Bagian inti dari sistem operasi yang bertugas berkomunikasi langsung dengan CPU, mengatur alokasi RAM, proses, serta akses perangkat keras disebut ....',
          opsi: ['Browser', 'Compiler', 'Kernel', 'Wallpaper', 'Spreadsheet'],
          kunci: 'c',
          pembahasan: 'Kernel merupakan inti utama sistem operasi yang mengelola seluruh sumber daya perangkat keras dan penjadwalan proses.',
        },
        {
          nomor: 2,
          pertanyaan: 'Manakah kelompok sistem operasi berikut yang termasuk kategori open-source sehingga kode sumbernya terbuka dan legal digunakan di laboratorium sekolah?',
          opsi: [
            'Ubuntu, Debian, dan Fedora',
            'Windows 10, Windows 11, dan macOS',
            'iOS, macOS, dan Windows Server',
            'MS-DOS, Windows 7, dan Windows XP',
            'Windows 11 Pro, iPadOS, dan macOS Sequoia',
          ],
          kunci: 'a',
          pembahasan: 'Ubuntu, Debian, dan Fedora adalah distribusi Linux berlisensi open-source, sedangkan Windows dan macOS bersifat proprietary/closed-source.',
        },
        {
          nomor: 3,
          pertanyaan: 'Alasan teknis utama memilih sistem operasi berarsitektur 64-bit (x64) dibandingkan 32-bit (x86) pada komputer praktik ber-RAM 8 GB adalah ....',
          opsi: [
            'OS 64-bit tidak memerlukan driver perangkat keras sama sekali',
            'OS 64-bit hanya dapat berjalan pada mode Legacy BIOS/MBR',
            'OS 64-bit menghapus kebutuhan media penyimpanan SSD/HDD',
            'OS 32-bit terbatas mengalamatkan RAM maksimal sekitar 4 GB sehingga sisa memori tidak terpakai optimal',
            'OS 32-bit tidak dapat menjalankan peramban web maupun keyboard',
          ],
          kunci: 'd',
          pembahasan: 'Ruang alamat memori 32-bit terbatas pada 2³² byte (±4 GB), sedangkan 64-bit mampu memanfaatkan RAM jauh di atas 4 GB secara penuh.',
        },
        {
          nomor: 4,
          pertanyaan: 'Saat menyalin file ISO sistem operasi berukuran 5,4 GB ke sebuah flashdisk 32 GB yang masih kosong, muncul peringatan file terlalu besar untuk sistem berkas tujuan. Penyebab dan solusi yang paling tepat adalah ....',
          opsi: [
            'kapasitas 32 GB kurang dari 5,4 GB; ganti flashdisk 128 GB',
            'flashdisk masih berformat FAT32 (batas 4 GB per file); format ulang ke exFAT atau NTFS',
            'kabel monitor belum terpasang; ganti kabel HDMI',
            'flashdisk memakai file system ext4; kurangi RAM komputer',
            'baterai CMOS habis; lakukan Clear CMOS di motherboard',
          ],
          kunci: 'b',
          pembahasan: 'FAT32 memiliki batas ukuran maksimum satu berkas tunggal sebesar 4 GB. Memformat ke exFAT atau NTFS mengatasi batas tersebut.',
        },
        {
          nomor: 5,
          pertanyaan: 'File system standar yang paling umum digunakan pada instalasi sistem operasi Linux (Ubuntu/Debian) beserta simbol direktori induk (root)-nya adalah ....',
          opsi: [
            'FAT16 dan C:\\',
            'NTFS dan D:\\',
            'APFS dan #',
            'exFAT dan @',
            'ext4 dan /',
          ],
          kunci: 'e',
          pembahasan: 'Mayoritas distribusi Linux menggunakan file system ext4 secara default dengan puncak hierarki direktori disimbolkan garis miring (/).',
        },
        {
          nomor: 6,
          pertanyaan: 'Sebelum menuliskan berkas ISO sistem operasi ke flashdisk menggunakan Rufus, teknisi disarankan mencocokkan nilai hash SHA-256 berkas tersebut dengan tujuan ....',
          opsi: [
            'memperbesar kapasitas penyimpanan flashdisk secara otomatis',
            'memastikan berkas ISO asli dari vendor dan tidak korup saat proses pengunduhan',
            'mengaktifkan lisensi berbayar secara ilegal',
            'menghapus seluruh partisi harddisk utama komputer',
            'mengubah arsitektur prosesor dari ARM menjadi x64',
          ],
          kunci: 'b',
          pembahasan: 'Checksum SHA-256 memverifikasi integritas dan keaslian file ISO sehingga mencegah galat instalasi akibat berkas rusak atau dimodifikasi.',
        },
        {
          nomor: 7,
          pertanyaan: 'Saat membuat USB bootable Windows 11 untuk laptop modern yang mengaktifkan mode booting UEFI (non-CSM) di Rufus, pilihan skema partisi yang sesuai adalah ....',
          opsi: ['MBR dengan FAT12', 'CDFS tanpa partisi', 'GPT dengan target UEFI', 'Swap disk saja', 'Dynamic disk 16-bit'],
          kunci: 'c',
          pembahasan: 'Mode firmware UEFI berpasangan standar dengan skema partisi GPT (GUID Partition Table) yang dilengkapi EFI System Partition (FAT32).',
        },
        {
          nomor: 8,
          pertanyaan: 'Ketika menginstal Windows dalam mode UEFI pada disk bekas pakai yang sudah di-backup datanya, muncul error "The selected disk has an MBR partition table." Perintah diskpart yang tepat untuk mengonversi disk tersebut adalah ....',
          opsi: [
            'select disk X → clean → convert gpt',
            'format c: /q → shutdown /r',
            'ipconfig /release → ipconfig /renew',
            'ping 127.0.0.1 → tracert localhost',
            'mkdir gpt → cd gpt',
          ],
          kunci: 'a',
          pembahasan: 'Setelah memilih disk tujuan yang benar (dan memastikan data telah di-backup), perintah clean menghapus tabel partisi lama lalu convert gpt mengubahnya ke GPT.',
        },
        {
          nomor: 9,
          pertanyaan: 'Setelah sistem operasi Windows selesai diinstal bersih pada PC rakitan baru, jenis driver perangkat keras yang paling disarankan dipasang pada urutan pertama agar jalur komunikasi bus motherboard dikenali optimal adalah ....',
          opsi: [
            'driver printer jaringan',
            'driver webcam eksternal',
            'driver gamepad USB',
            'driver chipset motherboard',
            'driver tema kursor mouse',
          ],
          kunci: 'd',
          pembahasan: 'Driver chipset mengatur pengendali inti motherboard (PCIe, USB, SATA, manajemen daya) sehingga komponen lain dapat terdeteksi dengan benar.',
        },
        {
          nomor: 10,
          pertanyaan: 'Pada Windows Device Manager, seorang teknisi menemukan perangkat bernama "Unknown device" dengan ikon tanda seru kuning. Cara paling akurat untuk mencari driver resminya adalah ....',
          opsi: [
            'menghapus sistem operasi dan mengganti motherboard baru',
            'mematikan layar monitor selama 15 menit',
            'mengganti nama perangkat secara manual menjadi "Wi-Fi OK"',
            'menginstal aplikasi pembersih acak dari iklan pop-up',
            'membuka Properties → Details → Hardware Ids untuk mengecek kode VEN dan DEV',
          ],
          kunci: 'e',
          pembahasan: 'Kode Vendor (VEN) dan Device (DEV) pada tab Hardware Ids secara presisi mengidentifikasi pabrikan dan seri chipset perangkat keras tersebut.',
        },
      ],
      esai: [
        {
          nomor: 1,
          pertanyaan: 'Jelaskan tiga fungsi utama sistem operasi pada komputer serta jelaskan peran kernel di dalamnya!',
          kunci_jawaban:
            'Tiga fungsi utama OS meliputi: (1) Manajemen proses & CPU (menjadwalkan eksekusi program/multitasking); (2) Manajemen memori RAM (mengalokasikan dan membebaskan ruang memori tiap aplikasi); (3) Manajemen file & perangkat I/O (mengatur baca/tulis penyimpanan serta komunikasi periferal). Kernel berperan sebagai inti OS yang langsung mengakses perangkat keras secara aman untuk menjalankan ketiga fungsi tersebut.',
          rubrik_penilaian:
            'Skor 4: Menyebut 3 fungsi OS + peran kernel secara jelas & akurat; Skor 3: 3 fungsi tepat namun peran kernel singkat; Skor 2: Hanya 2 fungsi; Skor 1: Kurang relevan.',
        },
        {
          nomor: 2,
          pertanyaan: 'Bandingkan karakteristik dan kegunaan tepat dari file system NTFS, FAT32, exFAT, dan ext4!',
          kunci_jawaban:
            'NTFS adalah standar Windows modern yang mendukung file >4 GB, journaling, dan hak akses keamanan. FAT32 kompatibel luas di hampir semua perangkat & wajib untuk partisi EFI (ESP), tetapi batas file tunggalnya 4 GB. exFAT dirancang untuk flashdisk/SD card lintas OS (Windows/macOS) tanpa batas file 4 GB. ext4 adalah file system journaling standar pada sistem operasi Linux.',
          rubrik_penilaian:
            'Skor 4: Keempat file system dijelaskan akurat beserta contoh penggunaannya; Skor 3: 3 benar; Skor 2: 2 benar; Skor 1: Hanya 1/kurang tepat.',
        },
        {
          nomor: 3,
          pertanyaan: 'Jelaskan perbedaan antara metode instalasi Clean Install, Upgrade, dan Dual-Boot, serta alasan mengapa praktik instalasi kelas X TJKT disarankan diawali di mesin virtual (VirtualBox/VMware)!',
          kunci_jawaban:
            'Clean Install memformat partisi sistem lama untuk instalasi baru yang bersih. Upgrade memperbarui versi OS tanpa menghapus data dan aplikasi lama. Dual-Boot memasang dua sistem operasi berbeda pada partisi terpisah dalam satu disk. Praktik awal di VirtualBox/VMware aman karena memakai harddisk virtual sehingga tidak berisiko menghapus data/OS asli PC lab dan menyediakan fitur Snapshot untuk pemulihan cepat.',
          rubrik_penilaian:
            'Skor 4: Ketiga metode + alasan mesin virtual dijelaskan lengkap; Skor 3: 3 metode benar tanpa manfaat VM; Skor 2: Hanya 2 metode; Skor 1: Tidak tepat.',
        },
        {
          nomor: 4,
          pertanyaan: 'Mengapa setelah instalasi ulang sistem operasi kita dianjurkan mengunduh driver dari situs resmi vendor mengikuti urutan prioritas (dimulai dari Chipset) daripada memakai paket driver tidak resmi?',
          kunci_jawaban:
            'Driver Chipset mengenalkan pengendali utama bus motherboard (PCIe, SATA, USB, power management) sehingga driver GPU, LAN/Wi-Fi, dan Audio selanjutnya bekerja stabil. Mengunduh dari situs resmi vendor menjamin kecocokan versi, dukungan keamanan digital signature, serta menghindari risiko adware, bloatware, atau malware yang sering disisipkan pada driver pack tidak resmi.',
          rubrik_penilaian:
            'Skor 4: Menjelaskan alasan urutan Chipset dan aspek keamanan sumber resmi; Skor 3: Salah satu aspek sangat kuat; Skor 2: Jawaban terlalu umum; Skor 1: Kurang sesuai.',
        },
        {
          nomor: 5,
          pertanyaan: 'Sebuah laptop lab selesai diinstal ulang Windows, tetapi resolusi layar membesar/tidak tajam, suara speaker tidak keluar, dan Wi-Fi belum terdeteksi. Susun langkah pemeriksaan dan perbaikan sistematis yang harus Anda lakukan!',
          kunci_jawaban:
            '1) Buka Device Manager dan cek kategori Display adapters (apakah masih Microsoft Basic Display Adapter), Sound/Audio, dan Network/Other devices (ikon tanda seru kuning); 2) Sambungkan internet sementara melalui kabel LAN atau USB tethering; 3) Catat model laptop atau Hardware Ids (VEN/DEV) perangkat bermasalah; 4) Instal driver Chipset, lalu GPU, Wi-Fi/WLAN, dan Audio dari situs resmi vendor atau jalankan Windows Update; 5) Restart laptop dan uji ketajaman resolusi, pemutaran suara, serta koneksi Wi-Fi; 6) Buat System Restore Point.',
          rubrik_penilaian:
            'Skor 4: Alur diagnosa Device Manager, solusi internet sementara, instalasi driver resmi, uji ulang & restore point runtut; Skor 3: Langkah utama benar tanpa uji/restore point; Skor 2: Langkah tidak runtut; Skor 1: Tidak tepat.',
        },
      ],
      praktik:
        '1. Pembuatan Media Bootable & Clean Install OS di Mesin Virtual: Verifikasi checksum SHA-256 berkas ISO resmi, dokumentasikan pengaturan Rufus/Ventoy (skema GPT untuk UEFI), lalu lakukan clean install sistem operasi (Ubuntu Desktop/Debian atau Windows) di VirtualBox lengkap dengan tangkapan layar pembagian partisi.\n2. Audit Driver, Aplikasi Dasar & System Restore Point: Periksa seluruh status driver di Device Manager (Windows) atau lspci/lsusb (Linux), catat versi driver utama (Chipset, GPU, LAN/Wi-Fi, Audio), verifikasi 1 kode Hardware ID, pasang minimal 3 aplikasi dasar legal, dan dokumentasikan pembuatan System Restore Point / Snapshot VM.',
      praktik_detail: [
        {
          nomor: 1,
          judul: 'Pembuatan Media Bootable & Clean Install OS di Mesin Virtual',
          instruksi:
            'Verifikasi checksum SHA-256 berkas ISO resmi, dokumentasikan pengaturan Rufus/Ventoy (skema GPT untuk UEFI), lalu lakukan clean install sistem operasi (Ubuntu Desktop/Debian atau Windows) di VirtualBox lengkap dengan tangkapan layar pembagian partisi.',
          panduan_kerja:
            '1) Cek hash SHA-256 ISO (certutil -hashfile / sha256sum); 2) Siapkan konfigurasi VM di VirtualBox (aktifkan EFI/UEFI, RAM 2–4 GB, VDI 30–40 GB); 3) Mount berkas ISO dan jalankan boot installer; 4) Atur partisi sesuai skema (NTFS atau ext4 /, swap, /home); 5) Selesaikan OOBE/akun & zona waktu; 6) Buat laporan berisikan tangkapan layar tiap tahap.',
          rubrik_penilaian:
            'Verifikasi ISO & Persiapan VM/Bootable (20%), Ketepatan Pembagian Partisi & File System (30%), Keberhasilan Booting ke Desktop (30%), Kerapian Dokumentasi Langkah Kerja (20%).',
        },
        {
          nomor: 2,
          judul: 'Audit Driver, Aplikasi Dasar & System Restore Point',
          instruksi:
            'Periksa seluruh status driver di Device Manager (Windows) atau lspci/lsusb (Linux), catat versi driver utama (Chipset, GPU, LAN/Wi-Fi, Audio), verifikasi 1 kode Hardware ID, pasang minimal 3 aplikasi dasar legal, dan dokumentasikan pembuatan System Restore Point / Snapshot VM.',
          panduan_kerja:
            '1) Buka Device Manager / jalankan perintah lspci; 2) Inventarisasi status & versi driver GPU, Network, dan Audio dalam tabel; 3) Temukan & catat 1 contoh kode Hardware ID (VEN/DEV); 4) Pastikan tidak ada ikon tanda seru kuning; 5) Pasang 3 aplikasi dasar esensial (browser, office/reader, editor kode); 6) Uji layar, suara, jaringan, lalu buat System Restore Point atau Snapshot VM.',
          rubrik_penilaian:
            'Kelengkapan Tabel Audit Driver & Hardware ID (30%), Ketepatan Urutan & Legalitas Aplikasi/Driver (25%), Uji Fungsional Display/Audio/Jaringan (25%), Pembuatan Restore Point/Snapshot & Laporan (20%).',
        },
      ],
    },
    visual_assets: [
      {
        id: 'vis-os-hero',
        placement: 'hero',
        target_sub_kode: 'hero',
        type: 'SVG',
        judul: 'Alur 4 Tahap Instalasi Sistem Operasi, Driver & Aplikasi',
        caption: 'Ringkasan tahapan persiapan ISO/bootable USB, partisi & clean install, instalasi driver resmi, hingga verifikasi akhir.',
        svg_code: SVG_OS_HERO,
        token_cost: 0,
        consistency_note: 'Selaras dengan urutan Sub-bab A, B, dan C Bab 3 Dasar-Dasar TJKT.',
      },
      {
        id: 'vis-os-fs-table',
        placement: 'inline',
        target_sub_kode: 'A',
        type: 'MOCKUP_HTML',
        judul: 'Perbandingan File System Utama (NTFS, FAT32, exFAT, ext4)',
        caption: 'Acuan cepat memilih sistem berkas saat mempartisi SSD/HDD maupun memformat flashdisk instalasi.',
        mockup_html:
          '<table style="width:100%;border-collapse:collapse;font-size:12.5px;line-height:1.55;color:#0f172a;background:#ffffff;border:1px solid #cbd5e1;"><thead><tr style="background:#0f172a;color:#f8fafc;"><th style="padding:8px 10px;border:1px solid #334155;text-align:left;">File System</th><th style="padding:8px 10px;border:1px solid #334155;text-align:left;">Batas 1 File</th><th style="padding:8px 10px;border:1px solid #334155;text-align:left;">OS Utama</th><th style="padding:8px 10px;border:1px solid #334155;text-align:left;">Kegunaan Ideal</th></tr></thead><tbody><tr><td style="padding:8px 10px;border:1px solid #cbd5e1;"><strong>NTFS</strong></td><td style="padding:8px 10px;border:1px solid #cbd5e1;">Sangat besar (&gt;16 TB)</td><td style="padding:8px 10px;border:1px solid #cbd5e1;">Windows</td><td style="padding:8px 10px;border:1px solid #cbd5e1;">Partisi sistem <code>C:</code>, data internal, izin akses &amp; journaling.</td></tr><tr style="background:#f8fafc;"><td style="padding:8px 10px;border:1px solid #cbd5e1;"><strong>FAT32</strong></td><td style="padding:8px 10px;border:1px solid #cbd5e1;"><strong>Maks. 4 GB</strong></td><td style="padding:8px 10px;border:1px solid #cbd5e1;">Semua OS</td><td style="padding:8px 10px;border:1px solid #cbd5e1;">Partisi EFI System (ESP) UEFI &amp; flashdisk file kecil.</td></tr><tr><td style="padding:8px 10px;border:1px solid #cbd5e1;"><strong>exFAT</strong></td><td style="padding:8px 10px;border:1px solid #cbd5e1;">Sangat besar (&gt;16 EB)</td><td style="padding:8px 10px;border:1px solid #cbd5e1;">Windows / macOS / Linux</td><td style="padding:8px 10px;border:1px solid #cbd5e1;">Flashdisk/SSD eksternal lintas OS untuk file ISO/video &gt;4 GB.</td></tr><tr style="background:#f8fafc;"><td style="padding:8px 10px;border:1px solid #cbd5e1;"><strong>ext4</strong></td><td style="padding:8px 10px;border:1px solid #cbd5e1;">Hingga 16 TB</td><td style="padding:8px 10px;border:1px solid #cbd5e1;">Linux</td><td style="padding:8px 10px;border:1px solid #cbd5e1;">Partisi root <code>/</code> dan <code>/home</code> Ubuntu, Debian, &amp; server.</td></tr></tbody></table>',
        token_cost: 0,
        consistency_note: 'Mendukung materi Sub-bab A mengenai pemilihan file system dan batas FAT32 4 GB.',
      },
      {
        id: 'vis-os-driver-order',
        placement: 'inline',
        target_sub_kode: 'C',
        type: 'MOCKUP_HTML',
        judul: 'Urutan Prioritas Instalasi Driver & Checklist Pasca-Install',
        caption: 'Standar pemasangan driver resmi dari vendor agar sistem stabil tanpa konflik perangkat keras.',
        mockup_html:
          '<div style="padding:12px 14px;border:1px solid #bae6fd;border-radius:8px;background:#f0f9ff;color:#0c4a6e;font-size:13px;line-height:1.6;"><div style="font-weight:800;margin-bottom:6px;">Urutan Pemasangan Driver Resmi</div><ol style="margin:0 0 8px 0;padding-left:20px;"><li><strong>Chipset Motherboard</strong> — mengenali pengendali bus PCIe, USB, dan manajemen daya.</li><li><strong>Storage / AHCI / NVMe</strong> — mengoptimalkan stabilitas baca-tulis SSD/HDD.</li><li><strong>GPU / Display Adapter</strong> — mengaktifkan resolusi native dan akselerasi grafis.</li><li><strong>LAN / Wi-Fi / Bluetooth</strong> — mengaktifkan konektivitas jaringan lokal &amp; internet.</li><li><strong>Audio &amp; Touchpad / Printer</strong> — melengkapi fungsi multimedia serta periferal kerja.</li><li><strong>Verifikasi &amp; Pemulihan</strong> — pastikan nol tanda seru kuning di <em>Device Manager</em>, pasang aplikasi dasar legal, lalu buat <strong>System Restore Point</strong>.</li></ol></div>',
        token_cost: 0,
        consistency_note: 'Mendukung uraian dan contoh soal troubleshooting driver pada Sub-bab C.',
      },
    ],
    catatan_audit_ai: [],
  },
  {
    id: 'bab-4-jaringan-dasar-lan-x-tjkt',
    blogger_post_id: '',
    blogger_url: '',
    status: 'draft',
    updated_at: '2026-12-11T06:42:00.000Z',
    meta: {
      nomor_bab: 'Bab 4',
      judul_bab: 'Jaringan Dasar, Media Transmisi & Pengkabelan LAN',
      mapel: 'Dasar-Dasar TJKT (Kelas X)',
      kd_pengetahuan:
        'Memahami klasifikasi dan topologi jaringan komputer, fungsi perangkat aktif LAN, karakteristik media transmisi kabel/nirkabel, serta standar pengkabelan TIA/EIA-568A dan 568B.',
      kd_keterampilan:
        'Memilih media transmisi sesuai kebutuhan jarak dan lingkungan, melakukan crimping kabel UTP RJ-45 tipe Straight-Through maupun Crossover secara rapi, serta menguji koneksi memakai LAN Cable Tester.',
      labels: ['X DDPK TJKT', 'Jaringan Dasar', 'Pengkabelan LAN', 'Kurikulum Merdeka'],
      seo_description:
        'Panduan Bab 4 Dasar-Dasar TJKT Kelas X: jenis & topologi jaringan, media UTP/fiber/nirkabel, crimping RJ-45 T568A/T568B, pengujian LAN tester, & soal.',
    },
    pendahuluan: {
      teks_pengantar:
        'Setelah komputer siap dioperasikan lengkap dengan sistem operasi dan driver jaringan pada Bab 3, langkah berikutnya adalah menghubungkan antarperangkat agar dapat berbagi data, printer, server, dan akses internet. Pada Bab 4 ini, siswa kelas X TJKT mempelajari konsep dasar jaringan komputer, pemilihan media transmisi, teknik crimping konektor RJ-45 standar industri, hingga pengujian kabel menggunakan LAN Cable Tester.',
      pertanyaan_pemantik:
        'Mengapa dua gedung sekolah yang berjarak 180 meter tidak disarankan dihubungkan langsung dengan satu tarikan kabel UTP Cat6, melainkan menggunakan kabel fiber optik?',
    },
    sub_bab: [
      {
        kode_sub: 'A',
        judul_sub: 'Jenis, Topologi & Perangkat Dasar Jaringan Komputer',
        uraian_html:
          '<p>Berdasarkan cakupan geografisnya, jaringan komputer diklasifikasikan menjadi <strong>PAN</strong> (Personal Area Network, mis. Bluetooth/hotspot pribadi jarak &lt;10 m), <strong>LAN</strong> (Local Area Network, satu ruangan/lab/gedung sekolah), <strong>MAN</strong> (Metropolitan Area Network, antargedung dalam satu kota), dan <strong>WAN</strong> (Wide Area Network, lintas kota/negara hingga internet).</p><p>Pola keterhubungan node disebut <strong>topologi jaringan</strong>: <strong>Bus</strong> (satu kabel tulang punggung; jika putus seluruh jaringan mati), <strong>Ring</strong> (melingkar estafet token), <strong>Star</strong> (terpusat pada Switch; mudah troubleshooting dan gangguan 1 kabel klien tidak melumpuhkan PC lain), <strong>Tree</strong> (gabungan beberapa Star secara hierarkis antarruang), dan <strong>Mesh</strong> (saling terhubung langsung antar-node untuk redundansi tinggi). Perangkat aktif utamanya meliputi <strong>NIC/LAN Card</strong>, <strong>Switch Layer 2</strong> (meneruskan frame berdasarkan alamat MAC), <strong>Access Point</strong> (memancarkan sinyal Wi-Fi ke LAN), <strong>Modem/ONT</strong> (mengubah sinyal ISP/optik menjadi Ethernet), dan <strong>Router</strong> (menghubungkan serta merutekan paket antarjaringan berbeda berdasarkan alamat IP).</p>',
        info_tik:
          'Berbeda dengan Hub lawas yang meneruskan sinyal ke semua port secara broadcast (half-duplex, rawan tabrakan data/collision), Switch modern memisahkan collision domain di tiap port dan mendukung komunikasi full-duplex sehingga menjadi standar wajib topologi Star di laboratorium SMK.',
        arti_kata: [
          {
            istilah: 'Topologi Jaringan',
            definisi: 'Pola susunan fisik kabel maupun alur logis pengiriman data yang menghubungkan perangkat dalam jaringan.',
          },
          {
            istilah: 'Switch',
            definisi: 'Perangkat penghubung pusat pada jaringan LAN (Layer 2) yang mengirim frame tepat ke port tujuan berdasarkan tabel MAC address.',
          },
          {
            istilah: 'Router',
            definisi: 'Perangkat Layer 3 yang menghubungkan dua atau lebih jaringan berbeda (misalnya LAN sekolah ke WAN internet) menggunakan tabel routing IP.',
          },
        ],
        contoh_soal: {
          soal: 'Sebuah rancangan ruang server memiliki 6 router inti. Bandingkan jumlah kabel tautan yang dibutuhkan jika dihubungkan memakai topologi Full Mesh versus topologi Star (dengan 1 switch pusat)!',
          penyelesaian:
            'Topologi Full Mesh menggunakan rumus n(n − 1) / 2 = 6 × (6 − 1) / 2 = 30 / 2 = 15 kabel (sangat tahan gangguan/redundan, tetapi biaya tinggi). Topologi Star hanya membutuhkan n = 6 kabel dari masing-masing router ke switch pusat (hemat kabel, tetapi switch menjadi titik pusat yang wajib dijaga).',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Bedakan cakupan wilayah dan contoh penerapan PAN, LAN, MAN, serta WAN dalam kehidupan sekolah.',
            'Mengapa topologi Star dengan Switch lebih mudah dirawat dibandingkan topologi Bus di laboratorium berkapasitas 32 komputer?',
          ],
          praktikum: [
            'Amati perangkat aktif di rak jaringan laboratorium TJKT sekolah Anda (ONT/Modem, Router, Switch, Access Point), lalu gambarkan sketsa topologi fisiknya.',
          ],
          eksperimen: [
            'Bandingkan perilaku pengiriman paket antara Hub dan Switch pada 4 PC menggunakan simulator Cisco Packet Tracer.',
          ],
        },
      },
      {
        kode_sub: 'B',
        judul_sub: 'Media Transmisi Kabel (UTP/STP, Fiber Optik) & Nirkabel',
        uraian_html:
          '<p>Media transmisi terbagi menjadi <strong>terpandu (guided/kabel)</strong> dan <strong>tidak terpandu (unguided/nirkabel)</strong>. Pada jaringan LAN dalam ruangan, media paling populer adalah <strong>Twisted Pair</strong> yang memiliki 4 pasang (8 urat) kabel tembaga terpilin untuk meredam gangguan elektromagnetik: <strong>UTP</strong> (<em>Unshielded Twisted Pair</em>, ekonomis &amp; lentur) dan <strong>STP/FTP</strong> (dilengkapi lapisan foil/pelindung tambahan untuk area ber-<strong>EMI</strong> tinggi seperti dekat mesin industri atau jalur listrik besar). Batas panjang maksimum standar Ethernet untuk satu tarikan kabel UTP/STP adalah <strong>100 meter</strong> (90 m kabel permanen + 10 m <em>patch cord</em>).</p><p>Untuk jarak di atas 100 meter, jalur <em>backbone</em> antargedung, atau kebutuhan bandwidth sangat besar tanpa terpengaruh petir/EMI, digunakan <strong>Fiber Optik</strong> yang menghantarkan pulsa cahaya melalui inti kaca/plastik. Dua jenis utamanya adalah <strong>Multi-Mode Fiber (MMF)</strong> (inti 50/62,5 µm, jaket oranye/aqua, sumber LED/VCSEL, jarak ratusan meter) dan <strong>Single-Mode Fiber (SMF)</strong> (inti 9 µm, jaket kuning, sumber laser, jarak beberapa hingga puluhan kilometer). Sementara itu, media <strong>nirkabel Wi-Fi (IEEE 802.11)</strong> memanfaatkan gelombang radio utama pada pita <strong>2,4 GHz</strong> (jangkauan luas &amp; tembus dinding baik, tetapi kecepatan lebih rendah dan padat interferensi) serta <strong>5 GHz</strong> (kecepatan tinggi &amp; kanal lebih lega, tetapi jangkauan lebih pendek).</p>',
        info_tik:
          'Kategori kabel UTP menentukan bandwidth maksimalnya: Cat5e mendukung hingga 1 Gbps (100 MHz), Cat6 mendukung 1 Gbps hingga 100 m serta 10 Gbps hingga ~55 m (250 MHz), sedangkan Cat6a mendukung penuh 10 Gbps hingga 100 m (500 MHz).',
        arti_kata: [
          {
            istilah: 'UTP',
            definisi: 'Unshielded Twisted Pair, kabel jaringan berisi 4 pasang kawat tembaga terpilin tanpa selubung logam pelindung luar.',
          },
          {
            istilah: 'EMI',
            definisi: 'Electromagnetic Interference, gangguan sinyal listrik dari sumber eksternal (kabel tegangan tinggi, motor listrik, lampu neon) yang dapat menurunkan kualitas transmisi kabel tembaga.',
          },
          {
            istilah: 'Fiber Optik',
            definisi: 'Media transmisi berkecepatan tinggi yang mengirimkan data dalam bentuk sinyal cahaya melalui serat kaca halus sehingga kebal terhadap interferensi elektromagnetik.',
          },
        ],
        contoh_soal: {
          soal: 'Sekolah akan menghubungkan Switch di Gedung Lab TJKT ke Switch di Gedung Perpustakaan yang berjarak 180 meter melintasi area luar ruangan terbuka. Media transmisi apa yang paling tepat dipilih dan jelaskan dua alasannya!',
          penyelesaian:
            'Media yang paling tepat adalah kabel Fiber Optik (SMF outdoor, atau MMF OM3/OM4 jika tersedia transceiver sesuai). Alasannya: (1) Jarak 180 meter melebihi batas standar kabel UTP tembaga (100 meter) sehingga sinyal UTP akan mengalami pelemahan/redaman berat; (2) Fiber optik menghantarkan cahaya sehingga kebal terhadap interferensi EMI maupun induksi lonjakan listrik/petir di area outdoor.',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Sebutkan perbedaan fisik dan teknis utama antara kabel fiber optik Single-Mode (SMF) dan Multi-Mode (MMF).',
            'Kapan seorang teknisi sebaiknya memilih pita Wi-Fi 5 GHz dibandingkan 2,4 GHz saat memasang Access Point di ruang kelas?',
          ],
          praktikum: [
            'Periksa tulisan cetak pada jaket luar (jacket marking) beberapa potongan kabel di lab (mis. UTP CAT6 23AWG, SMF 9/125 µm) dan catat spesifikasinya.',
          ],
          eksperimen: [
            'Uji perbandingan kekuatan sinyal (RSSI/dBm) dan kecepatan unduh Wi-Fi 2,4 GHz versus 5 GHz pada jarak 2 meter (tanpa halangan) dan 12 meter (terhalang 1 dinding).',
          ],
        },
      },
      {
        kode_sub: 'C',
        judul_sub: 'Standar Pengkabelan RJ-45 (T568A/T568B), Crimping & LAN Tester',
        uraian_html:
          '<p>Pemasangan konektor <strong>RJ-45 (8P8C)</strong> pada kabel UTP wajib mengikuti standar warna internasional <strong>TIA/EIA-568A</strong> atau <strong>TIA/EIA-568B</strong> (yang paling umum dipakai di Indonesia adalah T568B). Susunan dua ujung kabel menentukan jenis kabel patch cord: <strong>Straight-Through</strong> memakai standar sama di kedua ujung (<code>T568B–T568B</code> atau <code>T568A–T568A</code>) untuk menghubungkan perangkat berbeda (PC–Switch, Switch–Router, Access Point–Switch). <strong>Crossover</strong> memakai standar berbeda (<code>T568A–T568B</code>, menukar jalur kirim/terima pin <strong>1↔3</strong> dan <strong>2↔6</strong> pada 100BASE-TX) untuk perangkat sejenis lawas (PC–PC, Switch–Switch); meski perangkat Gigabit modern sudah mendukung fitur deteksi otomatis <strong>Auto-MDI/MDIX</strong>, penguasaan kedua standar tetap wajib bagi siswa TJKT.</p><p>Langkah <strong>crimping profesional</strong> menggunakan tang crimping, <em>cable stripper</em>, dan konektor RJ-45: (1) Kupas jaket luar UTP sekitar 2 cm tanpa melukai isolasi kawat inti; (2) Buka pilinan, urutkan 8 warna presisi dari kiri ke kanan (pin 1 di kiri saat klip pengunci RJ-45 menghadap ke bawah); (3) Ratakan dan potong ujung kawat menyisakan ±1,2–1,3 cm agar jaket luar kabel ikut masuk dan terjepit pengunci (<em>strain relief</em>) RJ-45; (4) Dorong hingga seluruh 8 ujung tembaga menyentuh dinding depan konektor, lalu jepit mantap dengan tang crimping. Uji kedua ujung memakai <strong>LAN Cable Tester</strong>: kabel Straight normal menyalakan LED <strong>1–2–3–4–5–6–7–8 secara berurutan</strong> pada unit Master dan Remote. LED yang mati menandakan <strong>Open</strong> (putus/belum mentok), dua LED menyala bersamaan menandakan <strong>Short</strong> (hubung singkat), dan urutan melompat menandakan <strong>Miswired/Crossed</strong> (posisi warna tertukar).</p>',
        info_tik:
          'Menurut standar ANSI/TIA-568, panjang pilinan kawat yang dibuka (untwisted length) di dalam konektor RJ-45 sebaiknya tidak melebihi 13 mm (0,5 inci). Membuka pilinan terlalu panjang memperbesar gangguan crosstalk (sinyal saling bocor antar-pasangan kawat) sehingga koneksi bisa turun dari 1 Gbps ke 100 Mbps.',
        arti_kata: [
          {
            istilah: 'Straight-Through',
            definisi: 'Susunan kabel UTP dengan standar urutan warna identik pada kedua ujung konektor RJ-45 (umumnya T568B–T568B).',
          },
          {
            istilah: 'Crossover',
            definisi: 'Susunan kabel UTP dengan standar T568A di satu ujung dan T568B di ujung lainnya (menukar pin 1↔3 dan 2↔6).',
          },
          {
            istilah: 'Crosstalk',
            definisi: 'Kebocoran atau interferensi sinyal elektromagnetik dari satu pasang kawat terpilin ke pasangan kawat di sebelahnya.',
          },
        ],
        contoh_soal: {
          soal: 'Saat menguji kabel UTP Straight-Through (T568B–T568B) yang baru selesai di-crimping memakai LAN Cable Tester, lampu LED pada unit Remote menyala: 1, 2, 3, (4 mati), (5 mati), 6, 7, 8. Apa nama gangguan tersebut, penyebab terseringnya, dan bagaimana memperbaikinya?',
          penyelesaian:
            'Gangguan tersebut adalah Open Circuit (jalur putus) pada pasangan pin 4 (Biru) dan pin 5 (Putih-Biru). Penyebab tersering: potongan ujung kawat kurang rata sehingga urat 4 & 5 tidak menyentuh pin kuningan depan RJ-45, atau tekanan tang crimping kurang kuat/urat terpotong saat mengupas jaket. Perbaikan: periksa ujung konektor secara visual; potong konektor RJ-45 yang gagal, rapikan urutan ulang T568B dengan potongan rata ±1,2 cm, crimp konektor RJ-45 baru, lalu uji kembali hingga LED 1–8 menyala lengkap.',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Tuliskan urutan warna pin 1 sampai 8 untuk standar TIA/EIA-568B dengan posisi klip pengait RJ-45 menghadap ke bawah.',
            'Mengapa jaket luar kabel UTP wajib ikut masuk dan terjepit di dalam bagian pangkal konektor RJ-45?',
          ],
          praktikum: [
            'Buatlah masing-masing 1 kabel patch cord UTP sepanjang 1 meter tipe Straight-Through (T568B–T568B) dan Crossover (T568A–T568B), lalu uji memakai LAN Cable Tester dan PC–Switch.',
          ],
          eksperimen: [],
        },
      },
    ],
    rangkuman: [
      'Jaringan komputer terbagi menurut cakupan wilayah (PAN, LAN, MAN, WAN), dengan topologi Star berbasis Switch Layer 2 sebagai standar lab karena isolasi collision domain dan kemudahan troubleshooting.',
      'Kabel UTP/STP tembaga memiliki batas panjang standar Ethernet 100 meter; untuk jarak antargedung >100 m atau area rawan EMI/petir digunakan Fiber Optik (MMF/SMF).',
      'Standar urutan warna T568B (pin 1–8: Putih-Oranye, Oranye, Putih-Hijau, Biru, Putih-Biru, Hijau, Putih-Cokelat, Cokelat) dipakai di kedua ujung untuk kabel Straight-Through, sedangkan kombinasi T568A–T568B membentuk kabel Crossover (pin 1↔3 dan 2↔6).',
      'Kualitas crimping wajib memastikan jaket luar terjepit pengunci RJ-45, untwisted length ≤ 13 mm, dan seluruh LED 1–8 lolos pengujian LAN Cable Tester tanpa Open, Short, maupun Miswired.',
    ],
    ulangan_akhir: {
      pilihan_ganda: [
        {
          nomor: 1,
          pertanyaan: 'Jaringan komputer yang menghubungkan 32 PC siswa, 1 server lokal, 1 printer, dan 2 Access Point di dalam satu gedung laboratorium SMK termasuk klasifikasi ....',
          opsi: ['PAN', 'LAN', 'MAN', 'WAN', 'CAN Satelit'],
          kunci: 'b',
          pembahasan: 'LAN (Local Area Network) mencakup area lokal terbatas seperti satu ruangan, laboratorium, kantor, atau gedung sekolah.',
        },
        {
          nomor: 2,
          pertanyaan: 'Keunggulan utama penerapan topologi Star berbasis Switch dibandingkan topologi Bus di laboratorium komputer adalah ....',
          opsi: [
            'tidak memerlukan konektor RJ-45 maupun perangkat pusat',
            'seluruh komputer berbagi satu jalur half-duplex yang sama',
            'jika satu kabel PC klien terputus, komputer lain tetap terhubung dan gangguan mudah dilacak',
            'total panjang kabel yang dibutuhkan selalu lebih sedikit dari topologi Bus',
            'dapat menjangkau jarak 20 kilometer hanya memakai kabel UTP Cat5e',
          ],
          kunci: 'c',
          pembahasan: 'Pada topologi Star, setiap PC terhubung ke port Switch masing-masing sehingga kerusakan satu kabel klien tidak melumpuhkan seluruh jaringan.',
        },
        {
          nomor: 3,
          pertanyaan: 'Jika 5 buah router inti dihubungkan satu sama lain secara langsung membentuk topologi Full Mesh, jumlah kabel tautan yang dibutuhkan adalah ....',
          opsi: ['4 kabel', '5 kabel', '8 kabel', '10 kabel', '20 kabel'],
          kunci: 'd',
          pembahasan: 'Menggunakan rumus tautan Full Mesh n(n − 1) / 2 = 5 × 4 / 2 = 10 kabel.',
        },
        {
          nomor: 4,
          pertanyaan: 'Perangkat aktif jaringan yang bekerja pada Layer 3 untuk menghubungkan dan merutekan paket data antarjaringan berbeda (misalnya LAN sekolah menuju internet WAN) berdasarkan alamat IP adalah ....',
          opsi: ['Router', 'Repeater', 'Tang Crimping', 'LAN Cable Tester', 'Patch Panel Pasif'],
          kunci: 'a',
          pembahasan: 'Router bertugas meneruskan paket antar-segmen jaringan berbeda menggunakan informasi alamat IP dan tabel routing.',
        },
        {
          nomor: 5,
          pertanyaan: 'Berdasarkan standar Ethernet IEEE 802.3 / ANSI-TIA-568, batas panjang maksimum satu tarikan kabel UTP (Cat5e/Cat6) dari perangkat aktif ke perangkat aktif lainnya adalah ....',
          opsi: ['15 meter', '25 meter', '50 meter', '75 meter', '100 meter'],
          kunci: 'e',
          pembahasan: 'Panjang maksimum saluran kabel UTP Ethernet adalah 100 meter (terdiri dari 90 m permanent link dan 10 m patch cord).',
        },
        {
          nomor: 6,
          pertanyaan: 'Karakteristik kabel Fiber Optik Single-Mode (SMF) yang tepat untuk jalur backbone jarak jauh antargedung/antarkota adalah ....',
          opsi: [
            'berinti tembaga pejal 24 AWG dengan jaket abu-abu',
            'berinti plastik 62,5 µm, jaket oranye, dan rentan interferensi EMI',
            'berinti kaca sangat kecil (±9 µm), jaket umumnya kuning, sumber laser, dan mampu menjangkau puluhan kilometer',
            'hanya mampu menghantarkan kecepatan maksimal 10 Mbps',
            'wajib dicrimping menggunakan konektor RJ-45 8P8C biasa',
          ],
          kunci: 'c',
          pembahasan: 'Single-Mode Fiber (SMF) memiliki diameter core ~9 µm dengan jaket standar kuning dan sumber cahaya laser untuk transmisi jarak jauh berredaman rendah.',
        },
        {
          nomor: 7,
          pertanyaan: 'Dibandingkan pita Wi-Fi 2,4 GHz, karakteristik utama pita frekuensi Wi-Fi 5 GHz adalah ....',
          opsi: [
            'menembus dinding beton lebih jauh namun kecepatan sangat lambat',
            'menawarkan kecepatan transfer lebih tinggi dan interferensi lebih rendah, tetapi jangkauan lebih pendek',
            'tidak dapat digunakan pada laptop maupun smartphone modern',
            'wajib memakai kabel koaksial ke setiap ponsel pengguna',
            'hanya berfungsi di luar ruangan saat malam hari',
          ],
          kunci: 'b',
          pembahasan: 'Frekuensi 5 GHz menyediakan kanal non-overlapping lebih banyak dan throughput lebih tinggi, tetapi lebih cepat teredam oleh jarak dan dinding.',
        },
        {
          nomor: 8,
          pertanyaan: 'Urutan warna kabel UTP pin 1 sampai 8 yang tepat menurut standar TIA/EIA-568B (klip pengait RJ-45 menghadap ke bawah, dibaca dari kiri ke kanan) adalah ....',
          opsi: [
            'Putih-Hijau, Hijau, Putih-Oranye, Biru, Putih-Biru, Oranye, Putih-Cokelat, Cokelat',
            'Oranye, Putih-Oranye, Hijau, Putih-Hijau, Biru, Putih-Biru, Cokelat, Putih-Cokelat',
            'Putih-Cokelat, Cokelat, Putih-Hijau, Biru, Putih-Biru, Hijau, Putih-Oranye, Oranye',
            'Putih-Oranye, Oranye, Putih-Biru, Hijau, Putih-Hijau, Biru, Putih-Cokelat, Cokelat',
            'Putih-Oranye, Oranye, Putih-Hijau, Biru, Putih-Biru, Hijau, Putih-Cokelat, Cokelat',
          ],
          kunci: 'e',
          pembahasan: 'Urutan baku TIA/EIA-568B pin 1–8 adalah: Putih-Oranye, Oranye, Putih-Hijau, Biru, Putih-Biru, Hijau, Putih-Cokelat, Cokelat.',
        },
        {
          nomor: 9,
          pertanyaan: 'Pada kabel jaringan tipe Crossover (T568A di satu ujung dan T568B di ujung lainnya), nomor pin yang ditukar posisinya untuk jalur Transmit (TX) dan Receive (RX) pada Ethernet 100BASE-TX adalah ....',
          opsi: ['1 ↔ 3 dan 2 ↔ 6', '1 ↔ 8 dan 2 ↔ 7', '4 ↔ 5 dan 7 ↔ 8', '1 ↔ 2 dan 3 ↔ 4', '3 ↔ 4 dan 5 ↔ 6'],
          kunci: 'a',
          pembahasan: 'Standar T568A dan T568B menukar pasangan Oranye dan Hijau, yaitu pin 1 bertukar dengan 3 dan pin 2 bertukar dengan 6.',
        },
        {
          nomor: 10,
          pertanyaan: 'Saat menguji kabel UTP Straight-Through dengan LAN Cable Tester, LED nomor 6 pada unit Remote tidak menyala sama sekali sementara LED lainnya berurutan normal. Gangguan tersebut disebut ....',
          opsi: ['Short circuit', 'Loopback normal', 'Full-duplex optimal', 'Open circuit (jalur putus/pin tidak kontak)', 'Auto-MDIX aktif'],
          kunci: 'd',
          pembahasan: 'LED yang tidak menyala menandakan rangkaian terbuka (open circuit) karena urat kabel putus atau tidak menyentuh pin kuningan RJ-45.',
        },
      ],
      esai: [
        {
          nomor: 1,
          pertanyaan: 'Jelaskan perbedaan fungsi dan cara kerja antara Hub, Switch Layer 2, dan Router pada jaringan komputer sekolah!',
          kunci_jawaban:
            'Hub (Layer 1) meneruskan sinyal listrik yang masuk ke semua port lain secara broadcast (half-duplex, satu collision domain). Switch (Layer 2) mempelajari MAC address perangkat di tiap port sehingga hanya mengirim frame ke port tujuan (full-duplex, collision domain terpisah). Router (Layer 3) menghubungkan dan merutekan paket antarjaringan berbeda (mis. LAN ke WAN internet) berdasarkan alamat IP dan tabel routing.',
          rubrik_penilaian:
            'Skor 4: Ketiga perangkat dijelaskan akurat beserta layer/cara kerjanya; Skor 3: 2 perangkat lengkap + 1 singkat; Skor 2: Hanya definisi umum; Skor 1: Tidak tepat.',
        },
        {
          nomor: 2,
          pertanyaan: 'Mengapa kabel UTP Cat6 hanya direkomendasikan hingga panjang 100 meter, dan mengapa jalur antargedung sekolah sejauh 200 meter lebih tepat memakai Fiber Optik?',
          kunci_jawaban:
            'Pada jarak melebihi 100 meter, sinyal listrik pada kawat tembaga UTP mengalami redaman (attenuation), keterlambatan propagasi, dan kerentanan terhadap interferensi elektromagnetik (EMI) sehingga paket sering error/putus. Fiber optik mengirimkan pulsa cahaya yang berredaman sangat kecil sehingga stabil untuk jarak ratusan meter hingga puluhan kilometer serta kebal EMI dan induksi petir outdoor.',
          rubrik_penilaian:
            'Skor 4: Menjelaskan alasan teknis batas UTP 100 m dan minimal 2 keunggulan fiber optik; Skor 3: Penjelasan tepat namun kurang 1 detail; Skor 2: Terlalu singkat; Skor 1: Kurang relevan.',
        },
        {
          nomor: 3,
          pertanyaan: 'Tuliskan urutan lengkap warna kabel UTP pin 1 sampai 8 untuk standar TIA/EIA-568A dan TIA/EIA-568B, lalu jelaskan kapan menggunakan Straight-Through versus Crossover!',
          kunci_jawaban:
            'T568A: (1) Putih-Hijau, (2) Hijau, (3) Putih-Oranye, (4) Biru, (5) Putih-Biru, (6) Oranye, (7) Putih-Cokelat, (8) Cokelat. T568B: (1) Putih-Oranye, (2) Oranye, (3) Putih-Hijau, (4) Biru, (5) Putih-Biru, (6) Hijau, (7) Putih-Cokelat, (8) Cokelat. Straight-Through (T568B–T568B / T568A–T568A) dipakai untuk menghubungkan perangkat berbeda (PC–Switch, Switch–Router), sedangkan Crossover (T568A–T568B) dipakai untuk perangkat sejenis lawas (PC–PC, Switch–Switch) sebelum adanya Auto-MDI/MDIX.',
          rubrik_penilaian:
            'Skor 4: Kedua urutan 8 warna benar 100% + fungsi Straight & Crossover tepat; Skor 3: Urutan benar, fungsi kurang lengkap; Skor 2: Ada tertukar warna; Skor 1: Sebagian besar salah.',
        },
        {
          nomor: 4,
          pertanyaan: 'Sebutkan tiga aturan kerapian dan kualitas teknis (best practice) saat melakukan crimping konektor RJ-45 agar kabel awet dan mampu mencapai kecepatan Gigabit!',
          kunci_jawaban:
            '1) Menjaga panjang pilinan yang dibuka (untwisted length) maksimal 13 mm agar meminimalkan crosstalk; 2) Memastikan jaket luar kabel UTP ikut masuk dan terjepit pengunci (strain relief) di pangkal RJ-45 agar kawat inti tidak mudah tertarik lepas; 3) Memotong ujung 8 kawat benar-benar rata dan mendorongnya hingga menyentuh dinding depan konektor sebelum dijepit kuat dengan tang crimping.',
          rubrik_penilaian:
            'Skor 4: Menyebut 3 aturan lengkap beserta alasan teknisnya; Skor 3: 3 aturan tanpa alasan; Skor 2: Hanya 2 aturan; Skor 1: Kurang sesuai.',
        },
        {
          nomor: 5,
          pertanyaan: 'Dalam pengujian kabel Straight-Through memakai LAN Cable Tester, jelaskan cara membedakan gejala Open Circuit, Short Circuit, dan Miswired/Crossed serta langkah perbaikannya!',
          kunci_jawaban:
            'Open Circuit: satu atau lebih nomor LED tidak menyala (putus/tidak mentok). Short Circuit: dua atau lebih LED menyala bersamaan pada satu langkah (kawat tembaga saling bersentuhan). Miswired/Crossed: semua LED 1–8 menyala tetapi urutan pada unit Remote melompat/tertukar dari Master (salah urutan warna). Perbaikan untuk ketiga gangguan pada ujung konektor adalah memotong RJ-45 yang bermasalah, mengurutkan ulang warna T568B secara presisi dan rata, memasang konektor baru, lalu menguji ulang hingga 1–8 berurutan.',
          rubrik_penilaian:
            'Skor 4: Ketiga gejala dibedakan akurat + langkah perbaikan tepat; Skor 3: 2 gejala akurat + perbaikan; Skor 2: Penjelasan kurang jelas; Skor 1: Tidak tepat.',
        },
      ],
      praktik:
        '1. Praktik Crimping & Uji Kabel UTP RJ-45 (Straight & Crossover): Buatlah 1 kabel Straight-Through (T568B–T568B) dan 1 kabel Crossover (T568A–T568B) berstandar rapi (jaket terjepit strain relief, untwisted ≤ 13 mm), lalu buktikan urutan LED 1–8 memakai LAN Cable Tester serta tes koneksi link aktif PC ke Switch.\n2. Survei & Rancangan Denah Pengkabelan Lab/Ruang Kelas: Ukur perkiraan kebutuhan panjang kabel untuk 1 ruangan berisi minimal 8 PC, 1 Switch, dan 1 Access Point, tentukan jenis media transmisi yang sesuai (UTP/Fiber), hitung estimasi total kabel (ditambah cadangan 15%), dan buat gambar sketsa topologi Star beserta tabel label port.',
      praktik_detail: [
        {
          nomor: 1,
          judul: 'Praktik Crimping & Uji Kabel UTP RJ-45 (Straight & Crossover)',
          instruksi:
            'Buatlah 1 kabel Straight-Through (T568B–T568B) dan 1 kabel Crossover (T568A–T568B) berstandar rapi (jaket terjepit strain relief, untwisted ≤ 13 mm), lalu buktikan urutan LED 1–8 memakai LAN Cable Tester serta tes koneksi link aktif PC ke Switch.',
          panduan_kerja:
            '1) Siapkan UTP, 4 konektor RJ-45, tang crimping, stripper, dan LAN tester; 2) Kupas jaket ±2 cm tanpa melukai isolasi dalam; 3) Urutkan warna T568B–T568B (Straight) & T568A–T568B (Crossover); 4) Potong rata ±1,2 cm, masukkan hingga mentok & jaket terjepit; 5) Crimp mantap dan pasang label ujung kabel; 6) Uji LED 1–8 di LAN Tester dan cek lampu link/speed (100/1000 Mbps) di PC–Switch.',
          rubrik_penilaian:
            'Ketepatan Urutan Warna T568A/T568B (30%), Kerapian Fisik / Strain Relief ≤13 mm (25%), Hasil Uji LAN Tester 1–8 & Link Aktif (30%), K3LH & Kebersihan Sisa Potongan Kabel (15%).',
        },
        {
          nomor: 2,
          judul: 'Survei & Rancangan Denah Pengkabelan Lab/Ruang Kelas',
          instruksi:
            'Ukur perkiraan kebutuhan panjang kabel untuk 1 ruangan berisi minimal 8 PC, 1 Switch, dan 1 Access Point, tentukan jenis media transmisi yang sesuai (UTP/Fiber), hitung estimasi total kabel (ditambah cadangan 15%), dan buat gambar sketsa topologi Star beserta tabel label port.',
          panduan_kerja:
            '1) Gambar denah ruang dan tentukan posisi rak Switch serta Access Point; 2) Ukur estimasi rute kabel dari tiap PC ke Switch (pastikan tiap tarikan <90–100 m); 3) Pilih media transmisi & kategori kabel (Cat5e/Cat6/Fiber uplink); 4) Jumlahkan panjang kabel + slack 15% dan kebutuhan konektor RJ-45/wallplate; 5) Susun tabel pelabelan port (mis. SW01-P01 ↔ PC-01).',
          rubrik_penilaian:
            'Kejelasan Sketsa Topologi Star (30%), Ketepatan Pemilihan Media & Batas Jarak (25%), Akurasi Perhitungan Panjang Kabel + 15% Slack (25%), Konsistensi Tabel Label Port (20%).',
        },
      ],
    },
    visual_assets: [
      {
        id: 'vis-lan-hero',
        placement: 'hero',
        target_sub_kode: 'hero',
        type: 'SVG',
        judul: 'Topologi Star LAN, Media Transmisi & Standar RJ-45',
        caption: 'Gambaran interkoneksi Router, Switch Layer 2, PC klien, Access Point Wi-Fi, dan uplink fiber optik antargedung.',
        svg_code: SVG_LAN_HERO,
        token_cost: 0,
        consistency_note: 'Selaras dengan Sub-bab A, B, dan C Bab 4 Dasar-Dasar TJKT.',
      },
      {
        id: 'vis-lan-media-table',
        placement: 'inline',
        target_sub_kode: 'B',
        type: 'MOCKUP_HTML',
        judul: 'Perbandingan Media Transmisi Jaringan (UTP, Fiber Optik & Wi-Fi)',
        caption: 'Acuan memilih media transmisi berdasarkan jarak maksimum, kecepatan, dan ketahanan terhadap gangguan EMI.',
        mockup_html:
          '<table style="width:100%;border-collapse:collapse;font-size:12.5px;line-height:1.55;color:#0f172a;background:#ffffff;border:1px solid #cbd5e1;"><thead><tr style="background:#0f172a;color:#f8fafc;"><th style="padding:8px 10px;border:1px solid #334155;text-align:left;">Media Transmisi</th><th style="padding:8px 10px;border:1px solid #334155;text-align:left;">Jarak Maks.</th><th style="padding:8px 10px;border:1px solid #334155;text-align:left;">Kecepatan Umum</th><th style="padding:8px 10px;border:1px solid #334155;text-align:left;">Ketahanan EMI &amp; Ciri</th></tr></thead><tbody><tr><td style="padding:8px 10px;border:1px solid #cbd5e1;"><strong>UTP Cat5e</strong></td><td style="padding:8px 10px;border:1px solid #cbd5e1;">100 m</td><td style="padding:8px 10px;border:1px solid #cbd5e1;">1 Gbps (100 MHz)</td><td style="padding:8px 10px;border:1px solid #cbd5e1;">Rentan EMI berat; ekonomis untuk LAN dasar.</td></tr><tr style="background:#f8fafc;"><td style="padding:8px 10px;border:1px solid #cbd5e1;"><strong>UTP Cat6 / Cat6a</strong></td><td style="padding:8px 10px;border:1px solid #cbd5e1;">100 m (Cat6 10G &#8804;55 m)</td><td style="padding:8px 10px;border:1px solid #cbd5e1;">1–10 Gbps</td><td style="padding:8px 10px;border:1px solid #cbd5e1;">Ada separator spline (mengurangi crosstalk).</td></tr><tr><td style="padding:8px 10px;border:1px solid #cbd5e1;"><strong>Fiber MMF</strong></td><td style="padding:8px 10px;border:1px solid #cbd5e1;">300–550 m</td><td style="padding:8px 10px;border:1px solid #cbd5e1;">1–40+ Gbps</td><td style="padding:8px 10px;border:1px solid #cbd5e1;">Kebal EMI; core 50/62,5 &#181;m, jaket oranye/aqua.</td></tr><tr style="background:#f8fafc;"><td style="padding:8px 10px;border:1px solid #cbd5e1;"><strong>Fiber SMF</strong></td><td style="padding:8px 10px;border:1px solid #cbd5e1;">10–80+ km</td><td style="padding:8px 10px;border:1px solid #cbd5e1;">1–100+ Gbps</td><td style="padding:8px 10px;border:1px solid #cbd5e1;">Kebal EMI; core 9 &#181;m, jaket kuning, laser.</td></tr><tr><td style="padding:8px 10px;border:1px solid #cbd5e1;"><strong>Wi-Fi 2,4 / 5 GHz</strong></td><td style="padding:8px 10px;border:1px solid #cbd5e1;">&#177;15–50 m (indoor)</td><td style="padding:8px 10px;border:1px solid #cbd5e1;">150 Mbps–2+ Gbps</td><td style="padding:8px 10px;border:1px solid #cbd5e1;">2,4 GHz lebih jauh; 5 GHz lebih cepat &amp; lega.</td></tr></tbody></table>',
        token_cost: 0,
        consistency_note: 'Mendukung uraian dan contoh soal pemilihan media transmisi pada Sub-bab B.',
      },
      {
        id: 'vis-lan-pinout-table',
        placement: 'inline',
        target_sub_kode: 'C',
        type: 'MOCKUP_HTML',
        judul: 'Urutan Pin Warna Konektor RJ-45 (TIA/EIA-568A vs TIA/EIA-568B)',
        caption: 'Posisi pembacaan pin 1 di paling kiri dengan klip pengait RJ-45 menghadap ke bawah.',
        mockup_html:
          '<table style="width:100%;border-collapse:collapse;font-size:12.5px;line-height:1.5;color:#0f172a;background:#ffffff;border:1px solid #cbd5e1;"><thead><tr style="background:#0f172a;color:#f8fafc;"><th style="padding:7px 10px;border:1px solid #334155;text-align:center;width:64px;">Pin</th><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">TIA/EIA-568A</th><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">TIA/EIA-568B (Standar Umum)</th><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Fungsi (100BASE-TX)</th></tr></thead><tbody><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">1</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Putih – Hijau</td><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>Putih – Oranye</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">TX+ (ditukar ke 3 pada Cross)</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">2</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Hijau</td><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>Oranye</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">TX&#8722; (ditukar ke 6 pada Cross)</td></tr><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">3</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Putih – Oranye</td><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>Putih – Hijau</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">RX+ (ditukar ke 1 pada Cross)</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">4</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Biru</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Biru</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Data dua arah (Gigabit/PoE)</td></tr><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">5</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Putih – Biru</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Putih – Biru</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Data dua arah (Gigabit/PoE)</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">6</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Oranye</td><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>Hijau</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">RX&#8722; (ditukar ke 2 pada Cross)</td></tr><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">7</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Putih – Cokelat</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Putih – Cokelat</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Data dua arah (Gigabit/PoE)</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">8</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Cokelat</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Cokelat</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Data dua arah (Gigabit/PoE)</td></tr></tbody></table>',
        token_cost: 0,
        consistency_note: 'Mendukung panduan crimping Straight-Through dan Crossover pada Sub-bab C.',
      },
    ],
    catatan_audit_ai: [],
  },
  {
    id: 'bab-5-ip-address-subnetting-x-tjkt',
    blogger_post_id: '',
    blogger_url: '',
    status: 'draft',
    updated_at: '2026-04-20T08:00:00.000Z',
    meta: {
      nomor_bab: 'Bab 5',
      judul_bab: 'Pengalamatan IP (IPv4), Subnetting Dasar & Pengujian Jaringan',
      mapel: 'Dasar-Dasar TJKT (Kelas X)',
      kd_pengetahuan:
        '3.5 Memahami konsep pengalamatan logis IPv4, kelas IP, IP privat/publik, CIDR/subnetting dasar, serta utilitas pengujian konektivitas jaringan.',
      kd_keterampilan:
        '4.5 Menghitung subnetting IPv4 dasar (/24–/30), mengonfigurasi alamat IP statis maupun DHCP pada host, serta menguji dan mendiagnosis koneksi jaringan.',
      labels: ['Dasar TJKT', 'Kelas X', 'IPv4', 'Subnetting', 'CIDR', 'Troubleshooting', 'Materi SMK'],
      seo_description:
        'Modul Dasar-Dasar TJKT Kelas X Bab 5: struktur IPv4 32-bit, IP privat vs publik, perhitungan subnetting CIDR /24–/30, serta uji jaringan ping & tracert.',
    },
    pendahuluan: {
      teks_pengantar:
        'Setelah perangkat komputer terhubung secara fisik menggunakan kabel UTP RJ-45, Switch, Router, atau Wi-Fi pada Bab 4, setiap perangkat tetap belum bisa saling bertukar data tanpa alamat logis yang unik. Di dalam jaringan TCP/IP, identitas tersebut adalah IP Address (Internet Protocol Address). Pada bab ini, Anda akan mempelajari anatomi alamat IPv4 32-bit, membedakan IP privat dan publik, menghitung pembagian jaringan (subnetting CIDR /24 hingga /30) agar alokasi IP lab efisien, mengatur IP statis maupun DHCP, serta menguji dan melacak gangguan koneksi melalui perintah CLI standar industri.',
      pertanyaan_pemantik:
        'Mengapa dua komputer di dalam satu Switch yang sama bisa gagal saling terhubung meskipun lampu indikator port LAN keduanya menyala hijau, dan bagaimana cara cepat menelusuri penyebabnya?',
    },
    sub_bab: [
      {
        kode_sub: 'A',
        judul_sub: 'Struktur Alamat IPv4, Kelas IP & IP Privat vs Publik',
        uraian_html:
          '<p><strong>IPv4 (Internet Protocol version 4)</strong> adalah alamat logis sepanjang <strong>32 bit</strong> yang dibagi menjadi <strong>4 kelompok (oktet)</strong> masing-masing 8 bit dan dipisahkan tanda titik (format <em>dotted-decimal</em>), misalnya <code>192.168.10.25</code>. Setiap oktet bernilai desimal dari <strong>0</strong> (<code>00000000</code>) hingga <strong>255</strong> (<code>11111111</code>) menggunakan bobot nilai biner 8-bit dari kiri ke kanan: <code>128, 64, 32, 16, 8, 4, 2, 1</code>. Setiap alamat IPv4 terdiri atas dua bagian utama: <strong>Network ID</strong> (identitas kelompok jaringan/jalan) dan <strong>Host ID</strong> (identitas unik perangkat/nomor rumah di dalam jaringan tersebut).</p><p>Secara historis (<em>classful addressing</em>), IPv4 dibagi menjadi lima kelas berdasarkan oktet pertamanya: <strong>Kelas A</strong> (<code>1–126</code>, mask default <code>/8</code> untuk jaringan sangat besar), <strong>Kelas B</strong> (<code>128–191</code>, mask <code>/16</code> untuk kampus/perusahaan menengah), <strong>Kelas C</strong> (<code>192–223</code>, mask <code>/24</code> untuk LAN kecil seperti laboratorium sekolah), <strong>Kelas D</strong> (<code>224–239</code>, khusus <em>multicast</em>), dan <strong>Kelas E</strong> (<code>240–255</code>, eksperimental). Selain itu terdapat alamat khusus penting, yaitu <code>127.0.0.1</code> (<strong>loopback/localhost</strong> untuk menguji TCP/IP &amp; NIC lokal) serta <code>169.254.x.x</code> (<strong>APIPA</strong>, alamat darurat otomatis Windows ketika klien gagal menerima IP dari server DHCP).</p><p>Berdasarkan ruang lingkup peruteannya, IPv4 dibedakan menjadi <strong>IP Publik</strong> (unik secara global di internet, disewakan oleh ISP) dan <strong>IP Privat (RFC 1918)</strong> yang bebas digunakan ulang di jaringan lokal (LAN) dan diterjemahkan ke IP publik memakai <strong>NAT</strong> pada router agar bisa mengakses internet. Tiga rentang resmi IP Privat adalah: <code>10.0.0.0/8</code> (<code>10.0.0.0 – 10.255.255.255</code>), <code>172.16.0.0/12</code> (<code>172.16.0.0 – 172.31.255.255</code>), dan <code>192.168.0.0/16</code> (<code>192.168.0.0 – 192.168.255.255</code>).</p>',
        info_tik:
          'Total kombinasi alamat IPv4 hanyalah 2³² (±4,29 miliar alamat) sehingga kini sudah habis di tingkat global. Untuk mengatasinya, internet modern mengadopsi IPv6 sepanjang 128 bit (ditulis dalam heksadesimal, contoh 2001:db8::1) sambil tetap mempertahankan NAT pada jaringan IPv4 lokal.',
        arti_kata: [
          {
            istilah: 'IPv4',
            definisi: 'Skema pengalamatan logis jaringan 32-bit yang ditulis dalam 4 oktet desimal (0–255) dipisahkan tanda titik.',
          },
          {
            istilah: 'IP Privat (RFC 1918)',
            definisi: 'Rentang alamat IP khusus jaringan lokal (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16) yang tidak dirutekan langsung di internet publik.',
          },
          {
            istilah: 'APIPA',
            definisi: 'Automatic Private IP Addressing (169.254.0.0/16), alamat otomatis yang muncul ketika perangkat mode DHCP tidak menemukan DHCP server.',
          },
        ],
        contoh_soal: {
          soal: 'Konversikan alamat IPv4 192.168.10.13 ke dalam bentuk biner 32-bit, lalu tentukan apakah alamat tersebut termasuk IP Privat atau IP Publik!',
          penyelesaian:
            'Gunakan bobot 8-bit (128, 64, 32, 16, 8, 4, 2, 1): 192 = 128 + 64 → 11000000; 168 = 128 + 32 + 8 → 10101000; 10 = 8 + 2 → 00001010; 13 = 8 + 4 + 1 → 00001101. Hasil biner 32-bit: 11000000.10101000.00001010.00001101. Karena berada di dalam rentang 192.168.0.0 – 192.168.255.255 (192.168.0.0/16), alamat ini termasuk IP Privat (RFC 1918).',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Sebutkan tiga rentang alamat IP Privat menurut standar RFC 1918 dan jelaskan peran NAT agar perangkat ber-IP privat dapat membuka internet.',
            'Apa arti munculnya alamat 169.254.42.10 pada komputer klien Windows saat terhubung ke Switch laboratorium?',
          ],
          praktikum: [
            'Buka Command Prompt / Terminal pada PC atau laptop Anda, catat alamat IPv4 yang sedang digunakan, lalu konversikan keempat oktetnya ke bilangan biner 8-bit.',
          ],
          eksperimen: [
            'Identifikasi apakah alamat 172.20.5.1, 172.32.5.1, 10.99.1.4, dan 8.8.8.8 termasuk IP Privat atau IP Publik disertai alasannya.',
          ],
        },
      },
      {
        kode_sub: 'B',
        judul_sub: 'Subnet Mask, Notasi CIDR & Perhitungan Subnetting Dasar (/24–/30)',
        uraian_html:
          '<p><strong>Subnet Mask</strong> berfungsi memisahkan bagian Network ID (bit bernilai <code>1</code>) dan Host ID (bit bernilai <code>0</code>) dari sebuah alamat IPv4. Agar penulisan lebih ringkas dan fleksibel, digunakan notasi <strong>CIDR (<em>Classless Inter-Domain Routing</em>)</strong> berupa garis miring diikuti jumlah bit <code>1</code> pada subnet mask, misalnya <code>/24</code> setara dengan <code>255.255.255.0</code> (24 bit Network + 8 bit Host).</p><p><strong>Subnetting</strong> adalah teknik memecah satu jaringan besar menjadi beberapa sub-jaringan (<em>subnet</em>) yang lebih kecil agar pemakaian alamat IP efisien, trafik <em>broadcast</em> berkurang, dan pengelolaan keamanan antar-ruangan (misalnya Lab TJKT 1, Lab TJKT 2, Ruang Guru, dan Kantor TU) menjadi rapi. Untuk subnetting dasar pada rentang <code>/24</code> hingga <code>/30</code> (perubahan hanya di oktet ke-4), gunakan tiga rumus inti berikut dengan <code>n</code> = angka prefix CIDR dan <code>h = 32 − n</code> (jumlah bit host):</p><ul><li><strong>Jumlah Subnet (pecahan dari /24):</strong> <code>2^(n − 24)</code></li><li><strong>Jumlah Host Valid per Subnet:</strong> <code>2^h − 2</code> <em>(dikurangi 1 alamat pertama untuk <strong>Network ID</strong> dan 1 alamat terakhir untuk <strong>Broadcast Address</strong>)</em></li><li><strong>Blok Subnet (kelipatan oktet ke-4):</strong> <code>256 − nilai oktet ke-4 Subnet Mask</code></li></ul><p>Sebagai contoh, kebutuhan 1 laboratorium berisi <strong>28 komputer + 1 gateway router = 29 host</strong>. Jika memakai <code>/28</code> hanya muat <code>2⁴ − 2 = 14</code> host (kurang), sedangkan <code>/27</code> menyediakan <code>2⁵ − 2 = 30</code> host valid (paling efisien tanpa memboroskan 254 alamat pada <code>/24</code>). Untuk tautan <em>point-to-point</em> antar-dua router, standar industri memakai <code>/30</code> yang menyediakan tepat <code>2² − 2 = 2</code> host valid.</p>',
        info_tik:
          'Cara cepat menghafal nilai oktet ke-4 Subnet Mask CIDR: tambah bobot bit dari kiri (128, 64, 32, 16, 8, 4). Jadi /25 = 128, /26 = 192, /27 = 224, /28 = 240, /29 = 248, dan /30 = 252.',
        arti_kata: [
          {
            istilah: 'CIDR',
            definisi: 'Classless Inter-Domain Routing, metode penulisan dan pengalokasian IP berbasis panjang prefix bit network (mis. /24, /26, /30).',
          },
          {
            istilah: 'Network ID',
            definisi: 'Alamat pertama di dalam sebuah blok subnet yang merepresentasikan identitas jaringan dan tidak boleh diberikan ke perangkat host.',
          },
          {
            istilah: 'Broadcast Address',
            definisi: 'Alamat terakhir di dalam sebuah blok subnet yang digunakan untuk mengirim paket ke seluruh host pada subnet tersebut secara serentak.',
          },
        ],
        contoh_soal: {
          soal: 'Diketahui sebuah komputer memiliki alamat IP 192.168.20.75/26. Tentukan Subnet Mask desimal, jumlah host valid per subnet, Network ID, rentang IP host valid, dan Broadcast Address untuk subnet tempat komputer tersebut berada!',
          penyelesaian:
            'Prefix /26 berarti ada 26 − 24 = 2 bit network tambahan di oktet ke-4 (128 + 64 = 192), sehingga Subnet Mask = 255.255.255.192. Sisa bit host h = 32 − 26 = 6 bit, maka Host Valid = 2⁶ − 2 = 64 − 2 = 62 host. Blok subnet = 256 − 192 = 64, menghasilkan 4 blok: (0–63), (64–127), (128–191), dan (192–255). Karena oktet terakhir .75 berada di antara 64 dan 127, maka: Network ID = 192.168.20.64, Rentang Host Valid = 192.168.20.65 – 192.168.20.126, dan Broadcast Address = 192.168.20.127.',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Hitung Network ID, rentang IP host valid, dan Broadcast Address dari alamat 192.168.100.45/27.',
            'Mengapa rumus jumlah host valid selalu dikurangi 2 (2^h − 2)?',
          ],
          praktikum: [
            'Pecahlah jaringan 192.168.30.0/26 menjadi 4 tabel subnet lengkap (Subnet 1–4) untuk pembagian Lab TJKT, Lab RPL, Ruang Guru, dan Perpustakaan.',
          ],
          eksperimen: [],
        },
      },
      {
        kode_sub: 'C',
        judul_sub: 'Konfigurasi IP (Statis vs DHCP) & Pengujian Konektivitas Jaringan',
        uraian_html:
          '<p>Agar komputer dapat berkomunikasi di LAN sekaligus mengakses situs internet, terdapat <strong>empat parameter konfigurasi IPv4 utama</strong>: (1) <strong>IP Address</strong> (identitas unik host, tidak boleh duplikat/konflik); (2) <strong>Subnet Mask</strong> (menentukan batas jaringan lokal); (3) <strong>Default Gateway</strong> (alamat IP interface router sebagai pintu keluar menuju jaringan lain/internet); dan (4) <strong>DNS Server</strong> (penerjemah nama domain seperti <code>simonmurd.com</code> menjadi alamat IP numerik, contoh DNS publik <code>8.8.8.8</code> atau <code>1.1.1.1</code>).</p><p>Pemberian alamat IP dapat dilakukan secara <strong>Statis (Manual)</strong>—wajib dipilih untuk perangkat infrastruktur yang alamatnya tidak boleh berubah seperti server, router, switch manageable, Access Point, dan printer jaringan—atau secara otomatis melalui <strong>DHCP (<em>Dynamic Host Configuration Protocol</em>)</strong> yang ideal untuk puluhan hingga ratusan laptop/smartphone klien. Mekanisme kerja DHCP mengikuti empat langkah <strong>DORA</strong>: <strong>Discover</strong> (klien broadcast mencari server DHCP), <strong>Offer</strong> (server menawarkan alamat IP), <strong>Request</strong> (klien meminta resmi IP yang dipilih), dan <strong>Acknowledge</strong> (server mengonfirmasi masa sewa/<em>lease time</em> IP).</p><p>Setelah konfigurasi diterapkan, lakukan <strong>pengujian konektivitas bertahap (bottom-up)</strong> lewat Command Prompt (Windows) atau Terminal (Linux) agar lokasi gangguan langsung terisolasi: (1) Periksa konfigurasi aktif memakai <code>ipconfig /all</code> (Linux: <code>ip addr</code>); (2) Uji stack TCP/IP lokal dengan <code>ping 127.0.0.1</code>; (3) Uji koneksi LAN ke Default Gateway (mis. <code>ping 192.168.10.1</code>); (4) Uji jalur keluar ke internet lewat IP publik (<code>ping 8.8.8.8</code>); (5) Uji resolusi nama domain (<code>ping simonmurd.com</code> atau <code>nslookup simonmurd.com</code>); serta gunakan <code>tracert</code> (Linux: <code>traceroute</code>) untuk melihat daftar lompatan (<em>hop</em>) router dan <code>arp -a</code> untuk memverifikasi pemetaan IP ke MAC address.</p>',
        info_tik:
          'Jika perintah ping ke 8.8.8.8 berhasil (Reply from 8.8.8.8) tetapi ping ke nama domain seperti simonmurd.com gagal ("Ping request could not find host"), berarti kabel, gateway, dan jalur internet normal—masalahnya ada pada pengaturan DNS Server.',
        arti_kata: [
          {
            istilah: 'Default Gateway',
            definisi: 'Alamat IP port router pada subnet yang sama yang menjadi gerbang penerusan paket menuju jaringan luar atau internet.',
          },
          {
            istilah: 'DHCP (DORA)',
            definisi: 'Protokol pemberi IP, subnet mask, gateway, dan DNS otomatis melalui siklus Discover, Offer, Request, dan Acknowledge.',
          },
          {
            istilah: 'ICMP / Ping',
            definisi: 'Utilitas diagnostik berbasis Internet Control Message Protocol (Echo Request/Reply) untuk mengukur keterjangkauan host dan latensi (ms).',
          },
        ],
        contoh_soal: {
          soal: 'Pada praktik LAN dengan router gateway 192.168.10.1/24, PC-01 disetel IP 192.168.10.15 mask 255.255.255.0 dan PC-02 disetel IP 192.168.20.16 mask 255.255.255.0 tanpa konfigurasi gateway. Saat PC-01 melakukan ping ke PC-02, koneksi gagal. Jelaskan penyebabnya dan cara memperbaikinya!',
          penyelesaian:
            'Dengan subnet mask 255.255.255.0 (/24), Network ID PC-01 adalah 192.168.10.0 sedangkan Network ID PC-02 adalah 192.168.20.0. Keduanya berada pada jaringan logis berbeda sehingga tidak dapat saling berkomunikasi langsung melalui Switch Layer 2 tanpa router/gateway. Perbaikan agar berada di LAN yang sama: ubah IP PC-02 menjadi satu subnet dengan PC-01 (misalnya 192.168.10.16/24), dan isi Default Gateway 192.168.10.1 serta DNS bila perlu akses internet.',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Sebutkan perbedaan tujuan penggunaan IP Statis dan DHCP, lalu berikan masing-masing 2 contoh perangkat di sekolah.',
            'Bedakan makna pesan hasil ping: "Reply from ...", "Request timed out", dan "Destination host unreachable".',
          ],
          praktikum: [
            'Lakukan 5 langkah pengujian jaringan berurutan (ipconfig, ping 127.0.0.1, ping gateway, ping 8.8.8.8, ping/nslookup domain) dan catat nilai time (ms) serta TTL-nya.',
          ],
          eksperimen: [
            'Jalankan perintah tracert 8.8.8.8 (atau traceroute) untuk mengamati berapa jumlah hop router dari laboratorium menuju server DNS publik.',
          ],
        },
      },
    ],
    rangkuman: [
      'IPv4 terdiri atas 32 bit (4 oktet desimal 0–255) yang memuat Network ID dan Host ID; tiga rentang IP Privat resmi menurut RFC 1918 adalah 10.0.0.0/8, 172.16.0.0/12, dan 192.168.0.0/16.',
      'Notasi CIDR (/24 hingga /30) menunjukkan jumlah bit network; perhitungan subnetting memakai rumus jumlah subnet 2^(n − 24), host valid 2^h − 2 (h = 32 − n), dan blok subnet 256 − oktet terakhir mask.',
      'IP Statis dipakai untuk perangkat infrastruktur (server, router, printer jaringan, AP), sedangkan DHCP mengalokasikan IP otomatis ke klien melalui mekanisme DORA (Discover, Offer, Request, Acknowledge).',
      'Pengujian jaringan sistematis dilakukan bertahap menggunakan ipconfig/ip addr, ping loopback (127.0.0.1), ping gateway, ping IP publik (8.8.8.8), nslookup domain, serta tracert untuk melokalisasi gangguan.',
    ],
    ulangan_akhir: {
      pilihan_ganda: [
        {
          nomor: 1,
          pertanyaan: 'Panjang total alamat logis IPv4 dan cara pengelompokannya yang benar adalah ....',
          opsi: [
            '16 bit dibagi menjadi 2 oktet',
            '24 bit dibagi menjadi 3 oktet',
            '32 bit dibagi menjadi 4 oktet (masing-masing 8 bit)',
            '64 bit dibagi menjadi 4 blok heksadesimal',
            '128 bit dibagi menjadi 8 blok heksadesimal',
          ],
          kunci: 'c',
          pembahasan: 'IPv4 memiliki panjang 32 bit yang dibagi menjadi 4 oktet masing-masing 8 bit (rentang desimal 0–255 per oktet).',
        },
        {
          nomor: 2,
          pertanyaan: 'Di antara pilihan berikut, rentang alamat yang termasuk IP Privat resmi menurut standar RFC 1918 adalah ....',
          opsi: [
            '172.16.0.0/12 (172.16.0.0 – 172.31.255.255)',
            '172.32.0.0/12 (172.32.0.0 – 172.47.255.255)',
            '192.169.0.0/16 (192.169.0.0 – 192.169.255.255)',
            '11.0.0.0/8 (11.0.0.0 – 11.255.255.255)',
            '8.8.8.0/24 (8.8.8.0 – 8.8.8.255)',
          ],
          kunci: 'a',
          pembahasan: 'Tiga rentang IP Privat RFC 1918 adalah 10.0.0.0/8, 172.16.0.0/12 (172.16–172.31), dan 192.168.0.0/16.',
        },
        {
          nomor: 3,
          pertanyaan: 'Fungsi utama pengujian perintah ping ke alamat khusus 127.0.0.1 (loopback) pada komputer adalah ....',
          opsi: [
            'mengukur kecepatan bandwidth unduh dari ISP',
            'mengetahui alamat IP publik situs web tujuan',
            'meminta pembaruan alamat IP otomatis dari server DHCP',
            'memastikan stack protokol TCP/IP dan driver kartu jaringan (NIC) lokal berfungsi normal',
            'mereset tabel routing pada router utama laboratorium',
          ],
          kunci: 'd',
          pembahasan: 'Alamat loopback 127.0.0.1 memantulkan paket ICMP secara internal di host sendiri untuk memverifikasi kondisi TCP/IP dan NIC lokal.',
        },
        {
          nomor: 4,
          pertanyaan: 'Hasil konversi bilangan desimal 192 ke dalam format biner 8-bit adalah ....',
          opsi: ['10100000', '11000000', '11100000', '10011000', '11001000'],
          kunci: 'b',
          pembahasan: 'Dengan bobot 128, 64, 32, 16, 8, 4, 2, 1: nilai 192 = 128 + 64, sehingga representasi binernya adalah 11000000.',
        },
        {
          nomor: 5,
          pertanyaan: 'Subnet mask dalam format desimal yang setara dengan notasi prefix CIDR /27 adalah ....',
          opsi: [
            '255.255.255.0',
            '255.255.255.128',
            '255.255.255.192',
            '255.255.255.240',
            '255.255.255.224',
          ],
          kunci: 'e',
          pembahasan: 'Prefix /27 memiliki 27 − 24 = 3 bit bernilai 1 di oktet ke-4 (11100000₂ = 128 + 64 + 32 = 224), sehingga mask-nya 255.255.255.224.',
        },
        {
          nomor: 6,
          pertanyaan: 'Jumlah maksimum alamat IP host valid yang dapat dipasang pada perangkat di dalam jaringan 192.168.1.0/26 adalah ....',
          opsi: ['62 host', '64 host', '30 host', '126 host', '254 host'],
          kunci: 'a',
          pembahasan: 'Sisa bit host untuk /26 adalah h = 32 − 26 = 6 bit. Jumlah host valid = 2⁶ − 2 = 64 − 2 = 62 host.',
        },
        {
          nomor: 7,
          pertanyaan: 'Prefix CIDR yang paling efisien untuk tautan point-to-point antar-dua router yang hanya membutuhkan tepat 2 alamat host valid adalah ....',
          opsi: ['/24', '/27', '/30', '/28', '/29'],
          kunci: 'c',
          pembahasan: 'Prefix /30 (mask 255.255.255.252) memiliki h = 2 bit host sehingga menghasilkan tepat 2² − 2 = 2 alamat host valid.',
        },
        {
          nomor: 8,
          pertanyaan: 'Sebuah PC memiliki konfigurasi IP 192.168.10.70/26. Alamat Broadcast untuk subnet tempat PC tersebut berada adalah ....',
          opsi: [
            '192.168.10.63',
            '192.168.10.64',
            '192.168.10.95',
            '192.168.10.255',
            '192.168.10.127',
          ],
          kunci: 'e',
          pembahasan: 'Blok subnet /26 adalah 256 − 192 = 64 (0–63, 64–127, 128–191, 192–255). IP .70 masuk blok 64–127 sehingga Broadcast-nya 192.168.10.127.',
        },
        {
          nomor: 9,
          pertanyaan: 'Urutan empat tahapan komunikasi yang benar saat klien memperoleh IP otomatis dari server DHCP (DORA) adalah ....',
          opsi: [
            'Detect → Open → Reply → Accept',
            'Discover → Offer → Request → Acknowledge',
            'Download → Order → Route → Assign',
            'Discover → Request → Offer → Acknowledge',
            'Dial → Offer → Register → Activate',
          ],
          kunci: 'b',
          pembahasan: 'Siklus resmi pemberian lease IP pada DHCP adalah Discover (klien), Offer (server), Request (klien), dan Acknowledge (server).',
        },
        {
          nomor: 10,
          pertanyaan: 'Saat pengujian konektivitas, perintah ping 8.8.8.8 mendapatkan balasan "Reply from 8.8.8.8", tetapi ping simonmurd.com gagal dengan pesan "Ping request could not find host". Pengaturan yang paling tepat diperiksa adalah ....',
          opsi: [
            'urutan warna kabel RJ-45',
            'lampu daya listrik pada Switch',
            'alamat MAC pada kartu jaringan',
            'konfigurasi alamat DNS Server',
            'alamat loopback 127.0.0.1',
          ],
          kunci: 'd',
          pembahasan: 'Berhasil ping ke IP publik 8.8.8.8 membuktikan fisik, IP, dan gateway normal; kegagalan menerjemahkan nama domain disebabkan oleh DNS Server.',
        },
      ],
      esai: [
        {
          nomor: 1,
          pertanyaan: 'Jelaskan perbedaan antara Network ID, Host ID, dan Broadcast Address dalam sebuah subnet IPv4, serta mengapa Network ID dan Broadcast Address tidak boleh dipasang pada PC klien!',
          kunci_jawaban:
            'Network ID adalah alamat pertama di subnet yang menandai identitas kelompok jaringan. Host ID adalah rentang alamat di antara Network ID dan Broadcast yang diberikan unik kepada setiap perangkat (PC, router, printer). Broadcast Address adalah alamat terakhir yang dipakai untuk mengirim pesan ke seluruh host dalam satu subnet secara serentak. Network ID dan Broadcast Address dicadangkan untuk fungsi pengalamatan/routing protokol TCP/IP sehingga sistem operasi akan menolak atau gagal berkomunikasi jika ditetapkan ke host.',
          rubrik_penilaian:
            'Skor 4: Ketiga istilah dijelaskan tepat disertai alasan teknis reservasi; Skor 3: 3 istilah tepat namun alasan singkat; Skor 2: Hanya 2 istilah tepat; Skor 1: Tidak sesuai.',
        },
        {
          nomor: 2,
          pertanyaan: 'Konversikan alamat IPv4 172.16.25.130 ke dalam bentuk biner 32-bit lengkap, lalu tentukan kelas IP default dan jenis ruang lingkupnya (Privat/Publik)!',
          kunci_jawaban:
            '172 = 128 + 32 + 8 + 4 → 10101100; 16 = 16 → 00010000; 25 = 16 + 8 + 1 → 00011001; 130 = 128 + 2 → 10000010. Hasil biner 32-bit: 10101100.00010000.00011001.10000010. Karena oktet pertama 172 (rentang 128–191), termasuk Kelas B default (/16), dan berada dalam rentang RFC 1918 (172.16.0.0 – 172.31.255.255) sehingga merupakan IP Privat.',
          rubrik_penilaian:
            'Skor 4: Keempat oktet biner benar 100% + kelas B + IP Privat; Skor 3: 3 oktet benar + klasifikasi tepat; Skor 2: Banyak salah konversi; Skor 1: Tidak tepat.',
        },
        {
          nomor: 3,
          pertanyaan: 'Sebuah laboratorium SMK membutuhkan alokasi IP untuk 25 PC siswa, 1 PC guru, 1 Access Point, dan 1 port gateway router (total 28 host). Tentukan prefix CIDR (/24–/30) yang paling efisien, subnet mask desimalnya, serta Network ID, rentang host valid, dan Broadcast Address untuk blok subnet pertama dari 192.168.40.0!',
          kunci_jawaban:
            'Prefix paling efisien adalah /27 karena 2⁵ − 2 = 30 host valid (cukup untuk 28 host, sedangkan /28 hanya 14 host). Subnet Mask desimal = 255.255.255.224 (blok subnet = 256 − 224 = 32). Blok subnet pertama: Network ID = 192.168.40.0, Rentang Host Valid = 192.168.40.1 – 192.168.40.30, Broadcast Address = 192.168.40.31.',
          rubrik_penilaian:
            'Skor 4: Prefix /27, mask .224, jumlah host 30, dan seluruh rentang subnet pertama benar; Skor 3: Benar sebagian besar (1 detail kurang); Skor 2: Salah memilih prefix; Skor 1: Tidak tepat.',
        },
        {
          nomor: 4,
          pertanyaan: 'Jelaskan kapan seorang administrator jaringan SMK sebaiknya menggunakan IP Statis dibandingkan DHCP, dan uraikan secara singkat proses DORA pada DHCP!',
          kunci_jawaban:
            'IP Statis digunakan untuk perangkat layanan/infrastruktur agar alamatnya tetap mudah diakses (misalnya router gateway, server lokal/CBT, switch manageable, Access Point, printer jaringan). DHCP digunakan untuk perangkat klien berjumlah banyak/mobile (laptop, smartphone, PC ruang praktik umum) agar cepat dan mencegah konflik IP. Proses DORA: Discover (klien broadcast mencari DHCP server), Offer (server menawarkan IP tersedia), Request (klien memilih dan meminta IP), Acknowledge (server menyetujui beserta durasi lease).',
          rubrik_penilaian:
            'Skor 4: Perbedaan + contoh perangkat tepat + 4 tahap DORA benar; Skor 3: Perbedaan tepat, DORA kurang 1 detail; Skor 2: Hanya definisi umum; Skor 1: Kurang relevan.',
        },
        {
          nomor: 5,
          pertanyaan: 'Seorang siswa melaporkan browser di PC lab tidak bisa membuka situs web apa pun. Susunlah 5 langkah pengujian jaringan sistematis menggunakan perintah CLI dari lapisan lokal hingga internet untuk menemukan akar masalahnya!',
          kunci_jawaban:
            '1) Jalankan ipconfig /all (atau ip addr) untuk memastikan PC mendapat IP valid (bukan 169.254.x.x APIPA), subnet mask, gateway, dan DNS yang benar; 2) ping 127.0.0.1 untuk memastikan stack TCP/IP dan NIC lokal normal; 3) ping alamat Default Gateway (mis. 192.168.10.1) untuk menguji koneksi fisik/LAN ke router; 4) ping IP publik (mis. 8.8.8.8) untuk memastikan koneksi WAN/internet dan routing berjalan; 5) ping nama domain atau nslookup simonmurd.com untuk memastikan resolusi DNS berfungsi (bisa dilanjutkan tracert bila putus di jalur router luar).',
          rubrik_penilaian:
            'Skor 4: 5 langkah berurutan logis lengkap dengan perintah CLI dan tujuannya; Skor 3: 4 langkah lengkap; Skor 2: Hanya 2–3 perintah tanpa alur; Skor 1: Tidak tepat.',
        },
      ],
      praktik:
        '1. Perencanaan Subnetting & Tabel Alokasi IP Lab Sekolah: Pecahlah blok jaringan 192.168.50.0/26 menjadi 4 subnet lengkap (Lab TJKT 1, Lab TJKT 2, Ruang Guru, dan Ruang TU). Susun tabel dokumentasi berisi Nama Ruangan, Network ID, Subnet Mask, IP Gateway (host pertama), Rentang IP Klien/DHCP, serta Broadcast Address, lalu buktikan tidak ada rentang yang tumpang tindih.\n2. Praktik Konfigurasi IP & Pengujian Konektivitas Bertahap: Konfigurasikan IP statis/DHCP pada 2 PC (langsung di lab atau simulasi Cisco Packet Tracer), jalankan pengujian bertahap (ipconfig /all, ping 127.0.0.1, ping peer/gateway, ping 8.8.8.8, nslookup, dan tracert), dokumentasikan tangkapan layar/output CLI, serta tuliskan analisis jika disimulasikan 1 kasus kesalahan subnet mask atau DNS.',
      praktik_detail: [
        {
          nomor: 1,
          judul: 'Perencanaan Subnetting & Tabel Alokasi IP Lab Sekolah',
          instruksi:
            'Pecahlah blok jaringan 192.168.50.0/26 menjadi 4 subnet lengkap (Lab TJKT 1, Lab TJKT 2, Ruang Guru, dan Ruang TU). Susun tabel dokumentasi berisi Nama Ruangan, Network ID, Subnet Mask, IP Gateway (host pertama), Rentang IP Klien/DHCP, serta Broadcast Address, lalu buktikan tidak ada rentang yang tumpang tindih.',
          panduan_kerja:
            '1) Tentukan subnet mask desimal dan blok kelipatan dari /26; 2) Hitung kapasitas host valid per ruangan (2^6 − 2 = 62); 3) Petakan 4 blok subnet (.0–.63, .64–.127, .128–.191, .192–.255) ke masing-masing ruangan; 4) Tetapkan host pertama tiap subnet sebagai Default Gateway dan sisihkan 5 IP awal untuk perangkat statis (AP/printer/server); 5) Buat verifikasi tertulis bahwa seluruh rentang bebas overlap.',
          rubrik_penilaian:
            'Akurasi Mask & Blok Subnet /26 (30%), Ketepatan Network ID, Host Valid & Broadcast 4 Ruangan (35%), Pembagian Gateway & Reservasi Statis/DHCP (20%), Kerapian Tabel Dokumentasi (15%).',
        },
        {
          nomor: 2,
          judul: 'Praktik Konfigurasi IP & Pengujian Konektivitas Bertahap',
          instruksi:
            'Konfigurasikan IP statis/DHCP pada 2 PC (langsung di lab atau simulasi Cisco Packet Tracer), jalankan pengujian bertahap (ipconfig /all, ping 127.0.0.1, ping peer/gateway, ping 8.8.8.8, nslookup, dan tracert), dokumentasikan tangkapan layar/output CLI, serta tuliskan analisis jika disimulasikan 1 kasus kesalahan subnet mask atau DNS.',
          panduan_kerja:
            '1) Atur IP Address, Subnet Mask, Gateway, dan DNS sesuai rancangan guru; 2) Verifikasi dengan ipconfig /all (atau ip addr); 3) Lakukan ping 127.0.0.1, ping PC rekan/gateway, ping 8.8.8.8, dan nslookup domain; 4) Catat nilai time (ms) dan TTL; 5) Ubah sementara subnet mask atau DNS menjadi salah untuk mengamati pesan error, lalu kembalikan ke pengaturan normal dan tulis kesimpulannya.',
          rubrik_penilaian:
            'Ketepatan Konfigurasi 4 Parameter IPv4 (30%), Kelengkapan 5 Tahap Uji CLI & Bukti Output (30%), Ketajaman Analisis Simulasi Gangguan (25%), K3LH & Pengembalian Setting Lab Normal (15%).',
        },
      ],
    },
    visual_assets: [
      {
        id: 'vis-ipv4-hero',
        placement: 'hero',
        target_sub_kode: 'hero',
        type: 'SVG',
        judul: 'Anatomi IPv4 32-Bit, Subnetting CIDR & Uji Jaringan',
        caption: 'Visualisasi pembagian 4 oktet biner/desimal pada 192.168.10.25/26 beserta Network ID, rentang host valid, dan langkah uji CLI.',
        svg_code: SVG_IPV4_HERO,
        token_cost: 0,
        consistency_note: 'Selaras dengan Sub-bab A, B, dan C Bab 5 Dasar-Dasar TJKT.',
      },
      {
        id: 'vis-ipv4-cidr-table',
        placement: 'inline',
        target_sub_kode: 'B',
        type: 'MOCKUP_HTML',
        judul: 'Tabel Referensi Cepat Subnetting CIDR (/24 hingga /30)',
        caption: 'Panduan cepat konversi prefix CIDR, subnet mask desimal, blok subnet oktet ke-4, dan jumlah host valid.',
        mockup_html:
          '<table style="width:100%;border-collapse:collapse;font-size:12.5px;line-height:1.5;color:#0f172a;background:#ffffff;border:1px solid #cbd5e1;"><thead><tr style="background:#0f172a;color:#f8fafc;"><th style="padding:7px 10px;border:1px solid #334155;text-align:center;">CIDR</th><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Subnet Mask</th><th style="padding:7px 10px;border:1px solid #334155;text-align:center;">Subnet (/24)</th><th style="padding:7px 10px;border:1px solid #334155;text-align:center;">Blok IP</th><th style="padding:7px 10px;border:1px solid #334155;text-align:center;">Host Valid</th><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Contoh Penggunaan</th></tr></thead><tbody><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">/24</td><td style="padding:7px 10px;border:1px solid #cbd5e1;"><code>255.255.255.0</code></td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">1</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">256</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">254</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Wi-Fi sekolah / LAN besar</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">/25</td><td style="padding:7px 10px;border:1px solid #cbd5e1;"><code>255.255.255.128</code></td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">2</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">128</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">126</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Gedung / gabungan 3 lab</td></tr><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">/26</td><td style="padding:7px 10px;border:1px solid #cbd5e1;"><code>255.255.255.192</code></td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">4</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">64</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">62</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Lab komputer besar / guru</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">/27</td><td style="padding:7px 10px;border:1px solid #cbd5e1;"><code>255.255.255.224</code></td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">8</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">32</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">30</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">1 ruang lab (&#8804;30 perangkat)</td></tr><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">/28</td><td style="padding:7px 10px;border:1px solid #cbd5e1;"><code>255.255.255.240</code></td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">16</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">16</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">14</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Ruang TU / kelompok server</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">/29</td><td style="padding:7px 10px;border:1px solid #cbd5e1;"><code>255.255.255.248</code></td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">32</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">8</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">6</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Blok manajemen kecil / DMZ</td></tr><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">/30</td><td style="padding:7px 10px;border:1px solid #cbd5e1;"><code>255.255.255.252</code></td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">64</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">4</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">2</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Link point-to-point router</td></tr></tbody></table>',
        token_cost: 0,
        consistency_note: 'Mendukung rumus dan latihan perhitungan subnetting pada Sub-bab B.',
      },
      {
        id: 'vis-ipv4-cli-table',
        placement: 'inline',
        target_sub_kode: 'C',
        type: 'MOCKUP_HTML',
        judul: 'Daftar Perintah CLI Pengujian & Diagnostik Jaringan',
        caption: 'Ringkasan utilitas dasar Windows/Linux untuk memverifikasi alamat IP, konektivitas ICMP, rute router, dan resolusi DNS.',
        mockup_html:
          '<table style="width:100%;border-collapse:collapse;font-size:12.5px;line-height:1.5;color:#0f172a;background:#ffffff;border:1px solid #cbd5e1;"><thead><tr style="background:#0f172a;color:#f8fafc;"><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Windows / Linux</th><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Fungsi Utama</th><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Indikator Normal / Catatan</th></tr></thead><tbody><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;"><code>ipconfig /all</code><br/><code>ip addr</code></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Menampilkan IP, mask, gateway, DNS &amp; MAC</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Pastikan bukan <code>169.254.x.x</code> (APIPA).</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;"><code>ping 127.0.0.1</code></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Uji loopback TCP/IP &amp; NIC lokal</td><td style="padding:7px 10px;border:1px solid #cbd5e1;"><code>Reply</code> &lt;1 ms menandakan NIC &amp; driver sehat.</td></tr><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;"><code>ping [gateway / 8.8.8.8]</code></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Uji konektivitas LAN &amp; internet (ICMP)</td><td style="padding:7px 10px;border:1px solid #cbd5e1;"><em>Timeout</em> = firewall/putus; <em>Unreachable</em> = rute/subnet salah.</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;"><code>nslookup domain</code></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Menguji penerjemahan domain ke IP (DNS)</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Mengembalikan alamat IP server jika DNS aktif.</td></tr><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;"><code>tracert</code> / <code>traceroute</code></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Melacak daftar lompatan (hop) router</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Menunjukkan titik hop tempat paket mulai terhenti.</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;"><code>arp -a</code></td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Melihat tabel pemetaan IP ke MAC lokal</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Membantu mendeteksi konflik IP di satu LAN.</td></tr></tbody></table>',
        token_cost: 0,
        consistency_note: 'Mendukung urutan troubleshooting bertahap pada Sub-bab C.',
      },
    ],
    catatan_audit_ai: [],
  },
  {
    id: 'bab-6-layanan-keamanan-cloud-x-tjkt',
    blogger_post_id: '',
    blogger_url: '',
    status: 'draft',
    updated_at: '2026-04-21T08:00:00.000Z',
    meta: {
      nomor_bab: 'Bab 6',
      judul_bab: 'Layanan Jaringan Dasar, Keamanan Jaringan & Pengenalan Cloud',
      mapel: 'Dasar-Dasar TJKT (Kelas X)',
      kd_pengetahuan:
        '3.6 Memahami fungsi layanan jaringan TCP/IP dasar (DNS, DHCP, HTTP/HTTPS, FTP, SSH), prinsip dasar keamanan jaringan (CIA Triad), serta konsep layanan komputasi awan (Cloud Computing).',
      kd_keterampilan:
        '4.6 Mengidentifikasi port dan fungsi layanan jaringan, menerapkan langkah pengamanan dasar perangkat/Wi-Fi, serta memilih model layanan cloud yang sesuai kebutuhan.',
      labels: ['Dasar TJKT', 'Kelas X', 'Layanan Jaringan', 'Keamanan Jaringan', 'Cloud Computing', 'Cybersecurity', 'Materi SMK'],
      seo_description:
        'Modul Dasar-Dasar TJKT Kelas X Bab 6: layanan jaringan (DNS, HTTP/HTTPS, SSH, FTP), CIA Triad & keamanan Wi-Fi/firewall, serta IaaS, PaaS, SaaS.',
    },
    pendahuluan: {
      teks_pengantar:
        'Koneksi fisik kabel LAN (Bab 4) dan pengalamatan IPv4 yang benar (Bab 5) hanyalah jalan raya digital; manfaat nyata jaringan komputer baru terasa ketika berbagai layanan berjalan di atasnya—mulai dari membuka situs web, mengirim surel, berbagi berkas, hingga mengelola server dari jarak jauh. Namun, setiap layanan yang terbuka ke internet juga membawa risiko serangan siber. Pada bab penutup Dasar-Dasar TJKT ini, Anda akan mempelajari layanan jaringan TCP/UDP beserta nomor port standarnya, prinsip keamanan jaringan berbasis CIA Triad, serta pengenalan komputasi awan (Cloud Computing) yang menjadi tulang punggung teknologi modern.',
      pertanyaan_pemantik:
        'Saat Anda mengakses situs web melalui Wi-Fi publik di kafe, mengapa tanda gembok HTTPS sangat penting dan ancaman apa yang mengintai jika Anda tetap memasukkan kata sandi pada situs HTTP biasa?',
    },
    sub_bab: [
      {
        kode_sub: 'A',
        judul_sub: 'Arsitektur Client–Server & Layanan Jaringan Dasar (Port TCP/UDP)',
        uraian_html:
          '<p>Pada jaringan komputer, interaksi antarperangkat umumnya memakai model <strong>Client–Server</strong> (komputer klien mengirim permintaan dan server menyediakan layanan 24/7 secara terpusat) atau <strong>Peer-to-Peer (P2P)</strong> (setiap komputer dapat bertindak sebagai pengirim sekaligus penyedia data secara setara untuk skala kecil). Pada lapisan transport, lalu lintas layanan diantar menggunakan dua protokol utama: <strong>TCP (<em>Transmission Control Protocol</em>)</strong> yang bersifat <em>connection-oriented</em>, melakukan <em>3-way handshake</em> (<code>SYN → SYN-ACK → ACK</code>), serta menjamin paket tiba utuh dan berurutan (cocok untuk web, email, SSH, FTP); dan <strong>UDP (<em>User Datagram Protocol</em>)</strong> yang bersifat <em>connectionless</em>, lebih cepat, dan berlatensi rendah tanpa pengiriman ulang otomatis (cocok untuk DNS query, DHCP, streaming, dan VoIP).</p><p>Agar satu server fisik dapat menjalankan banyak aplikasi secara bersamaan, setiap layanan dibedakan menggunakan <strong>nomor port logis (0–65535)</strong>, khususnya rentang <em>well-known ports</em> (<code>0–1023</code>). Beberapa layanan jaringan wajib yang harus dikuasai siswa TJKT meliputi: <strong>DNS</strong> (port <code>53</code> UDP/TCP) penerjemah nama domain ke alamat IP; <strong>DHCP</strong> (port <code>67/68</code> UDP) pemberi IP otomatis; <strong>HTTP</strong> (port <code>80</code> TCP) layanan web tanpa enkripsi dan <strong>HTTPS</strong> (port <code>443</code> TCP) layanan web terenkripsi <strong>TLS/SSL</strong>; <strong>FTP</strong> (port <code>20</code> data &amp; <code>21</code> kontrol TCP) untuk transfer berkas; <strong>SSH</strong> (port <code>22</code> TCP) untuk kendali jarak jauh berbasis teks terenkripsi (menggantikan <strong>Telnet</strong> port <code>23</code> yang mengirim kata sandi dalam teks polos); serta layanan email yaitu <strong>SMTP</strong> (<code>25/587</code> kirim email), <strong>IMAP</strong> (<code>143/993</code> sinkronisasi kotak masuk di server), dan <strong>POP3</strong> (<code>110/995</code> unduh email ke perangkat).</p>',
        info_tik:
          'Jangan pernah membuka layanan Telnet (port 23) atau FTP polos di jaringan publik/internet karena username dan password terkirim sebagai plaintext (mudah dibaca dengan Wireshark). Selalu gunakan pengganti terenkripsinya: SSH (port 22) dan SFTP/FTPS.',
        arti_kata: [
          {
            istilah: 'Port Jaringan',
            definisi: 'Nomor pintu logis 16-bit (0–65535) yang membedakan layanan atau aplikasi spesifik yang berjalan di atas alamat IP yang sama.',
          },
          {
            istilah: 'HTTPS / TLS',
            definisi: 'Hypertext Transfer Protocol Secure, versi aman HTTP (port 443) yang mengenkripsi komunikasi antara browser dan server web memakai sertifikat TLS/SSL.',
          },
          {
            istilah: 'SSH (Secure Shell)',
            definisi: 'Protokol administrasi server/router jarak jauh berbasis CLI (port 22) yang seluruh sesi dan kredensialnya dienkripsi.',
          },
        ],
        contoh_soal: {
          soal: 'Seorang teknisi lab TJKT ingin meremote router Linux di ruang server dari meja guru secara aman agar kata sandinya tidak dapat disadap. Protokol dan nomor port apa yang harus dipilih, dan mengapa Telnet tidak disarankan?',
          penyelesaian:
            'Teknisi harus memilih protokol SSH (Secure Shell) pada port 22 TCP karena seluruh proses autentikasi dan perintah CLI dikirim dalam bentuk terenkripsi. Telnet (port 23 TCP) tidak disarankan karena mengirimkan username, password, dan seluruh data sesi dalam format teks polos (plaintext) yang sangat mudah ditangkap menggunakan aplikasi packet sniffer.',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Jelaskan perbedaan cara kerja dan contoh penggunaan protokol transport TCP versus UDP.',
            'Sebutkan perbedaan fungsi antara SMTP, IMAP, dan POP3 pada layanan surat elektronik (email).',
          ],
          praktikum: [
            'Amati ikon keamanan (HTTPS / sertifikat TLS) pada 3 situs edukasi di browser Anda, lalu catat penerbit sertifikat (CA) dan masa berlakunya.',
          ],
          eksperimen: [
            'Jalankan perintah netstat -ano (Windows) atau ss -tuln (Linux) di Terminal untuk melihat daftar port TCP/UDP yang sedang aktif (LISTENING) di komputer Anda.',
          ],
        },
      },
      {
        kode_sub: 'B',
        judul_sub: 'Prinsip Dasar Keamanan Jaringan (CIA Triad), Ancaman & Proteksi',
        uraian_html:
          '<p>Fondasi utama keamanan informasi dan jaringan komputer di seluruh dunia dirumuskan dalam <strong>CIA Triad</strong>:</p><ul><li><strong>Confidentiality (Kerahasiaan):</strong> Menjamin data hanya dapat diakses oleh pihak yang berhak melalui enkripsi, kata sandi kuat, autentikasi dua faktor (<strong>2FA/MFA</strong>), dan kontrol hak akses.</li><li><strong>Integrity (Keutuhan):</strong> Menjamin data tetap asli, akurat, dan tidak dimodifikasi atau dirusak secara ilegal selama disimpan maupun dikirim (dijaga dengan <em>hashing</em> seperti SHA-256 dan tanda tangan digital).</li><li><strong>Availability (Ketersediaan):</strong> Menjamin sistem, server, dan jaringan selalu siap diakses saat dibutuhkan oleh pengguna sah (didukung <em>backup</em>, UPS, jalur redundan, dan mitigasi gangguan).</li></ul><p>Ancaman siber yang paling sering menyerang pengguna dan jaringan sekolah antara lain: <strong>Malware</strong> (virus, worm, trojan, serta <strong>ransomware</strong> yang mengenkripsi seluruh berkas lalu meminta tebusan), <strong>Phishing / Social Engineering</strong> (tautan, email, atau halaman login palsu untuk mencuri password/OTP), <strong>Man-in-the-Middle (MitM)</strong> (penyadapan lalu lintas di Wi-Fi publik tidak terenkripsi), <strong>Brute Force</strong> (percobaan menebak ribuan kombinasi kata sandi secara otomatis), serta <strong>DoS/DDoS</strong> (membanjiri server dengan trafik palsu hingga lumpuh/tidak bisa diakses).</p><p>Langkah <strong>proteksi dasar berlapis</strong> yang wajib diterapkan: aktifkan <strong>Firewall</strong> untuk menyaring paket masuk/keluar berdasarkan aturan IP dan port; amankan Wi-Fi dengan enkripsi <strong>WPA2-AES atau WPA3</strong> (hindari WEP yang mudah dibobol dalam hitungan menit); ganti <em>username/password default</em> router &amp; Access Point; lakukan <em>update patch</em> sistem operasi secara rutin; terapkan <strong>2FA/MFA</strong> dan prinsip <strong>Least Privilege</strong> (beri hak akses seperlunya); serta jalankan strategi <strong>Backup 3-2-1</strong> (<strong>3</strong> salinan data, di <strong>2</strong> jenis media penyimpanan berbeda, dengan minimal <strong>1</strong> salinan tersimpan di lokasi terpisah/<em>offsite</em> atau cloud).</p>',
        info_tik:
          'Menurut berbagai laporan keamanan siber global, sebagian besar insiden kebocoran data justru berawal dari faktor manusia (human error) seperti mengklik tautan phishing atau memakai ulang kata sandi lemah—bukan semata kelemahan perangkat keras jaringan.',
        arti_kata: [
          {
            istilah: 'CIA Triad',
            definisi: 'Tiga pilar utama keamanan informasi: Confidentiality (kerahasiaan), Integrity (keutuhan), dan Availability (ketersediaan).',
          },
          {
            istilah: 'Firewall',
            definisi: 'Sistem keamanan jaringan (perangkat keras maupun lunak) yang memantau dan menyaring lalu lintas masuk/keluar berdasarkan aturan tertentu.',
          },
          {
            istilah: 'Ransomware',
            definisi: 'Jenis perangkat lunak berbahaya (malware) yang mengunci/mengenkripsi berkas korban dan menuntut pembayaran tebusan agar akses dikembalikan.',
          },
        ],
        contoh_soal: {
          soal: 'Server ujian sekolah (CBT) terkena serangan ransomware sehingga seluruh soal dan nilai siswa terkunci dan tidak dapat diakses saat ulangan berlangsung. Pilar CIA Triad apa yang terdampak, dan dua langkah pencegahan paling efektif agar kejadian serupa tidak melumpuhkan ujian?',
          penyelesaian:
            'Pilar yang terdampak langsung adalah Availability (layanan dan berkas tidak bisa diakses) serta Integrity (berkas asli diubah/dienkripsi tanpa izin; jika data juga dicuri sebelum dienkripsi, Confidentiality ikut terdampak). Dua pencegahan paling efektif: (1) Menerapkan strategi backup 3-2-1 yang terisolasi/offline sehingga server dapat segera dipulihkan tanpa membayar tebusan; (2) Memperketat firewall, rutin memperbarui patch keamanan OS/aplikasi CBT, menonaktifkan port tidak perlu, serta menggunakan akun non-admin dengan 2FA.',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Berikan masing-masing 1 contoh nyata gangguan yang melanggar Confidentiality, Integrity, dan Availability di lingkungan sekolah.',
            'Jelaskan arti aturan strategi pencadangan data Backup 3-2-1.',
          ],
          praktikum: [
            'Periksa status Windows Defender Firewall (atau UFW di Linux), pembaruan keamanan OS, dan metode enkripsi Wi-Fi (WPA2/WPA3) pada perangkat belajar Anda.',
          ],
          eksperimen: [],
        },
      },
      {
        kode_sub: 'C',
        judul_sub: 'Pengenalan Komputasi Awan (Cloud Computing) & Model Layanan',
        uraian_html:
          '<p><strong>Cloud Computing (Komputasi Awan)</strong> adalah model penyediaan sumber daya TI—seperti server komputasi, ruang penyimpanan, basis data, dan aplikasi—secara <strong>on-demand melalui internet</strong> tanpa harus membeli dan merawat seluruh server fisik sendiri di ruang sekolah. Keunggulan utamanya meliputi <strong>skalabilitas elastis</strong> (kapasitas CPU/RAM mudah dinaikkan saat ujian serentak dan diturunkan kembali setelah selesai), akses lintas perangkat dari mana saja, efisiensi biaya dengan pola <strong>pay-as-you-go</strong> (bayar sesuai pemakaian), serta dukungan keandalan <em>data center</em> global.</p><p>Berdasarkan tingkat pengelolaan antara penyedia cloud dan pengguna, terdapat tiga <strong>Model Layanan Cloud (Service Models)</strong>:</p><ul><li><strong>IaaS (<em>Infrastructure as a Service</em>):</strong> Penyedia menyiapkan infrastruktur dasar virtual (Virtual Machine/VM, storage, jaringan), sedangkan pengguna mengelola sendiri sistem operasi, <em>runtime</em>, keamanan OS, dan aplikasinya. Contoh: <em>Google Compute Engine, AWS EC2, Microsoft Azure VM, VPS</em>.</li><li><strong>PaaS (<em>Platform as a Service</em>):</strong> Penyedia mengelola infrastruktur sekaligus sistem operasi dan <em>runtime</em>; pengembang cukup mengunggah kode aplikasi dan datanya. Contoh: <em>Google App Engine, Cloud Run, Vercel, Heroku</em>.</li><li><strong>SaaS (<em>Software as a Service</em>):</strong> Aplikasi siap pakai yang langsung dijalankan pengguna melalui browser atau aplikasi seluler tanpa memikirkan server maupun kode. Contoh: <em>Google Workspace (Gmail, Docs, Drive, Classroom), Microsoft 365, Canva, LMS berbasis cloud</em>.</li></ul><p>Sementara dari sisi kepemilikan dan lokasi infrastrukturnya, dikenal tiga <strong>Model Deployment</strong>: <strong>Public Cloud</strong> (infrastruktur bersama milik penyedia global, hemat dan cepat), <strong>Private Cloud</strong> (infrastruktur khusus satu organisasi/<em>on-premise</em> untuk regulasi data sangat sensitif), dan <strong>Hybrid Cloud</strong> (menggabungkan server lokal/private dengan public cloud—misalnya data utama rapor disimpan lokal sambil dicadangkan otomatis ke cloud).</p>',
        info_tik:
          'Cloud bukan berarti data melayang di udara; semua berkas tetap tersimpan pada ribuan server fisik di dalam pusat data (data center) super aman yang dilengkapi pendingin presisi, genset redundan, dan koneksi fiber optik berkecepatan tinggi.',
        arti_kata: [
          {
            istilah: 'IaaS',
            definisi: 'Infrastructure as a Service, layanan cloud yang menyewakan sumber daya infrastruktur virtual seperti VM, disk storage, dan jaringan.',
          },
          {
            istilah: 'PaaS',
            definisi: 'Platform as a Service, layanan cloud yang menyediakan lingkungan siap deploy aplikasi sehingga pengguna fokus pada kode dan data.',
          },
          {
            istilah: 'SaaS',
            definisi: 'Software as a Service, perangkat lunak berbasis cloud yang langsung siap digunakan pengguna akhir melalui browser internet.',
          },
        ],
        contoh_soal: {
          soal: 'Sebuah SMK ingin (a) melaksanakan pengumpulan tugas online dengan cepat bagi 600 siswa tanpa tim programmer, dan (b) menyediakan server Linux kosong untuk latihan administrasi sistem siswa kelas XI TJKT. Model layanan cloud apa yang paling tepat untuk masing-masing kebutuhan?',
          penyelesaian:
            'Untuk kebutuhan (a), pilih SaaS (misalnya Google Classroom / Google Workspace for Education) karena langsung siap pakai lewat browser tanpa konfigurasi server atau pemrograman. Untuk kebutuhan (b), pilih IaaS (misalnya Virtual Machine / VPS di cloud) karena siswa membutuhkan akses root penuh ke sistem operasi Linux untuk berlatih instalasi layanan, firewall, dan administrasi server.',
        },
        zona_aktivitas: {
          uji_pengetahuan: [
            'Bandingkan tanggung jawab pengguna pada model layanan cloud IaaS, PaaS, dan SaaS.',
            'Kapan sebuah instansi seperti rumah sakit atau sekolah sebaiknya memilih Hybrid Cloud dibanding sepenuhnya Public Cloud?',
          ],
          praktikum: [
            'Daftarlah 6 layanan digital yang rutin Anda gunakan setiap minggu, lalu kelompokkan masing-masing ke kategori IaaS, PaaS, atau SaaS disertai alasannya.',
          ],
          eksperimen: [
            'Rancang skema penyimpanan dokumen praktik kelas Anda menerapkan prinsip sinkronisasi cloud sekaligus cadangan lokal (Hybrid / Backup 3-2-1).',
          ],
        },
      },
    ],
    rangkuman: [
      'Model Client–Server memisahkan layanan jaringan menggunakan nomor port TCP (andal, 3-way handshake) dan UDP (cepat, connectionless), seperti DNS (53), DHCP (67/68), HTTP (80), HTTPS (443), SSH (22), dan FTP (20/21).',
      'Keamanan jaringan berlandaskan CIA Triad: Confidentiality (kerahasiaan), Integrity (keutuhan), dan Availability (ketersediaan) untuk menangkal malware/ransomware, phishing, MitM, brute force, dan DDoS.',
      'Proteksi dasar berlapis meliputi Firewall, enkripsi HTTPS/TLS dan SSH, keamanan Wi-Fi WPA2-AES/WPA3, update patch OS rutin, 2FA/MFA, serta strategi pencadangan Backup 3-2-1.',
      'Cloud Computing menghadirkan sumber daya TI elastis on-demand melalui tiga model layanan utama—IaaS (infrastruktur virtual), PaaS (platform deploy aplikasi), dan SaaS (aplikasi siap pakai)—serta deployment Public, Private, dan Hybrid Cloud.',
    ],
    ulangan_akhir: {
      pilihan_ganda: [
        {
          nomor: 1,
          pertanyaan: 'Layanan jaringan yang bertugas menerjemahkan nama domain seperti simonmurd.com menjadi alamat IP numerik beserta nomor port standarnya adalah ....',
          opsi: [
            'DHCP — port 21',
            'DNS — port 53',
            'SSH — port 22',
            'SMTP — port 80',
            'FTP — port 443',
          ],
          kunci: 'b',
          pembahasan: 'DNS (Domain Name System) beroperasi pada port 53 (UDP untuk query standar dan TCP untuk zone transfer/paket besar) untuk resolusi domain ke IP.',
        },
        {
          nomor: 2,
          pertanyaan: 'Keunggulan utama protokol HTTPS (port 443) dibandingkan HTTP (port 80) saat mengakses situs web adalah ....',
          opsi: [
            'tidak memerlukan alamat IP maupun DNS untuk dibuka',
            'hanya dapat berjalan menggunakan kabel fiber optik',
            'menghapus kebutuhan firewall di sisi server sepenuhnya',
            'mengenkripsi pertukaran data dengan TLS/SSL sehingga terlindungi dari penyadapan',
            'menggunakan protokol UDP agar tidak perlu jabat tangan koneksi',
          ],
          kunci: 'd',
          pembahasan: 'HTTPS menambahkan lapisan enkripsi TLS/SSL di atas HTTP sehingga data sensitif seperti kata sandi dan formulir tidak dapat dibaca pihak ketiga.',
        },
        {
          nomor: 3,
          pertanyaan: 'Protokol administrasi server jarak jauh berbasis teks (CLI) yang aman dan terenkripsi pada port 22 sebagai pengganti Telnet (port 23) adalah ....',
          opsi: ['SSH (Secure Shell)', 'POP3', 'DHCP', 'HTTP', 'ARP'],
          kunci: 'a',
          pembahasan: 'SSH (Secure Shell, port 22 TCP) mengenkripsi seluruh sesi login dan perintah CLI, menggantikan Telnet (port 23) yang berbasis teks polos.',
        },
        {
          nomor: 4,
          pertanyaan: 'Karakteristik utama protokol transport TCP dibandingkan UDP adalah ....',
          opsi: [
            'tidak mengenal nomor port tujuan',
            'hanya digunakan pada jaringan nirkabel Bluetooth',
            'connectionless tanpa pengecekan ulang paket hilang',
            'hanya mendukung pengiriman satu arah tanpa balasan',
            'connection-oriented dengan 3-way handshake dan jaminan pengiriman paket andal',
          ],
          kunci: 'e',
          pembahasan: 'TCP membangun sesi melalui 3-way handshake (SYN, SYN-ACK, ACK) dan memastikan paket diterima utuh serta berurutan.',
        },
        {
          nomor: 5,
          pertanyaan: 'Dalam prinsip keamanan informasi CIA Triad, aspek Integrity (keutuhan) berarti ....',
          opsi: [
            'server harus menyala 24 jam penuh tanpa pemadaman listrik',
            'jaringan Wi-Fi sekolah dibiarkan terbuka tanpa kata sandi',
            'menjamin keaslian dan keutuhan data agar tidak diubah atau dirusak pihak tidak berwenang',
            'meningkatkan kecepatan unduh internet ke seluruh klien',
            'membagikan akun administrator yang sama kepada semua siswa',
          ],
          kunci: 'c',
          pembahasan: 'Integrity memastikan data tetap akurat dan tidak dimodifikasi secara tidak sah selama penyimpanan maupun transmisi.',
        },
        {
          nomor: 6,
          pertanyaan: 'Serangan rekayasa sosial yang menipu korban melalui email, pesan singkat, atau situs login palsu agar menyerahkan kata sandi dan kode OTP disebut ....',
          opsi: ['Defragmentasi', 'Phishing', 'Subnetting', 'Crimping', 'Caching'],
          kunci: 'b',
          pembahasan: 'Phishing memanfaatkan penyamaran identitas/tautan palsu (social engineering) untuk mencuri kredensial atau informasi sensitif korban.',
        },
        {
          nomor: 7,
          pertanyaan: 'Jenis malware yang mengenkripsi seluruh berkas penting pada komputer atau server korban lalu meminta tebusan untuk kunci dekripsinya adalah ....',
          opsi: ['Adware ringan', 'Driver VGA', 'Firmware BIOS', 'Ransomware', 'Patch keamanan'],
          kunci: 'd',
          pembahasan: 'Ransomware menyandikan data korban sehingga tidak dapat diakses dan menuntut pembayaran tebusan agar kunci pemulihan diberikan.',
        },
        {
          nomor: 8,
          pertanyaan: 'Standar enkripsi keamanan Wi-Fi yang direkomendasikan untuk mengamankan Access Point di laboratorium sekolah modern adalah ....',
          opsi: ['WPA2-AES atau WPA3', 'WEP 64-bit', 'Open Network tanpa enkripsi', 'Telnet plaintext', 'Hub half-duplex'],
          kunci: 'a',
          pembahasan: 'WPA2-AES dan WPA3 menggunakan enkripsi modern yang kuat, sedangkan WEP sudah usang dan sangat mudah diretas.',
        },
        {
          nomor: 9,
          pertanyaan: 'Dalam strategi pencadangan data Backup 3-2-1, makna angka "1" adalah ....',
          opsi: [
            'cukup memiliki 1 salinan file di flashdisk yang sama',
            'melakukan backup hanya 1 kali dalam lima tahun',
            'menyimpan seluruh salinan di 1 partisi hard disk yang sama',
            'menghapus data asli setelah 1 hari dibuat',
            'menyimpan minimal 1 salinan cadangan di lokasi terpisah (offsite atau cloud)',
          ],
          kunci: 'e',
          pembahasan: 'Aturan Backup 3-2-1: 3 salinan data, disimpan pada 2 jenis media berbeda, dengan minimal 1 salinan berada di lokasi terpisah (offsite/cloud).',
        },
        {
          nomor: 10,
          pertanyaan: 'Penggunaan Gmail, Google Docs, dan Google Classroom langsung melalui browser tanpa perlu mengelola server fisik, sistem operasi, maupun kode program termasuk model layanan cloud ....',
          opsi: ['IaaS', 'PaaS', 'SaaS', 'LAN Bus', 'BIOS'],
          kunci: 'c',
          pembahasan: 'SaaS (Software as a Service) menyediakan aplikasi jadi berbasis cloud yang langsung dipakai pengguna akhir melalui browser.',
        },
      ],
      esai: [
        {
          nomor: 1,
          pertanyaan: 'Sebutkan fungsi dan nomor port standar dari lima layanan jaringan berikut: DNS, DHCP, HTTPS, SSH, dan FTP!',
          kunci_jawaban:
            '1) DNS (port 53 UDP/TCP): menerjemahkan nama domain menjadi alamat IP; 2) DHCP (port 67/68 UDP): memberikan konfigurasi IP, mask, gateway, dan DNS otomatis ke klien; 3) HTTPS (port 443 TCP): melayani halaman web dengan enkripsi TLS/SSL; 4) SSH (port 22 TCP): akses kendali/remote server berbasis CLI secara terenkripsi; 5) FTP (port 20 data / 21 kontrol TCP): mentransfer berkas antara klien dan server.',
          rubrik_penilaian:
            'Skor 4: Kelima layanan beserta fungsi dan port-nya tepat 100%; Skor 3: 4 layanan lengkap; Skor 2: 2–3 layanan tepat; Skor 1: Kurang dari 2 tepat.',
        },
        {
          nomor: 2,
          pertanyaan: 'Jelaskan secara singkat tiga pilar CIA Triad (Confidentiality, Integrity, Availability) dan sebutkan satu contoh kontrol keamanan untuk masing-masing pilar!',
          kunci_jawaban:
            'Confidentiality menjaga kerahasiaan data agar hanya diakses pihak berwenang (contoh kontrol: enkripsi HTTPS/WPA3, password kuat, 2FA). Integrity menjaga keaslian/keutuhan data agar tidak diubah ilegal (contoh kontrol: hashing SHA-256, tanda tangan digital, kontrol hak akses). Availability menjaga ketersediaan sistem agar selalu siap diakses saat dibutuhkan (contoh kontrol: backup 3-2-1, UPS, server/jalur redundan, proteksi DDoS).',
          rubrik_penilaian:
            'Skor 4: Ketiga pilar + contoh kontrol konkret tepat semua; Skor 3: 3 pilar tepat, 1 contoh kurang spesifik; Skor 2: Hanya 2 pilar tepat; Skor 1: Tidak sesuai.',
        },
        {
          nomor: 3,
          pertanyaan: 'Mengapa pengguna dilarang memasukkan kata sandi perbankan atau akun penting melalui situs HTTP saat terhubung ke Wi-Fi publik terbuka, dan ancaman apa yang dapat terjadi?',
          kunci_jawaban:
            'Wi-Fi publik terbuka tidak mengenkripsi gelombang radio dan situs HTTP (port 80) mengirim data dalam bentuk teks polos (plaintext). Kondisi ini rentan terhadap serangan Man-in-the-Middle (MitM) atau packet sniffing di mana penyerang dalam jaringan yang sama dapat menyadap username, password, maupun sesi login secara langsung. Pengguna harus memastikan situs memakai HTTPS, mengaktifkan 2FA, dan menghindari transaksi sensitif di Wi-Fi publik tanpa VPN.',
          rubrik_penilaian:
            'Skor 4: Menyebut plaintext/tanpa enkripsi + ancaman MitM/sniffing + langkah mitigasi; Skor 3: Penjelasan tepat tanpa mitigasi; Skor 2: Terlalu umum; Skor 1: Tidak tepat.',
        },
        {
          nomor: 4,
          pertanyaan: 'Jelaskan perbedaan antara model layanan Cloud Computing IaaS, PaaS, dan SaaS disertai masing-masing satu contoh layanannya!',
          kunci_jawaban:
            'IaaS (Infrastructure as a Service) menyewakan infrastruktur virtual dasar (VM, storage, jaringan) dan pengguna masih mengelola OS serta aplikasi (contoh: Google Compute Engine, AWS EC2, VPS). PaaS (Platform as a Service) menyediakan platform runtime siap deploy sehingga pengguna cukup fokus pada kode aplikasi dan data (contoh: Google App Engine, Cloud Run, Heroku). SaaS (Software as a Service) adalah aplikasi siap pakai lewat browser tanpa mengelola infrastruktur maupun OS (contoh: Google Workspace/Docs, Gmail, Microsoft 365).',
          rubrik_penilaian:
            'Skor 4: Ketiga model dibedakan akurat + masing-masing ada contoh tepat; Skor 3: 3 model tepat, kurang 1 contoh; Skor 2: Tertukar antar-model; Skor 1: Tidak tepat.',
        },
        {
          nomor: 5,
          pertanyaan: 'Jelaskan perbedaan Public Cloud, Private Cloud, dan Hybrid Cloud, lalu berikan alasan mengapa banyak sekolah SMK mulai memanfaatkan Hybrid Cloud!',
          kunci_jawaban:
            'Public Cloud menggunakan infrastruktur bersama milik penyedia pihak ketiga melalui internet (biaya awal rendah, skalabel). Private Cloud didedikasikan khusus untuk satu organisasi (biasanya on-premise) demi kontrol penuh dan kepatuhan data sensitif. Hybrid Cloud menggabungkan keduanya. Banyak sekolah memilih Hybrid Cloud karena layanan lokal berkecepatan LAN (seperti server ujian CBT dan arsip internal) tetap stabil di server sekolah, sementara kolaborasi belajar dan backup offsite memanfaatkan public cloud yang hemat serta mudah diakses dari rumah.',
          rubrik_penilaian:
            'Skor 4: Ketiga deployment tepat + alasan logis penerapan di sekolah; Skor 3: 3 deployment tepat, alasan singkat; Skor 2: Hanya 2 tepat; Skor 1: Kurang relevan.',
        },
      ],
      praktik:
        '1. Audit Keamanan Dasar 10 Titik (Berbasis CIA Triad): Lakukan pemeriksaan keamanan mandiri pada 1 perangkat belajar (PC lab/laptop) dan 1 akun edukasi serta jaringan Wi-Fi yang digunakan. Isi tabel checklist 10 titik (enkripsi Wi-Fi, firewall, update OS, antivirus, kekuatan password, status 2FA, kunci layar otomatis, HTTPS browser, izin aplikasi, dan status backup 3-2-1) beserta status Aman/Perlu Perbaikan dan rekomendasi aksinya.\n2. Perancangan Rekomendasi Layanan Jaringan & Cloud Sekolah/UKM: Pilih studi kasus sebuah SMK atau UKM lokal (minimal 4 kebutuhan layanan, mis. email resmi, situs profil, penyimpanan/backup data, dan server latihan/kasir). Petakan setiap kebutuhan ke model cloud paling efisien (IaaS/PaaS/SaaS), tentukan protokol/port yang dipakai, pilih skema Public/Private/Hybrid, serta tuliskan rencana backup 3-2-1.',
      praktik_detail: [
        {
          nomor: 1,
          judul: 'Audit Keamanan Dasar 10 Titik (Berbasis CIA Triad)',
          instruksi:
            'Lakukan pemeriksaan keamanan mandiri pada 1 perangkat belajar (PC lab/laptop) dan 1 akun edukasi serta jaringan Wi-Fi yang digunakan. Isi tabel checklist 10 titik (enkripsi Wi-Fi, firewall, update OS, antivirus, kekuatan password, status 2FA, kunci layar otomatis, HTTPS browser, izin aplikasi, dan status backup 3-2-1) beserta status Aman/Perlu Perbaikan dan rekomendasi aksinya.',
          panduan_kerja:
            '1) Buat tabel observasi 10 baris (No, Aspek Pemeriksaan, Pilar CIA, Kondisi Temuan, Status, Rencana Perbaikan); 2) Periksa pengaturan Wi-Fi (WPA2/WPA3), Firewall, Windows/Linux Update, dan antivirus tanpa mengubah kebijakan admin lab; 3) Evaluasi keamanan akun (jangan tuliskan kata sandi asli di laporan!); 4) Tandai temuan berisiko dan susun prioritas perbaikannya.',
          rubrik_penilaian:
            'Kelengkapan 10 Titik Observasi (30%), Ketepatan Pemetaan Pilar CIA Triad (25%), Realisme Rekomendasi Perbaikan (30%), Etika Privasi / Tidak Membocorkan Password (15%).',
        },
        {
          nomor: 2,
          judul: 'Perancangan Rekomendasi Layanan Jaringan & Cloud Sekolah/UKM',
          instruksi:
            'Pilih studi kasus sebuah SMK atau UKM lokal (minimal 4 kebutuhan layanan, mis. email resmi, situs profil, penyimpanan/backup data, dan server latihan/kasir). Petakan setiap kebutuhan ke model cloud paling efisien (IaaS/PaaS/SaaS), tentukan protokol/port yang dipakai, pilih skema Public/Private/Hybrid, serta tuliskan rencana backup 3-2-1.',
          panduan_kerja:
            '1) Tentukan profil singkat organisasi dan 4–5 kebutuhan layanannya; 2) Petakan tiap layanan ke IaaS, PaaS, atau SaaS beserta contoh platform nyata; 3) Cantumkan protokol & port utama yang digunakan (mis. HTTPS 443, SSH 22, SMTP 587); 4) Tentukan model deployment (Public/Private/Hybrid) dan gambarkan skema alur backup 3-2-1.',
          rubrik_penilaian:
            'Ketepatan Pemilihan Model IaaS/PaaS/SaaS (30%), Akurasi Identifikasi Protokol & Port (25%), Kelayakan Deployment & Strategi Backup 3-2-1 (30%), Kerapian & Kejelasan Presentasi Tabel (15%).',
        },
      ],
    },
    visual_assets: [
      {
        id: 'vis-cloud-sec-hero',
        placement: 'hero',
        target_sub_kode: 'hero',
        type: 'SVG',
        judul: 'Layanan Jaringan, Keamanan Siber & Komputasi Awan',
        caption: 'Peta konsep keterhubungan layanan Client–Server (port TCP/UDP), proteksi CIA Triad, dan model layanan Cloud Computing.',
        svg_code: SVG_CLOUD_SEC_HERO,
        token_cost: 0,
        consistency_note: 'Selaras dengan Sub-bab A, B, dan C Bab 6 Dasar-Dasar TJKT.',
      },
      {
        id: 'vis-network-ports-table',
        placement: 'inline',
        target_sub_kode: 'A',
        type: 'MOCKUP_HTML',
        judul: 'Referensi Port Standar (Well-Known Ports) Layanan Jaringan',
        caption: 'Ringkasan nomor port TCP/UDP, fungsi utama, dan catatan keamanan protokol jaringan dasar.',
        mockup_html:
          '<table style="width:100%;border-collapse:collapse;font-size:12.5px;line-height:1.5;color:#0f172a;background:#ffffff;border:1px solid #cbd5e1;"><thead><tr style="background:#0f172a;color:#f8fafc;"><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Layanan</th><th style="padding:7px 10px;border:1px solid #334155;text-align:center;">Port</th><th style="padding:7px 10px;border:1px solid #334155;text-align:center;">Transport</th><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Fungsi &amp; Catatan Keamanan</th></tr></thead><tbody><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>FTP</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;"><code>20 / 21</code></td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">TCP</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Transfer berkas (gunakan <strong>SFTP</strong> di publik).</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>SSH</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;"><code>22</code></td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">TCP</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Remote CLI terenkripsi (pengganti aman Telnet 23).</td></tr><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>DNS</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;"><code>53</code></td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">UDP/TCP</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Resolusi nama domain ke alamat IP numerik.</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>DHCP</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;"><code>67 / 68</code></td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">UDP</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Pembagian IP, mask, gateway &amp; DNS otomatis.</td></tr><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>HTTP</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;"><code>80</code></td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">TCP</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Akses web teks polos (hindari untuk login).</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>HTTPS</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;"><code>443</code></td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">TCP</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Akses web terenkripsi <strong>TLS/SSL</strong> (standar aman).</td></tr><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>SMTP / IMAP</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;"><code>587 / 993</code></td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">TCP</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">Kirim (SMTP) &amp; sinkronisasi kotak masuk email (IMAPS).</td></tr></tbody></table>',
        token_cost: 0,
        consistency_note: 'Mendukung uraian layanan TCP/UDP dan nomor port pada Sub-bab A.',
      },
      {
        id: 'vis-cloud-models-table',
        placement: 'inline',
        target_sub_kode: 'C',
        type: 'MOCKUP_HTML',
        judul: 'Perbandingan Pembagian Tanggung Jawab Cloud (IaaS, PaaS & SaaS)',
        caption: 'Menunjukkan lapisan mana yang dikelola pengguna versus penyedia layanan cloud pada setiap model.',
        mockup_html:
          '<table style="width:100%;border-collapse:collapse;font-size:12.5px;line-height:1.5;color:#0f172a;background:#ffffff;border:1px solid #cbd5e1;"><thead><tr style="background:#0f172a;color:#f8fafc;"><th style="padding:7px 10px;border:1px solid #334155;text-align:left;">Lapisan Sistem</th><th style="padding:7px 10px;border:1px solid #334155;text-align:center;">On-Premise</th><th style="padding:7px 10px;border:1px solid #334155;text-align:center;">IaaS</th><th style="padding:7px 10px;border:1px solid #334155;text-align:center;">PaaS</th><th style="padding:7px 10px;border:1px solid #334155;text-align:center;">SaaS</th></tr></thead><tbody><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>Data &amp; Akun</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">Pengguna</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">Pengguna</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">Pengguna</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">Pengguna</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>Aplikasi</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">Pengguna</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">Pengguna</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">Pengguna</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;color:#0369a1;">Penyedia</td></tr><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>Runtime &amp; OS</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">Pengguna</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">Pengguna</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;color:#0369a1;">Penyedia</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;color:#0369a1;">Penyedia</td></tr><tr style="background:#f8fafc;"><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>Server, Storage &amp; Net</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">Pengguna</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;color:#0369a1;">Penyedia</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;color:#0369a1;">Penyedia</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;color:#0369a1;">Penyedia</td></tr><tr><td style="padding:7px 10px;border:1px solid #cbd5e1;"><strong>Contoh Nyata</strong></td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">Server Lab SMK</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">VPS / Compute Engine</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">App Engine / Cloud Run</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">Docs / Gmail / LMS</td></tr></tbody></table>',
        token_cost: 0,
        consistency_note: 'Mendukung perbandingan model layanan Cloud Computing pada Sub-bab C.',
      },
    ],
    catatan_audit_ai: [],
  },
  ...TJKT_FASE_E_EXTRA_A,
  ...TJKT_FASE_E_EXTRA_B,
];

export const INITIAL_ERLANGGA_POSTS: ErlanggaCmsPost[] = applyFaseEBab1To7Upgrades(
  RAW_INITIAL_ERLANGGA_POSTS,
);

const FASE_E_BAB_1_7_ID_SET = new Set(TJKT_FASE_E_BAB_1_7_CATALOG.map((item) => item.id));

export const FASE_E_BAB_1_7_REFERENCE_POSTS: ErlanggaCmsPost[] = TJKT_FASE_E_BAB_1_7_CATALOG.map(
  (item) => INITIAL_ERLANGGA_POSTS.find((post) => post.id === item.id),
).filter((post): post is ErlanggaCmsPost => Boolean(post && FASE_E_BAB_1_7_ID_SET.has(post.id)));

