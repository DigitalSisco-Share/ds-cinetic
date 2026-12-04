// LineDraw (ui, build): a chart card lands, its grid draws in, the trend line draws itself left to right with a dot
// riding its head and the area filling behind it, the header figure counting with the head; at the end a ring marks
// the callout point and a pill with its label lands beside it.
// Numbers: card spring (springs.card) from `at`; grid lines 10 f each, 3 f apart, from +6 f; the line from +16 f for
// `draw` f (default 56) on ease.inOut; the callout ring 14 f and the pill (springs.pop) 4 f after the head lands.
// Caution: 6-24 points read best; one callout, on the point the film is about. Real figures with their period.
// Catalogue: ../catalog/ui.ts; props and recipe: references/library-ui.md.
import React from 'react';
import { useVideoConfig } from 'remotion';
import { getLength, getPointAtLength } from '@remotion/paths';
import { ds } from '../../brand';
import { at, clamp, ease, mix, springAt, springs } from '../../motion';
import { mixColor } from '../../type';
import { type Look, Paced, surfaceStyle, useUiFrame, withPace } from './_shared';

const compact = (v: number) => new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(v);

/** A smooth path through the points (Catmull-Rom as cubic Béziers, tension 1/6): no overshoot past a point's height
 * on gentle data. */
