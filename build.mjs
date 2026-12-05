// Builds index.html: the before/after storyboard of every ds-cinetic library piece.
// usage: node build.mjs   (reads pieces.json; clips/ and strips/ come from cut.sh)
import fs from 'node:fs';

const pieces = JSON.parse(fs.readFileSync(new URL('./pieces.json', import.meta.url), 'utf-8'));
const CATS = [
  ['new', 'New DS pieces'], ['type', 'Type'], ['turns', 'Turns'], ['fx', 'Effects'], ['camera', 'Camera'], ['ui', 'Product UI'],
  ['hosts', 'Host screens'], ['objects', 'Objects'], ['grounds', 'Grounds'], ['designs', 'Design presets'],
];
const swatches = [
  ['Navy', '#23305E'], ['Night', '#141A33'], ['Periwinkle', '#9AA6F3'], ['Periwinkle deep', '#6F7BD9'],
  ['Salmon', '#F99797'], ['Salmon deep', '#E46F6F'], ['Sky', '#A8D0E6'], ['Cream', '#FFF8ED'], ['Grey', '#787878'],
];
const motion = [
  ['Default arrival (ease.out)', 'cubic-bezier(0.16, 1, 0.3, 1)', 'cubic-bezier(0.2, 1, 0.32, 1)'],
  ['Small UI pop (ease.snap)', 'cubic-bezier(0.05, 0.9, 0.1, 1)', 'cubic-bezier(0.12, 0.92, 0.2, 1)'],
  ['Weighted landing (ease.back)', '6% overshoot', '2% overshoot'],
  ['Exponential tail (expoOut)', 'k 6', 'k 5, longer settle'],
  ['Card spring', 'damping 18, slight wobble', 'damping 24, no wobble'],
  ['Pop spring', 'damping 11, visible bounce', 'damping 17, small settle'],
  ['Hold drift (live)', 'drift 5 px, roll 0.12°', 'drift 4 px, no roll'],
];

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ds-cinetic storyboard</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400..700&display=swap" rel="stylesheet">
<style>
:root {
  --bg: #FFF8ED; --surface: #FFFFFF; --ink: #23305E; --ink2: #3B4672; --muted: #787878; --line: #E6DFD2;
  --peri: #9AA6F3; --peri-deep: #6F7BD9; --peri-soft: #E9ECFC; --salmon: #F99797; --chip: #F3EEE4;
  --display: "Inter", system-ui, Arial, sans-serif; --sans: Arial, "Helvetica Neue", Helvetica, sans-serif;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) { --bg: #141A33; --surface: #1C2447; --ink: #F4F6F9; --ink2: #C9CFEA; --muted: #9AA6F3; --line: #33407A; --peri-soft: #2B3770; --chip: #23305E; }
}
:root[data-theme="dark"] { --bg: #141A33; --surface: #1C2447; --ink: #F4F6F9; --ink2: #C9CFEA; --muted: #9AA6F3; --line: #33407A; --peri-soft: #2B3770; --chip: #23305E; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--ink); font-family: var(--sans); font-size: 15px; line-height: 1.5; }
.wrap { max-width: 1440px; margin: 0 auto; padding: 0 24px; }
header.top { padding: 40px 0 24px; }
.eyebrow { font-family: var(--display); font-size: 13px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--peri-deep); }
h1 { font-family: var(--display); font-size: clamp(30px, 4vw, 46px); line-height: 1.08; letter-spacing: -0.025em; font-weight: 650; margin: 8px 0 12px; }
h2 { font-family: var(--display); font-size: 20px; letter-spacing: -0.01em; margin: 0 0 12px; }
.lede { max-width: 760px; color: var(--ink2); font-size: 16px; margin: 0; }
.changes { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; margin: 28px 0 8px; }
.panel { background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 20px; }
.sw { display: flex; flex-wrap: wrap; gap: 8px; }
.sw div { display: flex; align-items: center; gap: 8px; font-size: 13px; padding: 4px 10px 4px 4px; background: var(--chip); border-radius: 999px; }
.sw i { width: 20px; height: 20px; border-radius: 50%; border: 1px solid rgba(35,48,94,0.15); }
.panel p { margin: 0 0 8px; color: var(--ink2); font-size: 14px; }
table { width: 100%; border-collapse: collapse; font-size: 13px; }
th, td { text-align: left; padding: 6px 8px 6px 0; border-bottom: 1px solid var(--line); vertical-align: top; }
th { font-family: var(--display); font-weight: 600; color: var(--muted); font-size: 12px; }
td.after { color: var(--ink); font-weight: 600; }
.bar { position: sticky; top: 0; z-index: 10; background: color-mix(in srgb, var(--bg) 92%, transparent); backdrop-filter: blur(10px); border-bottom: 1px solid var(--line); padding: 12px 0; }
.bar .wrap { display: flex; flex-wrap: wrap; gap: 10px 18px; align-items: center; }
.chips { display: flex; flex-wrap: wrap; gap: 6px; }
button.chip { font: 500 13px var(--display); color: var(--ink); background: var(--chip); border: 1px solid transparent; border-radius: 999px; padding: 6px 12px; cursor: pointer; }
button.chip[aria-pressed="true"] { background: var(--ink); color: var(--bg); }
button.chip:focus-visible, input:focus-visible { outline: 2px solid var(--peri-deep); outline-offset: 2px; }
.group { display: flex; gap: 6px; align-items: center; font: 500 13px var(--display); color: var(--muted); }
input[type=search] { font: 14px var(--sans); color: var(--ink); background: var(--surface); border: 1px solid var(--line); border-radius: 999px; padding: 7px 14px; width: 200px; }
.count { margin-left: auto; font: 500 13px var(--display); color: var(--muted); }
main { padding: 24px 0 64px; }
.cat { margin: 32px 0 12px; display: flex; align-items: baseline; gap: 10px; }
.cat h2 { margin: 0; font-size: 24px; }
.cat span { color: var(--muted); font-size: 14px; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 620px), 1fr)); gap: 16px; }
.card { background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 14px; }
.card h3 { font-family: var(--display); font-size: 17px; letter-spacing: -0.01em; margin: 0 0 2px; }
.card .sum { margin: 0 0 10px; color: var(--ink2); font-size: 13.5px; }
.pair { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.pair.solo { grid-template-columns: 1fr; }
.card.fresh { border-color: var(--peri); }
.tag { display: inline-block; margin-left: 8px; padding: 1px 8px; border-radius: 999px; background: var(--peri); color: var(--navy); font: 600 11px var(--display); letter-spacing: 0.04em; vertical-align: middle; }
.pair figure { margin: 0; }
.pair figcaption { font: 600 11px var(--display); letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted); margin-bottom: 4px; }
.pair figure.after figcaption { color: var(--peri-deep); }
video, .strip img { width: 100%; display: block; border-radius: 8px; background: #E9E3D8; aspect-ratio: 16 / 9; }
.strip { display: none; }
.strip img { aspect-ratio: auto; }
.strip figcaption { font: 600 11px var(--display); letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted); margin: 8px 0 4px; }
.strip figure { margin: 0; }
body.frames .pair { display: none; }
body.frames .strip { display: block; }
.note { font-size: 12.5px; color: var(--muted); margin-top: 6px; }
footer { padding: 24px 0 48px; color: var(--muted); font-size: 13px; border-top: 1px solid var(--line); }
@media (max-width: 640px) { .wrap { padding: 0 16px; } .pair { grid-template-columns: 1fr; } input[type=search] { width: 100%; } .count { margin-left: 0; } }
</style>
</head>
<body>
<header class="top"><div class="wrap">
  <div class="eyebrow">ds-cinetic · component storyboard</div>
  <h1>Every cinetic motion piece, before and after the DS rebrand</h1>
  <p class="lede">${pieces.filter((p) => !p.fresh).length} library pieces from the cinetic Remotion kit, each rendered from the original code (left) and the Digital Sisco version (right), plus ${pieces.filter((p) => p.fresh).length} new pieces built for DS work (charts, scores, traffic, search results, AI answers, copy changes, keyword topics, captions; sample data only). Both play in sync and loop. Switch to Frames for a six-frame storyboard of each piece, or slow the clips down to judge the motion.</p>
  <div class="changes">
    <div class="panel"><h2>Colour</h2><p>All 1,249 colour values in the kit and reels mapped onto the brand palette. Neutrals keep their lightness and take navy or cream; accents go periwinkle, salmon or sky; shadows carry navy.</p>
      <div class="sw">${swatches.map(([n, c]) => `<div><i style="background:${c}"></i>${n} ${c}</div>`).join('')}</div></div>
    <div class="panel"><h2>Type</h2><p>Inter is the one voice for statements and UI. Geist and Newsreader are retired (their keys now point at Inter, so no piece breaks). Arial added as <code>fonts.body</code> for running copy. Mono stays for code.</p>
      <p>Left as they were: third-party logos, and the faithful GitHub and VS Code screens, which copy those products' own UI.</p></div>
    <div class="panel"><h2>Motion</h2><table><thead><tr><th>Curve</th><th>Before</th><th>After</th></tr></thead><tbody>
      ${motion.map(([a, b, c]) => `<tr><td>${a}</td><td>${b}</td><td class="after">${c}</td></tr>`).join('')}
    </tbody></table><p class="note">The brand guide has no motion rules; this reads the values (no BS, truth-telling) as calm, sure motion with no bounce for show.</p></div>
  </div>
