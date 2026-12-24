// Draws the two charts used in the docs from data/. Usage: node charts/draw.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = path.join(ROOT, 'docs', 'img');
mkdirSync(OUT, { recursive: true });
const csv = f => { const [c, ...L] = readFileSync(path.join(ROOT, 'data', f), 'utf8').trim().split('\n').map(l => l.split(',')); return L.map(l => Object.fromEntries(c.map((n, i) => [n, l[i]]))); };
const INK = { paper: '#ffffff', text: '#191919', muted: '#666666', grid: '#e7e7e7', series: '#257de0', band: '#efefef' }, num = (x, d) => x.toFixed(d);
const label = (x, y, t, o = {}) => '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" font-size="' + (o.size || 13) + '" fill="' + (o.color || INK.muted) + '" text-anchor="' + (o.anchor || 'start') + '"' + (o.bold ? ' font-weight="600"' : '') + '>' + t + '</text>';
const line = (x1, y1, x2, y2, color, width = 1, extra = '') => '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="' + color + '" stroke-width="' + width + '" ' + extra + '/>';
const page = (w, h, title, desc, body) => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" aria-label="' + desc + '" font-family="Segoe UI, Helvetica, Arial, sans-serif"><rect width="' + w + '" height="' + h + '" fill="' + INK.paper + '"/>' + label(24, 32, title, { size: 18, color: INK.text, bold: 1 }) + body.join('') + '</svg>\n';

{ // 1. how the time came down
  const D = csv('times.csv').map(d => ({ ...d, x: Date.parse(d.when.replace(' ', 'T') + ':00Z'), y: +d.time_s })), W = 860, H = 420, e = 62, d = 836, c = 78, b = 372, h = 36e5;
  const x0 = Date.parse('2026-12-22T15:00:00Z'), x1 = Date.parse('2026-12-24T15:00:00Z'), X = t => e + (d - e) * (t - x0) / (x1 - x0), Y = v => c + (b - c) * (25.85 - v) / .75, o = [label(24, 54, 'Best simulated lap, in seconds. Each dot is a new record.')];
  for (let v = 25.1; v < 25.86; v += .1) o.push(line(e, Y(v), d, Y(v), INK.grid), label(e - 8, Y(v) + 4, num(v, 1), { anchor: 'end' }));
  for (let t = x0; t <= x1; t += 12 * h) { const q = new Date(t); o.push(label(X(t), b + 22, 'Dec ' + q.getUTCDate() + ', ' + q.getUTCHours() + ':00', { anchor: t === x0 ? 'start' : t === x1 ? 'end' : 'middle' })); }
  let p = 'M' + X(D[0].x).toFixed(1) + ' ' + Y(D[0].y).toFixed(1); for (let i = 1; i < D.length; i++) p += 'H' + X(D[i].x).toFixed(1) + 'V' + Y(D[i].y).toFixed(1); o.push('<path d="' + p + '" fill="none" stroke="' + INK.series + '" stroke-width="2" stroke-linejoin="round"/>');
  for (const q of D) o.push('<circle cx="' + X(q.x).toFixed(1) + '" cy="' + Y(q.y).toFixed(1) + '" r="4.5" fill="' + INK.series + '" stroke="' + INK.paper + '" stroke-width="2"/>');
  const note = (i, dx, dy, t, anchor = 'start') => { const q = D[i]; o.push(label(X(q.x) + dx, Y(q.y) + dy, num(q.y, 2) + ' s', { color: INK.text, bold: 1, anchor }), label(X(q.x) + dx, Y(q.y) + dy + 17, t, { anchor })); };
  note(0, 8, -27, 'search inside the browser'); note(2, 8, -27, 'four approaches in parallel'); note(3, 8, -27, 'focus on the slowest corners'); note(5, 8, -27, 'lines from the second AI'); note(8, 8, -27, 'C# bots and fine tuning'); note(11, d - X(D[11].x), -41, 'new lines from the second AI', 'end');
  writeFileSync(path.join(OUT, 'progress.svg'), page(W, H, 'From 25.79 to 25.17 seconds in two days', 'Best simulated time falling from 25.79 to 25.17 seconds between December 22 and 24', o)); }

{ // 2. speed along the track
  const D = csv('profile-25169.csv').map(q => ({ s: +q.s_m, v: +q.v_ms, mode: q.mode })), W = 860, H = 400, e = 62, d = 836, c = 96, b = 320, X = s => e + (d - e) * s / 440, Y = v => b - (b - c) * v / 24, o = [label(24, 54, 'Speed in m/s along the 434 m track, on the 25.17 s lap.')];
  const zones = m => { const Z = []; let z = null; for (const q of D) if (q.mode === m) { if (!z || q.s - z.b > 4) Z.push(z = { a: q.s, b: q.s }); z.b = q.s; } return Z; };
  zones('air').forEach((z, i) => o.push('<rect x="' + X(z.a).toFixed(1) + '" y="' + c + '" width="' + Math.max(3, X(z.b) - X(z.a)).toFixed(1) + '" height="' + (b - c) + '" fill="' + INK.band + '"/>', label(i ? (X(z.a) + X(z.b)) / 2 : X(z.a), c - 8, 'jump ' + (i + 1), { anchor: i ? 'middle' : 'start' })));
  for (const v of [0, 6, 12, 18, 24]) o.push(line(e, Y(v), d, Y(v), INK.grid), label(e - 8, Y(v) + 4, String(v), { anchor: 'end' }));
  for (let s = 0; s <= 400; s += 50) o.push(label(X(s), b + 44, s + ' m', { anchor: s ? 'middle' : 'start' }));
  zones('brake').filter(z => z.b - z.a > .4).forEach(z => o.push('<rect x="' + X(z.a).toFixed(1) + '" y="' + (b + 10) + '" width="' + Math.max(2, X(z.b) - X(z.a)).toFixed(1) + '" height="8" rx="2" fill="' + INK.text + '"/>')); o.push(label(e - 8, b + 18, 'brake', { anchor: 'end' }));
  o.push('<path d="' + D.map((q, i) => (i ? 'L' : 'M') + X(q.s).toFixed(1) + ' ' + Y(q.v).toFixed(1)).join('') + '" fill="none" stroke="' + INK.series + '" stroke-width="2" stroke-linejoin="round"/>');
  for (const [a, z] of [[185, 200], [315, 330]]) { const q = D.filter(x => x.s > a && x.s < z).reduce((m, x) => (x.v < m.v ? x : m)); o.push('<circle cx="' + X(q.s).toFixed(1) + '" cy="' + Y(q.v).toFixed(1) + '" r="4.5" fill="' + INK.series + '" stroke="' + INK.paper + '" stroke-width="2"/>', label(X(q.s), Y(q.v) + 24, num(q.v, 1), { color: INK.text, bold: 1, anchor: 'middle' })); }
  writeFileSync(path.join(OUT, 'speed.svg'), page(W, H, 'The lap has two hard braking zones', 'Speed along the track, with the three jumps and the braking zones marked; lowest points at 14 and 15 metres per second', o)); }
console.log('charts saved in', OUT);
