// SerpClimb (ui, build): a results page lands with its query typed in the search bar; one result (the subject, lifted
// and edged in salmon) climbs past the others one rank at a time until it reaches the top, and a pill says so.
// Numbers: panel spring from `at`; query typed at 22 characters a second from +8 f; rows rise in 10 f, 3 f apart, after
// the query; the climb starts 14 f after the last row, one step every `step` f (default 24): the swap takes 16 f on
// ease.inOut with the subject lifting (scale 1.025) through it; the pill lands (springs.pop) 6 f after the last step.
// Caution: 4-6 rows; generic or the client's own pages only, never a real competitor's page; one line of snippet.
// Catalogue: ../catalog/ui.ts; props and recipe: references/library-ui.md.
import React from 'react';
import { useVideoConfig } from 'remotion';
import { ds } from '../../brand';
import { Icon } from '../../icons';
import { at, clamp, ease, mix, springAt, springs } from '../../motion';
import { mixColor, typingTimes } from '../../type';
import { Caret, InkTyped, type Look, Paced, surfaceStyle, useUiFrame, withPace } from './_shared';

export type SerpResult = { title: string; url: string; snippet: string };

/** The frames a climb takes, from `at` to the pill resting. */
export const serpClimbFrames = (query: string, rows: number, steps: number, step = 24) => {
  const typed = 8 + Math.ceil((query.length / 22) * 30);
  return typed + 6 + rows * 3 + 10 + 14 + steps * step + 30;
};

