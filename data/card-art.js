/**
 * Bespoke engraved-style SVG illustrations for all 36 Petit Lenormand cards.
 * Each emblem uses a unified 120x120 viewBox and inherits ink colors cleanly.
 */
(function (global) {
  const CARD_ART = {
    1: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="60" cy="60" r="46" stroke-dasharray="3 4" opacity="0.35"/>
      <path d="M22 86h76" opacity="0.6"/>
      <path d="M32 76l8-18 18-6 16 10 14-8" />
      <path d="M40 58c4-10 14-14 24-12l12-14 6 4-6 14 8 10" />
      <circle cx="62" cy="30" r="5" fill="#B88A44" stroke="currentColor"/>
      <path d="M56 38l8 12-10 6" />
      <path d="M32 76l-5 10M48 68l-2 18M72 64l6 22M86 64l6 18" />
      <path d="M24 52c6-4 12-4 16 0" opacity="0.7"/>
    </svg>`,

    2: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="60" cy="60" r="45" stroke-dasharray="2 4" opacity="0.3"/>
      <path d="M60 60c0-18-16-26-16-12 0 10 16 12 16 12z" fill="#2B6E4F" fill-opacity="0.22"/>
      <path d="M60 60c18 0 26-16 12-16-10 0-12 16-12 16z" fill="#2B6E4F" fill-opacity="0.22"/>
      <path d="M60 60c0 18 16 26 16 12 0-10-16-12-16-12z" fill="#2B6E4F" fill-opacity="0.22"/>
      <path d="M60 60c-18 0-26 16-12 16 10 0 12-16 12-16z" fill="#2B6E4F" fill-opacity="0.22"/>
      <path d="M60 54c-12-16-24-22-14-30 10-8 14 14 14 30z"/>
      <path d="M60 54c12-16 24-22 14-30-10-8-14 14-14 30z"/>
      <path d="M60 66c-12 16-24 22-14 30 10 8 14-14 14-30z"/>
      <path d="M60 66c12 16 24 22 14 30-10 8-14-14-14-30z"/>
      <path d="M60 60c-16-12-22-24-30-14-8 10 14 14 30 14z"/>
      <path d="M60 60c16 12 22 24 30 14 8-10-14-14-30-14z"/>
      <path d="M60 60c16-12 22-24 30-14 8 10-14 14-30 14z"/>
      <path d="M60 60c-16 12-22 24-30 14-8-10 14-14 30-14z"/>
      <path d="M60 64c2 16-4 28-14 38" stroke-width="2.4"/>
      <circle cx="60" cy="60" r="3" fill="#B88A44"/>
    </svg>`,

    3: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M18 88c8 5 16 5 24 0s16-5 24 0 16 5 24 0 12-3 14-1" />
      <path d="M24 96c8 4 16 4 24 0s16-4 24 0 14 4 22 0" opacity="0.55"/>
      <path d="M30 70h60l-10 14H40L30 70z" fill="#B88A44" fill-opacity="0.22"/>
      <path d="M58 22v48M42 34v36M76 40v30" />
      <path d="M58 24c16 8 20 22 4 36H44c12-12 12-24 14-36z" fill="currentColor" fill-opacity="0.08"/>
      <path d="M42 36c-12 6-14 16-4 26h14" />
      <path d="M58 22l12 4-12 4" fill="#A82C2A"/>
    </svg>`,

    4: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M18 92h84" />
      <path d="M24 54L60 24l36 30" stroke-width="2.5"/>
      <path d="M78 30V22h8v14" />
      <rect x="32" y="54" width="56" height="38" fill="#B88A44" fill-opacity="0.14"/>
      <rect x="52" y="68" width="16" height="24" fill="#B88A44" fill-opacity="0.3"/>
      <rect x="38" y="62" width="10" height="10" />
      <rect x="72" y="62" width="10" height="10" />
      <path d="M43 62v10M38 67h10M77 62v10M72 67h10" opacity="0.6"/>
      <path d="M82 18c2-4 6-4 8-8" opacity="0.5"/>
    </svg>`,

    5: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M22 96h76" opacity="0.6"/>
      <path d="M54 96c2-14 2-26 0-38M66 96c-2-14-2-26 0-38" stroke-width="2.4"/>
      <path d="M54 96l-14 6M66 96l14 6" opacity="0.7"/>
      <circle cx="60" cy="36" r="18" fill="#2B6E4F" fill-opacity="0.18"/>
      <circle cx="42" cy="48" r="15" fill="#2B6E4F" fill-opacity="0.18"/>
      <circle cx="78" cy="48" r="15" fill="#2B6E4F" fill-opacity="0.18"/>
      <circle cx="52" cy="54" r="12" />
      <circle cx="68" cy="54" r="12" />
      <path d="M60 58V34M60 46l-12-8M60 48l12-8" opacity="0.75"/>
    </svg>`,

    6: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M30 68h58a14 14 0 0 0 2-28 18 18 0 0 0-34-6 16 16 0 0 0-28 10A12 12 0 0 0 30 68z" fill="currentColor" fill-opacity="0.1"/>
      <path d="M22 76h50a10 10 0 0 1 0 20H28a10 10 0 0 1-6-20z" opacity="0.75"/>
      <path d="M58 68l-8 14h10l-6 14" stroke="#B88A44" stroke-width="2.4"/>
      <path d="M38 78l-4 10M78 78l-4 10" opacity="0.6"/>
    </svg>`,

    7: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="60" cy="60" r="44" stroke-dasharray="2 5" opacity="0.28"/>
      <path d="M32 88c16-2 22-14 10-22s28-18 32-8-26 20-8 28 24-4 24-16c0-10-12-16-24-14-14 2-26-8-22-20 4-10 20-12 28-6" />
      <circle cx="72" cy="30" r="5" fill="#B88A44"/>
      <path d="M77 30l7-3M77 30l6 3" stroke="#A82C2A"/>
      <circle cx="73" cy="29" r="1" fill="currentColor"/>
    </svg>`,

    8: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M44 22h32l14 26-14 50H44L30 48l14-26z" fill="currentColor" fill-opacity="0.1"/>
      <path d="M48 28h24l10 20-10 44H48L38 48l10-20z" opacity="0.65"/>
      <path d="M60 36v32M48 48h24" stroke="#B88A44" stroke-width="2.4"/>
      <path d="M24 98h72" opacity="0.4"/>
    </svg>`,

    9: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M42 64l18 34 18-34" />
      <path d="M48 76c8 4 16 4 24 0" stroke="#B88A44" stroke-width="2.4"/>
      <circle cx="60" cy="36" r="9" fill="#A82C2A" fill-opacity="0.28"/>
      <circle cx="42" cy="46" r="8" fill="#B88A44" fill-opacity="0.3"/>
      <circle cx="78" cy="46" r="8" fill="#B88A44" fill-opacity="0.3"/>
      <circle cx="50" cy="56" r="7" fill="#A82C2A" fill-opacity="0.22"/>
      <circle cx="70" cy="56" r="7" fill="#A82C2A" fill-opacity="0.22"/>
      <path d="M30 48c6 10 12 14 18 16M90 48c-6 10-12 14-18 16" />
      <path d="M52 84l-12 8M68 84l12 8" stroke="#A82C2A"/>
    </svg>`,

    10: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M84 22L36 96" stroke-width="3"/>
      <path d="M84 24C60 20 34 32 24 54c18-8 38-12 54-6l6-24z" fill="#B88A44" fill-opacity="0.25"/>
      <path d="M56 64l14 4" />
      <path d="M24 88c6-10 12-16 18-18M34 94c4-8 8-12 14-14" opacity="0.6"/>
      <path d="M20 96h80" opacity="0.45"/>
    </svg>`,

    11: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M26 92L68 38" stroke-width="2.8"/>
      <path d="M68 38c8-10 18-14 28-10" />
      <path d="M68 38c12-4 22-4 30 4" />
      <path d="M68 38c10 4 18 10 22 20" />
      <path d="M36 28l48 64" stroke="#B88A44" stroke-width="2.2"/>
      <path d="M54 50l14 4M48 60l14 4" stroke="#A82C2A"/>
    </svg>`,

    12: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M24 84h72" />
      <path d="M34 84V64c0-14 10-24 18-24 6 0 10 4 10 10v34" fill="#B88A44" fill-opacity="0.16"/>
      <circle cx="48" cy="48" r="2.5" fill="currentColor"/>
      <path d="M34 52l-8-4 8-4" />
      <path d="M86 84V62c0-14-10-22-18-22-6 0-10 4-10 10v34" fill="currentColor" fill-opacity="0.08"/>
      <circle cx="72" cy="48" r="2.5" fill="currentColor"/>
      <path d="M86 50l8-4-8-4" />
      <path d="M48 26c4-6 12-6 16 0" opacity="0.5"/>
    </svg>`,

    13: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="60" cy="36" r="13" fill="#B88A44" fill-opacity="0.22"/>
      <path d="M46 32c6-8 22-8 28 0" />
      <path d="M42 82l10-32h16l10 32H42z" fill="#B88A44" fill-opacity="0.14"/>
      <path d="M52 54l-14 12M68 54l14 12" />
      <path d="M52 82v14M68 82v14" />
      <circle cx="88" cy="44" r="7" stroke="#A82C2A"/>
      <path d="M88 51c0 12-6 18-6 26" opacity="0.6"/>
    </svg>`,

    14: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M26 78c10-16 26-22 44-16l18-16 4 14 10 6-14 10-8 14H36l-10-12z" fill="#A82C2A" fill-opacity="0.2"/>
      <path d="M26 78c-10-6-10-22 4-24 8 6 10 14 6 22" fill="#A82C2A" fill-opacity="0.25"/>
      <circle cx="84" cy="60" r="2" fill="currentColor"/>
      <path d="M50 90v-12M70 90v-12" />
    </svg>`,

    15: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="38" cy="36" r="7" fill="currentColor" fill-opacity="0.12"/>
      <circle cx="82" cy="36" r="7" fill="currentColor" fill-opacity="0.12"/>
      <circle cx="60" cy="60" r="28" fill="#B88A44" fill-opacity="0.18"/>
      <ellipse cx="60" cy="68" rx="12" ry="9" fill="currentColor" fill-opacity="0.08"/>
      <path d="M56 64h8l-4 5-4-5z" fill="currentColor"/>
      <circle cx="49" cy="54" r="2.5" fill="currentColor"/>
      <circle cx="71" cy="54" r="2.5" fill="currentColor"/>
      <path d="M55 72c3 3 7 3 10 0" />
    </svg>`,

    16: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M60 20l9 25 25 9-25 9-9 25-9-25-25-9 25-9 9-25z" fill="#B88A44" fill-opacity="0.32"/>
      <path d="M32 28l3 8 8 3-8 3-3 8-3-8-8-3 8-3 3-8z" />
      <path d="M88 74l3 8 8 3-8 3-3 8-3-8-8-3 8-3 3-8z" />
      <circle cx="88" cy="30" r="2.5" fill="#B88A44"/>
      <circle cx="30" cy="84" r="2.5" fill="#B88A44"/>
    </svg>`,

    17: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M24 68c16-12 34-14 50-4l16-16c-6 14-12 24-22 30" fill="currentColor" fill-opacity="0.08"/>
      <path d="M54 56C46 34 30 24 20 28c10 12 18 24 22 34" fill="#B88A44" fill-opacity="0.22"/>
      <path d="M74 64l18-6 12-4" stroke="#A82C2A"/>
      <path d="M46 72l-18 18M54 74l-14 20" />
      <circle cx="78" cy="58" r="2" fill="currentColor"/>
    </svg>`,

    18: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M32 88V58c0-12 8-22 20-24l10-8 6 10h12c8 0 12 6 12 14l-10 6v32" fill="#B88A44" fill-opacity="0.16"/>
      <path d="M44 42c-6 8-6 18 0 22" />
      <circle cx="72" cy="44" r="2.5" fill="currentColor"/>
      <path d="M32 76c-10-4-14-12-10-20" />
      <path d="M48 64h22" stroke="#A82C2A" stroke-width="2.4"/>
      <path d="M22 92h76" opacity="0.45"/>
    </svg>`,

    19: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M26 96h68" />
      <path d="M44 96V34h32v62" fill="currentColor" fill-opacity="0.1"/>
      <path d="M40 34V22h8v6h8v-6h8v6h8v-6h8v12H40z" fill="#B88A44" fill-opacity="0.3"/>
      <rect x="55" y="46" width="10" height="14" rx="5"/>
      <path d="M52 96V76a8 8 0 0 1 16 0v20" fill="#B88A44" fill-opacity="0.25"/>
      <path d="M44 58h32M44 74h10M66 74h10" opacity="0.45"/>
    </svg>`,

    20: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="60" cy="62" r="28" stroke-dasharray="4 4" opacity="0.45"/>
      <path d="M44 82h32M50 82c0-10 4-18 10-18s10 8 10 18" fill="#B88A44" fill-opacity="0.2"/>
      <path d="M60 64V44" />
      <path d="M60 44c-10-8-18-4-16 4M60 44c10-8 18-4 16 4" stroke="#2B6E4F"/>
      <circle cx="32" cy="48" r="8" fill="#2B6E4F" fill-opacity="0.2"/>
      <circle cx="88" cy="48" r="8" fill="#2B6E4F" fill-opacity="0.2"/>
      <path d="M32 56v24M88 56v24" />
      <path d="M24 88h72" />
    </svg>`,

    21: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M16 92L46 38l18 28 14-20 26 46H16z" fill="currentColor" fill-opacity="0.12"/>
      <path d="M38 52l8-14 8 14-8-3-8 3z" fill="#F5EEDC"/>
      <path d="M68 60l10-14 10 14-10-3-10 3z" fill="#F5EEDC"/>
      <path d="M46 38l8 30M78 46l-6 24" opacity="0.5"/>
    </svg>`,

    22: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M60 96V62c0-14-18-24-36-28" />
      <path d="M60 62c0-14 18-24 36-28" />
      <path d="M28 28l-8 6 8 6M92 28l8 6-8 6" stroke="#B88A44" stroke-width="2.4"/>
      <path d="M60 62v-36M54 32l6-8 6 8" opacity="0.65"/>
      <circle cx="60" cy="64" r="5" fill="#B88A44"/>
    </svg>`,

    23: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M26 74h52l14-12c-8-14-26-18-42-10-10 5-18 12-24 22z" fill="currentColor" fill-opacity="0.12"/>
      <circle cx="72" cy="50" r="8" fill="#B88A44" fill-opacity="0.25"/>
      <circle cx="80" cy="58" r="2" fill="currentColor"/>
      <path d="M26 74c-12 2-18-6-12-14" />
      <path d="M44 84h44" stroke-dasharray="3 4" opacity="0.6"/>
      <path d="M58 64l10 10" opacity="0.4"/>
    </svg>`,

    24: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M60 94S24 70 24 44c0-12 10-20 20-20 7 0 13 4 16 10 3-6 9-10 16-10 10 0 20 8 20 20 0 26-36 50-36 50z" fill="#A82C2A" fill-opacity="0.28"/>
      <path d="M60 84S32 65 32 45c0-7 6-13 13-13 6 0 11 4 15 10" stroke="#B88A44" opacity="0.8"/>
      <path d="M60 16v8M20 34l6 4M100 34l-6 4" opacity="0.5"/>
    </svg>`,

    25: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="60" cy="66" r="26" stroke="#B88A44" stroke-width="5"/>
      <circle cx="60" cy="66" r="26" stroke-width="1.5"/>
      <circle cx="60" cy="66" r="19" stroke-width="1.2" opacity="0.65"/>
      <path d="M50 38l10-12 10 12-10 6-10-6z" fill="#B88A44" fill-opacity="0.45"/>
      <path d="M40 24l4 4M80 24l-4 4M60 16v6" opacity="0.6"/>
    </svg>`,

    26: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M32 26h54v66H32a6 6 0 0 1-6-6V32a6 6 0 0 1 6-6z" fill="#B88A44" fill-opacity="0.18"/>
      <path d="M36 26v66" />
      <path d="M26 86h56" />
      <rect x="46" y="40" width="28" height="22" stroke="#B88A44"/>
      <path d="M46 72h28M46 78h20" opacity="0.65"/>
      <path d="M78 52h10v10H78z" fill="#B88A44" fill-opacity="0.45"/>
    </svg>`,

    27: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="22" y="34" width="76" height="52" rx="3" fill="#B88A44" fill-opacity="0.14"/>
      <path d="M22 36l38 28 38-28" />
      <path d="M22 84l26-22M98 84L72 62" opacity="0.65"/>
      <circle cx="60" cy="62" r="7" fill="#A82C2A" fill-opacity="0.75"/>
    </svg>`,

    28: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="60" cy="60" r="42" stroke-dasharray="3 4" opacity="0.35"/>
      <circle cx="60" cy="40" r="13" fill="#B88A44" fill-opacity="0.22"/>
      <path d="M46 34c4-6 24-6 28 0" />
      <path d="M34 92c2-20 12-30 26-30s24 10 26 30H34z" fill="currentColor" fill-opacity="0.08"/>
      <path d="M52 62l8 12 8-12" stroke="#B88A44" stroke-width="2.4"/>
      <path d="M60 74v18" />
    </svg>`,

    29: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="60" cy="60" r="42" stroke-dasharray="3 4" opacity="0.35"/>
      <circle cx="60" cy="40" r="13" fill="#A82C2A" fill-opacity="0.18"/>
      <path d="M46 42c0-12 28-12 28 0 0 8-4 14-4 14M46 42s-4 8-4 14" />
      <path d="M36 92c4-20 12-28 24-28s20 8 24 28H36z" fill="#B88A44" fill-opacity="0.18"/>
      <circle cx="60" cy="70" r="3" fill="#B88A44"/>
    </svg>`,

    30: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M60 96V54" stroke-width="2.4"/>
      <path d="M60 54c-16-8-24-24-12-32 10 4 12 18 12 32z" fill="currentColor" fill-opacity="0.08"/>
      <path d="M60 54c16-8 24-24 12-32-10 4-12 18-12 32z" fill="currentColor" fill-opacity="0.08"/>
      <path d="M60 54c-24 0-34-12-26-22 12 2 20 10 26 22z" />
      <path d="M60 54c24 0 34-12 26-22-12 2-20 10-26 22z" />
      <path d="M60 44v-14M54 34l6 10 6-10" stroke="#B88A44" stroke-width="2"/>
      <path d="M60 80c-12-2-20-10-22-16M60 80c12-2 20-10 22-16" stroke="#2B6E4F"/>
    </svg>`,

    31: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="60" cy="60" r="20" fill="#B88A44" fill-opacity="0.35"/>
      <circle cx="60" cy="60" r="14" stroke="#B88A44"/>
      <path d="M60 18v14M60 88v14M18 60h14M88 60h14M30 30l10 10M80 80l10 10M90 30L80 40M40 80L30 90" stroke="#B88A44" stroke-width="2.3"/>
      <path d="M46 22l4 10M74 22l-4 10M22 46l10 4M22 74l10-4M98 46l-10 4M98 74l-10-4M46 98l4-10M74 98l-4-10" opacity="0.65"/>
    </svg>`,

    32: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="60" cy="60" r="44" stroke-dasharray="2 5" opacity="0.3"/>
      <path d="M68 24a34 34 0 1 0 24 58 26 26 0 1 1-24-58z" fill="#B88A44" fill-opacity="0.28"/>
      <path d="M84 36l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5z" fill="#B88A44"/>
      <circle cx="90" cy="60" r="2" fill="currentColor"/>
    </svg>`,

    33: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="42" cy="46" r="16" stroke="#B88A44" stroke-width="3" fill="#B88A44" fill-opacity="0.2"/>
      <circle cx="42" cy="46" r="8" />
      <path d="M54 58l38 38" stroke-width="3.5" stroke="#B88A44"/>
      <path d="M54 58l38 38" stroke-width="1.5"/>
      <path d="M78 82l10-10M86 90l8-8" stroke-width="2.5"/>
    </svg>`,

    34: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M24 52c16-14 38-14 54 0l16-10-4 10 4 10-16-10c-16 14-38 14-54 0z" fill="#B88A44" fill-opacity="0.22"/>
      <circle cx="38" cy="50" r="2" fill="currentColor"/>
      <path d="M96 76c-14-12-34-12-48 0l-14-8 4 8-4 8 14-8c14 12 34 12 48 0z" fill="currentColor" fill-opacity="0.1"/>
      <circle cx="82" cy="74" r="2" fill="currentColor"/>
      <path d="M20 96c10 4 20 4 30 0s20-4 30 0 18 4 24 0" opacity="0.5"/>
    </svg>`,

    35: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="60" cy="28" r="7" stroke="#B88A44"/>
      <path d="M60 35v58" stroke-width="3"/>
      <path d="M42 48h36" stroke-width="2.5"/>
      <path d="M28 68c4 18 18 26 32 26s28-8 32-26" />
      <path d="M24 72l4-6 6 4M96 72l-4-6-6 4" fill="#B88A44"/>
    </svg>`,

    36: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M54 20h12v24h24v12H66v44H54V56H30V44h24V20z" fill="#B88A44" fill-opacity="0.22"/>
      <path d="M60 28v64M38 50h44" opacity="0.5"/>
      <path d="M44 36l-8-8M76 36l8-8M44 64l-8 8M76 64l8 8" stroke="#B88A44" opacity="0.7"/>
    </svg>`
  };

  global.LenormandArt = CARD_ART;
})(window);