const smoothPath = (p: Array<[number, number]>) => {
  if (p.length < 2) return '';
  let d = `M ${p[0][0]} ${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)];
    const b = p[i];
    const c = p[i + 1];
    const e = p[Math.min(p.length - 1, i + 2)];
    const c1 = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6];
    const c2 = [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6];
    d += ` C ${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${c[0]} ${c[1]}`;
  }
  return d;
};

const LineDrawInner: React.FC<{
  L: Look;
  at: number;
  title: string;
  sub?: string;
  values: number[];
  /** Axis labels under the chart, one a point (shown: first, middle, last when there are more than 7). */
  labels?: string[];
  /** The point the film is about (default the last) and what its pill says. */
  callout?: { index?: number; label: string } | null;
  prefix?: string;
  suffix?: string;
  /** The line's colour (default periwinkle deep) and the callout's (default salmon deep). */
  color?: string;
  mark?: string;
  draw?: number;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  size?: number;
  speed?: number;
}> = ({ L, at: start, title, sub, values, labels, callout = null, prefix = '', suffix = '', color = ds.periDeep, mark = ds.salmonDeep, draw = 56, x: xIn, y: yIn, w = 1240, h = 700, size = 30, speed = 1 }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const x = xIn ?? W / 2;
  const y = yIn ?? H / 2;
  const frame = start + (useUiFrame() - start) * speed;
  const s = size;
  const enter = springAt(frame, fps, start, springs.card);

  // the chart's box inside the card
  const pad = s * 1.3;
  const headH = s * 3.4;
  const axisW = s * 2.6;
  const axisH = s * 1.6;
  const cx0 = pad + axisW;
  const cx1 = w - pad;
  const cy0 = pad + headH;
  const cy1 = h - pad - axisH;
  const lo0 = Math.min(...values);
  const hi0 = Math.max(...values);
  const span = hi0 - lo0 || 1;
  const lo = lo0 - span * 0.12;
  const hi = hi0 + span * 0.12;
  const px = (i: number) => cx0 + ((cx1 - cx0) * i) / Math.max(1, values.length - 1);
  const py = (v: number) => cy1 - ((cy1 - cy0) * (v - lo)) / (hi - lo);
  const pts = values.map((v, i) => [px(i), py(v)] as [number, number]);
  const d = smoothPath(pts);
  const len = getLength(d);

  const t0 = start + 16;
  const p = at(frame, t0, draw, ease.inOut);
  const head = getPointAtLength(d, Math.max(0.001, len * p)) ?? { x: pts[0][0], y: pts[0][1] };
  const u = clamp((head.x - cx0) / (cx1 - cx0)) * (values.length - 1);
  const i0 = Math.floor(u);
  const shownV = mix(u - i0, values[i0], values[Math.min(values.length - 1, i0 + 1)]);
  const landed = t0 + draw;

  const ci = callout ? (callout.index ?? values.length - 1) : -1;
  const ring = at(frame, landed, 14, ease.out);
  const pill = springAt(frame, fps, landed + 4, springs.pop);

  const grid = [0, 0.5, 1].map((k) => lo0 + (hi0 - lo0) * k);
  const showLabel = (i: number) => !labels ? false : labels.length <= 7 || i === 0 || i === labels.length - 1 || i === Math.floor((labels.length - 1) / 2);
  const area = `${d} L ${cx1} ${cy1} L ${cx0} ${cy1} Z`;
  const gid = `ld-${Math.round(start)}-${values.length}`;

  return (
    <Paced start={start} speed={speed}>
      <div style={{ ...surfaceStyle(L, 4, s * 1.1), position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, fontFamily: L.font, opacity: clamp(enter * 1.6), transform: `translateY(${mix(enter, 48, 0)}px) scale(${mix(enter, 0.97, 1)})` }}>
        {/* header: title, period, and the figure under the head */}
        <div style={{ position: 'absolute', left: pad, top: pad, right: pad, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: s * 1.05, fontWeight: 620, color: L.ink, letterSpacing: '-0.015em' }}>{title}</div>
            {sub && <div style={{ fontSize: s * 0.78, color: L.muted, marginTop: s * 0.2 }}>{sub}</div>}
          </div>
          <div style={{ fontSize: s * 2, fontWeight: 640, color: L.ink, letterSpacing: '-0.035em', fontVariantNumeric: 'tabular-nums', opacity: clamp((frame - t0) / 6) }}>
            {prefix}
            {Math.round(shownV).toLocaleString('en-US')}
            {suffix}
          </div>
        </div>
        <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          <defs>
            <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.22} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
            <clipPath id={`${gid}-c`}>
              <rect x={0} y={0} width={head.x} height={h} />
            </clipPath>
          </defs>
          {/* grid lines draw in from the left, with their figures */}
          {grid.map((g, k) => {
            const q = at(frame, start + 6 + k * 3, 10, ease.out);
            const gy = py(g);
            return (
              <g key={k} opacity={q}>
                <line x1={cx0} x2={mix(q, cx0, cx1)} y1={gy} y2={gy} stroke={L.dark ? 'rgba(255,255,255,0.1)' : 'rgba(25,35,72,0.09)'} strokeWidth={1.5} strokeDasharray={k === 0 ? undefined : '4 8'} />
                <text x={cx0 - s * 0.5} y={gy + s * 0.28} textAnchor="end" fontSize={s * 0.72} fill={L.muted} style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {prefix}
                  {compact(g)}
                  {suffix}
                </text>
              </g>
            );
          })}
          {labels?.map((lab, i) =>
            showLabel(i) ? (
              <text key={i} x={px(i)} y={cy1 + axisH * 0.85} textAnchor={i === 0 ? 'start' : i === labels.length - 1 ? 'end' : 'middle'} fontSize={s * 0.72} fill={L.muted} opacity={at(frame, start + 10, 10)}>
                {lab}
              </text>
            ) : null,
          )}
          {p > 0 && <path d={area} fill={`url(#${gid})`} clipPath={`url(#${gid}-c)`} />}
          {p > 0 && <path d={d} fill="none" stroke={color} strokeWidth={s * 0.16} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${len * p} ${len}`} />}
          {/* the head: a dot with a soft halo while it travels */}
          {p > 0 && p < 1 && (
            <g>
              <circle cx={head.x} cy={head.y} r={s * 0.62} fill={color} opacity={0.16} />
              <circle cx={head.x} cy={head.y} r={s * 0.26} fill={L.surface} stroke={color} strokeWidth={s * 0.12} />
            </g>
          )}
          {/* the callout point: a ring opens once, the dot stays */}
          {ci >= 0 && frame >= landed && (
            <g>
              <circle cx={pts[ci][0]} cy={pts[ci][1]} r={mix(ring, s * 0.3, s * 1.3)} fill="none" stroke={mark} strokeWidth={s * 0.08} opacity={1 - ring} />
              <circle cx={pts[ci][0]} cy={pts[ci][1]} r={s * 0.3} fill={L.surface} stroke={mark} strokeWidth={s * 0.14} />
            </g>
          )}
          {ci < 0 && p >= 1 && <circle cx={head.x} cy={head.y} r={s * 0.26} fill={L.surface} stroke={color} strokeWidth={s * 0.12} />}
        </svg>
        {/* the callout pill, above its point, kept inside the card */}
        {ci >= 0 && callout && frame >= landed + 4 && (() => {
          // above its point when there is room under the header, otherwise beside it on the inner side
          const above = pts[ci][1] - cy0 > s * 2.4;
          const right = pts[ci][0] > (cx0 + cx1) / 2;
          return (
          <div
            style={{
              position: 'absolute',
              left: above ? clamp(pts[ci][0], pad + s * 4, w - pad - s * 4) : pts[ci][0] + (right ? -s * 1 : s * 1),
              top: above ? pts[ci][1] - s * 1.1 : pts[ci][1],
              transform: `${above ? 'translate(-50%, -100%)' : right ? 'translate(-100%, -50%)' : 'translate(0, -50%)'} translateY(${mix(pill, 10, 0)}px) scale(${mix(pill, 0.8, 1)})`,
              opacity: clamp(pill * 1.5),
              padding: `${s * 0.35}px ${s * 0.7}px`,
              borderRadius: s,
              background: mark,
              color: '#FFFFFF',
              fontSize: s * 0.8,
              fontWeight: 620,
              whiteSpace: 'nowrap',
              boxShadow: `0 ${s * 0.2}px ${s * 0.6}px -${s * 0.15}px ${mixColor(mark, '#000000', 0.2)}`,
            }}
          >
            {callout.label}
          </div>
          );
        })()}
      </div>
    </Paced>
  );
};

export const LineDraw = withPace(LineDrawInner);
