// Loads the game's physics (game/physics.js, fetched by src/download.mjs) in an isolated context and returns the track and the ride.
import vm from 'node:vm';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (...p) => {
  const f = path.join(ROOT, ...p);
  if (!existsSync(f)) { console.error('Missing ' + p.join('/') + '. Run first: node src/download.mjs'); process.exit(1); }
  return readFileSync(f, 'utf8');
};

// The game code expects a browser. Here it gets fake objects that accept anything
// and do nothing: no network, no disk, no access to Node.
const STUB = `
const __mk=()=>new Proxy(function(){}, {get:(t,k)=>k===Symbol.toPrimitive?()=>'' : k===Symbol.iterator?function*(){} : k==='then'?undefined : k==='length'?0 : __mk(), apply:()=>__mk(), construct:()=>__mk(), set:()=>true, has:()=>true});
var self=globalThis, window=globalThis; var document=__mk(), navigator=__mk(), location=__mk();
var localStorage={getItem:()=>null,setItem(){}}, sessionStorage=localStorage;
var fetch=()=>Promise.reject(Error('network is blocked here')), XMLHttpRequest=undefined, WebSocket=undefined;
var matchMedia=()=>({matches:false,addEventListener(){}}), innerWidth=1280, innerHeight=720, devicePixelRatio=1;
var HTMLElement=class{}, Image=class{}, AudioWorkletNode=class{};
var performance={now:()=>0,timeOrigin:0}, requestAnimationFrame=()=>0, cancelAnimationFrame=()=>{};
var crypto=__mk(), AudioContext=class{}, Worker=class{}, OffscreenCanvas=class{}, ResizeObserver=class{observe(){}}, MutationObserver=class{observe(){}}, IntersectionObserver=class{observe(){}}, CustomEvent=class{}, Event=class{}, Blob=class{}, screen=__mk(), history=__mk(), visualViewport=__mk();
var addEventListener=()=>{},removeEventListener=()=>{}, setTimeout=()=>0, clearTimeout=()=>{}, setInterval=()=>0, clearInterval=()=>{};
`;

let cache = null;
export function loadPhysics() {
  if (cache) return cache;
  const ctx = vm.createContext({ console, URL, URLSearchParams, TextDecoder, TextEncoder });
  vm.runInContext(STUB, ctx, { filename: 'stub.js' });
  // import.meta only exists in modules; here the code runs as a plain script.
  // Everything goes inside a function that takes the basic objects as parameters: in an isolated context
  // every global lookup is slow, and the physics uses Math and arrays thousands of times per lap.
  const LOCALS = ['Math', 'Number', 'Array', 'Object', 'String', 'Boolean', 'Symbol', 'JSON', 'Error', 'Promise', 'Map', 'Set', 'WeakMap',
    'Float32Array', 'Float64Array', 'Uint8Array', 'Uint8ClampedArray', 'Uint16Array', 'Uint32Array', 'Int8Array', 'Int16Array', 'Int32Array',
    'isFinite', 'isNaN', 'parseFloat', 'parseInt', 'Infinity', 'NaN', 'undefined', 'self', 'window', 'document', 'navigator', 'performance'].join(',');
  const source = `(function(${LOCALS}){${read('game', 'physics.js').replaceAll('import.meta.url', '"http://localhost/"')}\n})(${LOCALS});`;
  try { vm.runInContext(source, ctx, { filename: 'physics.js' }); }
  catch (e) { throw new Error('could not load the physics: ' + String(e.message).slice(0, 300)); }
  return (cache = ctx.__sim); // { ky: creates a ride, qv: creates the track, Gd, ih, qd }
}

// People standing by the track can also bring the bike down. The game builds that list at run time, so it is not part of the download:
// without game/people.json the simulation skips that check.
export function loadTrack() {
  const { qv } = loadPhysics();
  const file = path.join(ROOT, 'game', 'people.json');
  const people = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : [];
  return { track: qv(JSON.parse(read('game', 'route.json')), JSON.parse(read('game', 'corridor.json')), people), people: people.length };
}
