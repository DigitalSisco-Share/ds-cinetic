// ModelGrid (ui, build): the same question asked of several AI models, their answers side by side; each panel fills
// word by word at its own pace behind a caret, the subject's name is marked in salmon where it appears, and each panel
// ends with a verdict pill (mentioned and where, or not mentioned).
// Numbers: the question bar from `at` (springs.card); panels rise 14 f, 4 f apart, from +8 f; each answer from +22 f plus
// its `delay`, a word every `every` f (default 2); a mention is marked over 6 f as it lands; a panel's verdict pops
// (springs.pop) 8 f after its last word.
// Caution: 2-4 models; real answers to a tracked prompt (or labelled sample), shortened, never written for a model;
// names only, no model logos.
// Catalogue: ../catalog/ui.ts; props and recipe: references/library-ui.md.
import React from 'react';
import { useVideoConfig } from 'remotion';
import { ds } from '../../brand';
import { Icon } from '../../icons';
import { at, clamp, ease, mix, springAt, springs } from '../../motion';
import { mixColor } from '../../type';
import { Caret, type Look, Paced, surfaceStyle, useUiFrame, withPace } from './_shared';

export type ModelAnswer = { name: string; text: string; every?: number; delay?: number; verdict?: string };

const wordsOf = (t: string) => t.split(/\s+/).filter(Boolean);

/** The frames a grid takes, from `at` to the slowest verdict resting. */
export const modelGridFrames = (models: ModelAnswer[], every = 2) =>
  Math.max(...models.map((m) => 22 + (m.delay ?? 0) + wordsOf(m.text).length * (m.every ?? every) + 8)) + 30;

const ModelGridInner: React.FC<{
  L: Look;
  at: number;
  question: string;
  models: ModelAnswer[];
  /** The subject's name, marked wherever an answer says it (exact match, case and all). */
  brand: string;
  every?: number;
  color?: string;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  size?: number;
  speed?: number;
}> = ({ L, at: start, question, models, brand, every = 2, color = ds.salmon, x: xIn, y: yIn, w = 1720, h = 600, size = 30, speed = 1 }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const x = xIn ?? W / 2;
  const y = yIn ?? H / 2;
  const frame = start + (useUiFrame() - start) * speed;
  const s = size;
  const enter = springAt(frame, fps, start, springs.card);
  const gap = s * 0.9;
  const barH = s * 2.6;
  const panelH = h - barH - gap;
  const panelW = (w - gap * (models.length - 1)) / models.length;
  const brandWords = wordsOf(brand);

  return (
    <Paced start={start} speed={speed}>
      <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, fontFamily: L.font }}>
        {/* the question */}
        <div style={{ ...surfaceStyle(L, 3, barH / 2), position: 'absolute', left: (w - Math.min(w, s * 40)) / 2, width: Math.min(w, s * 40), top: 0, height: barH, display: 'flex', alignItems: 'center', gap: s * 0.6, padding: `0 ${s * 1}px`, boxSizing: 'border-box', opacity: clamp(enter * 1.6), transform: `translateY(${mix(enter, -24, 0)}px)` }}>
          <Icon name="Search" size={s * 0.95} color={L.muted} stroke={2.2} />
          <div style={{ fontSize: s * 0.95, fontWeight: 560, color: L.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{question}</div>
        </div>
        {models.map((m, mi) => {
          const q = at(frame, start + 8 + mi * 4, 14, ease.out);
          const ev = m.every ?? every;
          const t0 = start + 22 + (m.delay ?? 0);
          const ws = wordsOf(m.text);
          const end = t0 + ws.length * ev;
          const typing = frame >= t0 && frame < end;
          const verdict = springAt(frame, fps, end + 8, springs.pop);
          // where the subject's name starts in this answer, by word
          const hits = new Set<number>();
          for (let i = 0; i + brandWords.length <= ws.length; i++) {
            if (brandWords.every((bw, k) => ws[i + k].replace(/[.,;:!?)"']+$/, '') === bw.replace(/[.,;:!?)"']+$/, ''))) for (let k = 0; k < brandWords.length; k++) hits.add(i + k);
          }
          const mentioned = hits.size > 0;
          const shown = clamp((frame - t0) / ev / Math.max(1, ws.length));
          return (
            <div key={m.name} style={{ ...surfaceStyle(L, 4, s * 0.9), position: 'absolute', left: mi * (panelW + gap), top: barH + gap, width: panelW, height: panelH, padding: s * 1, boxSizing: 'border-box', opacity: q, transform: `translateY(${mix(q, 30, 0)}px)`, overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: s * 0.7 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: s * 0.45 }}>
                  <div style={{ width: s * 0.55, height: s * 0.55, borderRadius: s, background: typing ? ds.periDeep : frame >= end ? (mentioned ? color : L.faint) : L.faint }} />
                  <div style={{ fontSize: s * 0.9, fontWeight: 650, color: L.ink }}>{m.name}</div>
                </div>
                <div style={{ fontSize: s * 0.66, color: L.faint, fontVariantNumeric: 'tabular-nums' }}>{Math.round(shown * 100)}%</div>
              </div>
              <div style={{ fontSize: s * 0.82, lineHeight: 1.55, color: L.ink }}>
                {ws.map((wd, i) => {
                  const f = t0 + i * ev;
                  const on = frame >= f;
                  const hit = hits.has(i);
                  const mk = hit ? at(frame, f, 6, ease.out) : 0;
                  return (
                    <React.Fragment key={i}>
                      <span style={{ opacity: on ? 1 : 0, fontWeight: hit ? 650 : 400, color: hit ? ds.navy : L.ink, background: hit ? mixColor(L.surface, color, 0.85 * mk) : undefined, borderRadius: s * 0.15, padding: hit ? `0 ${s * 0.08}px` : undefined }}>{wd}</span>
                      {i < ws.length - 1 ? ' ' : ''}
                    </React.Fragment>
                  );
                })}
                {typing && <Caret color={ds.periDeep} height={s * 0.95} />}
              </div>
              {/* the verdict */}
              <div style={{ position: 'absolute', left: s * 1, bottom: s * 1, display: 'flex', alignItems: 'center', gap: s * 0.35, padding: `${s * 0.25}px ${s * 0.65}px ${s * 0.25}px ${s * 0.45}px`, borderRadius: s, background: mentioned ? color : L.dark ? 'rgba(255,255,255,0.08)' : ds.cream, color: mentioned ? ds.navy : L.muted, fontSize: s * 0.74, fontWeight: 680, whiteSpace: 'nowrap', opacity: clamp(verdict * 1.5), transform: `scale(${mix(verdict, 0.7, 1)})`, transformOrigin: 'left center' }}>
                <Icon name={mentioned ? 'Check' : 'Minus'} size={s * 0.8} stroke={2.8} />
                {m.verdict ?? (mentioned ? 'Mentioned' : 'Not mentioned')}
              </div>
            </div>
          );
        })}
      </div>
    </Paced>
  );
};

export const ModelGrid = withPace(ModelGridInner);
