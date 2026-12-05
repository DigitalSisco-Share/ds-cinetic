// TrafficSplit (ui, build): a column chart of visits, one column a month; each column grows, then its top slice (the
// visits from AI assistants) splits off with a gap and turns salmon, its share labelled above; the header share counts
// to the latest month's.
// Numbers: card spring from `at`; columns grow 16 f each, `every` f apart (default 10), from +10 f, on ease.out; a
// column's slice splits 6 f after it lands, over 12 f (ease.snap); the share label 4 f after the split.
// Caution: 4-12 months; real visit counts from analytics, with the source in `sub`; the slice must be a part of the
// column's total, not a separate series.
// Catalogue: ../catalog/ui.ts; props and recipe: references/library-ui.md.
import React from 'react';
import { useVideoConfig } from 'remotion';
import { ds } from '../../brand';
import { at, clamp, ease, mix, springAt, springs } from '../../motion';
import { mixColor } from '../../type';
import { type Look, Paced, surfaceStyle, useUiFrame, withPace } from './_shared';

export type SplitMonth = { label: string; total: number; ai: number };

/** The frames a split takes, from `at` to the last label resting. */
export const trafficSplitFrames = (months: number, every = 10) => 10 + (months - 1) * every + 16 + 6 + 12 + 4 + 24;

const TrafficSplitInner: React.FC<{
  L: Look;
  at: number;
  title: string;
  sub?: string;
  months: SplitMonth[];
  /** The legend: the whole column and the slice. */
  names?: [string, string];
  every?: number;
  color?: string;
  slice?: string;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  size?: number;
  speed?: number;
}> = ({ L, at: start, title, sub, months, names = ['All other visits', 'From AI assistants'], every = 10, color = ds.periwinkle, slice = ds.salmon, x: xIn, y: yIn, w = 1400, h = 760, size = 30, speed = 1 }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const x = xIn ?? W / 2;
  const y = yIn ?? H / 2;
  const frame = start + (useUiFrame() - start) * speed;
  const s = size;
  const enter = springAt(frame, fps, start, springs.card);

  const pad = s * 1.3;
  const headH = s * 4;
  const axisH = s * 1.5;
  const legendH = s * 1.4;
  const cx0 = pad;
  const cx1 = w - pad;
  const cy0 = pad + headH + s * 1.2;
  const cy1 = h - pad - axisH - legendH;
  const top = Math.max(...months.map((m) => m.total), 1e-6);
  const n = months.length;
  const slot = (cx1 - cx0) / n;
  const colW = Math.min(slot * 0.56, s * 3.4);
  const gap = s * 0.3;

  const grownAt = (i: number) => start + 10 + i * every;
  const splitAt = (i: number) => grownAt(i) + 16 + 6;
  // the header share: the latest month whose slice has split
  let shown = 0;
  for (let i = 0; i < n; i++) if (frame >= splitAt(i)) shown = i;
  const shareOf = (m: SplitMonth) => (m.total ? (m.ai / m.total) * 100 : 0);
  const hp = at(frame, splitAt(shown), 12, ease.out);
  const headShare = frame >= splitAt(0) ? mix(hp, shown > 0 ? shareOf(months[shown - 1]) : 0, shareOf(months[shown])) : 0;

  return (
    <Paced start={start} speed={speed}>
      <div style={{ ...surfaceStyle(L, 4, s * 1.1), position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, fontFamily: L.font, opacity: clamp(enter * 1.6), transform: `translateY(${mix(enter, 48, 0)}px) scale(${mix(enter, 0.97, 1)})` }}>
        <div style={{ position: 'absolute', left: pad, top: pad, right: pad, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontSize: s * 1.05, fontWeight: 620, color: L.ink, letterSpacing: '-0.015em' }}>{title}</div>
            {sub && <div style={{ fontSize: s * 0.78, color: L.muted, marginTop: s * 0.2 }}>{sub}</div>}
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: s * 2, fontWeight: 660, color: L.ink, letterSpacing: '-0.035em', fontVariantNumeric: 'tabular-nums', lineHeight: 1.05 }}>{headShare.toFixed(1)}%</div>
            <div style={{ fontSize: s * 0.72, color: L.muted }}>{names[1]}, {months[shown].label}</div>
          </div>
        </div>
        {/* baseline */}
        <div style={{ position: 'absolute', left: cx0, right: pad, top: cy1, height: 2, background: L.line, opacity: clamp(enter * 1.4) }} />
        {months.map((m, i) => {
          const g = at(frame, grownAt(i), 16, ease.out);
          const sp = at(frame, splitAt(i), 12, ease.snap);
          const lab = springAt(frame, fps, splitAt(i) + 4, springs.pop);
          const full = ((cy1 - cy0) * m.total) / top;
          const aiH = (full * m.ai) / Math.max(m.total, 1e-6);
          const restH = full - aiH;
          const left = cx0 + slot * i + (slot - colW) / 2;
          const hNow = full * g;
          const latest = i === n - 1;
          return (
            <React.Fragment key={m.label + i}>
              {/* the rest of the column */}
              <div style={{ position: 'absolute', left, width: colW, top: cy1 - Math.min(hNow, restH + aiH * (1 - sp)), height: Math.min(hNow, restH + aiH * (1 - sp)), borderRadius: `${s * 0.35}px ${s * 0.35}px ${s * 0.12}px ${s * 0.12}px`, background: mixColor(color, L.surface, L.dark ? 0.1 : 0.3) }} />
              {/* the slice: lifts off the column's top and turns salmon */}
              {sp > 0 && (
                <div style={{ position: 'absolute', left, width: colW, top: cy1 - restH - aiH - gap * sp, height: aiH * sp, borderRadius: s * 0.35, background: latest ? `linear-gradient(180deg, ${mixColor(slice, '#FFFFFF', 0.2)}, ${slice})` : mixColor(slice, L.surface, 0.15), boxShadow: latest ? `0 ${s * 0.15}px ${s * 0.5}px -${s * 0.15}px ${mixColor(slice, '#000000', 0.2)}` : undefined }} />
              )}
              {/* its share */}
              <div style={{ position: 'absolute', left: left + colW / 2, top: cy1 - restH - aiH - gap - s * 0.4, transform: `translate(-50%, -100%) scale(${mix(lab, 0.7, 1)})`, opacity: clamp(lab * 1.5), fontSize: s * (latest ? 0.84 : 0.66), fontWeight: latest ? 700 : 600, color: latest ? mixColor(slice, '#000000', 0.12) : L.muted, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                {shareOf(m).toFixed(1)}%
              </div>
              <div style={{ position: 'absolute', left: left + colW / 2, top: cy1 + axisH * 0.3, transform: 'translateX(-50%)', fontSize: s * 0.72, color: L.muted, whiteSpace: 'nowrap', opacity: clamp(enter * 1.4) }}>{m.label}</div>
            </React.Fragment>
          );
        })}
        {/* legend */}
        <div style={{ position: 'absolute', left: pad, bottom: pad, display: 'flex', gap: s * 1.2, fontSize: s * 0.72, color: L.muted, opacity: clamp(enter * 1.4) }}>
          {[mixColor(color, L.surface, 0.3), slice].map((c, k) => (
            <div key={k} style={{ display: 'flex', alignItems: 'center', gap: s * 0.35 }}>
              <span style={{ width: s * 0.6, height: s * 0.6, borderRadius: s * 0.18, background: c }} />
              {names[k]}
            </div>
          ))}
        </div>
      </div>
    </Paced>
  );
};

export const TrafficSplit = withPace(TrafficSplitInner);
