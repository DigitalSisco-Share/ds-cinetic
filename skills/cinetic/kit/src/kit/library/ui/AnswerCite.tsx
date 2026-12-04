// AnswerCite (ui, build): an AI answer card lands with its question and source cards; the answer arrives word by word
// with numbered citation chips popping in line, and each chip lights its source card; the subject's source stays lit,
// lifts, and counts how often it was cited.
// Numbers: card spring from `at`; source cards rise 12 f, 3 f apart, from +10 f; the answer from +24 f, a word every
// `every` f (default 2), each word in fresh ink for 6 f; a chip pops (springs.pop) on its turn and flashes its card for
// 12 f; the subject's card lifts (springs.card) on its first citation and its count pill lands 4 f later.
// Caution: two or three lines of answer and 3-4 sources; generic sources or the client's own, never invented quotes
// from a real outlet.
// Catalogue: ../catalog/ui.ts; props and recipe: references/library-ui.md.
import React from 'react';
import { useVideoConfig } from 'remotion';
import { ds } from '../../brand';
import { Icon } from '../../icons';
import { at, clamp, ease, mix, springAt, springs } from '../../motion';
import { mixColor } from '../../type';
import { type Look, Paced, surfaceStyle, useUiFrame, withPace } from './_shared';

export type CiteSource = { domain: string; title: string };
/** The answer: runs of text, and citations by source number (from 1). */
export type AnswerPart = string | { cite: number };

type Token = { kind: 'word'; text: string; f: number } | { kind: 'cite'; n: number; f: number };

/** The answer's tokens with the frame each one lands on. */
const tokensOf = (parts: AnswerPart[], start: number, every: number): Token[] => {
  const out: Token[] = [];
  let i = 0;
  for (const p of parts) {
    if (typeof p === 'string') {
      for (const w of p.split(/\s+/).filter(Boolean)) out.push({ kind: 'word', text: w, f: start + i++ * every });
    } else out.push({ kind: 'cite', n: p.cite, f: start + i++ * every });
  }
  return out;
};

/** The frames an answer takes, from `at` to the last chip resting. */
export const answerCiteFrames = (parts: AnswerPart[], every = 2) => 24 + tokensOf(parts, 0, every).length * every + 40;

