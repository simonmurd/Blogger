export type TkjCoverCluster =
  | 'Switching & Routing'
  | 'Fiber & Wireless'
  | 'Cyber Security'
  | 'Linux & Server'
  | 'Cloud & DevOps'
  | 'Koding & AI'
  | 'Hardware & IoT'
  | 'Portal & UKK';

export type TkjCoverArchetype =
  | 'orbital-core'
  | 'hex-mesh'
  | 'terminal-neural'
  | 'fiber-prism'
  | 'packet-matrix'
  | 'firewall-shield'
  | 'rack-telemetry'
  | 'wave-spectrum'
  | 'silicon-die'
  | 'cloud-cluster'
  | 'cyber-radar'
  | 'circuit-bridge';

export type AccentKey = 'blue' | 'cyan' | 'emerald' | 'amber' | 'rose' | 'violet' | 'teal';

export interface TkjCoverBlueprint {
  arch: TkjCoverArchetype;
  a1: AccentKey;
  a2: AccentKey;
  hudTag: string;
  nodeA: string;
  center: string;
  nodeB: string;
  sub: string;
  extra?: string;
  footer: string;
}

export interface TkjCoverSpec {
  id: string;
  number: string;
  title: string;
  cluster: TkjCoverCluster;
  domain: string;
  subtitle: string;
  triggerLabels: string[];
  regex: RegExp;
  matchPriority: number;
  accentColor: string;
  blueprint: TkjCoverBlueprint;
  buildSvgMarkup: (opts?: { darkMode?: boolean; cssVars?: boolean; variant?: 'ai-kka' | 'web' }) => string;
}

export interface ArticleTopicInput {
  title?: string;
  bodyText?: string;
  category?: string;
}

export interface CoverPalette {
  cardFill: string;
  muted: string;
  titleInk: string;
  gridStroke: string;
  blue: string;
  cyan: string;
  emerald: string;
  amber: string;
  rose: string;
  violet: string;
  teal: string;
}

export const TKJ_COVER_CLUSTERS: TkjCoverCluster[] = [
  'Switching & Routing',
  'Fiber & Wireless',
  'Cyber Security',
  'Linux & Server',
  'Cloud & DevOps',
  'Koding & AI',
  'Hardware & IoT',
  'Portal & UKK'
];

export const getPalette = (opts?: { darkMode?: boolean; cssVars?: boolean }): CoverPalette => {
  if (opts?.cssVars) {
    return {
      cardFill: 'var(--cov-card)',
      muted: 'var(--cov-muted)',
      titleInk: 'var(--text-main)',
      gridStroke: 'var(--cov-grid)',
      blue: 'var(--cov-blue)',
      cyan: 'var(--cov-cyan)',
      emerald: 'var(--cov-emerald)',
      amber: 'var(--cov-amber)',
      rose: 'var(--cov-rose)',
      violet: 'var(--cov-violet)',
      teal: 'var(--cov-teal)'
    };
  }
  const dark = opts?.darkMode !== false;
  return {
    cardFill: dark ? '#070b14' : '#ffffff',
    muted: dark ? '#94a3b8' : '#475569',
    titleInk: dark ? '#f8fafc' : '#0f172a',
    gridStroke: dark ? 'rgba(148,163,184,0.24)' : 'rgba(37,99,235,0.22)',
    blue: dark ? '#38bdf8' : '#2563eb',
    cyan: dark ? '#22d3ee' : '#0284c7',
    emerald: dark ? '#34d399' : '#059669',
    amber: dark ? '#fbbf24' : '#d97706',
    rose: dark ? '#fb7185' : '#e11d48',
    violet: dark ? '#a78bfa' : '#7c3aed',
    teal: dark ? '#2dd4bf' : '#0d9488'
  };
};

const escXml = (s: string): string =>
  String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

