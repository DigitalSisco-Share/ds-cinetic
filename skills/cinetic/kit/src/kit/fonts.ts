// Fonts are local packages (no network at render time). Imported once by the kit.
// Digital Sisco type: Inter for every statement and title, Arial for running body copy; mono for code and data only.
import '@fontsource-variable/inter/opsz.css';
import '@fontsource-variable/inter/opsz-italic.css';
import '@fontsource-variable/geist-mono';
import '@fontsource-variable/caveat';

const INTER = 'Inter Variable, Inter, Arial, sans-serif';

export const fonts = {
  /**
   * The voice of every film: statements and UI, in one family. Optical sizing is on, so a large line renders in
   * Inter's display cut. Statements at weight 430-550, sentence case, tracking -0.015 em (80-130 px) to -0.03 em (above).
   */
  inter: INTER,
  /** Running body copy (a paragraph inside a product, a caption under a chart): the brand's body face. */
  body: 'Arial, "Helvetica Neue", Helvetica, sans-serif',
  /** Kept for pieces written against upstream cinetic: under the DS brand it is Inter, so a film keeps one voice. */
  geist: INTER,
  /** Code and data only (commands, file names, numbers in a terminal), as written: never a statement, never uppercase labels. */
  mono: 'Geist Mono Variable, ui-monospace, monospace',
  /** Kept for pieces written against upstream cinetic: the DS brand has no serif voice, so it is Inter too. */
  serif: INTER,
  /** Handwriting inside a product only (a sketch on a napkin, a note in a margin). Never for statements. */
  hand: 'Caveat Variable, Caveat, cursive',
} as const;