const AnswerCiteInner: React.FC<{
  L: Look;
  at: number;
  question: string;
  parts: AnswerPart[];
  sources: CiteSource[];
  /** The subject's source number (from 1): it stays lit and counts its citations. */
  highlight?: number;
  name?: string;
  every?: number;
  color?: string;
  x?: number;
  y?: number;
  w?: number;
  size?: number;
  speed?: number;
}> = ({ L, at: start, question, parts, sources, highlight, name = 'AI answer', every = 2, color = ds.salmonDeep, x: xIn, y: yIn, w = 1400, size = 32, speed = 1 }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const x = xIn ?? W / 2;
  const y = yIn ?? H / 2;
  const frame = start + (useUiFrame() - start) * speed;
  const s = size;
  const enter = springAt(frame, fps, start, springs.card);
  const tokens = tokensOf(parts, start + 24, every);
  const cites = tokens.filter((t): t is Extract<Token, { kind: 'cite' }> => t.kind === 'cite');
  const firstHit = highlight ? cites.find((c) => c.n === highlight)?.f : undefined;
  const hits = highlight ? cites.filter((c) => c.n === highlight && frame >= c.f).length : 0;
  const lift = firstHit !== undefined ? springAt(frame, fps, firstHit, springs.card) : 0;
  const count = firstHit !== undefined ? springAt(frame, fps, firstHit + 4, springs.pop) : 0;
  const pad = s * 1.1;
  const peri = mixColor(L.surface, ds.periwinkle, L.dark ? 0.35 : 0.3);

  return (
    <Paced start={start} speed={speed}>
      <div style={{ ...surfaceStyle(L, 4, s * 1), position: 'absolute', left: x - w / 2, top: y, width: w, transform: `translateY(-50%) translateY(${mix(enter, 48, 0)}px) scale(${mix(enter, 0.97, 1)})`, opacity: clamp(enter * 1.6), padding: pad, boxSizing: 'border-box', fontFamily: L.font }}>
        {/* header: the assistant and the question */}
        <div style={{ display: 'flex', alignItems: 'center', gap: s * 0.55, marginBottom: s * 0.8 }}>
          <div style={{ width: s * 1.5, height: s * 1.5, borderRadius: s * 0.45, background: `linear-gradient(140deg, ${ds.periwinkle}, ${ds.periDeep})`, color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Icon name="Sparkles" size={s * 0.85} stroke={2.2} />
          </div>
          <div style={{ fontSize: s * 0.8, fontWeight: 600, color: L.muted }}>{name}</div>
        </div>
        <div style={{ fontSize: s * 1.05, fontWeight: 640, color: L.ink, letterSpacing: '-0.015em', marginBottom: s * 0.6 }}>{question}</div>
        {/* the answer: every token is laid out from the start (no reflow), each shows on its frame */}
        <div style={{ fontSize: s, lineHeight: 1.5, color: L.ink, letterSpacing: '-0.006em' }}>
          {tokens.map((t, i) => {
            // a space after a token unless the next one is a chip or punctuation (chips sit tight against their word)
            const next = tokens[i + 1];
            const gap = next && next.kind === 'word' && !/^[.,;:!?)]/.test(next.text) ? ' ' : '';
            if (t.kind === 'word') {
              const on = frame >= t.f;
              const fresh = at(frame, t.f, 6, ease.linear);
              return (
                <span key={i} style={{ opacity: on ? 1 : 0, color: mixColor(ds.periDeep, L.ink, fresh) }}>
                  {t.text}
                  {gap}
                </span>
              );
            }
            const pop = springAt(frame, fps, t.f, springs.pop);
            const hot = t.n === highlight;
            return (
              <React.Fragment key={i}>
              <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: s * 0.95, height: s * 0.95, padding: `0 ${s * 0.22}px`, marginLeft: s * 0.12, borderRadius: s * 0.3, verticalAlign: 'text-top', boxSizing: 'border-box', fontSize: s * 0.58, fontWeight: 700, background: hot ? color : peri, color: hot ? '#FFFFFF' : L.dark ? '#FFFFFF' : ds.navy, opacity: frame >= t.f ? clamp(pop * 1.6) : 0, transform: `scale(${mix(pop, 0.6, 1)})` }}>
                {t.n}
              </span>
              {gap}
              </React.Fragment>
            );
          })}
        </div>
        {/* the sources */}
        <div style={{ display: 'flex', gap: s * 0.5, marginTop: s * 0.9 }}>
          {sources.map((src, i) => {
            const n = i + 1;
            const q = at(frame, start + 10 + i * 3, 12, ease.out);
            const flash = cites.filter((c) => c.n === n).reduce((m, c) => Math.max(m, frame >= c.f ? 1 - at(frame, c.f, 12, ease.linear) : 0), 0);
            const hot = n === highlight;
            const lit = hot ? Math.max(lift, flash) : flash;
            const edge = hot ? color : ds.periDeep;
            return (
              <div key={src.domain + i} style={{ position: 'relative', flex: 1, minWidth: 0, padding: `${s * 0.55}px ${s * 0.65}px`, borderRadius: s * 0.5, background: lit > 0 ? mixColor(L.dark ? L.surface : ds.cream, edge, lit * (hot ? 0.1 : 0.08)) : L.dark ? 'rgba(255,255,255,0.03)' : ds.cream, boxShadow: `inset 0 0 0 ${1 + lit * 1.5}px ${lit > 0 ? mixColor(L.dark ? 'rgba(255,255,255,0.1)' : '#E9E2D6', edge, lit) : L.dark ? 'rgba(255,255,255,0.1)' : '#E9E2D6'}${hot ? `, 0 ${lift * s * 0.4}px ${lift * s * 1.2}px rgba(20,26,51,${lift * 0.12})` : ''}`, opacity: q, transform: `translateY(${mix(q, 14, 0) - (hot ? lift * s * 0.25 : 0)}px)` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: s * 0.35, marginBottom: s * 0.2 }}>
                  <span style={{ minWidth: s * 0.8, height: s * 0.8, borderRadius: s * 0.25, background: hot ? color : peri, color: hot ? '#FFFFFF' : L.dark ? '#FFFFFF' : ds.navy, fontSize: s * 0.5, fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{n}</span>
                  <span style={{ fontSize: s * 0.66, color: L.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{src.domain}</span>
                </div>
                <div style={{ fontSize: s * 0.74, fontWeight: 560, color: L.ink, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{src.title}</div>
                {hot && hits > 0 && (
                  <div style={{ position: 'absolute', right: -s * 0.35, top: -s * 0.45, padding: `${s * 0.15}px ${s * 0.45}px`, borderRadius: s, background: color, color: '#FFFFFF', fontSize: s * 0.58, fontWeight: 700, whiteSpace: 'nowrap', transform: `scale(${mix(count, 0.6, 1)})`, opacity: clamp(count * 1.5), boxShadow: `0 ${s * 0.12}px ${s * 0.4}px -${s * 0.1}px ${mixColor(color, '#000000', 0.2)}` }}>
                    Cited {hits}×
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </Paced>
  );
};

export const AnswerCite = withPace(AnswerCiteInner);
