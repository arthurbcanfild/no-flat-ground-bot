// Fetches from the game's site the files the simulator needs and keeps only the physics. Usage: node src/download.mjs
// The files belong to the game's author: they go to game/, which git ignores.
import { writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { ROOT } from './sim.mjs';

const BASE = 'https://html-classic.itch.zone/html/21585251/';
const VERSION = 'assets/index-BBo9hURo.js';                      // the version this project was built on
const MARK = 'var H2=e=>document.querySelector(e)';              // from here on it is interface code, which we do not need

async function get(rel) {
  const r = await fetch(BASE + rel);
  if (!r.ok) throw new Error(rel + ': HTTP ' + r.status);
  return r.text();
}

const current = (await get('index.html')).match(/src="\.\/(assets\/index-[^"]+\.js)"/)?.[1];
if (!current) throw new Error('could not find the game program on the page');
if (current !== VERSION) console.warn('Warning: the game has a new version (' + current + '). Saved laps may no longer work.');
const source = await get(current), cut = source.indexOf(MARK);
if (cut < 0) throw new Error('the game changed inside: the cut point no longer exists');

const dir = path.join(ROOT, 'game');
await mkdir(dir, { recursive: true });
await writeFile(path.join(dir, 'physics.js'), source.slice(0, cut) + '\n;self.__sim={ky,qv,Gd,ih,qd};\n');
for (const f of ['route.json', 'corridor.json']) await writeFile(path.join(dir, f), await get('assets/' + f));
console.log('ok: physics and track saved in', dir);
