// CopyDiff (ui, emphasis): a page in a browser card shows its old copy; change by change, deleted words are struck
// through and fade, new words open into the line in a salmon highlight; then the struck words close up, the highlights
// fade and the stamp turns to the update.
// Numbers: card spring from `at`; the changes from +20 f, `step` f apart (default 10): a strike draws 8 f (ease.out), an
// insert opens 12 f (ease.soft); the tidy pass 16 f after the last change: struck words close over 14 f (ease.inOut),
// highlights fade over 18 f, and the stamp flips (springs.pop).
// Caution: the page's real before and after copy (from the page's stored versions); a headline and one paragraph; put
// a change's own spaces inside it (`{ del: ' for hosts' }`) so the line closes up cleanly.
// Catalogue: ../catalog/ui.ts; props and recipe: references/library-ui.md.
import React from 'react';
import { useVideoConfig } from 'remotion';
import { ds } from '../../brand';
import { Icon } from '../../icons';
import { at, clamp, ease, mix, springAt, springs } from '../../motion';
import { mixColor } from '../../type';
import { type Look, Paced, surfaceStyle, useUiFrame, withPace } from './_shared';

/** Copy as runs: unchanged text, a deletion, or an insertion. */
export type DiffPart = string | { del: string } | { add: string };

const changesIn = (parts: DiffPart[]) => parts.filter((p) => typeof p !== 'string').length;

/** The frames a diff takes, from `at` to the stamp resting. */
export const copyDiffFrames = (title: DiffPart[], body: DiffPart[], step = 10) => 20 + Math.max(0, changesIn(title) + changesIn(body) - 1) * step + 16 + 18 + 30;