</div></header>

<div class="bar"><div class="wrap">
  <div class="chips" id="cats"><button class="chip" aria-pressed="true" data-cat="all">All</button>${CATS.map(([k, l]) => `<button class="chip" aria-pressed="false" data-cat="${k}">${l}</button>`).join('')}</div>
  <div class="group">View <button class="chip" aria-pressed="true" data-view="motion">Motion</button><button class="chip" aria-pressed="false" data-view="frames">Frames</button></div>
  <div class="group">Speed <button class="chip" aria-pressed="false" data-speed="0.25">¼×</button><button class="chip" aria-pressed="false" data-speed="0.5">½×</button><button class="chip" aria-pressed="true" data-speed="1">1×</button></div>
  <input type="search" id="q" placeholder="Search pieces" aria-label="Search pieces">
  <span class="count" id="count"></span>
</div></div>

<main><div class="wrap" id="list"></div></main>
<footer><div class="wrap">Rendered at half size (960×540) from the kit's library reels with Remotion 4.0.545; clips at 640 px. The reels' demo photographs are not in the repository, so both versions use the same generated placeholder images. Source: ~/workspace/ds-cinetic (rebrand script: skills/cinetic/kit/scripts/ds-rebrand.mjs).</div></footer>

<script>
const PIECES = ${JSON.stringify(pieces)};
const CATS = ${JSON.stringify(CATS)};
const list = document.getElementById('list');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let speed = 1, cat = 'all', q = '';

