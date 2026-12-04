// The Digital Sisco brand, as the kit's tokens. Every colour default in the kit and the library reels was mapped onto
// this palette by scripts/ds-rebrand.mjs (rerun it after merging upstream cinetic). Source: Digital Sisco Brand
// Guidelines 2024 (colour palette), plus the deep tones the agency's own HTML pages use for text-safe accents.
//
// Use: `import { ds } from './kit'` and pass `ds.navy`, `ds.cream`... to a piece's colour props.
// Text on cream or white is navy. Periwinkle, salmon and sky are fills and accents, never body text on light grounds
// (they fail contrast there); on a navy ground they read well as type.

export const ds = {
  /** Primary ink and the dark ground. */
  navy: '#23305E',
  /** The deepest navy: a night ground, a dark film's base. */
  night: '#141A33',
  /** Primary accent: fills, highlights, the active state. */
  periwinkle: '#9AA6F3',
  /** Periwinkle deep enough for a line, an icon or a progress bar on cream. */
  periDeep: '#6F7BD9',
  /** Secondary accent: warmth, a callout, a badge. */
  salmon: '#F99797',
  /** Salmon deep enough for a line or an icon on cream; also the alert tone. */
  salmonDeep: '#E46F6F',
  /** Tertiary accent: cool fills, charts. */
  sky: '#A8D0E6',
  /** The light ground. Prefer it to pure white for a full frame. */
  cream: '#FFF8ED',
  /** Secondary text on cream. */
  grey: '#787878',
  white: '#FFFFFF',
  /** Success stays green (semantic), in the agency page tones. */
  good: '#166534',
  goodSoft: '#8FD3A0',
} as const;

/** The brand gradient (linear, 75 %): cream into periwinkle. For a brand moment (an end card, a title), not every ground. */
export const dsGradient = (angle = 160) => `linear-gradient(${angle}deg, ${ds.cream} 0%, ${ds.cream} 25%, ${ds.periwinkle} 100%)`;

/** A navy-tinted shadow, the brand's lift (the kit's softShadow already carries this hue). */
export const dsShadow = (depth = 1) => `0 ${1 * depth}px ${2 * depth}px rgba(20,26,51,0.06), 0 ${12 * depth}px ${40 * depth}px rgba(20,26,51,0.10)`;
