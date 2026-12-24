// Where each lap brakes and how much speed it gives up. Usage: node src/brakes.mjs <lap> [lap ...]
import { loadPhysics, loadTrack } from './sim.mjs';
import { readLap, ride } from './lap.mjs';

const physics = loadPhysics(), { track } = loadTrack();
for (const name of process.argv.slice(2)) {
  const zones = []; let z = null;
  const end = ride(physics, track, readLap(name), (r, _, before) => {
    const brake = r.state.corner === 0 ? 0 : r.state.brakeForce;               // the brake does nothing in the air
    if (brake < .05) return;
    if (!z || before.s - z.to > 3) zones.push(z = { from: before.s, v: before.v, lost: 0 });
    z.to = r.p.s; z.out = r.p.speed; z.lost += brake / 240;
  });
  console.log('\n' + name + ' (' + end.time.toFixed(4) + ' s)');
  for (const q of zones.filter(q => q.lost > .1)) console.log('  ' + q.from.toFixed(0) + ' to ' + q.to.toFixed(0) + ' m: from ' + q.v.toFixed(1) + ' to ' + q.out.toFixed(1) + ' m/s, the brake took ' + q.lost.toFixed(2) + ' m/s');
}
