// WordCaptions (ui, build): spoken captions in pages of a few words; each word lands as it is said (a small rise and
// settle) and the word being said sits on a salmon plate; a page leaves as the next one rises in.
// Numbers: pages from @remotion/captions' createTikTokStyleCaptions (`combine` ms, default 900); a page rises 18 px over
// 6 f (ease.out); a word lands over 4 f (ease.snap, scale 0.92 to 1, rise 10 px); the plate fades in 3 f and out 4 f;
// the page fades out over its last 4 f.
// Caution: timings come from a transcript (an SRT, or Whisper word timestamps), never invented for a real voice; keep a
// page to two lines at most (combine 600-1200 ms); over a busy picture keep shade on.
// Catalogue: ../catalog/ui.ts; props and recipe: references/library-ui.md.
import React from 'react';
import { useVideoConfig } from 'remotion';
import { createTikTokStyleCaptions, type Caption } from '@remotion/captions';
import { ds } from '../../brand';
import { fonts } from '../../fonts';
import { at, clamp, ease, mix } from '../../motion';
import { useUiFrame } from './_shared';

/** Captions from a line and the moment each word starts, in ms (one more number than words: the last word's end). A
 * helper for demos and for timings read off a transcript by hand. */
export const captionsFrom = (text: string, startsMs: number[]): Caption[] =>
  text
    .split(/\s+/)
    .filter(Boolean)
    .map((w, i) => ({ text: (i === 0 ? '' : ' ') + w, startMs: startsMs[i], endMs: startsMs[i + 1] ?? startsMs[i] + 300, timestampMs: null, confidence: 1 }));

export const WordCaptions: React.FC<{
  captions: Caption[];
  /** Frames: the caption clock's zero. */
  at?: number;
  combine?: number;
  size?: number;
  /** The captions' centre line, and the widest a page may be. */
  y?: number;
  maxW?: number;
  ink?: string;
  plate?: string;
  plateInk?: string;
  /** A soft dark band behind the captions, for busy pictures. */
  shade?: boolean;
  /** Words land as they are said (true), or the whole page shows at once. */
  build?: boolean;
}> = ({ captions, at: start = 0, combine = 900, size = 76, y: yIn, maxW = 1500, ink = '#FFFFFF', plate = ds.salmon, plateInk = ds.navy, shade = true, build = true }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const frame = useUiFrame();
  const y = yIn ?? H * 0.78;
  const { pages } = React.useMemo(() => createTikTokStyleCaptions({ captions, combineTokensWithinMilliseconds: combine }), [captions, combine]);
  const ms = ((frame - start) / fps) * 1000;
  const f = (t: number) => start + (t / 1000) * fps;
  const idx = pages.findIndex((p, i) => ms >= p.startMs && ms < (pages[i + 1]?.startMs ?? p.startMs + p.durationMs));
  if (idx < 0) return null;
  const page = pages[idx];
  const pageEnd = f(pages[idx + 1]?.startMs ?? page.startMs + page.durationMs);
  const rise = at(frame, f(page.startMs), 6, ease.out);
  const out = pages[idx + 1] ? 1 : 1 - at(frame, pageEnd - 4, 4, ease.linear);
  const s = size;
  return (
    <div style={{ position: 'absolute', left: (W - maxW) / 2, width: maxW, top: y, transform: `translateY(-50%) translateY(${mix(rise, 18, 0)}px)`, opacity: clamp(rise * 1.4) * out, display: 'flex', justifyContent: 'center' }}>
      {shade && <div style={{ position: 'absolute', left: '-10%', right: '-10%', top: '-60%', bottom: '-60%', background: 'radial-gradient(closest-side, rgba(20,26,51,0.42), rgba(20,26,51,0))', zIndex: 0 }} />}
      <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', fontFamily: fonts.inter, fontSize: s, fontWeight: 760, letterSpacing: '-0.025em', lineHeight: 1.18 }}>
        {page.tokens.map((t, i) => {
          const t0 = f(t.fromMs);
          const t1 = f(t.toMs);
          const said = frame >= t0;
          const land = build ? at(frame, t0, 4, ease.snap) : 1;
          const now = frame >= t0 && frame < t1 ? Math.min(at(frame, t0, 3, ease.linear), 1 - at(frame, t1 - 1, 4, ease.linear)) : frame >= t1 ? 1 - at(frame, t1 - 1, 4, ease.linear) : 0;
          return (
            <span key={i} style={{ whiteSpace: 'pre' }}>
              {t.text.startsWith(' ') ? ' ' : ''}
              <span
                style={{
                  position: 'relative',
                  display: 'inline-block',
                  padding: `0 ${s * 0.12}px`,
                  opacity: build ? (said ? clamp(land * 1.5) : 0) : 1,
                  transform: `translateY(${mix(land, 10, 0)}px) scale(${mix(land, 0.92, 1)})`,
                  color: now > 0.5 ? plateInk : ink,
                  textShadow: now > 0.5 ? 'none' : '0 2px 14px rgba(20,26,51,0.45)',
                }}
              >
                <span style={{ position: 'absolute', inset: `${s * 0.04}px 0`, borderRadius: s * 0.18, background: plate, opacity: now, zIndex: -1, transform: `scale(${mix(now, 0.9, 1)})` }} />
                {t.text.trim()}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
};
