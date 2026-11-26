import React, { useId } from 'react';

interface EmblemProps {
  className?: string;
}

export const FuturisticLogoS: React.FC<EmblemProps> = ({ className = 'w-9 h-9' }) => {
  const uid = useId().replace(/:/g, '');
  const gradBorder = `sm-s-border-${uid}`;
  const gradFill = `sm-s-fill-${uid}`;
  const gradStroke = `sm-s-stroke-${uid}`;

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={`${className} shrink-0 drop-shadow-[0_0_10px_rgba(56,189,248,0.35)]`}
    >
      <defs>
        <linearGradient id={gradBorder} x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="50%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
        <linearGradient id={gradFill} x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1d4ed8" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id={gradStroke} x1="12" y1="11" x2="28" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#bae6fd" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
      </defs>

      {/* Chamfered Obsidian Cyber Shield */}
      <polygon
        points="9,2.5 34.5,2.5 37.5,5.5 37.5,31 31,37.5 5.5,37.5 2.5,34.5 2.5,9"
        fill="#070b14"
        stroke={`url(#${gradBorder})`}
        strokeWidth="1.6"
      />
      <polygon
        points="10.5,5.5 32.5,5.5 34.5,7.5 34.5,29.5 29.5,34.5 7.5,34.5 5.5,32.5 5.5,10.5"
        fill={`url(#${gradFill})`}
      />

      {/* Micro Corner Circuit Ticks */}
      <path d="M2.5 13.5 V9 L9 2.5 H13.5" stroke="#22d3ee" strokeWidth="1.4" strokeOpacity="0.7" />
      <path d="M37.5 26.5 V31 L31 37.5 H26.5" stroke="#38bdf8" strokeWidth="1.4" strokeOpacity="0.7" />

      {/* Geometric Circuit Monogram S */}
      <path
        d="M27 11.5 H15.5 L12 15 V17.8 L15 20 H25 L28 22.2 V25.5 L24.5 29 H13"
        stroke={`url(#${gradStroke})`}
        strokeWidth="2.8"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />

      {/* Active Fiber Nodes */}
      <circle cx="27" cy="11.5" r="2.1" fill="#22d3ee" />
      <circle cx="13" cy="29" r="2.1" fill="#38bdf8" />
    </svg>
  );
};

export const FuturisticLogoSM: React.FC<EmblemProps> = ({ className = 'w-12 h-12' }) => {
  const uid = useId().replace(/:/g, '');
  const gradBorder = `sm-sm-border-${uid}`;
  const gradFill = `sm-sm-fill-${uid}`;
  const gradM = `sm-sm-m-${uid}`;

  return (
    <svg
      viewBox="0 0 52 52"
      fill="none"
      aria-hidden="true"
      className={`${className} shrink-0 drop-shadow-[0_0_12px_rgba(56,189,248,0.32)]`}
    >
      <defs>
        <linearGradient id={gradBorder} x1="2" y1="2" x2="50" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563eb" />
          <stop offset="50%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
        <linearGradient id={gradFill} x1="6" y1="6" x2="46" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1e3a8a" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#0891b2" stopOpacity="0.14" />
        </linearGradient>
        <linearGradient id={gradM} x1="26" y1="18" x2="42" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
      </defs>

      {/* Octagonal Ops Crest */}
      <polygon
        points="11,2.5 41,2.5 49.5,11 49.5,41 41,49.5 11,49.5 2.5,41 2.5,11"
        fill="#070b14"
        stroke={`url(#${gradBorder})`}
        strokeWidth="1.75"
      />
      <polygon
        points="13,6 39,6 46,13 46,39 39,46 13,46 6,39 6,13"
        fill={`url(#${gradFill})`}
        stroke="#38bdf8"
        strokeOpacity="0.22"
        strokeWidth="0.9"
      />

      {/* Subtle Tech Crosshairs */}
      <path d="M20 9.5 H32 M20 42.5 H32" stroke="#38bdf8" strokeOpacity="0.55" strokeWidth="1.3" strokeLinecap="round" />

      {/* Crisp Angular S */}
      <path
        d="M21.5 18.5 H13.5 L11 21 V23.4 L13.5 25.4 H19.5 L22 27.4 V30.5 L19.5 33 H11"
        stroke="#f8fafc"
        strokeWidth="2.55"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />

      {/* Crisp Angular M */}
      <path
        d="M26.5 33 V18.5 L33.75 26.8 L41 18.5 V33"
        stroke={`url(#${gradM})`}
        strokeWidth="2.55"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />

      {/* Precision Terminal Nodes */}
      <circle cx="11" cy="33" r="1.9" fill="#38bdf8" />
      <circle cx="41" cy="18.5" r="1.9" fill="#22d3ee" />
    </svg>
  );
};
