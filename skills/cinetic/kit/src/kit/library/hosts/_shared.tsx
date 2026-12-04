// Shared by the host screens: the faces the hosts draw in (HOST_FONT, HOST_MONO), GitHub's Primer colours and
// its small parts (labels, counters, avatars, state glyphs, the issue type), VS Code's two themes and its file icons.
import React from 'react';
import { fonts } from '../../fonts';
import { Icon } from '../../icons';
import { mixColor } from '../../type';

/**
 * The face the hosts draw their UI in. GitHub and VS Code use the system's UI face (Segoe UI, San Francisco); Inter is
 * the bundled stand-in with the same proportions, so a render looks the same on every machine.
 */
export const HOST_FONT = fonts.inter;

/** Code and branch names: the hosts use the system mono (Consolas, SF Mono); Geist Mono stands in. */
export const HOST_MONO = fonts.mono;

export const ago = (frame: number, t: number | undefined) => t === undefined || frame >= t;

// =====================================================================================================================
// GitHub (Primer, light mode)
// =====================================================================================================================

/** GitHub's own colours (Primer light): the chrome keeps them whatever the film's palette is. */
export const GH = {
  fg: '#1E2952',
  muted: '#5C6172',
  border: '#DDD7CD',
  subtle: '#FDF7ED',
  canvas: '#FFFFFF',
  link: '#6F7BD9',
  refBg: '#F5EFE5',
  open: '#166534',
  openBtn: '#166534',
  done: '#6F7BD9',
  pending: '#E46F6F',
  danger: '#E46F6F',
  counter: 'rgba(136,138,143,0.18)',
  tabLine: '#F99797',
};

/** A label as GitHub draws it from its colour: a pale fill, a deeper hairline, dark text. */
export type GHLabel = { name: string; color: string };

export const GHLabelPill: React.FC<{ l: GHLabel }> = ({ l }) => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      height: 20,
      padding: '0 7px',
      borderRadius: 20,
      background: mixColor(l.color, '#FFFFFF', 0.8),
      border: `1px solid ${mixColor(l.color, '#FFFFFF', 0.45)}`,
      color: mixColor(l.color, '#000000', 0.45),
      fontSize: 12,
      fontWeight: 600,
      lineHeight: '18px',
      whiteSpace: 'nowrap',
      boxSizing: 'border-box',
    }}
  >
    {l.name}
  </span>
);

export const GHCounter: React.FC<{ n: number | string }> = ({ n }) => (
  <span style={{ display: 'inline-block', minWidth: 20, padding: '0 6px', height: 18, lineHeight: '18px', borderRadius: 20, background: GH.counter, color: GH.fg, fontSize: 12, fontWeight: 500, textAlign: 'center', boxSizing: 'border-box' }}>{n}</span>
);

/** A round avatar: the person's picture (`src` node) or their initials on a colour. */
export type GHPerson = { login: string; color?: string; avatar?: React.ReactNode };

export const GHAvatar: React.FC<{ p: GHPerson; size: number; square?: boolean }> = ({ p, size, square }) => (
  <div style={{ width: size, height: size, borderRadius: square ? size * 0.2 : size, overflow: 'hidden', flexShrink: 0, background: p.color ?? '#949496', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.42, fontWeight: 600, boxShadow: `0 0 0 1px rgba(30,41,82,0.15)` }}>
    {p.avatar ?? p.login.slice(0, 1).toUpperCase()}
  </div>
);

/** The state glyph of an issue or pull request, in GitHub's colours. */
export type GHState = 'open' | 'closed' | 'pr' | 'draft' | 'merged';

export const stateGlyph = (s: GHState, size = 16) => {
  const map: Record<GHState, [string, string]> = { open: ['CircleDot', GH.open], closed: ['CircleCheck', GH.done], pr: ['GitPullRequest', GH.open], draft: ['GitPullRequestDraft', GH.muted], merged: ['GitMerge', GH.done] };
  const [n, c] = map[s];
  return <Icon name={n} size={size} color={c} stroke={2.2} />;
};

export type GHIssue = {
  repo: string;
  number: number;
  title: string;
  labels?: GHLabel[];
  state?: GHState;
  assignees?: GHPerson[];
  /** The product's own content attached to the card (a thumbnail of a sketch, a preview). Not part of GitHub's card. */
  thumb?: React.ReactNode;
};

