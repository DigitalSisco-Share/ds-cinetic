// KeywordCluster (ui, build): keyword chips pop in scattered across the frame and drift; then they travel into topic
// groups, a panel opens behind each group and its label and count land; the subject's group is edged in salmon.
// Numbers: chips pop (springs.pop) 2 f apart from `at` and drift 6 px; the gather 24 f after the last chip, each chip
// travelling 26 f on ease.inOut, 1 f apart in reading order; panels open 12 f after the gather starts (springs.card)
// and labels land 8 f later.
// Caution: 2-4 groups of 3-6 keywords; real keywords from the research, labels that name the topic; a keyword over 32
// characters will crowd its panel.
// Catalogue: ../catalog/ui.ts; props and recipe: references/library-ui.md.
import React from 'react';
import { useVideoConfig } from 'remotion';
import { ds } from '../../brand';
import { at, clamp, ease, mix, springAt, springs } from '../../motion';
import { mixColor } from '../../type';
import { type Look, Paced, useUiFrame, withPace } from './_shared';
import { softShadow } from '../../world';

export type KeywordGroup = { label: string; keywords: string[]; highlight?: boolean };

/** A repeatable 0..1 from an index. */
const hash = (i: number, salt: number) => {
  const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** The frames a cluster takes, from `at` to the last label resting. */
export const keywordClusterFrames = (groups: KeywordGroup[]) => {
  const n = groups.reduce((a, g) => a + g.keywords.length, 0);
  return n * 2 + 24 + 26 + n + 30;
};

const KeywordClusterInner: React.FC<{
  L: Look;
  at: number;
  groups: KeywordGroup[];
  title?: string;
  color?: string;
  /** The frame area the groups sit in: its top and side margins. */
  top?: number;
  margin?: number;
  size?: number;
  speed?: number;
}> = ({ L, at: start, groups, title, color = ds.salmon, top: topIn, margin = 120, size = 28, speed = 1 }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const frame = start + (useUiFrame() - start) * speed;
  const s = size;
  const all = groups.flatMap((g, gi) => g.keywords.map((k, ki) => ({ k, gi, ki })));
  const n = all.length;
  const gatherAt = start + n * 2 + 24;
  const top = topIn ?? (title ? 250 : 170);
  const gap = s * 1.2;
  const colW = (W - margin * 2 - gap * (groups.length - 1)) / groups.length;
  const chipH = s * 1.9;
  const chipGap = s * 0.45;
  const headH = s * 3.0;
  const boxPad = s * 0.8;
  const panel = springAt(frame, fps, gatherAt + 12, springs.card);
  const label = springAt(frame, fps, gatherAt + 20, springs.pop);
  const tq = at(frame, start, 12, ease.out);
  const order = all.map((_, i) => i).sort((a, b) => hash(a, 3) - hash(b, 3));

  return (
    <Paced start={start} speed={speed}>
      <div style={{ position: 'absolute', inset: 0, fontFamily: L.font }}>
        {title && <div style={{ position: 'absolute', left: 0, right: 0, top: top - s * 3.4, textAlign: 'center', fontSize: s * 1.5, fontWeight: 660, color: L.ink, letterSpacing: '-0.02em', opacity: tq, transform: `translateY(${mix(tq, 12, 0)}px)` }}>{title}</div>}
        {/* the group panels */}
        {groups.map((g, gi) => {
          const left = margin + gi * (colW + gap);
          const hBox = headH + g.keywords.length * (chipH + chipGap) - chipGap + boxPad;
          const edge = g.highlight ? color : L.line;
          return (
            <div key={g.label} style={{ position: 'absolute', left, top, width: colW, height: hBox, borderRadius: s * 0.9, background: L.dark ? 'rgba(255,255,255,0.04)' : mixColor(L.ground, '#FFFFFF', 0.7), boxShadow: `inset 0 0 0 ${g.highlight ? 2.5 : 1.5}px ${g.highlight ? edge : 'rgba(25,35,72,0.1)'}, ${softShadow(g.highlight ? 2 : 1, L.ground)}`, opacity: clamp(panel * 1.4), transform: `scale(${mix(panel, 0.94, 1)})` }}>
              <div style={{ position: 'absolute', left: boxPad, top: s * 0.75, right: boxPad, display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: clamp(label * 1.5), transform: `translateY(${mix(label, 8, 0)}px)` }}>
                <span style={{ fontSize: s * 0.95, fontWeight: 680, color: L.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{g.label}</span>
                <span style={{ fontSize: s * 0.66, fontWeight: 700, padding: `${s * 0.1}px ${s * 0.45}px`, borderRadius: s, background: g.highlight ? color : L.dark ? 'rgba(255,255,255,0.1)' : 'rgba(25,35,72,0.07)', color: g.highlight ? ds.navy : L.muted, whiteSpace: 'nowrap' }}>{g.keywords.length} keywords</span>
              </div>
            </div>
          );
        })}
        {/* the chips: scattered, then home */}
        {all.map(({ k, gi, ki }, i) => {
          const pop = springAt(frame, fps, start + i * 2, springs.pop);
          // a jittered grid in a shuffled order, so the scatter never piles up
          const cols = Math.ceil(Math.sqrt(n * 2));
          const rows = Math.ceil(n / cols);
          const cell = order[i];
          const cw = (W - margin * 2 - s * 9) / Math.max(1, cols - 1);
          const ch = (H - top - s * 5.5) / Math.max(1, rows);
          const sx = Math.max(margin * 0.6, margin + (cell % cols) * cw + (hash(i, 1) - 0.5) * cw * 0.5 - (cell % cols === cols - 1 ? s * 2 : 0));
          const sy = top + s * 1.6 + Math.floor(cell / cols) * ch + (hash(i, 2) - 0.5) * ch * 0.4;
          const drift = Math.sin((frame - start) / 22 + i) * 6;
          const go = at(frame, gatherAt + i, 26, ease.inOut);
          const hx = margin + gi * (colW + gap) + boxPad;
          const hy = top + headH + ki * (chipH + chipGap);
          const hot = groups[gi].highlight;
          const homeTint = hot ? go : 0;
          return (
            <div key={i} style={{ position: 'absolute', left: mix(go, sx, hx), top: mix(go, sy + drift, hy), height: chipH, maxWidth: colW - boxPad * 2, display: 'flex', alignItems: 'center', padding: `0 ${s * 0.6}px`, boxSizing: 'border-box', borderRadius: chipH / 2, background: L.surface, boxShadow: `inset 0 0 0 1px ${mixColor(L.line, color, homeTint * 0.8)}, ${softShadow(mix(go, 2, 1), L.ground)}`, fontSize: s * 0.78, fontWeight: 540, color: L.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', opacity: clamp(pop * 1.5), transform: `scale(${mix(pop, 0.6, 1)})`, transformOrigin: 'left center', zIndex: 2 }}>
              <span style={{ width: s * 0.36, height: s * 0.36, borderRadius: s, marginRight: s * 0.4, flexShrink: 0, background: mixColor(ds.periwinkle, color, homeTint) }} />
              {k}
            </div>
          );
        })}
      </div>
    </Paced>
  );
};

export const KeywordCluster = withPace(KeywordClusterInner);