for (const [key, label] of CATS) {
  const items = PIECES.filter((p) => p.reel === key);
  if (!items.length) continue;
  const sec = document.createElement('section');
  sec.dataset.cat = key;
  sec.innerHTML = '<div class="cat"><h2>' + label + '</h2><span>' + items.length + ' pieces</span></div><div class="grid"></div>';
  const grid = sec.querySelector('.grid');
  for (const p of items) {
    const f = p.reel + '-' + p.name; // category prefix: BlockPrint and Blockprint collide on a case-insensitive disk
    const card = document.createElement('article');
    card.className = 'card';
    card.dataset.search = (p.name + ' ' + p.summary + ' ' + (p.use || '')).toLowerCase();
    if (p.fresh) {
      card.classList.add('fresh');
      card.innerHTML =
        '<h3>' + esc(p.name) + '<span class="tag">New</span></h3><p class="sum">' + esc(p.summary) + '</p>' +
        '<div class="pair solo"><figure class="after"><figcaption>DS · built for ds-cinetic</figcaption><video muted loop playsinline preload="none" data-src="clips/' + f + '.ds.mp4"></video></figure></div>' +
        '<div class="strip"><figure><figcaption>DS</figcaption><img loading="lazy" alt="' + esc(p.name) + ', six frames" src="strips/' + f + '.ds.jpg"></figure></div>';
      grid.appendChild(card);
      continue;
    }
    card.innerHTML =
      '<h3>' + esc(p.name) + '</h3><p class="sum">' + esc(p.summary) + '</p>' +
      '<div class="pair">' +
        '<figure><figcaption>Before</figcaption><video muted loop playsinline preload="none" data-src="clips/' + f + '.orig.mp4"></video></figure>' +
        '<figure class="after"><figcaption>After · DS</figcaption><video muted loop playsinline preload="none" data-src="clips/' + f + '.ds.mp4"></video></figure>' +
      '</div>' +
      '<div class="strip"><figure><figcaption>Before</figcaption><img loading="lazy" alt="' + esc(p.name) + ' before, six frames" src="strips/' + f + '.orig.jpg"></figure>' +
      '<figure><figcaption>After · DS</figcaption><img loading="lazy" alt="' + esc(p.name) + ' after, six frames" src="strips/' + f + '.ds.jpg"></figure></div>';
    grid.appendChild(card);
  }
  list.appendChild(sec);
}

