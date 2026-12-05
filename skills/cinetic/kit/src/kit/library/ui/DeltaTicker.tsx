// DeltaTicker (ui, emphasis): a metric card lands, its figure counts from the old value to the new one, an arrow turns
// to the direction of the change and a pill with the percent change pops beside it; two thin bars under the figure
// compare the two periods.
// Numbers: card spring (springs.card) from `at`; the count from +12 f for `count` f (default 40) on ease.inOut; the bars
// grow 18 f from +8 f (the new bar follows the count); the arrow and pill (springs.pop) land 2 f after the count.
// Caution: one metric a card, with its period; `tone` says whether the change is good news, not the sign of the change.
// Catalogue: ../catalog/ui.ts; props and recipe: references/library-ui.md.
import React from 'react';
import { useVideoConfig } from 'remotion';
import { ds } from '../../brand';
import { Icon } from '../../icons';
import { at, clamp, ease, mix, springAt, springs } from '../../motion';
import { mixColor } from '../../type';
import { type Look, Paced, surfaceStyle, useUiFrame, withPace } from './_shared';

const DeltaTickerInner: React.FC<{
  L: Look;
  at: number;
  label: string;
  /** The value before and after. */
  from: number;
  to: number;
  /** The two periods, for the bars ("September", "October"). */
  periods?: [string, string];
  prefix?: string;
  suffix?: string;
  decimals?: number;
  /** Good news (periwinkle-deep pill) or bad news (salmon-deep pill); default: good when the value went up. */
  tone?: 'good' | 'bad';
  count?: number;
  x?: number;
  y?: number;
  w?: number;
  size?: number;
  speed?: number;
}> = ({ L, at: start, label, from, to, periods, prefix = '', suffix = '', decimals = 0, tone, count = 40, x: xIn, y: yIn, w = 1100, size = 30, speed = 1 }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const x = xIn ?? W / 2;
  const y = yIn ?? H / 2;
  const frame = start + (useUiFrame() - start) * speed;
  const s = size;
  const enter = springAt(frame, fps, start, springs.card);
  const p = at(frame, start + 12, count, ease.inOut);
  const v = mix(p, from, to);
  const up = to >= from;
  const good = tone ? tone === 'good' : up;
  const c = good ? ds.periDeep : ds.salmonDeep;
  const pct = from === 0 ? 0 : ((to - from) / Math.abs(from)) * 100;
  const pop = springAt(frame, fps, start + 12 + count + 2, springs.pop);
  const grow = at(frame, start + 8, 18, ease.out);
  const top = Math.max(Math.abs(from), Math.abs(to), 1e-6);
  const fmt = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  const pad = s * 1.4;
  const pctText = `${up ? '+' : ''}${Math.abs(pct) >= 10 ? Math.round(pct).toLocaleString('en-US') : pct.toFixed(1)}%`;

  const bar = (name: string, value: number, q: number, hot: boolean) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: s * 0.6 }}>
      <div style={{ width: s * 6, fontSize: s * 0.72, color: L.muted, whiteSpace: 'nowrap' }}>{name}</div>
      <div style={{ flex: 1, height: s * 0.5, borderRadius: s, background: L.dark ? 'rgba(255,255,255,0.06)' : ds.cream, overflow: 'hidden' }}>
        <div style={{ width: `${(Math.abs(value) / top) * 100 * q}%`, height: '100%', borderRadius: s, background: hot ? c : mixColor(ds.periwinkle, L.surface, 0.35) }} />
      </div>
    </div>
  );

  return (
    <Paced start={start} speed={speed}>
      <div style={{ ...surfaceStyle(L, 4, s * 1.1), position: 'absolute', left: x - w / 2, top: y, width: w, padding: pad, boxSizing: 'border-box', transform: `translateY(-50%) translateY(${mix(enter, 48, 0)}px) scale(${mix(enter, 0.97, 1)})`, opacity: clamp(enter * 1.6) }}>
        <div style={{ fontSize: s * 0.9, fontWeight: 600, color: L.muted }}>{label}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: s * 0.7, marginTop: s * 0.3 }}>
          <div style={{ fontSize: s * 4.2, fontWeight: 680, color: L.ink, letterSpacing: '-0.045em', fontVariantNumeric: 'tabular-nums', lineHeight: 1.05 }}>
            {prefix}
            {fmt(v)}
            {suffix}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: s * 0.2, padding: `${s * 0.25}px ${s * 0.6}px ${s * 0.25}px ${s * 0.4}px`, borderRadius: s, background: mixColor(L.surface, c, 0.12), color: c, fontSize: s * 1.05, fontWeight: 700, fontVariantNumeric: 'tabular-nums', opacity: clamp(pop * 1.5), transform: `scale(${mix(pop, 0.6, 1)})`, transformOrigin: 'left center' }}>
            <Icon name={up ? 'ArrowUpRight' : 'ArrowDownRight'} size={s * 1.15} stroke={2.6} style={{ transform: `rotate(${mix(pop, up ? 45 : -45, 0)}deg)` }} />
            {pctText}
          </div>
        </div>
        {periods && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: s * 0.45, marginTop: s * 0.9 }}>
            {bar(periods[0], from, grow, false)}
            {bar(periods[1], v, grow, true)}
          </div>
        )}
      </div>
    </Paced>
  );
};

export const DeltaTicker = withPace(DeltaTickerInner);