export function renderBlueprintSvg(bp: TkjCoverBlueprint, p: CoverPalette): string {
  const c1 = p[bp.a1];
  const c2 = p[bp.a2];
  const studioBackdrop =
    `<circle cx="210" cy="54" r="54" fill="${c1}" fill-opacity="0.045"/>` +
    `<circle cx="210" cy="54" r="30" fill="${c2}" fill-opacity="0.05"/>` +
    `<path d="M140 16 V21 M280 16 V21 M140 93 V98 M280 93 V98" stroke="${p.gridStroke}" stroke-width="0.9"/>` +
    `<circle cx="22" cy="54" r="1.1" fill="${p.gridStroke}"/><circle cx="398" cy="54" r="1.1" fill="${p.gridStroke}"/>`;
  const hudFrame =
    `<path d="M10 18 V9 H22 M410 18 V9 H398 M10 92 V101 H22 M410 92 V101 H398" stroke="${p.gridStroke}" stroke-width="1.2"/>` +
    `<text x="26" y="16" fill="${p.muted}" font-size="7.5" font-family="Fira Code, monospace" letter-spacing="0.06em">${escXml(bp.hudTag)}</text>` +
    `<circle class="sm-cov-pulse" cx="392" cy="13" r="2.2" fill="${c2}" fill-opacity="0.9"/>`;
  const footerEl = `<text x="210" y="109" text-anchor="middle" fill="${p.muted}" font-size="9" font-family="Fira Code, monospace">${escXml(bp.footer)}</text>`;

  let body = '';

  switch (bp.arch) {
    case 'orbital-core': {
      body =
        `<ellipse cx="210" cy="54" rx="112" ry="28" stroke="${p.gridStroke}" stroke-width="1" stroke-dasharray="4 4"/>` +
        `<ellipse cx="210" cy="54" rx="76" ry="21" transform="rotate(-9 210 54)" stroke="${c1}" stroke-opacity="0.45" stroke-width="1.2"/>` +
        `<circle cx="210" cy="54" r="33" stroke="${c2}" stroke-opacity="0.28" stroke-width="1"/>` +
        `<line x1="108" y1="54" x2="162" y2="54" stroke="${c1}" stroke-opacity="0.6" stroke-width="1.2"/>` +
        `<line x1="258" y1="54" x2="312" y2="54" stroke="${c2}" stroke-opacity="0.6" stroke-width="1.2"/>` +
        `<rect x="30" y="38" width="84" height="32" rx="7" fill="${p.cardFill}" stroke="${c1}" stroke-opacity="0.82"/>` +
        `<text x="72" y="58" text-anchor="middle" fill="${c1}" font-size="9.5" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.nodeA)}</text>` +
        `<rect x="160" y="32" width="100" height="44" rx="10" fill="${p.cardFill}" stroke="${c2}" stroke-opacity="0.9"/>` +
        `<text x="210" y="51" text-anchor="middle" fill="${c2}" font-size="10" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.center)}</text>` +
        `<text x="210" y="66" text-anchor="middle" fill="${p.muted}" font-size="8" font-family="Fira Code, monospace">${escXml(bp.sub)}</text>` +
        `<rect x="306" y="38" width="84" height="32" rx="7" fill="${p.cardFill}" stroke="${c1}" stroke-opacity="0.82"/>` +
        `<text x="348" y="58" text-anchor="middle" fill="${c1}" font-size="9.5" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.nodeB)}</text>` +
        `<circle cx="136" cy="54" r="2.5" fill="${c2}"/><circle cx="284" cy="54" r="2.5" fill="${c1}"/>`;
      break;
    }
    case 'hex-mesh': {
      body =
        `<path d="M98 54 L164 34 L256 34 L322 54 L256 76 L164 76 Z" stroke="${p.gridStroke}" stroke-width="1.1" stroke-dasharray="3 3"/>` +
        `<path d="M116 54 H162 M258 54 H304" stroke="${c1}" stroke-opacity="0.72" stroke-width="1.4"/>` +
        `<polygon points="72,27 112,38 112,70 72,81 32,70 32,38" fill="${p.cardFill}" stroke="${c1}" stroke-opacity="0.85" stroke-width="1.3"/>` +
        `<text x="72" y="57" text-anchor="middle" fill="${c1}" font-size="9" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.nodeA)}</text>` +
        `<polygon points="210,20 262,34 262,74 210,88 158,74 158,34" fill="${p.cardFill}" stroke="${c2}" stroke-opacity="0.92" stroke-width="1.5"/>` +
        `<text x="210" y="51" text-anchor="middle" fill="${c2}" font-size="10" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.center)}</text>` +
        `<text x="210" y="66" text-anchor="middle" fill="${p.muted}" font-size="8" font-family="Fira Code, monospace">${escXml(bp.sub)}</text>` +
        `<polygon points="348,27 388,38 388,70 348,81 308,70 308,38" fill="${p.cardFill}" stroke="${c1}" stroke-opacity="0.85" stroke-width="1.3"/>` +
        `<text x="348" y="57" text-anchor="middle" fill="${c1}" font-size="9" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.nodeB)}</text>` +
        `<circle cx="139" cy="54" r="2.4" fill="${c2}"/><circle cx="281" cy="54" r="2.4" fill="${c2}"/>`;
      break;
    }
    case 'terminal-neural': {
      body =
        `<rect x="24" y="21" width="222" height="68" rx="8" fill="${p.cardFill}" stroke="${p.gridStroke}"/>` +
        `<line x1="24" y1="37" x2="246" y2="37" stroke="${p.gridStroke}" stroke-width="1"/>` +
        `<circle cx="37" cy="29" r="2.2" fill="${p.rose}"/><circle cx="46" cy="29" r="2.2" fill="${p.amber}"/><circle cx="55" cy="29" r="2.2" fill="${p.emerald}"/>` +
        `<text x="68" y="32" fill="${p.muted}" font-size="8" font-family="Fira Code, monospace">${escXml(bp.nodeA)}</text>` +
        `<text x="36" y="54" fill="${c1}" font-size="9" font-family="Fira Code, monospace">${escXml(bp.center)}</text>` +
        `<text x="36" y="71" fill="${c2}" font-size="9" font-family="Fira Code, monospace">${escXml(bp.sub)}</text>` +
        `<path d="M246 55 H270" stroke="${c2}" stroke-width="1.4" stroke-dasharray="3 3"/>` +
        `<rect x="270" y="21" width="126" height="68" rx="8" fill="${p.cardFill}" stroke="${c1}" stroke-opacity="0.82"/>` +
        `<circle cx="298" cy="43" r="4.5" fill="${p.cardFill}" stroke="${c1}" stroke-width="1.5"/>` +
        `<circle cx="298" cy="67" r="4.5" fill="${p.cardFill}" stroke="${p.violet}" stroke-width="1.5"/>` +
        `<circle cx="333" cy="55" r="5.5" fill="${p.cardFill}" stroke="${c2}" stroke-width="1.7"/>` +
        `<circle cx="368" cy="43" r="4.5" fill="${p.cardFill}" stroke="${p.emerald}" stroke-width="1.5"/>` +
        `<circle cx="368" cy="67" r="4.5" fill="${p.cardFill}" stroke="${p.emerald}" stroke-width="1.5"/>` +
        `<path d="M303 44 L327 53 M303 66 L327 57 M339 53 L363 44 M339 57 L363 66" stroke="${c1}" stroke-opacity="0.72" stroke-width="1.2"/>` +
        `<text x="333" y="83" text-anchor="middle" fill="${c2}" font-size="8" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.nodeB)}</text>`;
      break;
    }
    case 'fiber-prism': {
      body =
        `<polygon points="108,54 176,37 176,71" fill="${c1}" fill-opacity="0.1"/>` +
        `<polygon points="244,54 304,33 304,75" fill="${c2}" fill-opacity="0.1"/>` +
        `<path d="M108 54 H174 M246 54 L304 35 M246 54 L304 73" stroke="${c1}" stroke-opacity="0.78" stroke-width="1.5"/>` +
        `<rect x="28" y="38" width="80" height="32" rx="7" fill="${p.cardFill}" stroke="${c1}" stroke-opacity="0.86"/>` +
        `<text x="68" y="58" text-anchor="middle" fill="${c1}" font-size="9.5" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.nodeA)}</text>` +
        `<polygon points="210,22 252,54 210,86 168,54" fill="${p.cardFill}" stroke="${c2}" stroke-opacity="0.9" stroke-width="1.4"/>` +
        `<text x="210" y="52" text-anchor="middle" fill="${c2}" font-size="9.5" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.center)}</text>` +
        `<text x="210" y="64" text-anchor="middle" fill="${p.muted}" font-size="7.5" font-family="Fira Code, monospace">${escXml(bp.sub)}</text>` +
        `<rect x="304" y="22" width="88" height="26" rx="6" fill="${p.cardFill}" stroke="${c2}" stroke-opacity="0.82"/>` +
        `<text x="348" y="39" text-anchor="middle" fill="${c2}" font-size="9" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.nodeB)}</text>` +
        `<rect x="304" y="60" width="88" height="26" rx="6" fill="${p.cardFill}" stroke="${c1}" stroke-opacity="0.82"/>` +
        `<text x="348" y="77" text-anchor="middle" fill="${c1}" font-size="9" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.extra || 'NODE 2')}</text>` +
        `<circle cx="141" cy="54" r="2.5" fill="${c2}"/>`;
      break;
    }
    case 'packet-matrix': {
      body =
        `<rect x="26" y="23" width="144" height="32" rx="7" fill="${p.cardFill}" stroke="${c1}" stroke-opacity="0.85"/>` +
        `<text x="98" y="43" text-anchor="middle" fill="${c1}" font-size="9.5" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.nodeA)}</text>` +
        `<rect x="178" y="23" width="96" height="32" rx="7" fill="${p.cardFill}" stroke="${c2}" stroke-opacity="0.85"/>` +
        `<text x="226" y="43" text-anchor="middle" fill="${c2}" font-size="9.5" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.center)}</text>` +
        `<rect x="282" y="23" width="60" height="32" rx="7" fill="${p.cardFill}" stroke="${c1}" stroke-opacity="0.65"/>` +
        `<text x="312" y="43" text-anchor="middle" fill="${c1}" font-size="9" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.nodeB)}</text>` +
        `<rect x="350" y="23" width="44" height="32" rx="7" fill="${p.cardFill}" stroke="${p.gridStroke}"/>` +
        `<text x="372" y="43" text-anchor="middle" fill="${p.muted}" font-size="8.5" font-family="Fira Code, monospace">${escXml(bp.extra || 'ACK')}</text>` +
        `<path d="M26 70 H394 M98 55 V70 M226 55 V70 M312 55 V70 M372 55 V70" stroke="${p.gridStroke}" stroke-width="1.1"/>` +
        `<rect x="128" y="64" width="164" height="22" rx="5" fill="${p.cardFill}" stroke="${c2}" stroke-opacity="0.6"/>` +
        `<text x="210" y="79" text-anchor="middle" fill="${c2}" font-size="8.5" font-family="Fira Code, monospace" font-weight="600">${escXml(bp.sub)}</text>`;
      break;
    }
    case 'firewall-shield': {
      body =
        `<path d="M104 53 H156 M264 53 H316" stroke="${c1}" stroke-opacity="0.68" stroke-width="1.4"/>` +
        `<path d="M104 38 L150 46" stroke="${p.rose}" stroke-opacity="0.6" stroke-width="1.1" stroke-dasharray="3 2"/>` +
        `<rect x="28" y="35" width="78" height="36" rx="7" fill="${p.cardFill}" stroke="${p.rose}" stroke-opacity="0.82"/>` +
        `<text x="67" y="57" text-anchor="middle" fill="${p.rose}" font-size="9.5" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.nodeA)}</text>` +
        `<path d="M210 19 L264 31 V55 C264 72 238 83 210 90 C182 83 156 72 156 55 V31 Z" fill="${p.cardFill}" stroke="${c1}" stroke-opacity="0.9" stroke-width="1.5"/>` +
        `<text x="210" y="49" text-anchor="middle" fill="${c1}" font-size="9.5" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.center)}</text>` +
        `<text x="210" y="65" text-anchor="middle" fill="${c2}" font-size="8.2" font-family="Fira Code, monospace" font-weight="600">${escXml(bp.sub)}</text>` +
        `<rect x="314" y="35" width="78" height="36" rx="7" fill="${p.cardFill}" stroke="${c2}" stroke-opacity="0.85"/>` +
        `<text x="353" y="57" text-anchor="middle" fill="${c2}" font-size="9.5" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.nodeB)}</text>` +
        `<circle cx="131" cy="53" r="2.4" fill="${c1}"/><circle cx="289" cy="53" r="2.4" fill="${c2}"/>`;
      break;
    }
    case 'rack-telemetry': {
      body =
        `<rect x="28" y="22" width="114" height="66" rx="8" fill="${p.cardFill}" stroke="${c1}" stroke-opacity="0.84"/>` +
        `<line x1="38" y1="43" x2="132" y2="43" stroke="${p.gridStroke}" stroke-width="1"/>` +
        `<line x1="38" y1="63" x2="132" y2="63" stroke="${p.gridStroke}" stroke-width="1"/>` +
        `<circle cx="44" cy="33" r="2.2" fill="${p.emerald}"/><circle cx="44" cy="53" r="2.2" fill="${c2}"/><circle cx="44" cy="75" r="2.2" fill="${c1}"/>` +
        `<text x="53" y="36" fill="${c1}" font-size="8.5" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.nodeA)}</text>` +
        `<text x="53" y="56" fill="${p.muted}" font-size="8" font-family="Fira Code, monospace">${escXml(bp.extra || 'PORT ACTIVE')}</text>` +
        `<text x="53" y="78" fill="${c2}" font-size="8" font-family="Fira Code, monospace">STATUS [UP]</text>` +
        `<path d="M142 55 H158" stroke="${c2}" stroke-width="1.3" stroke-dasharray="3 2"/>` +
        `<rect x="158" y="22" width="234" height="66" rx="8" fill="${p.cardFill}" stroke="${p.gridStroke}"/>` +
        `<text x="171" y="41" fill="${c1}" font-size="8.8" font-family="Fira Code, monospace" font-weight="600">${escXml(bp.center)}</text>` +
        `<text x="171" y="58" fill="${c2}" font-size="8.6" font-family="Fira Code, monospace">${escXml(bp.sub)}</text>` +
        `<text x="171" y="75" fill="${p.muted}" font-size="8.3" font-family="Fira Code, monospace">${escXml(bp.nodeB)}</text>` +
        `<circle cx="369" cy="55" r="12" stroke="${p.gridStroke}" stroke-width="2.8"/>` +
        `<circle cx="369" cy="55" r="12" stroke="${c2}" stroke-width="2.8" stroke-dasharray="54 24" stroke-linecap="round"/>`;
      break;
    }
    case 'wave-spectrum': {
      body =
        `<path d="M100 54 H116 M304 54 H320" stroke="${c1}" stroke-opacity="0.72" stroke-width="1.4"/>` +
        `<rect x="26" y="37" width="76" height="34" rx="7" fill="${p.cardFill}" stroke="${c1}" stroke-opacity="0.84"/>` +
        `<text x="64" y="58" text-anchor="middle" fill="${c1}" font-size="9.5" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.nodeA)}</text>` +
        `<rect x="116" y="20" width="188" height="68" rx="9" fill="${p.cardFill}" stroke="${c2}" stroke-opacity="0.82"/>` +
        `<line x1="126" y1="54" x2="294" y2="54" stroke="${p.gridStroke}" stroke-width="0.9" stroke-dasharray="3 3"/>` +
        `<path d="M126 54 Q142 29 158 54 T190 54 T222 54 T254 54 T294 54" stroke="${c2}" stroke-width="1.7" fill="none"/>` +
        `<path d="M126 54 Q148 72 170 54 T214 54 T258 54 T294 54" stroke="${c1}" stroke-opacity="0.55" stroke-width="1.1" fill="none"/>` +
        `<text x="210" y="34" text-anchor="middle" fill="${c1}" font-size="8.5" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.center)}</text>` +
        `<text x="210" y="80" text-anchor="middle" fill="${p.muted}" font-size="8" font-family="Fira Code, monospace">${escXml(bp.sub)}</text>` +
        `<rect x="318" y="37" width="76" height="34" rx="7" fill="${p.cardFill}" stroke="${c1}" stroke-opacity="0.84"/>` +
        `<text x="356" y="58" text-anchor="middle" fill="${c1}" font-size="9.5" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.nodeB)}</text>`;
      break;
    }
    case 'silicon-die': {
      body =
        `<path d="M120 48 H156 M264 48 H300 M120 58 H144 L156 68 M300 58 H276 L264 68" stroke="${c1}" stroke-opacity="0.72" stroke-width="1.4"/>` +
        `<path d="M178 18 V24 M194 18 V24 M210 18 V24 M226 18 V24 M242 18 V24 M178 82 V88 M194 82 V88 M210 82 V88 M226 82 V88 M242 82 V88" stroke="${c2}" stroke-opacity="0.75" stroke-width="1.6"/>` +
        `<rect x="28" y="34" width="92" height="38" rx="7" fill="${p.cardFill}" stroke="${c1}" stroke-opacity="0.82"/>` +
        `<text x="74" y="57" text-anchor="middle" fill="${c1}" font-size="9.5" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.nodeA)}</text>` +
        `<rect x="156" y="24" width="108" height="58" rx="9" fill="${p.cardFill}" stroke="${c2}" stroke-opacity="0.92" stroke-width="1.5"/>` +
        `<rect x="164" y="31" width="92" height="44" rx="6" fill="${c2}" fill-opacity="0.06" stroke="${p.gridStroke}"/>` +
        `<text x="210" y="50" text-anchor="middle" fill="${c2}" font-size="10" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.center)}</text>` +
        `<text x="210" y="65" text-anchor="middle" fill="${p.muted}" font-size="8.2" font-family="Fira Code, monospace">${escXml(bp.sub)}</text>` +
        `<rect x="300" y="34" width="92" height="38" rx="7" fill="${p.cardFill}" stroke="${c1}" stroke-opacity="0.82"/>` +
        `<text x="346" y="57" text-anchor="middle" fill="${c1}" font-size="9.5" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.nodeB)}</text>`;
      break;
    }
    case 'cloud-cluster': {
      body =
        `<path d="M84 26 Q210 8 336 26" stroke="${c2}" stroke-opacity="0.6" stroke-width="1.2" stroke-dasharray="4 3"/>` +
        `<path d="M84 74 V84 H336 V74 M210 74 V84" stroke="${p.gridStroke}" stroke-width="1.2"/>` +
        `<rect x="30" y="26" width="108" height="48" rx="8" fill="${p.cardFill}" stroke="${c1}" stroke-opacity="0.84"/>` +
        `<text x="84" y="47" text-anchor="middle" fill="${c1}" font-size="10" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.nodeA)}</text>` +
        `<text x="84" y="62" text-anchor="middle" fill="${p.muted}" font-size="8" font-family="Fira Code, monospace">${escXml(bp.extra || 'NODE A')}</text>` +
        `<rect x="156" y="26" width="108" height="48" rx="8" fill="${p.cardFill}" stroke="${c2}" stroke-opacity="0.9"/>` +
        `<text x="210" y="47" text-anchor="middle" fill="${c2}" font-size="10" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.center)}</text>` +
        `<text x="210" y="62" text-anchor="middle" fill="${p.muted}" font-size="8" font-family="Fira Code, monospace">${escXml(bp.sub)}</text>` +
        `<rect x="282" y="26" width="108" height="48" rx="8" fill="${p.cardFill}" stroke="${c1}" stroke-opacity="0.84"/>` +
        `<text x="336" y="47" text-anchor="middle" fill="${c1}" font-size="10" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.nodeB)}</text>` +
        `<text x="336" y="62" text-anchor="middle" fill="${p.muted}" font-size="8" font-family="Fira Code, monospace">${escXml('SYNC OK')}</text>` +
        `<circle cx="210" cy="84" r="2.6" fill="${c2}"/>`;
      break;
    }
    case 'cyber-radar': {
      body =
        `<circle cx="88" cy="54" r="32" fill="${p.cardFill}" stroke="${c1}" stroke-opacity="0.5"/>` +
        `<circle cx="88" cy="54" r="21" stroke="${p.gridStroke}" stroke-width="1"/>` +
        `<circle cx="88" cy="54" r="10" stroke="${c2}" stroke-opacity="0.65" stroke-width="1"/>` +
        `<path d="M88 54 L112 32 A32 32 0 0 1 119 54 Z" fill="${c2}" fill-opacity="0.2"/>` +
        `<line x1="56" y1="54" x2="120" y2="54" stroke="${p.gridStroke}" stroke-width="0.9"/>` +
        `<line x1="88" y1="22" x2="88" y2="86" stroke="${p.gridStroke}" stroke-width="0.9"/>` +
        `<circle cx="102" cy="41" r="2.4" fill="${c2}"/><circle cx="74" cy="64" r="2.2" fill="${p.emerald}"/>` +
        `<path d="M120 54 H162" stroke="${c2}" stroke-width="1.4" stroke-dasharray="3 3"/>` +
        `<rect x="162" y="21" width="228" height="31" rx="7" fill="${p.cardFill}" stroke="${c1}" stroke-opacity="0.85"/>` +
        `<text x="176" y="40" fill="${c1}" font-size="9.5" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.center)}</text>` +
        `<text x="378" y="40" text-anchor="end" fill="${c2}" font-size="8" font-family="Fira Code, monospace">${escXml(bp.nodeA)}</text>` +
        `<rect x="162" y="59" width="228" height="30" rx="7" fill="${p.cardFill}" stroke="${p.gridStroke}"/>` +
        `<text x="176" y="78" fill="${c2}" font-size="8.8" font-family="Fira Code, monospace">${escXml(bp.sub)}</text>` +
        `<text x="378" y="78" text-anchor="end" fill="${p.muted}" font-size="8" font-family="Fira Code, monospace">${escXml(bp.nodeB)}</text>`;
      break;
    }
    case 'circuit-bridge': {
      body =
        `<path d="M36 54 H384" stroke="${p.gridStroke}" stroke-width="1.2" stroke-dasharray="4 3"/>` +
        `<path d="M68 32 H352" stroke="${c1}" stroke-opacity="0.28" stroke-width="1"/>` +
        `<rect x="24" y="34" width="78" height="38" rx="7" fill="${p.cardFill}" stroke="${c1}" stroke-opacity="0.82"/>` +
        `<text x="63" y="57" text-anchor="middle" fill="${c1}" font-size="9" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.nodeA)}</text>` +
        `<rect x="118" y="34" width="84" height="38" rx="7" fill="${p.cardFill}" stroke="${c2}" stroke-opacity="0.88"/>` +
        `<text x="160" y="57" text-anchor="middle" fill="${c2}" font-size="9" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.center)}</text>` +
        `<rect x="218" y="34" width="84" height="38" rx="7" fill="${p.cardFill}" stroke="${c1}" stroke-opacity="0.88"/>` +
        `<text x="260" y="57" text-anchor="middle" fill="${c1}" font-size="9" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.sub)}</text>` +
        `<rect x="318" y="34" width="78" height="38" rx="7" fill="${p.cardFill}" stroke="${c2}" stroke-opacity="0.85"/>` +
        `<text x="357" y="57" text-anchor="middle" fill="${c2}" font-size="9" font-family="Fira Code, monospace" font-weight="700">${escXml(bp.nodeB)}</text>` +
        `<circle cx="110" cy="53" r="2.3" fill="${c2}"/><circle cx="210" cy="53" r="2.3" fill="${c1}"/><circle cx="310" cy="53" r="2.3" fill="${c2}"/>`;
      break;
    }
  }

  return `<svg viewBox="0 0 420 118" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" fill="none" aria-hidden="true">${studioBackdrop}${hudFrame}${body}${footerEl}</svg>`;
}