const CopyDiffInner: React.FC<{
  L: Look;
  at: number;
  url: string;
  title: DiffPart[];
  body: DiffPart[];
  /** The stamp before and after ("Live copy", "Updated Oct 14"). */
  stamps?: [string, string];
  step?: number;
  color?: string;
  x?: number;
  y?: number;
  w?: number;
  size?: number;
  speed?: number;
}> = ({ L, at: start, url, title, body, stamps = ['Live copy', 'Updated copy'], step = 10, color = ds.salmon, x: xIn, y: yIn, w = 1400, size = 30, speed = 1 }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const x = xIn ?? W / 2;
  const y = yIn ?? H / 2;
  const frame = start + (useUiFrame() - start) * speed;
  const s = size;
  const enter = springAt(frame, fps, start, springs.card);
  const nChanges = changesIn(title) + changesIn(body);
  const tidyAt = start + 20 + Math.max(0, nChanges - 1) * step + 16;
  const close = at(frame, tidyAt, 14, ease.inOut);
  const fade = at(frame, tidyAt, 18, ease.linear);
  const flip = springAt(frame, fps, tidyAt + 6, springs.pop);
  const deep = mixColor(color, '#000000', 0.18);

  // render one block of runs; `k0` is the index of its first change across the page
  const runs = (parts: DiffPart[], k0: number, base: string) => {
    let k = k0;
    return parts.map((p, i) => {
      if (typeof p === 'string') return <span key={i} style={{ whiteSpace: 'pre-wrap' }}>{p}</span>;
      const f = start + 20 + k++ * step;
      if ('del' in p) {
        const strike = at(frame, f, 8, ease.out);
        return (
          <span key={i} style={{ display: 'inline-block', whiteSpace: 'pre', verticalAlign: 'bottom', overflow: 'hidden', maxWidth: `${p.del.length * 0.7 * (1 - close)}em`, color: mixColor(base, L.faint, strike), opacity: 1 - close, backgroundImage: `linear-gradient(${deep}, ${deep})`, backgroundRepeat: 'no-repeat', backgroundSize: `${strike * 100}% 0.09em`, backgroundPosition: '0 58%' }}>
            {p.del}
          </span>
        );
      }
      const open = at(frame, f, 12, ease.soft);
      // beside a deletion, a little air until the deletion closes
      const prev = parts[i - 1];
      const air = prev && typeof prev !== 'string' && 'del' in prev ? 0.25 * (1 - close) * open : 0;
      const hl = open * (1 - fade);
      return (
        <span key={i} style={{ display: 'inline-block', whiteSpace: 'pre', verticalAlign: 'bottom', overflow: 'hidden', maxWidth: `${p.add.length * 0.7 * open}em`, marginLeft: `${air}em`, opacity: clamp(open * 1.4), background: hl > 0.01 ? mixColor(L.surface, color, 0.45 * hl) : undefined, boxShadow: hl > 0.01 ? `inset 0 -0.09em 0 ${mixColor(L.surface, deep, hl)}` : undefined, borderRadius: s * 0.12 }}>
          {p.add}
        </span>
      );
    });
  };

  const pad = s * 1.6;
  const barH = s * 2.2;

  return (
    <Paced start={start} speed={speed}>
      <div style={{ ...surfaceStyle(L, 4, s * 1), position: 'absolute', left: x - w / 2, top: y, width: w, overflow: 'hidden', transform: `translateY(-50%) translateY(${mix(enter, 48, 0)}px) scale(${mix(enter, 0.97, 1)})`, opacity: clamp(enter * 1.6) }}>
        {/* browser bar */}
        <div style={{ height: barH, display: 'flex', alignItems: 'center', gap: s * 0.8, padding: `0 ${s * 0.9}px`, borderBottom: `1px solid ${L.line}`, background: L.dark ? 'rgba(255,255,255,0.03)' : ds.cream }}>
          <div style={{ display: 'flex', gap: s * 0.3 }}>
            {[0, 1, 2].map((d) => (
              <span key={d} style={{ width: s * 0.42, height: s * 0.42, borderRadius: s, background: L.dark ? 'rgba(255,255,255,0.15)' : 'rgba(25,35,72,0.12)' }} />
            ))}
          </div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: s * 0.35, height: barH * 0.62, borderRadius: s, background: L.surface, padding: `0 ${s * 0.6}px`, fontSize: s * 0.7, color: L.muted }}>
            <Icon name="Lock" size={s * 0.6} stroke={2.2} />
            {url}
          </div>
          {/* the stamp: the old label leaves upward as the new one lands */}
          <div style={{ position: 'relative', height: barH * 0.62, minWidth: s * 7, display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
            <span style={{ position: 'absolute', right: 0, padding: `${s * 0.15}px ${s * 0.55}px`, borderRadius: s, fontSize: s * 0.66, fontWeight: 650, color: L.muted, background: L.dark ? 'rgba(255,255,255,0.08)' : 'rgba(25,35,72,0.06)', opacity: 1 - clamp(flip * 1.5), transform: `translateY(${mix(flip, 0, -s * 0.6)}px)`, whiteSpace: 'nowrap' }}>{stamps[0]}</span>
            <span style={{ position: 'absolute', right: 0, display: 'flex', alignItems: 'center', gap: s * 0.25, padding: `${s * 0.15}px ${s * 0.55}px`, borderRadius: s, fontSize: s * 0.66, fontWeight: 700, color: ds.navy, background: color, opacity: clamp(flip * 1.5), transform: `scale(${mix(flip, 0.7, 1)})`, whiteSpace: 'nowrap' }}>
              <Icon name="Check" size={s * 0.6} stroke={3} />
              {stamps[1]}
            </span>
          </div>
        </div>
        <div style={{ padding: pad }}>
          <div style={{ fontSize: s * 1.9, fontWeight: 700, color: L.ink, letterSpacing: '-0.03em', lineHeight: 1.18, marginBottom: s * 0.6 }}>{runs(title, 0, L.ink)}</div>
          <div style={{ fontSize: s * 1.0, lineHeight: 1.6, color: L.muted }}>{runs(body, changesIn(title), L.muted)}</div>
        </div>
      </div>
    </Paced>
  );
};

export const CopyDiff = withPace(CopyDiffInner);
