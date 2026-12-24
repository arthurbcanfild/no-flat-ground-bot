// The judge: rides a lap on the game's original physics, twice, and reports the time. Usage: node src/check.mjs <lap> [lap ...]
import { loadPhysics, loadTrack } from './sim.mjs';
import { readLap, ride } from './lap.mjs';

const physics = loadPhysics(), { track, people } = loadTrack();
if (!people) console.log('(no list of people: contact with them is not checked)');
for (const name of process.argv.slice(2)) {
  const steps = readLap(name), a = ride(physics, track, steps), b = ride(physics, track, steps);
  if (a.time !== b.time || a.p.s !== b.p.s) { console.log(name + ': REJECTED, two runs gave different results'); continue; }
  if (a.status !== 'finished') { console.log(name + ': does not finish, stops at ' + a.p.s.toFixed(1) + ' m (' + (a.reason || 'out of commands') + ')'); continue; }
  console.log(name + ': ' + a.time.toFixed(6) + ' s, shown on the leaderboard as ' + (Math.round(a.time * 100) / 100).toFixed(2));
}