interface RawCoverDef {
  id: string;
  title: string;
  cluster: TkjCoverCluster;
  domain: string;
  subtitle: string;
  triggerLabels: string[];
  regex: RegExp;
  matchPriority: number;
  accentColor: string;
  blueprint: TkjCoverBlueprint;
}

const RAW_COVER_DEFS: RawCoverDef[] = [
  // ======================== 1. SWITCHING & ROUTING (01-07) ========================
  {
    id: 'tkj-vlan-switching',
    title: 'VLAN & 802.1Q Trunking Core',
    cluster: 'Switching & Routing',
    domain: 'Cisco Packet Tracer · Layer 2',
    subtitle: 'Isolasi broadcast domain VLAN 10/20 via 802.1Q Trunk Core Switch',
    triggerLabels: ['Cisco', 'VLAN', 'Switch', 'Trunk'],
    regex: /cisco|vlan|switch|trunk/i,
    matchPriority: 80,
    accentColor: '#38bdf8',
    blueprint: {
      arch: 'orbital-core',
      a1: 'blue',
      a2: 'cyan',
      hudTag: 'LAYER 2 CORE · 802.1Q',
      nodeA: 'VLAN 10',
      center: 'CORE SW',
      sub: 'TRUNK Gi0/1',
      nodeB: 'VLAN 20',
      footer: '802.1Q TAGGED TRUNKING · SWITCHING MATRIX'
    }
  },
  {
    id: 'tkj-vlsm-subnetting',
    title: 'VLSM & CIDR Subnetting Matrix',
    cluster: 'Switching & Routing',
    domain: 'Pengalamatan Jaringan · IPv4',
    subtitle: 'Alokasi blok subnet efisien dari /26 hingga /30 link point-to-point',
    triggerLabels: ['Subnetting', 'VLSM', 'CIDR', 'IPv4'],
    regex: /vlsm|cidr|subnet|pengalamatan|ipv4|\bip address\b/i,
    matchPriority: 80,
    accentColor: '#22d3ee',
    blueprint: {
      arch: 'packet-matrix',
      a1: 'blue',
      a2: 'cyan',
      hudTag: 'IPv4 SUBNET MATRIX',
      nodeA: '192.168.10.0/26',
      center: '.64/27',
      nodeB: '/28',
      extra: '/30',
      sub: 'HOST = 2^(32-n) - 2',
      footer: 'VARIABLE LENGTH SUBNET MASK · CIDR ALLOCATOR'
    }
  },
  {
    id: 'tkj-dynamic-routing',
    title: 'OSPF Multi-Area & MikroTik WAN',
    cluster: 'Switching & Routing',
    domain: 'Layer 3 · OSPF & Gateway',
    subtitle: 'Topologi mesh router MikroTik terhubung ke Backbone OSPF Area 0',
    triggerLabels: ['MikroTik', 'Routing', 'OSPF', 'WAN'],
    regex: /router|routing|ospf|rip|mikrotik|\bwan\b|gateway/i,
    matchPriority: 78,
    accentColor: '#60a5fa',
    blueprint: {
      arch: 'hex-mesh',
      a1: 'blue',
      a2: 'cyan',
      hudTag: 'DYNAMIC ROUTING · L3',
      nodeA: 'R1-MK',
      center: 'OSPF AREA 0',
      sub: 'COST 10 · DR',
      nodeB: 'GW ISP',
      footer: 'SHORTEST PATH FIRST · NEXT-HOP 10.10.1.2'
    }
  },
  {
    id: 'tkj-bgp-peering',
    title: 'BGP Autonomous System Peering',
    cluster: 'Switching & Routing',
    domain: 'ISP Core · eBGP / iBGP',
    subtitle: 'Pertukaran tabel rute antar Autonomous System dan IXP Route Reflector',
    triggerLabels: ['BGP', 'AS65001', 'IXP', 'Peering'],
    regex: /\bbgp\b|autonomous system|\bixp\b|peering|as-path/i,
    matchPriority: 92,
    accentColor: '#a78bfa',
    blueprint: {
      arch: 'orbital-core',
      a1: 'violet',
      a2: 'cyan',
      hudTag: 'eBGP PEERING · TCP :179',
      nodeA: 'AS 65001',
      center: 'IXP CORE',
      sub: 'AS-PATH OK',
      nodeB: 'AS 65002',
      footer: 'BORDER GATEWAY PROTOCOL · PREFIX /24'
    }
  },
  {
    id: 'tkj-stp-etherchannel',
    title: 'RSTP Loop Guard & LACP Bonding',
    cluster: 'Switching & Routing',
    domain: 'Redundancy · EtherChannel 802.3ad',
    subtitle: 'Pencegahan switching loop dengan RSTP dan agregasi bandwidth LACP',
    triggerLabels: ['RSTP', 'STP', 'LACP', 'EtherChannel'],
    regex: /\brstp\b|\bstp\b|spanning tree|etherchannel|\blacp\b|port-channel/i,
    matchPriority: 92,
    accentColor: '#2dd4bf',
    blueprint: {
      arch: 'circuit-bridge',
      a1: 'teal',
      a2: 'blue',
      hudTag: '802.1w RSTP · LACP',
      nodeA: 'ROOT SW',
      center: 'LACP Po1',
      sub: '20 Gbps',
      nodeB: 'EDGE SW',
      footer: 'ZERO LOOP TOPOLOGY · LINK AGGREGATION'
    }
  },
  {
    id: 'tkj-nat-pat-gateway',
    title: 'NAT Masquerade & Dual-WAN Failover',
    cluster: 'Switching & Routing',
    domain: 'Gateway Translation · Edge Router',
    subtitle: 'Translasi IP privat ke publik via PAT Overload & failover ISP otomatis',
    triggerLabels: ['NAT', 'PAT', 'Failover', 'Masquerade'],
    regex: /\bnat\b|\bpat\b|masquerade|failover|dual wan|port forwarding/i,
    matchPriority: 90,
    accentColor: '#34d399',
    blueprint: {
      arch: 'firewall-shield',
      a1: 'blue',
      a2: 'emerald',
      hudTag: 'SNAT / MASQUERADE',
      nodeA: '192.168/24',
      center: 'NAT ENGINE',
      sub: 'WAN1 + WAN2',
      nodeB: 'PUBLIC IP',
      footer: 'PORT ADDRESS TRANSLATION · DUAL ISP FAILOVER'
    }
  },
  {
    id: 'tkj-ipv6-dualstack',
    title: 'IPv6 Dual-Stack & SLAAC Prefix',
    cluster: 'Switching & Routing',
    domain: 'Next-Gen Addressing · 128-Bit',
    subtitle: 'Implementasi alamat 128-bit SLAAC, Router Advertisement & ICMPv6',
    triggerLabels: ['IPv6', 'SLAAC', 'Dual-Stack', '128-Bit'],
    regex: /ipv6|slaac|dual-stack|dual stack|icmpv6|ndp/i,
    matchPriority: 94,
    accentColor: '#38bdf8',
    blueprint: {
      arch: 'packet-matrix',
      a1: 'cyan',
      a2: 'violet',
      hudTag: '128-BIT NEXT-GEN IP',
      nodeA: '2001:db8:acad::/48',
      center: 'SLAAC',
      nodeB: '::/64',
      extra: 'RA',
      sub: 'ICMPv6 NDP · DUAL STACK',
      footer: 'IPv6 ADDRESSING ARCHITECTURE · FASE F TJKT'
    }
  },

  // ======================== 2. FIBER & WIRELESS (08-14) ========================
  {
    id: 'tkj-fiber-ftth',
    title: 'FTTH OLT & Optical Splitter 1:8',
    cluster: 'Fiber & Wireless',
    domain: 'Transmisi Optik · Kabel & Nirkabel',
    subtitle: 'Jalur serat optik dari OLT GPON melewati Splitter ODP ke ONT & Access Point',
    triggerLabels: ['Fiber', 'FTTH', 'Kabel', 'Nirkabel'],
    regex: /fiber|optik|ftth|olt|ont|splitter|kabel|nirkabel|wireless/i,
    matchPriority: 84,
    accentColor: '#34d399',
    blueprint: {
      arch: 'fiber-prism',
      a1: 'emerald',
      a2: 'cyan',
      hudTag: 'GPON · 1310nm / 1490nm',
      nodeA: 'OLT CORE',
      center: 'ODP 1:8',
      sub: '-18 dBm',
      nodeB: 'ONT LAB 1',
      extra: 'WIFI AP 6',
      footer: 'KABEL & NIRKABEL · FIBER OPTIC FTTH ARCHITECTURE'
    }
  },
  {
    id: 'tkj-fusion-splicing',
    title: 'Fusion Splicing & OTDR Loss Trace',
    cluster: 'Fiber & Wireless',
    domain: 'Fiber Instrumentation · dB Budget',
    subtitle: 'Penyambungan core optik presisi 0.02 dB dan pembacaan grafik OTDR',
    triggerLabels: ['Splicing', 'OTDR', 'OPM', 'Redaman'],
    regex: /splicing|splicer|otdr|\bopm\b|redaman|attenuation|patchcord|pigtail/i,
    matchPriority: 94,
    accentColor: '#22d3ee',
    blueprint: {
      arch: 'wave-spectrum',
      a1: 'emerald',
      a2: 'cyan',
      hudTag: 'OTDR · CORE ALIGNMENT',
      nodeA: 'LASER 1550',
      center: 'SPLICE 0.02dB',
      sub: 'LOSS BUDGET OK',
      nodeB: 'OPM RX',
      footer: 'FUSION SPLICING & OPTICAL TIME DOMAIN REFLECTOMETER'
    }
  },
  {
    id: 'tkj-wifi6-mesh',
    title: 'Wi-Fi 6E MU-MIMO & Mesh Roaming',
    cluster: 'Fiber & Wireless',
    domain: '802.11ax · Enterprise WLAN',
    subtitle: 'Roaming antar Access Point 802.11k/v/r dan kanal OFDMA 5GHz/6GHz',
    triggerLabels: ['Wi-Fi 6', 'WLAN', 'AP', 'Mesh'],
    regex: /wifi\s*6|802\.11ax|mu-mimo|ofdma|roaming|access point|wlan|\bwifi\b/i,
    matchPriority: 88,
    accentColor: '#38bdf8',
    blueprint: {
      arch: 'orbital-core',
      a1: 'cyan',
      a2: 'emerald',
      hudTag: '802.11ax · OFDMA',
      nodeA: 'AP ZONE A',
      center: 'WLAN CTRL',
      sub: '5GHz / 6GHz',
      nodeB: 'AP ZONE B',
      footer: 'ENTERPRISE WIFI 6 · SEAMLESS MESH ROAMING'
    }
  },
  {
    id: 'tkj-ptp-radio-link',
    title: 'Point-to-Point Radio Bridge 5GHz',
    cluster: 'Fiber & Wireless',
    domain: 'Outdoor Microwave · Line of Sight',
    subtitle: 'Kalkulasi Fresnel Zone dan link budget radio jarak jauh antar gedung',
    triggerLabels: ['PTP', 'Radio', 'Fresnel', '5GHz'],
    regex: /point to point|\bptp\b|fresnel|radio link|directional|sector antenna/i,
    matchPriority: 93,
    accentColor: '#fbbf24',
    blueprint: {
      arch: 'cyber-radar',
      a1: 'amber',
      a2: 'cyan',
      hudTag: '5.8 GHz PtP LINK',
      nodeA: '-52 dBm',
      center: 'PTP MICROWAVE 30KM',
      sub: 'TOWER A <-> TOWER B',
      nodeB: '450 Mbps',
      footer: 'OUTDOOR WIRELESS BRIDGE · LINE OF SIGHT'
    }
  },
  {
    id: 'tkj-hotspot-captive',
    title: 'MikroTik Hotspot & RADIUS Voucher',
    cluster: 'Fiber & Wireless',
    domain: 'Userman · AAA Authentication',
    subtitle: 'Portal login Hotspot siswa, limitasi kuota dan server RADIUS :1812',
    triggerLabels: ['Hotspot', 'RADIUS', 'Voucher', 'Captive'],
    regex: /hotspot|captive portal|radius|userman|voucher/i,
    matchPriority: 93,
    accentColor: '#fbbf24',
    blueprint: {
      arch: 'rack-telemetry',
      a1: 'amber',
      a2: 'cyan',
      hudTag: 'HOTSPOT AAA · :1812',
      nodeA: 'RADIUS DB',
      extra: 'VOUCHER OK',
      center: 'Captive Portal Login',
      sub: 'Profile: Siswa-10M · 8h',
      nodeB: 'Active Users: 128',
      footer: 'MIKROTIK HOTSPOT GATEWAY & RADIUS SERVER'
    }
  },
  {
    id: 'tkj-qos-bandwidth',
    title: 'Queue Tree, HTB & Traffic Shaping',
    cluster: 'Fiber & Wireless',
    domain: 'QoS · Prioritas Trafik Jaringan',
    subtitle: 'Pembagian bandwidth adil dengan Simple Queue, PCQ & prioritas game/VoIP',
    triggerLabels: ['QoS', 'Queue', 'HTB', 'Bandwidth'],
    regex: /\bqos\b|queue tree|simple queue|bandwidth|pcq|htb|mangle/i,
    matchPriority: 92,
    accentColor: '#2dd4bf',
    blueprint: {
      arch: 'packet-matrix',
      a1: 'emerald',
      a2: 'amber',
      hudTag: 'QoS TRAFFIC SHAPER',
      nodeA: 'PRIO 1 · VoIP/DNS',
      center: 'WEB HTTP',
      nodeB: 'P2P',
      extra: 'MIR',
      sub: 'PCQ + HTB FAIR QUEUE',
      footer: 'BANDWIDTH MANAGEMENT · MANGLE & QUEUE TREE'
    }
  },
  {
    id: 'tkj-structured-cabling',
    title: 'TIA-568B UTP Cat6A & Patch Panel',
    cluster: 'Fiber & Wireless',
    domain: 'Physical Layer · Crimping & Rack',
    subtitle: 'Standar urutan kabel Straight/Cross TIA-568B untuk kecepatan 10GBASE-T',
    triggerLabels: ['UTP', 'Cat6A', 'RJ45', 'Patch Panel'],
    regex: /\butp\b|cat6|cat5e|rj45|crimping|568b|568a|patch panel/i,
    matchPriority: 92,
    accentColor: '#38bdf8',
    blueprint: {
      arch: 'circuit-bridge',
      a1: 'amber',
      a2: 'blue',
      hudTag: 'TIA-568B · L1 CABLING',
      nodeA: 'RJ45 PLUG',
      center: 'CAT6A UTP',
      sub: '10GBASE-T',
      nodeB: 'PATCH PNL',
      footer: 'STRUCTURED CABLING · WIRE MAP VERIFIED'
    }
  },

  // ======================== 3. CYBER SECURITY (15-21) ========================
  {
    id: 'tkj-network-security',
    title: 'Next-Gen Firewall & Cisco ACL',
    cluster: 'Cyber Security',
    domain: 'Cyber Defense · Inspeksi Paket',
    subtitle: 'Penyaringan trafik berbahaya dari WAN melewati Firewall Policy ke DMZ/LAN',
    triggerLabels: ['Security', 'Firewall', 'ACL', 'DMZ'],
    regex: /keamanan|security|firewall|\bacl\b|\bdmz\b|iptables|ddos|enkripsi/i,
    matchPriority: 82,
    accentColor: '#fb7185',
    blueprint: {
      arch: 'firewall-shield',
      a1: 'blue',
      a2: 'emerald',
      hudTag: 'STATEFUL FIREWALL',
      nodeA: 'WAN UNTRUST',
      center: 'POLICY ACL',
      sub: '443 ALLOW · 23 DROP',
      nodeB: 'LAN / DMZ',
      footer: 'PACKET FILTERING · IPTABLES & CISCO ACL'
    }
  },
  {
    id: 'tkj-wireguard-vpn',
    title: 'WireGuard & IPsec Encrypted Tunnel',
    cluster: 'Cyber Security',
    domain: 'VPN Cryptography · Site-to-Site',
    subtitle: 'Terowongan terenkripsi antar cabang sekolah menggunakan WireGuard ChaCha20',
    triggerLabels: ['VPN', 'WireGuard', 'IPsec', 'Tunnel'],
    regex: /wireguard|ipsec|\bl2tp\b|openvpn|\bvpn\b|tunneling/i,
    matchPriority: 93,
    accentColor: '#34d399',
    blueprint: {
      arch: 'cyber-radar',
      a1: 'emerald',
      a2: 'cyan',
      hudTag: 'CHACHA20 · UDP :51820',
      nodeA: 'KEY OK',
      center: 'WIREGUARD MESH TUNNEL',
      sub: '10.8.0.1 <-> 10.8.0.2',
      nodeB: '256-BIT',
      footer: 'ENCRYPTED SITE-TO-SITE VPN · ZERO TRUST'
    }
  },
  {
    id: 'tkj-wireshark-dpi',
    title: 'Wireshark Packet Capture & DPI',
    cluster: 'Cyber Security',
    domain: 'Traffic Forensics · TCP/UDP Stream',
    subtitle: 'Analisis 3-Way Handshake TCP, DNS query dan anomali paket secara real-time',
    triggerLabels: ['Wireshark', 'PCAP', 'TCP', 'Sniffing'],
    regex: /wireshark|tcpdump|pcap|packet capture|sniffing|three-way handshake/i,
    matchPriority: 95,
    accentColor: '#38bdf8',
    blueprint: {
      arch: 'wave-spectrum',
      a1: 'blue',
      a2: 'cyan',
      hudTag: 'DEEP PACKET INSPECTION',
      nodeA: 'NIC eth0',
      center: 'SYN -> SYN/ACK -> ACK',
      sub: 'FILTER: tcp.port == 443',
      nodeB: 'PCAP LOG',
      footer: 'WIRESHARK FORENSICS · LIVE FRAME ANALYZER'
    }
  },
  {
    id: 'tkj-ids-suricata',
    title: 'Suricata IDS/IPS & Threat Radar',
    cluster: 'Cyber Security',
    domain: 'SOC Detection · Intrusion Guard',
    subtitle: 'Pemantauan intrusi otomatis menggunakan rule signature Snort/Suricata',
    triggerLabels: ['IDS', 'IPS', 'Suricata', 'SOC'],
    regex: /\bids\b|\bips\b|suricata|snort|intrusion|wazuh|\bsoc\b/i,
    matchPriority: 94,
    accentColor: '#fb7185',
    blueprint: {
      arch: 'cyber-radar',
      a1: 'rose',
      a2: 'amber',
      hudTag: 'IDS / IPS ENGINE',
      nodeA: 'ALERT',
      center: 'SURICATA THREAT SCAN',
      sub: 'PORT SCAN · SQLi DROP',
      nodeB: 'MITIGATED',
      footer: 'INTRUSION PREVENTION SYSTEM · SOC TELEMETRY'
    }
  },
  {
    id: 'tkj-ssl-pki-tls',
    title: 'TLS 1.3 PKI & SSL Certificate',
    cluster: 'Cyber Security',
    domain: 'Public Key Infrastructure · HTTPS',
    subtitle: 'Otomatisasi sertifikat HTTPS ACME Let’s Encrypt dan rantai verifikasi CA',
    triggerLabels: ['TLS 1.3', 'SSL', 'HTTPS', 'PKI'],
    regex: /tls\s*1\.3|\bssl\b|https|certbot|let'?s encrypt|\bpki\b|x\.509/i,
    matchPriority: 93,
    accentColor: '#2dd4bf',
    blueprint: {
      arch: 'firewall-shield',
      a1: 'teal',
      a2: 'emerald',
      hudTag: 'X.509 · TLS 1.3',
      nodeA: 'CLIENT',
      center: 'CERT VERIFY',
      sub: 'ECDSA P-256 VALID',
      nodeB: 'HTTPS :443',
      footer: 'PUBLIC KEY INFRASTRUCTURE · ZERO MIXED CONTENT'
    }
  },
  {
    id: 'tkj-pentest-audit',
    title: 'Nmap Recon & Vulnerability Audit',
    cluster: 'Cyber Security',
    domain: 'Ethical Hacking · Hardening Lab',
    subtitle: 'Pemindaian port layanan terbuka dan mitigasi celah keamanan CVE di lab',
    triggerLabels: ['Nmap', 'Pentest', 'Audit', 'CVE'],
    regex: /nmap|pentest|penetration|vulnerability|metasploit|kali linux|ethical hacking/i,
    matchPriority: 94,
    accentColor: '#a78bfa',
    blueprint: {
      arch: 'hex-mesh',
      a1: 'violet',
      a2: 'rose',
      hudTag: 'SECURITY AUDIT · NMAP',
      nodeA: 'PORT SCAN',
      center: 'CVE CHECK',
      sub: '0 CRIT · OK',
      nodeB: 'HARDENED',
      footer: 'ETHICAL RECONNAISSANCE & SYSTEM HARDENING'
    }
  },
  {
    id: 'tkj-ssh-hardening',
    title: 'SSH Ed25519 Key & Fail2Ban Shield',
    cluster: 'Cyber Security',
    domain: 'Server Access · Zero Password Auth',
    subtitle: 'Autentikasi kunci publik Ed25519 dan pemblokiran brute-force otomatis',
    triggerLabels: ['SSH', 'Ed25519', 'Fail2Ban', 'Auth'],
    regex: /ed25519|fail2ban|authorized_keys|ssh key|hardening ssh/i,
    matchPriority: 94,
    accentColor: '#34d399',
    blueprint: {
      arch: 'terminal-neural',
      a1: 'emerald',
      a2: 'cyan',
      hudTag: 'KEY-ONLY AUTH · :22',
      nodeA: 'sshd_config',
      center: 'PasswordAuthentication no',
      sub: 'fail2ban-client status sshd => OK',
      nodeB: 'ED25519',
      footer: 'CRYPTOGRAPHIC SHELL ACCESS · BRUTE-FORCE GUARD'
    }
  },

  // ======================== 4. LINUX & SERVER (22-28) ========================
  {
    id: 'tkj-linux-sysadmin',
    title: 'Administrasi Sistem Jaringan (Linux)',
    cluster: 'Linux & Server',
    domain: 'Debian 12 · Ubuntu Server · ASJ',
    subtitle: 'Manajemen layanan daemon systemd, SSH, DNS & Web Server produksi',
    triggerLabels: ['ASJ', 'Linux', 'Debian', 'Server'],
    regex: /server|linux|debian|ubuntu|\basj\b|sysadmin/i,
    matchPriority: 74,
    accentColor: '#a78bfa',
    blueprint: {
      arch: 'rack-telemetry',
      a1: 'violet',
      a2: 'emerald',
      hudTag: 'ADMINISTRASI SISTEM · ASJ',
      nodeA: 'DEBIAN 12',
      extra: 'SSH :22 [UP]',
      center: '$ systemctl status nginx',
      sub: 'active · IP 192.168.10.10',
      nodeB: 'Uptime 99.98% · Load 0.14',
      footer: 'ADMINISTRASI SISTEM JARINGAN · DAEMON OPS'
    }
  },
  {
    id: 'tkj-dns-bind9',
    title: 'DNS BIND9 Master/Slave & DNSSEC',
    cluster: 'Linux & Server',
    domain: 'Name Resolution · UDP/TCP :53',
    subtitle: 'Konfigurasi Forward/Reverse Zone, record A/MX/CNAME & validasi dig',
    triggerLabels: ['DNS', 'BIND9', 'Zone', 'DNSSEC'],
    regex: /\bdns\b|bind9|nameserver|dnssec|\bdig\b|forward zone|reverse zone/i,
    matchPriority: 89,
    accentColor: '#38bdf8',
    blueprint: {
      arch: 'orbital-core',
      a1: 'blue',
      a2: 'emerald',
      hudTag: 'NAME RESOLUTION · :53',
      nodeA: 'CLIENT DIG',
      center: 'BIND9 DNS',
      sub: 'A · MX · PTR',
      nodeB: 'SLAVE NS2',
      footer: 'DOMAIN NAME SYSTEM · MASTER/SLAVE SYNC'
    }
  },
  {
    id: 'tkj-dhcp-relay',
    title: 'DHCPv4 Pool & Multi-VLAN Relay',
    cluster: 'Linux & Server',
    domain: 'Dynamic IP Lease · DORA Cycle',
    subtitle: 'Distribusi IP otomatis lintas VLAN melalui DHCP Relay Agent & Reservation',
    triggerLabels: ['DHCP', 'DORA', 'Relay', 'Lease'],
    regex: /\bdhcp\b|isc-dhcp|kea-dhcp|dhcp relay|ip helper/i,
    matchPriority: 89,
    accentColor: '#22d3ee',
    blueprint: {
      arch: 'packet-matrix',
      a1: 'cyan',
      a2: 'emerald',
      hudTag: 'DHCP D-O-R-A · :67/:68',
      nodeA: 'DISCOVER -> OFFER',
      center: 'REQUEST',
      nodeB: 'ACK',
      extra: 'IP',
      sub: 'POOL .100-.200 · LEASE 24h',
      footer: 'DYNAMIC HOST CONFIGURATION & MULTI-VLAN RELAY'
    }
  },
  {
    id: 'tkj-nginx-reverse-proxy',
    title: 'NGINX Reverse Proxy & Load Balancer',
    cluster: 'Linux & Server',
    domain: 'High-Traffic Web · HTTP/3 QUIC',
    subtitle: 'Pembagian beban upstream backend dan caching aset statis ultra-cepat',
    triggerLabels: ['NGINX', 'Apache', 'Proxy', 'Load Balancer'],
    regex: /nginx|apache|reverse proxy|load balanc|virtual host|http\/3/i,
    matchPriority: 90,
    accentColor: '#34d399',
    blueprint: {
      arch: 'circuit-bridge',
      a1: 'emerald',
      a2: 'cyan',
      hudTag: 'REVERSE PROXY · L7',
      nodeA: 'HTTP/3 IN',
      center: 'NGINX LB',
      sub: 'APP NODE 1',
      nodeB: 'CACHE HIT',
      footer: 'UPSTREAM LOAD BALANCING · ZERO DOWNTIME'
    }
  },
  {
    id: 'tkj-samba-fileserver',
    title: 'Samba SMB3 & Storage NAS RAID',
    cluster: 'Linux & Server',
    domain: 'File Server · Redundant Array',
    subtitle: 'Berbagi berkas aman lintas Windows/Linux dengan hak akses grup & RAID-5',
    triggerLabels: ['Samba', 'SMB', 'NAS', 'RAID'],
    regex: /samba|\bsmb\b|\bnas\b|\braid\b|file server|true?nas|nfs/i,
    matchPriority: 92,
    accentColor: '#fbbf24',
    blueprint: {
      arch: 'rack-telemetry',
      a1: 'amber',
      a2: 'emerald',
      hudTag: 'STORAGE NAS · SMB3',
      nodeA: 'RAID-5 ZFS',
      extra: '4x NVMe SYNC',
      center: '\\\\nas.lab.tjkt\\materi',
      sub: 'RW: guru_tkj · RO: siswa',
      nodeB: 'Throughput: 940 MB/s',
      footer: 'REDUNDANT STORAGE & ENTERPRISE FILE SHARING'
    }
  },
  {
    id: 'tkj-mail-server',
    title: 'Postfix SMTP, Dovecot & DKIM/SPF',
    cluster: 'Linux & Server',
    domain: 'Mail Infrastructure · MX Relay',
    subtitle: 'Konfigurasi server surel sekolah dengan otentikasi DKIM, SPF & DMARC',
    triggerLabels: ['Mail Server', 'Postfix', 'SMTP', 'IMAP'],
    regex: /mail server|postfix|dovecot|roundcube|\bsmtp\b|\bimap\b|dkim|dmarc/i,
    matchPriority: 93,
    accentColor: '#60a5fa',
    blueprint: {
      arch: 'firewall-shield',
      a1: 'blue',
      a2: 'amber',
      hudTag: 'SMTP :587 · IMAPS :993',
      nodeA: 'SENDER MTA',
      center: 'POSTFIX',
      sub: 'SPF + DKIM PASS',
      nodeB: 'DOVECOT',
      footer: 'SECURE MAIL TRANSFER & AUTHENTICATED INBOX'
    }
  },
  {
    id: 'tkj-zabbix-telemetry',
    title: 'Zabbix SNMPv3 & Network NOC',
    cluster: 'Linux & Server',
    domain: 'Monitoring · Grafana / Prometheus',
    subtitle: 'Pemantauan SLA router, suhu server & trafik interface real-time 24/7',
    triggerLabels: ['Zabbix', 'SNMP', 'Grafana', 'NOC'],
    regex: /zabbix|snmp|grafana|prometheus|monitoring jaringan|\bnoc\b|cacti|dude/i,
    matchPriority: 93,
    accentColor: '#22d3ee',
    blueprint: {
      arch: 'wave-spectrum',
      a1: 'cyan',
      a2: 'emerald',
      hudTag: 'NOC TELEMETRY · SNMPv3',
      nodeA: 'AGENT :10050',
      center: 'SLA 99.98% NOMINAL',
      sub: 'CPU 14% · RTT 1.2ms · 0 DROP',
      nodeB: 'ALERT OK',
      footer: 'CONTINUOUS INFRASTRUCTURE OBSERVABILITY'
    }
  },

  // ======================== 5. CLOUD & DEVOPS (29-35) ========================
  {
    id: 'tkj-docker-containers',
    title: 'Docker Engine & Multi-Container',
    cluster: 'Cloud & DevOps',
    domain: 'Containerization · Micro-Runtime',
    subtitle: 'Isolasi aplikasi web & database ringan dalam container Docker Compose',
    triggerLabels: ['Docker', 'Container', 'Compose', 'Alpine'],
    regex: /docker|container|dockerfile|docker-compose|podman/i,
    matchPriority: 95,
    accentColor: '#38bdf8',
    blueprint: {
      arch: 'cloud-cluster',
      a1: 'blue',
      a2: 'cyan',
      hudTag: 'CONTAINER RUNTIME',
      nodeA: 'NGINX',
      extra: 'alpine:3.19',
      center: 'API APP',
      sub: 'bridge0 :8080',
      nodeB: 'POSTGRES',
      footer: 'DOCKER COMPOSE STACK · PORTABLE ENVIRONMENT'
    }
  },
  {
    id: 'tkj-kubernetes-mesh',
    title: 'Kubernetes Pod Orchestration',
    cluster: 'Cloud & DevOps',
    domain: 'Cloud Native · Auto-Scaling K8s',
    subtitle: 'Orkestrasi pod otomatis, service discovery dan self-healing cluster',
    triggerLabels: ['Kubernetes', 'K8s', 'Pod', 'Ingress'],
    regex: /kubernetes|\bk8s\b|\bk3s\b|kubectl|ingress|helm chart/i,
    matchPriority: 95,
    accentColor: '#60a5fa',
    blueprint: {
      arch: 'orbital-core',
      a1: 'blue',
      a2: 'violet',
      hudTag: 'K8s CONTROL PLANE',
      nodeA: 'POD x3',
      center: 'API SCHED',
      sub: 'HPA AUTO',
      nodeB: 'INGRESS',
      footer: 'CONTAINER ORCHESTRATION & SELF-HEALING MESH'
    }
  },
  {
    id: 'tkj-proxmox-kvm',
    title: 'Proxmox VE Hypervisor & KVM',
    cluster: 'Cloud & DevOps',
    domain: 'Virtualization · Type-1 Bare Metal',
    subtitle: 'Menjalankan banyak server virtual Linux/MikroTik di satu mesin fisik',
    triggerLabels: ['Proxmox', 'KVM', 'VMware', 'Hypervisor'],
    regex: /proxmox|\bkvm\b|virtualbox|vmware|hypervisor|virtualisasi|esxi/i,
    matchPriority: 93,
    accentColor: '#fbbf24',
    blueprint: {
      arch: 'rack-telemetry',
      a1: 'amber',
      a2: 'blue',
      hudTag: 'TYPE-1 HYPERVISOR',
      nodeA: 'PVE NODE 1',
      extra: 'KVM + LXC',
      center: 'VM 101 CHR · VM 102 DEB',
      sub: 'ZFS Mirror · RAM 64GB',
      nodeB: 'Live Snapshot Ready',
      footer: 'BARE-METAL VIRTUALIZATION & CLUSTER MIGRATION'
    }
  },
  {
    id: 'tkj-cicd-gitops',
    title: 'Git Flow & CI/CD Auto-Deploy',
    cluster: 'Cloud & DevOps',
    domain: 'DevOps · GitHub Actions Pipeline',
    subtitle: 'Otomatisasi push kode, pengujian unit dan deployment tanpa henti',
    triggerLabels: ['Git', 'CI/CD', 'GitHub', 'Pipeline'],
    regex: /ci\/cd|github actions|gitlab ci|\bgit\b|commit|pull request|devops/i,
    matchPriority: 91,
    accentColor: '#34d399',
    blueprint: {
      arch: 'circuit-bridge',
      a1: 'violet',
      a2: 'emerald',
      hudTag: 'GITOPS PIPELINE',
      nodeA: 'GIT PUSH',
      center: 'LINT/TEST',
      sub: 'BUILD OK',
      nodeB: 'PROD LIVE',
      footer: 'CONTINUOUS INTEGRATION & AUTOMATED DEPLOYMENT'
    }
  },
  {
    id: 'tkj-cloud-vpc',
    title: 'Cloud VPC, Edge CDN & Object S3',
    cluster: 'Cloud & DevOps',
    domain: 'Cloud Computing · Multi-Region',
    subtitle: 'Arsitektur komputasi awan IaaS/PaaS dengan subnet VPC dan Edge Cache',
    triggerLabels: ['Cloud', 'VPC', 'CDN', 'S3'],
    regex: /cloud computing|komputasi awan|\bvpc\b|\bcdn\b|iaas|paas|saas|\baws\b|\bgcp\b/i,
    matchPriority: 89,
    accentColor: '#22d3ee',
    blueprint: {
      arch: 'cloud-cluster',
      a1: 'cyan',
      a2: 'teal',
      hudTag: 'MULTI-AZ CLOUD VPC',
      nodeA: 'EDGE CDN',
      extra: 'PoP <12ms',
      center: 'CLOUD VPC',
      sub: '10.0.0.0/16',
      nodeB: 'S3 BUCKET',
      footer: 'ELASTIC CLOUD INFRASTRUCTURE · HIGH AVAILABILITY'
    }
  },
  {
    id: 'tkj-ansible-netops',
    title: 'Ansible NetOps & YAML Automation',
    cluster: 'Cloud & DevOps',
    domain: 'Infrastructure as Code · IaC',
    subtitle: 'Konfigurasi ratusan router & switch serentak lewat playbook YAML',
    triggerLabels: ['Ansible', 'YAML', 'IaC', 'NetOps'],
    regex: /ansible|terraform|\byaml\b|infrastructure as code|netops/i,
    matchPriority: 94,
    accentColor: '#fb7185',
    blueprint: {
      arch: 'terminal-neural',
      a1: 'rose',
      a2: 'cyan',
      hudTag: 'INFRASTRUCTURE AS CODE',
      nodeA: 'playbook.yml',
      center: '- name: push_vlan_trunk',
      sub: 'changed=12 · failed=0 [OK]',
      nodeB: '20 NODES',
      footer: 'ANSIBLE NETOPS · ZERO-TOUCH PROVISIONING'
    }
  },
  {
    id: 'tkj-api-microservices',
    title: 'REST API Gateway & JWT Token',
    cluster: 'Cloud & DevOps',
    domain: 'Backend Integration · JSON/REST',
    subtitle: 'Komunikasi antar layanan melalui endpoint REST API dan otorisasi Bearer',
    triggerLabels: ['API', 'REST', 'JSON', 'JWT'],
    regex: /rest api|\bapi\b|graphql|\bjwt\b|json|microservice|webhook/i,
    matchPriority: 87,
    accentColor: '#a78bfa',
    blueprint: {
      arch: 'hex-mesh',
      a1: 'cyan',
      a2: 'violet',
      hudTag: 'REST API GATEWAY',
      nodeA: 'CLIENT',
      center: 'JWT GATE',
      sub: '200 JSON',
      nodeB: 'SERVICE',
      footer: 'STATELESS MICROSERVICES & BEARER AUTH'
    }
  },

  // ======================== 6. KODING & AI (36-42) ========================
  {
    id: 'tkj-coding-web',
    title: 'Koding, Kecerdasan Artifisial (KKA) & Web',
    cluster: 'Koding & AI',
    domain: 'AI Neural · Pascal · JavaScript & HTML',
    subtitle: 'Integrasi logika algoritma Pascal, JavaScript modern & Kecerdasan Artifisial',
    triggerLabels: ['KKA', 'AI', 'Koding', 'Web'],
    regex: /kka|kecerdasan artifisial|koding|pemrograman|pemograman|web|html|css|js|javascript|algoritma/i,
    matchPriority: 86,
    accentColor: '#38bdf8',
    blueprint: {
      arch: 'terminal-neural',
      a1: 'blue',
      a2: 'emerald',
      hudTag: 'KODING & KECERDASAN ARTIFISIAL',
      nodeA: 'kka_neural_lab.js',
      center: 'program KodingAI; // Pascal + JS',
      sub: 'ai.infer(logic) => [SOLVER OK]',
      nodeB: 'AI MODEL',
      footer: 'KODING & KECERDASAN ARTIFISIAL · PASCAL · JS'
    }
  },
  {
    id: 'tkj-python-netmiko',
    title: 'Python Automation & Netmiko CLI',
    cluster: 'Koding & AI',
    domain: 'Scripting · Network Programmability',
    subtitle: 'Otomatisasi backup konfigurasi router dan parsing output CLI via Python 3',
    triggerLabels: ['Python', 'Netmiko', 'Script', 'CLI'],
    regex: /python|netmiko|paramiko|pip install|flask|fastapi/i,
    matchPriority: 94,
    accentColor: '#fbbf24',
    blueprint: {
      arch: 'terminal-neural',
      a1: 'amber',
      a2: 'cyan',
      hudTag: 'PYTHON 3 · NETMIKO',
      nodeA: 'auto_backup.py',
      center: 'conn = ConnectHandler(**dev)',
      sub: 'conn.send_command("export") [OK]',
      nodeB: 'CLI SYNC',
      footer: 'NETWORK PROGRAMMABILITY WITH PYTHON'
    }
  },
  {
    id: 'tkj-php-mysql-db',
    title: 'PHP 8, MySQL Relational & CRUD',
    cluster: 'Koding & AI',
    domain: 'Database · SQL & Web Dinamis',
    subtitle: 'Perancangan relasi tabel InnoDB dan kueri PDO yang aman dari SQL Injection',
    triggerLabels: ['PHP', 'MySQL', 'SQL', 'Database'],
    regex: /\bphp\b|mysql|mariadb|postgresql|database|\bsql\b|\bcrud\b|laravel/i,
    matchPriority: 92,
    accentColor: '#a78bfa',
    blueprint: {
      arch: 'cloud-cluster',
      a1: 'violet',
      a2: 'emerald',
      hudTag: 'RELATIONAL DB · SQL',
      nodeA: 'PHP 8 PDO',
      extra: 'Prepared',
      center: 'MYSQL 8',
      sub: 'InnoDB TX',
      nodeB: 'VIEW UI',
      footer: 'DYNAMIC WEB BACKEND & RELATIONAL DATABASE'
    }
  },
  {
    id: 'tkj-tailwind-spa',
    title: 'TypeScript, React & Modern UI',
    cluster: 'Koding & AI',
    domain: 'Frontend Engineering · SPA',
    subtitle: 'Arsitektur komponen reaktif, state management dan utilitas desain modern',
    triggerLabels: ['TypeScript', 'React', 'Tailwind', 'Vite'],
    regex: /typescript|react|tailwind|vite|next\.js|component/i,
    matchPriority: 93,
    accentColor: '#22d3ee',
    blueprint: {
      arch: 'circuit-bridge',
      a1: 'cyan',
      a2: 'blue',
      hudTag: 'TSX COMPONENT PIPELINE',
      nodeA: 'STATE',
      center: 'REACT UI',
      sub: 'TAILWIND',
      nodeB: 'DIST BUILD',
      footer: 'MODERN FRONTEND ARCHITECTURE · FASE F'
    }
  },
  {
    id: 'tkj-ml-vision-ai',
    title: 'Computer Vision & Neural Inference',
    cluster: 'Koding & AI',
    domain: 'Deep Learning · Edge AI',
    subtitle: 'Pelatihan model klasifikasi citra, bobot tensor & inferensi real-time',
    triggerLabels: ['Vision', 'Tensor', 'Neural', 'ML'],
    regex: /machine learning|deep learning|computer vision|tensorflow|pytorch|yolo|neural network/i,
    matchPriority: 95,
    accentColor: '#2dd4bf',
    blueprint: {
      arch: 'cyber-radar',
      a1: 'teal',
      a2: 'violet',
      hudTag: 'NEURAL VISION · EDGE AI',
      nodeA: '98.4%',
      center: 'TENSOR VISION ENGINE',
      sub: 'EPOCH 50 · FPS 60',
      nodeB: 'GPU CUDA',
      footer: 'MACHINE LEARNING & OBJECT DETECTION'
    }
  },
  {
    id: 'tkj-llm-prompt-eng',
    title: 'Generative AI & Prompt Engineering',
    cluster: 'Koding & AI',
    domain: 'LLM · RAG & Smart Workflows',
    subtitle: 'Penyusunan prompt terstruktur, context grounding & otomasi asisten belajar',
    triggerLabels: ['LLM', 'Prompt', 'RAG', 'GenAI'],
    regex: /prompt engineering|\bllm\b|generative ai|rag|gemini|chatbot|\bai\b/i,
    matchPriority: 79,
    accentColor: '#a78bfa',
    blueprint: {
      arch: 'orbital-core',
      a1: 'violet',
      a2: 'cyan',
      hudTag: 'GENERATIVE AI WORKFLOW',
      nodeA: 'PROMPT',
      center: 'LLM CORE',
      sub: 'CONTEXT RAG',
      nodeB: 'VERIFIED',
      footer: 'STRUCTURED PROMPT ENGINEERING & AI LITERACY'
    }
  },
  {
    id: 'tkj-pascal-algorithm',
    title: 'Algoritma, Flowchart & Pascal Lab',
    cluster: 'Koding & AI',
    domain: 'Logika Pemrograman Dasar',
    subtitle: 'Percabangan, perulangan, array dan pemecahan masalah terstruktur',
    triggerLabels: ['Pascal', 'Flowchart', 'Array', 'Loop'],
    regex: /pascal|flowchart|pseudocode|array|perulangan|percabangan/i,
    matchPriority: 91,
    accentColor: '#34d399',
    blueprint: {
      arch: 'packet-matrix',
      a1: 'blue',
      a2: 'emerald',
      hudTag: 'STRUCTURED ALGORITHM',
      nodeA: 'INPUT -> PROSES',
      center: 'IF/ELSE',
      nodeB: 'FOR',
      extra: 'END',
      sub: 'COMPLEXITY O(n log n)',
      footer: 'ALGORITMA DASAR & PEMROGRAMAN PASCAL'
    }
  },

  // ======================== 7. HARDWARE & IOT (43-49) ========================
  {
    id: 'tkj-hardware-syscomp',
    title: 'Sistem Komputer & Dasar Kejuruan',
    cluster: 'Hardware & IoT',
    domain: 'Arsitektur Hardware · CPU / RAM / DDPK',
    subtitle: 'Dasar Produktif TJKT, bus prosesor, memori DDR & BIOS/UEFI',
    triggerLabels: ['DDPK', 'Hardware', 'CPU', 'RAM'],
    regex: /ddpk|produktif|dasar dasar|dasar kejuruan|hardware|sistem komputer|perakitan|cpu|ram|motherboard|\bddk\b|\bkjd\b/i,
    matchPriority: 85,
    accentColor: '#2dd4bf',
    blueprint: {
      arch: 'silicon-die',
      a1: 'blue',
      a2: 'teal',
      hudTag: 'HARDWARE ARCHITECTURE',
      nodeA: 'RAM DDR5',
      center: 'CPU CORE',
      sub: 'x86_64 BUS',
      nodeB: 'NVMe PCIe',
      footer: 'DASAR KEJURUAN TJKT · HARDWARE & KJD'
    }
  },
  {
    id: 'tkj-bios-uefi-gpt',
    title: 'UEFI Firmware, TPM 2.0 & GPT Partition',
    cluster: 'Hardware & IoT',
    domain: 'System Boot · EFI & Dual-Boot',
    subtitle: 'Konfigurasi Secure Boot UEFI, tabel partisi GPT dan manajemen bootloader',
    triggerLabels: ['UEFI', 'BIOS', 'GPT', 'TPM 2.0'],
    regex: /\buefi\b|\bbios\b|\bgpt\b|mbr|secure boot|tpm|bootloader|grub/i,
    matchPriority: 91,
    accentColor: '#22d3ee',
    blueprint: {
      arch: 'silicon-die',
      a1: 'cyan',
      a2: 'emerald',
      hudTag: 'FIRMWARE · EFI SYSTEM',
      nodeA: 'TPM 2.0',
      center: 'UEFI BOOT',
      sub: 'GPT SECURE',
      nodeB: 'OS LOADER',
      footer: 'FIRMWARE INITIALIZATION & PARTITION TABLE'
    }
  },
  {
    id: 'tkj-esp32-iot-mqtt',
    title: 'IoT ESP32, Sensor Node & MQTT',
    cluster: 'Hardware & IoT',
    domain: 'Smart Lab Telemetry · Edge Sensor',
    subtitle: 'Koneksi Wi-Fi ESP32 mengirim data sensor suhu/relay ke broker MQTT :1883',
    triggerLabels: ['IoT', 'ESP32', 'MQTT', 'Sensor'],
    regex: /\biot\b|internet of things|esp32|esp8266|mqtt|sensor/i,
    matchPriority: 94,
    accentColor: '#34d399',
    blueprint: {
      arch: 'hex-mesh',
      a1: 'emerald',
      a2: 'cyan',
      hudTag: 'EDGE IOT · MQTT :1883',
      nodeA: 'ESP32',
      center: 'BROKER',
      sub: 'JSON PUB',
      nodeB: 'DASHBOARD',
      footer: 'SMART LAB TELEMETRY & SENSOR AUTOMATION'
    }
  },
  {
    id: 'tkj-arduino-robotics',
    title: 'Mikrokontroler PWM & Embedded Bus',
    cluster: 'Hardware & IoT',
    domain: 'Embedded System · I2C / SPI / UART',
    subtitle: 'Pemrograman pin digital/analog, protokol I2C OLED dan kendali aktuator',
    triggerLabels: ['Arduino', 'GPIO', 'I2C', 'PWM'],
    regex: /arduino|mikrokontroler|microcontroller|gpio|\bpwm\b|\bi2c\b|\bspi\b/i,
    matchPriority: 93,
    accentColor: '#fbbf24',
    blueprint: {
      arch: 'silicon-die',
      a1: 'amber',
      a2: 'cyan',
      hudTag: 'EMBEDDED BUS · I2C/SPI',
      nodeA: 'PIN GPIO',
      center: 'MCU 16MHz',
      sub: 'PWM + ADC',
      nodeB: 'ACTUATOR',
      footer: 'MICROCONTROLLER FIRMWARE & SERIAL INTERFACE'
    }
  },
  {
    id: 'tkj-cctv-nvr-poe',
    title: 'IP CCTV PoE+ & NVR Surveillance',
    cluster: 'Hardware & IoT',
    domain: 'Video over IP · RTSP / H.265',
    subtitle: 'Instalasi kamera IP bertenaga PoE 802.3at terhubung ke NVR RAID penyimpanan',
    triggerLabels: ['CCTV', 'PoE', 'NVR', 'RTSP'],
    regex: /cctv|ip cam|\bnvr\b|\bpoe\b|802\.3at|802\.3af|rtsp/i,
    matchPriority: 93,
    accentColor: '#60a5fa',
    blueprint: {
      arch: 'cyber-radar',
      a1: 'blue',
      a2: 'emerald',
      hudTag: 'VIDEO OVER IP · PoE+',
      nodeA: 'H.265',
      center: 'NVR SURVEILLANCE RAID',
      sub: 'CAM 01-16 · PoE+',
      nodeB: '30 DAYS',
      footer: 'SMART CAMPUS SECURITY · RTSP STREAMING'
    }
  },
  {
    id: 'tkj-voip-tlj',
    title: 'VoIP Asterisk PBX & SIP Trunk',
    cluster: 'Hardware & IoT',
    domain: 'SIP Server · Teknologi Layanan Jaringan',
    subtitle: 'Registrasi ekstensi SIP Port 5060 dan aliran suara RTP Codec G.711',
    triggerLabels: ['VoIP', 'TLJ', 'PBX', 'SIP'],
    regex: /voip|pbx|\bsip\b|\btlj\b|telepon|asterisk|layanan|\brtp\b/i,
    matchPriority: 84,
    accentColor: '#fbbf24',
    blueprint: {
      arch: 'wave-spectrum',
      a1: 'amber',
      a2: 'cyan',
      hudTag: 'SIP UDP :5060 · TLJ',
      nodeA: 'EXT 101',
      center: 'ASTERISK PBX',
      sub: 'RTP CODEC G.711 ulaw',
      nodeB: 'EXT 102',
      footer: 'VOICE OVER IP & TEKNOLOGI LAYANAN JARINGAN'
    }
  },
  {
    id: 'tkj-pcb-troubleshooting',
    title: 'Diagnostik Hardware, POST & Thermal',
    cluster: 'Hardware & IoT',
    domain: 'Maintenance · PSU Rail & Stress Test',
    subtitle: 'Pelacakan kode beep POST, tegangan PSU 12V/5V dan pendinginan sistem',
    triggerLabels: ['Troubleshoot', 'POST', 'PSU', 'Thermal'],
    regex: /troubleshooting|diagnosa|perbaikan pc|beep code|\bpsu\b|power supply|thermal/i,
    matchPriority: 90,
    accentColor: '#fb7185',
    blueprint: {
      arch: 'rack-telemetry',
      a1: 'rose',
      a2: 'emerald',
      hudTag: 'HARDWARE DIAGNOSTIC',
      nodeA: 'POST TEST',
      extra: '+12.0V OK',
      center: 'CPU 44°C · VRM Nominal',
      sub: 'MEMTEST86 OK · 1850 RPM',
      nodeB: 'HEALTH: 100% PASS',
      footer: 'SYSTEM DIAGNOSTICS & PREVENTIVE MAINTENANCE'
    }
  },

  // ======================== 8. PORTAL & UKK (50-56) ========================
  {
    id: 'tkj-portal-ukk',
    title: 'Portal Sekolah, Presensi & UKK',
    cluster: 'Portal & UKK',
    domain: 'SMKN 1 · LKPD · SMK Mudita',
    subtitle: 'Akses tautan Linktree resmi, absen harian, nilai & uji kompetensi TKJ',
    triggerLabels: ['Portal', 'Absen', 'UKK', 'SMKN 1'],
    regex: /portal|presensi|\bukk\b|integrasi|smkn|mudita|absen/i,
    matchPriority: 81,
    accentColor: '#10b981',
    blueprint: {
      arch: 'cloud-cluster',
      a1: 'blue',
      a2: 'emerald',
      hudTag: 'PORTAL RESMI · TKJ',
      nodeA: 'SMKN 1',
      extra: '/simonmurdani',
      center: 'LKPD WEB',
      sub: '/simonmurd',
      nodeB: 'MUDITA',
      footer: 'PORTAL RESMI · PRESENSI & UKK TKJ'
    }
  },
  {
    id: 'tkj-ukk-paket-1',
    title: 'Uji Kompetensi Keahlian (UKK) TJKT',
    cluster: 'Portal & UKK',
    domain: 'Asesmen Nasional · Paket Jaringan',
    subtitle: 'Simulasi topologi ujian praktik ISP, Router MikroTik, Switch VLAN & Client',
    triggerLabels: ['UKK Paket', 'Ujian Praktik', 'LSP', 'Asesmen'],
    regex: /uji kompetensi|ukk paket|lsp p1|ujikom|ujian praktik tkj/i,
    matchPriority: 94,
    accentColor: '#38bdf8',
    blueprint: {
      arch: 'circuit-bridge',
      a1: 'blue',
      a2: 'emerald',
      hudTag: 'LSP-P1 · UJIKOM TJKT',
      nodeA: 'ISP GATE',
      center: 'MIKROTIK',
      sub: 'VLAN SW',
      nodeB: 'CLIENT OK',
      footer: 'SKEMA SERTIFIKASI UKK · TEKNIK JARINGAN KOMPUTER'
    }
  },
  {
    id: 'tkj-pkl-industri',
    title: 'PKL Industri & Standar K3LH Lab',
    cluster: 'Portal & UKK',
    domain: 'Budaya Kerja · K3LH & SOP',
    subtitle: 'Keselamatan kerja laboratorium TKJ, ergonomi teknisi dan logbook PKL',
    triggerLabels: ['K3LH', 'PKL', 'Prakerin', 'SOP'],
    regex: /k3lh|\bpkl\b|prakerin|keselamatan kerja|uu no\.?\s*1|ergonomi/i,
    matchPriority: 92,
    accentColor: '#34d399',
    blueprint: {
      arch: 'firewall-shield',
      a1: 'emerald',
      a2: 'cyan',
      hudTag: 'STANDAR K3LH & INDUSTRI',
      nodeA: 'APD LAB',
      center: 'ZERO ACCIDENT',
      sub: 'SOP · ISO 45001',
      nodeB: 'SIAP PKL',
      footer: 'KESELAMATAN KERJA TEKNISI & PRAKTIK INDUSTRI'
    }
  },
  {
    id: 'tkj-pkwu-technopreneur',
    title: 'PKWU Technopreneur & Bisnis IT',
    cluster: 'Portal & UKK',
    domain: 'Produk Kreatif & Kewirausahaan',
    subtitle: 'Perancangan model bisnis jasa IT, instalasi LAN dan layanan digital kreatif',
    triggerLabels: ['PKWU', 'Technopreneur', 'Bisnis IT', 'BMC'],
    regex: /\bpkwu\b|kewirausahaan|technopreneur|business model|wirausaha/i,
    matchPriority: 93,
    accentColor: '#fbbf24',
    blueprint: {
      arch: 'orbital-core',
      a1: 'amber',
      a2: 'emerald',
      hudTag: 'TECHNOPRENEUR · PKWU',
      nodeA: 'IDE PRODUK',
      center: 'BMC CANVAS',
      sub: 'IT SERVICE',
      nodeB: 'MARKET FIT',
      footer: 'PRODUK KREATIF & KEWIRAUSAHAAN TJKT'
    }
  },
  {
    id: 'tkj-digital-attendance',
    title: 'Presensi Live Google Sheets Engine',
    cluster: 'Portal & UKK',
    domain: 'Real-Time Sync · JSON API',
    subtitle: 'Sinkronisasi otomatis daftar hadir H/S/I/A dan rekap nilai kelas',
    triggerLabels: ['Sheets', 'Rekap', 'Hadir', 'Sync'],
    regex: /google sheets|daftar hadir|rekap nilai|rekap absen|sinkron/i,
    matchPriority: 90,
    accentColor: '#10b981',
    blueprint: {
      arch: 'packet-matrix',
      a1: 'emerald',
      a2: 'blue',
      hudTag: 'LIVE SHEETS TELEMETRY',
      nodeA: 'H: 32 SISWA',
      center: 'I: 1',
      nodeB: 'S: 0',
      extra: 'A: 0',
      sub: 'AUTO-SYNC JSON FEED',
      footer: 'SISTEM PRESENSI DIGITAL & REKAP NILAI LIVE'
    }
  },
  {
    id: 'tkj-kurikulum-merdeka',
    title: 'Modul Ajar Kurikulum Merdeka',
    cluster: 'Portal & UKK',
    domain: 'Fase E & F · ATP & LKPD',
    subtitle: 'Alur Tujuan Pembelajaran terstruktur dari CP hingga asesmen praktik',
    triggerLabels: ['Kurikulum', 'Fase E', 'Fase F', 'LKPD'],
    regex: /kurikulum merdeka|modul ajar|fase e|fase f|capaian pembelajaran|\batp\b|\blkpd\b/i,
    matchPriority: 73,
    accentColor: '#a78bfa',
    blueprint: {
      arch: 'hex-mesh',
      a1: 'blue',
      a2: 'violet',
      hudTag: 'KURIKULUM MERDEKA SMK',
      nodeA: 'CP / ATP',
      center: 'MODUL AJAR',
      sub: 'FASE E & F',
      nodeB: 'ASESMEN',
      footer: 'PERANGKAT AJAR DIGITAL & LEMBAR KERJA SISWA'
    }
  },
  {
    id: 'tkj-smart-classroom',
    title: 'Smart Lab TJKT & Local Repository',
    cluster: 'Portal & UKK',
    domain: 'Lab Infrastructure · Intranet Repo',
    subtitle: 'Ekosistem lab praktik terpadu dengan repo ISO lokal & manajemen client',
    triggerLabels: ['Smart Lab', 'Intranet', 'Thin Client', 'Repo'],
    regex: /smart lab|smart classroom|thin client|intranet|mirror repo/i,
    matchPriority: 91,
    accentColor: '#22d3ee',
    blueprint: {
      arch: 'cyber-radar',
      a1: 'cyan',
      a2: 'blue',
      hudTag: 'SMART LAB ECOSYSTEM',
      nodeA: '36 PC',
      center: 'LOCAL REPO & PXE LAB',
      sub: '10Gbps · 0ms LATENCY',
      nodeB: 'ONLINE',
      footer: 'LABORATORIUM TEKNIK JARINGAN KOMPUTER TERPADU'
    }
  }
];