// =====================================================================================================================
// VS Code (the Modern themes: Dark Modern, VS Code's default, and Light Modern)
// =====================================================================================================================

export type VSTheme = {
  title: string;
  side: string;
  editor: string;
  border: string;
  fg: string;
  dim: string;
  lineNo: string;
  lineNoActive: string;
  activeLine: string;
  accent: string;
  tabInactive: string;
  select: string;
  input: string;
  tok: Record<'text' | 'control' | 'storage' | 'string' | 'comment' | 'number' | 'type' | 'fn' | 'variable' | 'tag' | 'attr' | 'punct', string>;
  brackets: [string, string, string];
};

/** VS Code's own colours: Dark Modern (the default) and Light Modern, with their syntax colours (Dark+ and Light+). */
export const VS_THEMES: Record<'dark' | 'light', VSTheme> = {
  dark: {
    title: '#1B254B',
    side: '#1B254B',
    editor: '#1D2850',
    border: '#202C58',
    fg: '#D1CBC2',
    dim: '#9E9D9D',
    lineNo: '#717580',
    lineNoActive: '#D1CBC2',
    activeLine: '#1F2B56',
    accent: '#6F7BD9',
    tabInactive: '#1B254B',
    select: '#23305E',
    input: '#222E5B',
    tok: { text: '#D1CBC2', control: '#E46F6F', storage: '#6F7BD9', string: '#E46F6F', comment: '#8FD3A0', number: '#8FD3A0', type: '#A8D0E6', fn: '#F99797', variable: '#9AA6F3', tag: '#6F7BD9', attr: '#9AA6F3', punct: '#D1CBC2' },
    brackets: ['#F99797', '#E46F6F', '#6F7BD9'],
  },
  light: {
    title: '#FEF7ED',
    side: '#FEF7ED',
    editor: '#FFFFFF',
    border: '#EAE4DB',
    fg: '#313A54',
    dim: '#84868C',
    lineNo: '#717580',
    lineNoActive: '#23305E',
    activeLine: '#FBF4EA',
    accent: '#6F7BD9',
    tabInactive: '#FEF7ED',
    select: '#9AA6F3',
    input: '#FFFFFF',
    tok: { text: '#313A54', control: '#6F7BD9', storage: '#6F7BD9', string: '#B42318', comment: '#166534', number: '#166534', type: '#6F7BD9', fn: '#B42318', variable: '#23305E', tag: '#B42318', attr: '#E46F6F', punct: '#313A54' },
    brackets: ['#6F7BD9', '#166534', '#B42318'],
  },
};

/** A file's icon as VS Code's default icon theme (Seti) draws it, by extension. */
export const VSFileIcon: React.FC<{ name: string; size?: number; folder?: boolean; open?: boolean; theme?: 'dark' | 'light' }> = ({ name, size = 16, folder, open, theme = 'dark' }) => {
  const dim = VS_THEMES[theme].dim;
  if (folder) return <Icon name={open ? 'ChevronDown' : 'ChevronRight'} size={size} color={dim} stroke={1.8} />;
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  const blue = '#6F7BD9';
  const txt = (t: string, c: string) => <span style={{ width: size, display: 'inline-flex', justifyContent: 'center', fontFamily: HOST_FONT, fontSize: size * 0.62, fontWeight: 700, color: c, letterSpacing: '-0.04em', flexShrink: 0 }}>{t}</span>;
  if (ext === 'ts') return txt('TS', blue);
  if (ext === 'js' || ext === 'mjs') return txt('JS', '#F99797');
  if (ext === 'tsx' || ext === 'jsx') return <Icon name="Atom" size={size} color={blue} stroke={2} />;
  if (ext === 'json') return txt('{}', '#F99797');
  if (ext === 'css') return txt('#', blue);
  if (ext === 'py') return txt('py', '#6F7BD9');
  if (ext === 'md') return <Icon name="Info" size={size} color={blue} stroke={2} />;
  if (/^(png|jpg|jpeg|svg|webp|gif)$/.test(ext)) return <Icon name="Image" size={size} color="#6F7BD9" stroke={2} />;
  return <Icon name="File" size={size} color={dim} stroke={1.8} />;
};
