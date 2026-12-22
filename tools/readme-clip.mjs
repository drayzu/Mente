// Frames of the journey for the README, into tools/readme/<clip>/0000.jpg (git-ignored), as listed in
// tools/readme.json: from beat `b` over `d` beats in `n` frames, or along `claves`, [seconds, beat] pairs
// that set the tempo. `sub` instants across `shutter` of a frame make its motion blur; what the act writes
// on the film is kept unless `placa` is false.
//
//   npm run dev   (in another terminal)
//   node tools/readme-clip.mjs [name ...]
//   python tools/readme_media.py [cover worm ...]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { abrir } from './cromo.mjs';

const FPS = 30;
const W = 1840;
const pedidos = process.argv.slice(2);
const lista = JSON.parse(readFileSync(new URL('./readme.json', import.meta.url), 'utf8')).filter((s) => !pedidos.length || pedidos.includes(s.nombre));
if (!lista.length) throw new Error(`no hay ningún clip llamado ${pedidos.join(', ')}`);

/** The beat at frame i from [seconds, beat] keys: a monotone cubic (Fritsch–Carlson). */
function tempo(claves) {
  const t = claves.map((c) => c[0] * FPS);
  const b = claves.map((c) => c[1]);
  const m = t.length;
  const s = t.slice(0, -1).map((_, k) => (b[k + 1] - b[k]) / (t[k + 1] - t[k]));
  const v = t.map((_, k) => (k === 0 ? s[0] : k === m - 1 ? s[m - 2] : s[k - 1] * s[k] <= 0 ? 0 : (s[k - 1] + s[k]) / 2));
  for (let k = 0; k < m - 1; k++) {
    if (s[k] === 0) { v[k] = v[k + 1] = 0; continue; }
    const r = Math.hypot(v[k] / s[k], v[k + 1] / s[k]);
    if (r > 3) { v[k] *= 3 / r; v[k + 1] *= 3 / r; }
  }
  return (i) => {
    let k = 0;
    while (k < m - 2 && i > t[k + 1]) k++;
    const h = t[k + 1] - t[k];
    const u = Math.min(Math.max((i - t[k]) / h, 0), 1);
    const u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * b[k] + (u3 - 2 * u2 + u) * h * v[k] + (-2 * u3 + 3 * u2) * b[k + 1] + (u3 - u2) * h * v[k + 1];
  };
}

for (const [j, seg] of lista.entries()) {
  // The hero is squarer: the title goes over it.
  const h = seg.nombre === 'hero' ? 1150 : 1035;
  const c = await abrir({ port: (seg.nombre === 'hero' ? 9460 : 9461) + j, w: W, h });
  await c.ir(`index.html?debug&cap=${W}x${h}`);
  await c.evaluar('viaje.listo()');
  await c.evaluar('viaje.grabar()');
  const n = seg.claves ? Math.round(seg.claves.at(-1)[0] * FPS) + 1 : seg.n;
  const beat = seg.claves ? tempo(seg.claves) : (i) => seg.b + (seg.d * i) / (n - 1);
  const dir = new URL(`./readme/${seg.nombre}/`, import.meta.url);
  mkdirSync(dir, { recursive: true });
  const sub = seg.sub ?? 1;
  const sh = seg.shutter ?? 0.3;
  for (let i = 0; i < n; i++) {
    const us = Array.from({ length: sub }, (_, k) => (sub === 1 ? 0 : ((k + 0.5) / sub - 0.5) * sh));
    const url = await c.evaluar(`viaje.cuadroMedio(${JSON.stringify(us.map((x) => beat(i + x)))}, ${JSON.stringify(us.map((x) => 100000 + ((i + x) * 1000) / FPS))}, ${seg.placa !== false})`);
    if (!url) throw new Error(`sin cuadro ${i} (${seg.nombre})`);
    writeFileSync(new URL(`${String(i).padStart(4, '0')}.jpg`, dir), Buffer.from(url.split(',')[1], 'base64'));
  }
  console.log(seg.nombre, n, 'cuadros · errores', await c.cerrar());
}
process.exit(0);
