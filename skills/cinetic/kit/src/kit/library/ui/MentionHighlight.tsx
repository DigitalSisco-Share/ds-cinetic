// MentionHighlight (ui, emphasis): an AI answer card lands and its text arrives word by word; then each brand name in
// it is swept with a highlighter, in reading order, and a tally beside the answer counts every brand's mentions, the
// subject's in salmon.
// Numbers: card spring from `at`; the answer from +14 f, a word every `every` f (default 1); the sweeps start 10 f after
// the last word, `step` f apart (default 9), each 8 f on ease.out; a tally figure ticks (springs.pop) as its sweep lands.
// Caution: the answer text is a real model answer (or the client's sample, marked as one); 2-4 brands; names are matched
// exactly, case and all.
// Catalogue: ../catalog/ui.ts; props and recipe: references/library-ui.md.
import React from 'react';
import { useVideoConfig } from 'remotion';
import { ds } from '../../brand';
import { Icon } from '../../icons';
import { at, clamp, ease, mix, springAt, springs } from '../../motion';
import { mixColor } from '../../type';
import { type Look, Paced, surfaceStyle, useUiFrame, withPace } from './_shared';

export type MentionBrand = { name: string; highlight?: boolean };

type Tok = { kind: 'word'; text: string; i: number } | { kind: 'space'; text: string } | { kind: 'mention'; text: string; i: number; b: number; k: number };

const escape = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The answer's tokens: words, spaces and mentions (a mention counts as one word for timing). */
const tokenize = (text: string, brands: MentionBrand[]): Tok[] => {
  const names = brands.map((b) => b.name).sort((a, b) => b.length - a.length);
  const re = names.length ? new RegExp(`(${names.map(escape).join('|')})`, 'g') : null;
  const out: Tok[] = [];
  let i = 0;
  let k = 0;
  for (const chunk of re ? text.split(re) : [text]) {
    if (!chunk) continue;
    const b = brands.findIndex((x) => x.name === chunk);
    if (b >= 0) {
      out.push({ kind: 'mention', text: chunk, i: i++, b, k: k++ });
      continue;
    }
    for (const part of chunk.split(/(\s+)/)) {
      if (!part) continue;
      if (/^\s+$/.test(part)) out.push({ kind: 'space', text: part });
      else out.push({ kind: 'word', text: part, i: i++ });
    }
  }
  return out;
};

/** The frames a highlight takes, from `at` to the last tally resting. */
export const mentionHighlightFrames = (text: string, brands: MentionBrand[], every = 1, step = 9) => {
  const toks = tokenize(text, brands);
  const words = toks.filter((t) => t.kind !== 'space').length;
  const mentions = toks.filter((t) => t.kind === 'mention').length;
  return 14 + words * every + 10 + Math.max(0, mentions - 1) * step + 8 + 30;
};