// play a pair only while it is on screen, and keep the two clips on the same frame
const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const vids = [...e.target.querySelectorAll('video')];
    if (e.isIntersecting && !document.body.classList.contains('frames')) {
      vids.forEach((v) => { if (!v.getAttribute('src')) { v.preload = 'auto'; v.src = v.dataset.src; v.load(); } v.playbackRate = speed; });
      Promise.all(vids.map((v) => new Promise((r) => (v.readyState >= 2 ? r() : v.addEventListener('loadeddata', r, { once: true }))))).then(() => {
        vids.forEach((v) => { v.currentTime = 0; v.play().catch(() => {}); });
      });
    } else vids.forEach((v) => v.pause());
  }
}, { rootMargin: '200px' });
document.querySelectorAll('.pair').forEach((p) => io.observe(p));
// re-sync each pair when the first clip loops
document.querySelectorAll('.pair').forEach((pair) => {
  const [a, b] = pair.querySelectorAll('video');
  if (b) a.addEventListener('timeupdate', () => { if (Math.abs(a.currentTime - b.currentTime) > 0.12) b.currentTime = a.currentTime; });
});

function filter() {
  let n = 0;
  document.querySelectorAll('section[data-cat]').forEach((sec) => {
    let shown = 0;
    sec.querySelectorAll('.card').forEach((c) => {
      const ok = (cat === 'all' || sec.dataset.cat === cat) && (!q || c.dataset.search.includes(q));
      c.hidden = !ok; if (ok) shown++;
    });
    sec.hidden = !shown; n += shown;
  });
  document.getElementById('count').textContent = n + ' of ' + PIECES.length + ' pieces';
}
const press = (sel, btn) => document.querySelectorAll(sel).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
document.querySelectorAll('[data-cat]').forEach((b) => b.tagName === 'BUTTON' && b.addEventListener('click', () => { cat = b.dataset.cat; press('button[data-cat]', b); filter(); }));
document.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => {
  press('[data-view]', b);
  document.body.classList.toggle('frames', b.dataset.view === 'frames');
  if (b.dataset.view === 'frames') document.querySelectorAll('video').forEach((v) => v.pause());
  else document.querySelectorAll('.pair').forEach((p) => { io.unobserve(p); io.observe(p); });
}));
document.querySelectorAll('[data-speed]').forEach((b) => b.addEventListener('click', () => {
  speed = +b.dataset.speed; press('[data-speed]', b);
  document.querySelectorAll('video').forEach((v) => (v.playbackRate = speed));
}));
document.getElementById('q').addEventListener('input', (e) => { q = e.target.value.trim().toLowerCase(); filter(); });
filter();
</script>
</body>
</html>`;
fs.writeFileSync(new URL('./index.html', import.meta.url), html, 'utf-8');
console.log('wrote index.html,', pieces.length, 'pieces');
