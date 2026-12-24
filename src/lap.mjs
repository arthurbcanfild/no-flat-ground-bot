// Reads and writes laps in .cmd format: [n, steering, mode, steering, mode, ...], one pair per 1/240 s step. Mode: 0 coast, 1 pedal, 2 brake.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { ROOT } from './sim.mjs';

const lapPath = name => (path.isAbsolute(name) ? name : path.join(ROOT, 'laps', name.endsWith('.cmd') ? name : name + '.cmd'));

export function readLap(name) {
  const file = lapPath(name);
  if (!existsSync(file)) { console.error('Lap ' + name + ' not found in laps/.'); process.exit(1); }
  const b = readFileSync(file);
  const a = new Float64Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
  return Array.from({ length: a[0] }, (_, i) => ({ steer: a[1 + 2 * i], mode: a[2 + 2 * i] }));
}

export function writeLap(name, steps) {
  const a = new Float64Array(1 + 2 * steps.length);
  a[0] = steps.length;
  steps.forEach((p, i) => { a[1 + 2 * i] = p.steer; a[2 + 2 * i] = p.mode; });
  writeFileSync(lapPath(name), Buffer.from(a.buffer));
}

// Rides the lap on the original physics. watch(ride, step, before) is called after every step.
export function ride(physics, track, steps, watch = () => {}) {
  const r = physics.ky(track);
  for (let i = 0; i < steps.length && r.status === 'riding'; i++) {
    const { steer, mode } = steps[i];
    const before = { s: r.p.s, v: r.p.speed, t: r.time };
    r.step({ steer, pedal: mode === 1, brake: mode === 2 });
    watch(r, i, before);
  }
  return r;
}