const SerpClimbInner: React.FC<{
  L: Look;
  at: number;
  query: string;
  /** The other results, top to bottom. */
  results: SerpResult[];
  /** The result that climbs. */
  target: SerpResult;
  /** Its rank at the start and at the end, from 1. */
  from: number;
  to?: number;
  step?: number;
  /** What the pill says when it lands. */
  done?: string;
  color?: string;
  x?: number;
  y?: number;
  w?: number;
  size?: number;
  speed?: number;
}> = ({ L, at: start, query, results, target, from, to = 1, step = 24, done = 'Position 1', color = ds.salmonDeep, x: xIn, y: yIn, w = 1280, size = 28, speed = 1 }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const x = xIn ?? W / 2;
  const y = yIn ?? H / 2;
  const frame = start + (useUiFrame() - start) * speed;
  const s = size;
  const enter = springAt(frame, fps, start, springs.card);

  const times = typingTimes(query, start + 8, fps, 22, 4);
  const typedEnd = times[times.length - 1] ?? start + 8;
  const shown = times.filter((t) => frame >= t).length;
  const n = results.length + 1;
  const rowsIn = typedEnd + 6;
  const climb0 = rowsIn + n * 3 + 10 + 14;
  const steps = Math.max(0, from - to);
  const climbEnd = climb0 + steps * step;

  // the subject's rank (0-based, fractional while it moves) and its lift
  let rank = from - 1;
  let lift = 0;
  for (let j = 0; j < steps; j++) {
    const q = at(frame, climb0 + j * step, 16, ease.inOut);
    rank -= q;
    lift = Math.max(lift, Math.sin(Math.PI * q));
  }
  const pill = springAt(frame, fps, climbEnd + 6, springs.pop);

  const pad = s * 1.2;
  const barH = s * 2.4;
  const rowH = s * 3.9;
  const gap = s * 0.35;
  const listTop = pad + barH + s * 1.1;
  const h = listTop + n * rowH + (n - 1) * gap + pad;
  const rowW = w - pad * 2;

  // every other result keeps its order and fills the ranks the subject is not in
  // result i sits at rank i with the subject below it and i + 1 once the subject has passed it (fractional mid-swap)
  const otherRank = (i: number) => i + clamp(i + 1 - rank);

  const Row: React.FC<{ r: SerpResult; sub?: boolean }> = ({ r, sub }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: s * 0.12, minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: s * 0.45 }}>
        <div style={{ width: s * 1.05, height: s * 1.05, borderRadius: s, background: sub ? mixColor(color, '#FFFFFF', 0.82) : L.fill, color: sub ? color : L.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.55, fontWeight: 700, flexShrink: 0 }}>{r.url.replace(/^https?:\/\//, '').charAt(0).toUpperCase()}</div>
        <div style={{ fontSize: s * 0.7, color: L.muted, whiteSpace: 'nowrap' }}>{r.url}</div>
      </div>
      <div style={{ fontSize: s * 0.98, fontWeight: 560, color: L.dark ? ds.periwinkle : ds.periDeep, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', letterSpacing: '-0.01em' }}>{r.title}</div>
      <div style={{ fontSize: s * 0.74, color: L.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.snippet}</div>
    </div>
  );

  const rowIn = (i: number) => at(frame, rowsIn + i * 3, 10, ease.out);
  const topOf = (r: number) => listTop + r * (rowH + gap);

  return (
    <Paced start={start} speed={speed}>
      <div style={{ ...surfaceStyle(L, 4, s * 1.1), position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, fontFamily: L.font, opacity: clamp(enter * 1.6), transform: `translateY(${mix(enter, 48, 0)}px) scale(${mix(enter, 0.97, 1)})` }}>
        {/* the search bar */}
        <div style={{ position: 'absolute', left: pad, right: pad, top: pad, height: barH, borderRadius: barH, border: `1.5px solid ${L.dark ? 'rgba(255,255,255,0.14)' : 'rgba(25,35,72,0.12)'}`, background: L.dark ? 'rgba(255,255,255,0.04)' : '#FFFFFF', display: 'flex', alignItems: 'center', gap: s * 0.6, padding: `0 ${s * 0.9}px`, boxSizing: 'border-box' }}>
          <Icon name="Search" size={s * 0.95} color={L.muted} stroke={2.2} />
          <span style={{ fontSize: s * 0.95, whiteSpace: 'pre', letterSpacing: '-0.01em', color: L.ink }}>
            {shown > 0 ? <InkTyped text={query} times={times} color={L.ink} born={ds.periDeep} cool={6} /> : <span style={{ color: L.faint }}>Search</span>}
            <Caret color={ds.periDeep} height={s * 1.1} typing={frame < typedEnd + 2} since={typedEnd} hidden={frame > typedEnd + 20} />
          </span>
        </div>
        {/* the other results */}
        {results.map((r, i) => {
          const q = rowIn(i >= from - 1 ? i + 1 : i);
          return (
            <div key={r.url + i} style={{ position: 'absolute', left: pad, top: topOf(otherRank(i)), width: rowW, height: rowH, padding: `${s * 0.45}px ${s * 0.7}px`, boxSizing: 'border-box', opacity: q, transform: `translateY(${mix(q, 14, 0)}px)` }}>
              <Row r={r} />
            </div>
          );
        })}
        {/* the subject: lifted, edged, and drawn above the rows it passes */}
        {(() => {
          const q = rowIn(from - 1);
          return (
            <div
              style={{
                position: 'absolute',
                left: pad,
                top: topOf(rank),
                width: rowW,
                height: rowH,
                padding: `${s * 0.45}px ${s * 0.7}px ${s * 0.45}px ${s * 0.9}px`,
                boxSizing: 'border-box',
                borderRadius: s * 0.6,
                background: L.dark ? mixColor(L.surface, color, 0.12) : mixColor('#FFFFFF', color, 0.05),
                boxShadow: `inset ${s * 0.16}px 0 0 ${color}, 0 ${2 + lift * s * 0.5}px ${s * (0.4 + lift * 1.2)}px rgba(20,26,51,${0.08 + lift * 0.1})`,
                transform: `translateY(${mix(q, 14, 0)}px) scale(${1 + lift * 0.025})`,
                opacity: q,
                zIndex: 3,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Row r={target} sub />
              {frame >= climbEnd + 6 && (
                <div style={{ flexShrink: 0, marginLeft: s, padding: `${s * 0.3}px ${s * 0.7}px`, borderRadius: s, background: color, color: '#FFFFFF', fontSize: s * 0.78, fontWeight: 640, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: s * 0.3, transform: `scale(${mix(pill, 0.75, 1)})`, opacity: clamp(pill * 1.5) }}>
                  <Icon name="TrendingUp" size={s * 0.8} stroke={2.4} />
                  {done}
                </div>
              )}
            </div>
          );
        })()}
      </div>
    </Paced>
  );
};

export const SerpClimb = withPace(SerpClimbInner);
