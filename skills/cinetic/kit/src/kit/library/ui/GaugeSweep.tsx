// GaugeSweep (ui, emphasis): a half-dial card lands, its ticks draw in, then the arc fills and the needle sweeps from
// zero to the score while the figure counts with it; a faint marker shows the previous score and a pill lands with the
// change.
// Numbers: card spring from `at`; ticks 8 f each, 2 f apart, from +6 f; the sweep from +16 f for `sweep` f (default 46)
// on ease.inOut with a small settle (springs.card on the needle); the pill (springs.pop) 4 f after the sweep.
// Caution: a score with a fixed scale (0-100 visibility, DR, a health score); say what the scale is in `sub`.
// Catalogue: ../catalog/ui.ts; props and recipe: references/library-ui.md.
import React from 'react';
import { useVideoConfig } from 'remotion';
import { ds } from '../../brand';
import { at, clamp, ease, mix, springAt, springs } from '../../motion';
import { mixColor } from '../../type';
import { type Look, Paced, surfaceStyle, useUiFrame, withPace } from './_shared';

const GaugeSweepInner: React.FC<{
  L: Look;
  at: number;
  label: string;
  sub?: string;
  value: number;
  /** The previous score: a faint marker on the dial and the change in the pill. */
  previous?: number;
  max?: number;
  /** What the pill says after the change, e.g. "vs last month". */
  note?: string;
  color?: string;
  sweep?: number;
  x?: number;
  y?: number;
  w?: number;
  size?: number;
  speed?: number;
}> = ({ L, at: start, label, sub, value, previous, max = 100, note, color = ds.periDeep, sweep = 46, x: xIn, y: yIn, w = 900, size = 30, speed = 1 }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const x = xIn ?? W / 2;
  const y = yIn ?? H / 2;
  const frame = start + (useUiFrame() - start) * speed;
  const s = size;
  const enter = springAt(frame, fps, start, springs.card);
  const t0 = start + 16;
  // the sweep runs on ease.inOut; the needle carries a spring so it settles rather than stops dead
  const p = at(frame, t0, sweep, ease.inOut);
  const settle = springAt(frame, fps, t0 + sweep * 0.6, springs.card);
  const q = clamp(mix(settle, p, 1) * 0.15 + p * 0.85);
  const frac = clamp(value / max) * q;
  const pop = springAt(frame, fps, t0 + sweep + 4, springs.pop);

  const pad = s * 1.3;
  const r = w * 0.34;
  const cx = w / 2;
  const cy = pad + s * 3.4 + s * 2.4 + r;
  const h = cy + s * 5.8;
  const pt = (t: number, rr = r) => [cx - rr * Math.cos(Math.PI * t), cy - rr * Math.sin(Math.PI * t)] as const;
  const arc = (a: number, b: number, rr = r) => {
    const [x0, y0] = pt(a, rr);
    const [x1, y1] = pt(b, rr);
    return `M ${x0} ${y0} A ${rr} ${rr} 0 0 1 ${x1} ${y1}`;
  };
  const stroke = s * 0.9;
  const gid = `gs-${Math.round(start)}-${Math.round(value)}`;
  const [nx, ny] = pt(frac, r - stroke * 1.1);
  const delta = previous !== undefined ? value - previous : undefined;
  const dc = delta !== undefined && delta < 0 ? ds.salmonDeep : color;

  return (
    <Paced start={start} speed={speed}>
      <div style={{ ...surfaceStyle(L, 4, s * 1.1), position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: clamp(enter * 1.6), transform: `translateY(${mix(enter, 48, 0)}px) scale(${mix(enter, 0.97, 1)})` }}>
        <div style={{ position: 'absolute', left: pad, top: pad, right: pad }}>
          <div style={{ fontSize: s * 1.05, fontWeight: 620, color: L.ink, letterSpacing: '-0.015em' }}>{label}</div>
          {sub && <div style={{ fontSize: s * 0.78, color: L.muted, marginTop: s * 0.2 }}>{sub}</div>}
        </div>
        <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          <defs>
            <linearGradient id={gid} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor={mixColor(color, '#FFFFFF', 0.45)} />
              <stop offset="100%" stopColor={color} />
            </linearGradient>
          </defs>
          <path d={arc(0, 1)} fill="none" stroke={L.dark ? 'rgba(255,255,255,0.08)' : ds.cream} strokeWidth={stroke} strokeLinecap="round" opacity={clamp(enter * 1.4)} />
          {/* ticks at every fifth of the scale, with their figures */}
          {[0, 0.25, 0.5, 0.75, 1].map((t, k) => {
            const o = at(frame, start + 6 + k * 2, 8, ease.out);
            const [a0, b0] = pt(t, r + stroke * 0.75);
            const [a1, b1] = pt(t, r + stroke * 1.05);
            const [lx, ly] = pt(t, r + stroke * 1.75);
            return (
              <g key={k} opacity={o}>
                <line x1={a0} y1={b0} x2={a1} y2={b1} stroke={L.faint} strokeWidth={2} strokeLinecap="round" />
                <text x={lx} y={ly + s * 0.25} textAnchor={t === 0 ? 'end' : t === 1 ? 'start' : 'middle'} fontSize={s * 0.66} fill={L.muted} style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {Math.round(max * t)}
                </text>
              </g>
            );
          })}
          {frac > 0.002 && <path d={arc(0, frac)} fill="none" stroke={`url(#${gid})`} strokeWidth={stroke} strokeLinecap="round" />}
          {previous !== undefined && (() => {
            const [m0x, m0y] = pt(clamp(previous / max), r - stroke * 0.62);
            const [m1x, m1y] = pt(clamp(previous / max), r + stroke * 0.62);
            return <line x1={m0x} y1={m0y} x2={m1x} y2={m1y} stroke={L.ink} strokeOpacity={0.35 * clamp(enter * 1.4)} strokeWidth={3} strokeLinecap="round" strokeDasharray="2 5" />;
          })()}
          {/* the needle */}
          <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={L.ink} strokeWidth={s * 0.16} strokeLinecap="round" opacity={clamp(enter * 1.4)} />
          <circle cx={cx} cy={cy} r={s * 0.42} fill={L.ink} opacity={clamp(enter * 1.4)} />
          <circle cx={cx} cy={cy} r={s * 0.16} fill={L.surface} />
        </svg>
        {/* the figure under the hub, and the change */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: cy + s * 0.8, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: s * 0.35 }}>
          <div style={{ fontSize: s * 2.4, fontWeight: 680, color: L.ink, letterSpacing: '-0.04em', fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>
            {Math.round(max * frac)}
            <span style={{ fontSize: s * 1.1, color: L.faint, fontWeight: 560 }}> / {max}</span>
          </div>
          {delta !== undefined && (
            <div style={{ padding: `${s * 0.2}px ${s * 0.6}px`, borderRadius: s, background: mixColor(L.surface, dc, 0.12), color: dc, fontSize: s * 0.78, fontWeight: 650, whiteSpace: 'nowrap', opacity: clamp(pop * 1.5), transform: `scale(${mix(pop, 0.7, 1)})` }}>
              {delta >= 0 ? '+' : ''}
              {Math.round(delta)} {note ?? `from ${Math.round(previous ?? 0)}`}
            </div>
          )}
        </div>
      </div>
    </Paced>
  );
};

export const GaugeSweep = withPace(GaugeSweepInner);