export const TKJ_COVER_COMBINATIONS: TkjCoverSpec[] = RAW_COVER_DEFS.map((def, index) => ({
  ...def,
  number: String(index + 1).padStart(2, '0'),
  buildSvgMarkup: (opts) => {
    const p = getPalette(opts);
    if (def.id === 'tkj-coding-web' && opts?.variant === 'web') {
      return renderBlueprintSvg(
        {
          arch: 'terminal-neural',
          a1: 'cyan',
          a2: 'blue',
          hudTag: 'PEMROGRAMAN WEB · FASE F',
          nodeA: 'index.html & app.js',
          center: '<section class="web-app">',
          sub: 'const ui = renderDOM(state);',
          nodeB: 'HTTP 200 OK',
          footer: 'PEMROGRAMAN WEB · STATIS & DINAMIS · FASE F'
        },
        p
      );
    }
    return renderBlueprintSvg(def.blueprint, p);
  }
}));

// Sort candidate indices by matchPriority descending (stable tie-breaker by index)
const PRIORITY_ORDER = TKJ_COVER_COMBINATIONS.map((c, idx) => ({ idx, prio: c.matchPriority }))
  .sort((a, b) => (b.prio !== a.prio ? b.prio - a.prio : a.idx - b.idx))
  .map((item) => item.idx);