const MentionHighlightInner: React.FC<{
  L: Look;
  at: number;
  question: string;
  text: string;
  brands: MentionBrand[];
  name?: string;
  every?: number;
  step?: number;
  color?: string;
  x?: number;
  y?: number;
  w?: number;
  size?: number;
  speed?: number;
}> = ({ L, at: start, question, text, brands, name = 'AI answer', every = 1, step = 9, color = ds.salmon, x: xIn, y: yIn, w = 1560, size = 30, speed = 1 }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const x = xIn ?? W / 2;
  const y = yIn ?? H / 2;
  const frame = start + (useUiFrame() - start) * speed;
  const s = size;
  const enter = springAt(frame, fps, start, springs.card);
  const toks = React.useMemo(() => tokenize(text, brands), [text, brands]);
  const words = toks.filter((t) => t.kind !== 'space').length;
  const t0 = start + 14;
  const sweep0 = t0 + words * every + 10;
  const sweepAt = (k: number) => sweep0 + k * step;
  const mentions = toks.filter((t): t is Extract<Tok, { kind: 'mention' }> => t.kind === 'mention');
  const pad = s * 1.2;
  const tallyW = s * 11;
  const markOf = (b: number) => (brands[b].highlight ? color : mixColor(ds.periwinkle, L.surface, 0.25));

  return (
    <Paced start={start} speed={speed}>
      <div style={{ ...surfaceStyle(L, 4, s * 1), position: 'absolute', left: x - w / 2, top: y, width: w, padding: pad, boxSizing: 'border-box', display: 'flex', gap: pad, transform: `translateY(-50%) translateY(${mix(enter, 48, 0)}px) scale(${mix(enter, 0.97, 1)})`, opacity: clamp(enter * 1.6), fontFamily: L.font }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: s * 0.55, marginBottom: s * 0.7 }}>
            <div style={{ width: s * 1.5, height: s * 1.5, borderRadius: s * 0.45, background: `linear-gradient(140deg, ${ds.periwinkle}, ${ds.periDeep})`, color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="Sparkles" size={s * 0.85} stroke={2.2} />
            </div>
            <div style={{ fontSize: s * 0.8, fontWeight: 600, color: L.muted }}>{name}</div>
          </div>
          <div style={{ fontSize: s * 1.0, fontWeight: 640, color: L.ink, letterSpacing: '-0.015em', marginBottom: s * 0.5 }}>{question}</div>
          <div style={{ fontSize: s * 0.95, lineHeight: 1.55, color: L.ink }}>
            {toks.map((t, j) => {
              if (t.kind === 'space') return <span key={j}>{t.text}</span>;
              const f = t0 + t.i * every;
              const on = frame >= f ? 1 : 0;
              if (t.kind === 'word') return <span key={j} style={{ opacity: on }}>{t.text}</span>;
              const q = at(frame, sweepAt(t.k), 8, ease.out);
              const hot = brands[t.b].highlight;
              const m = markOf(t.b);
              return (
                <span key={j} style={{ opacity: on, fontWeight: q > 0.5 ? 650 : 400, color: q > 0.5 && hot ? ds.navy : L.ink, backgroundImage: `linear-gradient(${mixColor(m, L.surface, hot ? 0.1 : 0.2)}, ${mixColor(m, L.surface, hot ? 0.1 : 0.2)})`, backgroundRepeat: 'no-repeat', backgroundSize: `${q * 100}% 78%`, backgroundPosition: '0 60%', borderRadius: s * 0.15, padding: `0 ${s * 0.06}px`, margin: `0 -${s * 0.06}px`, WebkitBoxDecorationBreak: 'clone', boxDecorationBreak: 'clone' }}>
                  {t.text}
                </span>
              );
            })}
          </div>
        </div>
        {/* the tally */}
        <div style={{ width: tallyW, flexShrink: 0, borderRadius: s * 0.6, background: L.dark ? 'rgba(255,255,255,0.03)' : ds.cream, padding: `${s * 0.8}px ${s * 0.8}px`, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: s * 0.55 }}>
          <div style={{ fontSize: s * 0.7, fontWeight: 650, color: L.muted, letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: s * 0.2 }}>Mentions</div>
          {brands.map((b, bi) => {
            const mine = mentions.filter((m) => m.b === bi);
            const n = mine.filter((m) => frame >= sweepAt(m.k) + 4).length;
            const last = [...mine].reverse().find((m) => frame >= sweepAt(m.k) + 4);
            const tick = last ? springAt(frame, fps, sweepAt(last.k) + 4, springs.pop) : 1;
            const total = Math.max(1, ...brands.map((_, z) => mentions.filter((m) => m.b === z).length));
            const fill = mine.length ? n / total : 0;
            return (
              <div key={b.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: s * 0.2 }}>
                  <span style={{ fontSize: s * 0.8, fontWeight: b.highlight ? 650 : 520, color: L.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{b.name}</span>
                  <span style={{ display: 'inline-block', fontSize: s * 1.0, fontWeight: 700, color: b.highlight ? mixColor(color, '#000000', 0.15) : L.ink, fontVariantNumeric: 'tabular-nums', transform: `scale(${mix(tick, 1.35, 1)})` }}>{n}</span>
                </div>
                <div style={{ height: s * 0.3, borderRadius: s, background: L.dark ? 'rgba(255,255,255,0.06)' : 'rgba(25,35,72,0.06)', overflow: 'hidden' }}>
                  <div style={{ width: `${fill * 100}%`, height: '100%', borderRadius: s, background: b.highlight ? color : mixColor(ds.periwinkle, L.surface, 0.1) }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Paced>
  );
};

export const MentionHighlight = withPace(MentionHighlightInner);
