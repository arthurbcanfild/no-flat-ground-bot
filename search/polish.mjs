// Step-by-step polishing: parallel chains that walk the lap in windows (follow.exe), each window judged after the next bottleneck.
// A chain starts at a random point and goes to the finish; a faster full lap becomes the base of the next ones. Run from the repository root.
// Usage: node search/polish.mjs <base without .cmd> <output> <minutes> [chains] [seconds per window] [speed weight factor]
import { spawn } from 'node:child_process';
import { copyFileSync, appendFileSync, writeFileSync } from 'node:fs';

const [base, out, minutes, nChains = '4', seconds = '22', factor = '1'] = process.argv.slice(2);
const DIR = 'laps/', t0 = Date.now(), deadline = t0 + minutes * 6e4;
// windows: [from, until, judged at, weight of speed there]
const WINDOWS = [[12.1, 102, 106, .1], [20, 102, 106, .1], [58, 102, 106, .1], [102, 176, 181, .05], [176, 208, 215, .08], [208, 274, 316, .04], [238, 274, 316, .04], [300, 345, 350, .14], [345, 372, 376, .11], [372, 426, 433.4, 0]];
let best = 1e9, version = 0;

const random = (a, b) => a + (b - a) * Math.random();
const log = s => { const l = ((Date.now() - t0) / 6e4).toFixed(1) + ' min ' + s; console.log(l); appendFileSync(DIR + out + '.log', l + '\n'); };
const run = args => new Promise(ok => {
  const p = spawn('search/follow.exe', Object.entries(args).map(([k, v]) => k + '=' + v)); let o = '';
  p.stdout.on('data', x => o += x); p.stderr.on('data', () => {}); p.on('error', () => ok('')); p.on('close', () => ok(o));
});
const parse = o => {
  const time = o.match(/FINISHES in ([\d.]+)/), score = o.match(/with real walls:\s+score (-?[\d.]+) ms/);
  return { time: time ? +time[1] : null, score: score ? +score[1] : null };
};

writeFileSync(DIR + out + '.log', '');
copyFileSync(DIR + base + '.cmd', DIR + out + '-0.cmd');
copyFileSync(DIR + base + '.cmd', DIR + out + '.cmd');
best = parse(await run({ start: base + '.cmd', base: base + '.cmd', cut: 400, until: 420, horizon: 430, seconds: 0, out: out + '-x' })).time;
log('base ' + best);
if (!best) process.exit(1);

async function chain(id) {
  while (Date.now() < deadline) {
    const from = out + '-' + version + '.cmd', first = Math.floor(random(0, WINDOWS.length)), sg = random(.006, .03), f = +factor * Math.exp(random(-1, 1)), history = [];
    let start = from;
    for (let i = first; i < WINDOWS.length && Date.now() < deadline; i++) {
      let [a, until, horizon, pv] = WINDOWS[i], longer = until - a > 80 ? 1.5 : 1;
      if (i + 1 < WINDOWS.length && Math.random() < .35) { i++; [, until, horizon, pv] = WINDOWS[i]; longer = 1.6; }
      while (i + 1 < WINDOWS.length && WINDOWS[i + 1][2] === horizon) i++;
      const name = out + '-c' + id + '-' + i, jitter = start === from ? random(0, 12) : 0;
      const r = parse(await run({ start, base: from, cut: (a + jitter).toFixed(2), until, horizon, pv: (pv * f).toFixed(4), seconds: Math.round(seconds * longer), dn: random(1.6, 3).toFixed(2), sg: sg.toFixed(4), tl: .006, ty: .003, seed: Math.floor(random(0, 1e6)), out: name }));
      history.push(horizon + ':' + (r.score === null ? 'x' : r.score.toFixed(1)));
      if (r.time && r.time < best - 1e-6) {
        best = r.time; version++;
        copyFileSync(DIR + name + '.cmd', DIR + out + '-' + version + '.cmd');
        copyFileSync(DIR + name + '.cmd', DIR + out + '.cmd');
        log('lap ' + r.time.toFixed(5) + ' (chain ' + id + ', from ' + a + ' m, ' + history.join(' ') + ')');
      }
      if (r.score === null || r.score < -4) break;
      start = name + '.cmd';
    }
    log('chain ' + id + ' from ' + WINDOWS[first][0] + ' m: ' + history.join(' '));
  }
}
await Promise.all(Array.from({ length: +nChains }, (_, k) => chain(k)));
log('END ' + best);