function findBestMatchIndex(text: string): number {
  const s = String(text || '');
  if (!s.trim()) return -1;
  for (let k = 0; k < PRIORITY_ORDER.length; k++) {
    const idx = PRIORITY_ORDER[k];
    if (TKJ_COVER_COMBINATIONS[idx].regex.test(s)) return idx;
  }
  return -1;
}

export function matchTkjCoverIndex(input: string | ArticleTopicInput): number {
  if (typeof input === 'string') {
    const idx = findBestMatchIndex(input);
    if (idx !== -1) return idx;
    let hash = 0;
    for (let j = 0; j < input.length; j++) {
      hash = (hash * 31 + input.charCodeAt(j)) >>> 0;
    }
    return hash % TKJ_COVER_COMBINATIONS.length;
  }

  const title = input.title || '';
  const body = input.bodyText || '';
  const category = input.category || '';

  // Priority 1: Title (most accurate topic indicator)
  let idx = findBestMatchIndex(title);
  if (idx !== -1) return idx;

  // Priority 2: Article body/excerpt content
  idx = findBestMatchIndex(body);
  if (idx !== -1) return idx;

  // Priority 3: Category / Labels fallback
  idx = findBestMatchIndex(category);
  if (idx !== -1) return idx;

  const combined = `${title} ${body} ${category}`;
  let hash = 0;
  for (let j = 0; j < combined.length; j++) {
    hash = (hash * 31 + combined.charCodeAt(j)) >>> 0;
  }
  return hash % TKJ_COVER_COMBINATIONS.length;
}

