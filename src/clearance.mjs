// Clearance to the walls: where the lap gets closest, for each part of the bike. Usage: node src/clearance.mjs <lap> [limit in mm]
import { loadPhysics, loadTrack } from './sim.mjs';
import { readLap, ride } from './lap.mjs';

const [name, limit = '15'] = process.argv.slice(2), { sin, cos } = Math, physics = loadPhysics(), { track } = loadTrack();
const parts = { head: [], body: [], centre: [], wheel: [] };
ride(physics, track, readLap(name), r => {
  const { p, state: f } = r, course = track.at(p.s, 3);
  if (p.s < 12 || p.s > 434) return;
  const head = (p.x - p.cross) * cos(course) + (p.z - p.along) * sin(course);
  // [sideways position, how far ahead, radius]
  const at = { head: [f.line + head, .15, .24], body: [f.line + .91 * sin(p.bank) + .38 * sin(f.yaw), .4, .469], centre: [f.line, 0, .18], wheel: [f.line + .88 * sin(f.yaw) - .37 * sin(p.steer), .88, .085] };
  for (const [part, [x, ahead, radius]] of Object.entries(at)) {
    const [left, right] = track.bounds(p.s + ahead);
    parts[part].push({ s: p.s, side: 'left', gap: left + x - radius }, { s: p.s, side: 'right', gap: right - x - radius });
  }
});
for (const [part, L] of Object.entries(parts)) for (const side of ['left', 'right']) {
  const spots = []; let at = null;
  for (const r of L) if (r.side === side && r.gap * 1e3 < +limit) { if (!at || r.s - at.end > 1.5) spots.push(at = { ...r }); if (r.gap < at.gap) { at.gap = r.gap; at.s = r.s; } at.end = r.s; }
  if (spots.length) console.log((part + ', ' + side).padEnd(16) + spots.map(q => q.s.toFixed(1) + ' m: ' + (q.gap * 1e3).toFixed(1) + ' mm').join(' | '));
}
