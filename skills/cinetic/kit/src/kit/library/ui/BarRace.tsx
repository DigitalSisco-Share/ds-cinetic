// BarRace (ui, build): ranked bars grow in, then period by period the values change, the bars stretch and the rows
// change places, the period label rolling in the corner; one row (the subject) is in salmon, the rest periwinkle.
// Numbers: card spring from `at`; bars grow 22 f from +8 f; each later period starts `hold` f (default 42) after the
// one before, values move over `move` f (default 24, ease.soft) and rows reorder 4 f behind them over the same length;
// the longest bar always fills the track.
// Caution: 4-7 rows and 3-6 periods; label each row with a real name and keep the values' unit in prefix or suffix.
// Catalogue: ../catalog/ui.ts; props and recipe: references/library-ui.md.
import React from 'react';
import { useVideoConfig } from 'remotion';
import { ds } from '../../brand';
import { at, clamp, ease, mix, springAt, springs } from '../../motion';
import { mixColor } from '../../type';
import { type Look, Paced, surfaceStyle, useUiFrame, withPace } from './_shared';

export type RaceRow = { label: string; values: number[]; highlight?: boolean };

/** Each row's rank (0 = top) in one period. */
const ranks = (rows: RaceRow[], k: number) => {
  const order = rows.map((r, i) => [r.values[k] ?? 0, i] as const).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  const out = new Array<number>(rows.length);
  order.forEach(([, i], r) => (out[i] = r));
  return out;
};

/** The frames a race takes: its intro, one hold a later period, and a tail to read the end. */
export const barRaceFrames = (periods: number, hold = 42, tail = 36) => 30 + (periods - 1) * hold + tail;

const BarRaceInner: React.FC<{
  L: Look;
  at: number;
  title: string;
  sub?: string;
  periods: string[];
  rows: RaceRow[];
  prefix?: string;
  suffix?: string;
  decimals?: number;
  hold?: number;
  move?: number;
  /** The subject's colour (default salmon) and everyone else's (default periwinkle). */
  color?: string;
  others?: string;
  x?: number;
  y?: number;
  w?: number;
  size?: number;
  speed?: number;
}> = ({ L, at: start, title, sub, periods, rows, prefix = '', suffix = '', decimals = 0, hold = 42, move = 24, color = ds.salmon, others = ds.periwinkle, x: xIn, y: yIn, w = 1320, size = 30, speed = 1 }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const x = xIn ?? W / 2;
  const y = yIn ?? H / 2;
  const frame = start + (useUiFrame() - start) * speed;
  const s = size;
  const enter = springAt(frame, fps, start, springs.card);
  const grow = at(frame, start + 8, 22, ease.out);

  // which period we are in, and how far into its change
  const T = (k: number) => start + 30 + (k - 1) * hold;
  let k = 0;
  for (let j = 1; j < periods.length; j++) if (frame >= T(j)) k = j;
  const pv = k === 0 ? 1 : at(frame, T(k), move, ease.soft);
  const pr = k === 0 ? 1 : at(frame, T(k) + 4, move, ease.soft);
  const prevK = Math.max(0, k - 1);
  const rPrev = ranks(rows, prevK);
  const rNow = ranks(rows, k);
  const vals = rows.map((r) => mix(pv, r.values[prevK] ?? 0, r.values[k] ?? 0) * grow);
  const top = Math.max(...vals, 1e-6);

  const pad = s * 1.3;
  const headH = s * 3.2;
  const rowH = s * 2.3;
  const gap = s * 0.5;
  const labelW = s * 7.5;
  const rankW = s * 1.6;
  const valueW = s * 4.2;
  const trackW = w - pad * 2 - labelW - rankW - valueW;
  const h = pad * 2 + headH + rows.length * rowH + (rows.length - 1) * gap;
  const fmt = (v: number) => v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  const roll = k === 0 ? 1 : at(frame, T(k), 14, ease.out);

  return (
    <Paced start={start} speed={speed}>
      <div style={{ ...surfaceStyle(L, 4, s * 1.1), position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, fontFamily: L.font, opacity: clamp(enter * 1.6), transform: `translateY(${mix(enter, 48, 0)}px) scale(${mix(enter, 0.97, 1)})`, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: pad, top: pad, right: pad, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontSize: s * 1.05, fontWeight: 620, color: L.ink, letterSpacing: '-0.015em' }}>{title}</div>
            {sub && <div style={{ fontSize: s * 0.78, color: L.muted, marginTop: s * 0.2 }}>{sub}</div>}
          </div>
          {/* the period: the old one leaves upward as the new one rises in */}
          <div style={{ position: 'relative', height: s * 1.8, width: s * 10, overflow: 'hidden', fontSize: s * 1.5, fontWeight: 640, color: L.muted, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums', textAlign: 'right' }}>
            {k > 0 && <div style={{ position: 'absolute', right: 0, top: mix(roll, 0, -s * 1.8), opacity: 1 - roll }}>{periods[prevK]}</div>}
            <div style={{ position: 'absolute', right: 0, top: mix(roll, s * 1.8, 0), opacity: roll }}>{periods[k]}</div>
          </div>
        </div>
        {/* the rank numbers stay put; the rows travel past them */}
        {rows.map((_, r) => (
          <div key={`n${r}`} style={{ position: 'absolute', left: pad, top: pad + headH + r * (rowH + gap), width: rankW, height: rowH, display: 'flex', alignItems: 'center', fontSize: s * 0.8, fontWeight: 600, color: L.faint, fontVariantNumeric: 'tabular-nums', opacity: grow }}>
            {r + 1}
          </div>
        ))}
        {rows.map((row, i) => {
          const rank = mix(pr, rPrev[i], rNow[i]);
          const top0 = pad + headH + rank * (rowH + gap);
          const bw = Math.max(s * 0.4, (trackW * vals[i]) / top);
          const c = row.highlight ? color : others;
          const ink = row.highlight ? L.ink : L.ink;
          return (
            <div key={row.label} style={{ position: 'absolute', left: pad + rankW, top: top0, height: rowH, width: w - pad * 2 - rankW, display: 'flex', alignItems: 'center', zIndex: row.highlight ? 2 : 1 }}>
              <div style={{ width: labelW, fontSize: s * 0.86, fontWeight: row.highlight ? 650 : 520, color: ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', paddingRight: s * 0.6, boxSizing: 'border-box' }}>{row.label}</div>
              <div style={{ width: bw, height: rowH * 0.62, borderRadius: rowH * 0.18, background: row.highlight ? `linear-gradient(90deg, ${mixColor(c, '#FFFFFF', 0.25)}, ${c})` : mixColor(c, L.surface, L.dark ? 0.15 : 0.35), boxShadow: row.highlight ? `0 ${s * 0.15}px ${s * 0.5}px -${s * 0.15}px ${mixColor(c, '#000000', 0.15)}` : undefined }} />
              <div style={{ paddingLeft: s * 0.5, fontSize: s * 0.86, fontWeight: 600, color: row.highlight ? L.ink : L.muted, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', opacity: grow }}>
                {prefix}
                {fmt(vals[i])}
                {suffix}
              </div>
            </div>
          );
        })}
      </div>
    </Paced>
  );
};

export const BarRace = withPace(BarRaceInner);