export function resolveCodingVariant(input: string | ArticleTopicInput): 'ai-kka' | 'web' {
  const txt =
    typeof input === 'string'
      ? input
      : `${input.title || ''} ${input.bodyText || ''} ${input.category || ''}`;
  if (/kka|kecerdasan artifisial|\bai\b|pascal|algoritma/i.test(txt)) {
    return 'ai-kka';
  }
  return 'web';
}

export function buildMatchedArticleCoverSvg(
  input: string | ArticleTopicInput,
  opts?: { darkMode?: boolean; cssVars?: boolean }
): { spec: TkjCoverSpec; svgMarkup: string } {
  const idx = matchTkjCoverIndex(input);
  const spec = TKJ_COVER_COMBINATIONS[idx] || TKJ_COVER_COMBINATIONS[0];
  const variant = spec.id === 'tkj-coding-web' ? resolveCodingVariant(input) : undefined;
  return {
    spec,
    svgMarkup: spec.buildSvgMarkup({ ...opts, variant })
  };
}

export function getBloggerCoverSpecsJson(): string {
  return JSON.stringify(
    PRIORITY_ORDER.map((idx) => {
      const c = TKJ_COVER_COMBINATIONS[idx];
      return {
        id: c.id,
        rx: c.regex.source,
        fl: c.regex.flags,
        bp: c.blueprint
      };
    })
  );
}
