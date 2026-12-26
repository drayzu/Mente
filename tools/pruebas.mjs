// The journey's tests, without a window: headless Chrome (with the GPU) against the dev server.
//   node tools/pruebas.mjs barrido:1/3     (1: console, black, burnt and still; one part of three)
//   node tools/pruebas.mjs cortes:1/12    (6: no frame differs from the one before far more than its neighbours do)
//   node tools/pruebas.mjs saltos:1/3      (2: a jump draws the same frame as getting there)
//   node tools/pruebas.mjs scroll          (3: the scroll and ?p)
//   node tools/pruebas.mjs mano            (5: the hand: the words you go past are yours, and the last one goes with you)
//   node tools/pruebas.mjs ritmo           (4: alone, or the times mean nothing)
// The parts of 1 and 2 can run at once. Exit code 1 if any fails.
import { abrir } from './cromo.mjs';
import { setTimeout as sleep } from 'node:timers/promises';

const [parte, trozo] = (process.argv[2] ?? 'todo').split(':');
const [n, de] = (trozo ?? '1/1').split('/').map(Number);
const hace = (x) => parte === 'todo' || parte === x;
const fallos = [];
const falla = (s) => { fallos.push(s); console.log('  FALLA ·', s); };
const dif = (a, b, piso = 50) => { let d = 0, s = 0; for (let i = 0; i < a.length; i++) { d += Math.abs(a[i] - b[i]); s += Math.max(a[i], b[i]); } return d / (s + piso); };
const c = await abrir({ port: 10700 + { todo: 0, barrido: 10 + n, saltos: 20 + n + 20, cortes: 60 + n, scroll: 30, ritmo: 31, mano: 32 }[parte] });
await c.ir('index.html?debug&cap=1600x900', 200);
await c.evaluar('viaje.listo()');
await c.evaluar('viaje.grabar()');
const total = await c.evaluar('viaje.total');
const tramos = await c.evaluar('viaje.tramos()');

if (hace('barrido')) {
  const a = (total / de) * (n - 1), b = (total / de) * n, PASO = 0.25;
  const S = await c.evaluar(`(() => { const o = []; for (let b = ${a}; b <= ${b}; b += ${PASO}) o.push([b, viaje.sonda(b)]); return o; })()`);
  // The first beats and the last two lights: hardly anything, on purpose. The walls break into light, and the horizon is all light.
  const nada = (b) => b < 7 || b > 1003, nace = (b) => [282.5, 432.5, 702.5].some((x) => Math.abs(b - x) < 1.6) || (b > 712 && b < 722);
  const negros = S.filter(([b, s]) => !nada(b) && s.max < 260).map(([b]) => b);
  const quema = S.filter(([b, s]) => s.quema > (nace(b) ? 0.6 : 0.08)).map(([b, s]) => `${b.toFixed(1)} (${(s.quema * 100).toFixed(0)} %)`);
  if (S.some(([, s]) => s.pos.some((v) => !Number.isFinite(v)))) falla('la cámara tiene un valor que no es un número');
  const quietos = []; let desde = 0;
  for (let i = 1; i <= S.length; i++) { if (i < S.length && dif(S[i][1].firma, S[i - 1][1].firma) < 0.004) continue; if ((i - 1 - desde) * PASO >= 1.5) if (!nada(S[desde][0] + 1)) quietos.push(`${S[desde][0].toFixed(1)}–${S[i - 1][0].toFixed(1)}`); desde = i; }
  // (Out of the black a light may come up at its own pace: hence the floor.)
  // Nothing changes at once: the light of the whole frame moves by little from one step to the next.
  const saltos = S.slice(1).map(([b, s], i) => [b, dif(s.firma, S[i][1].firma, 3000)]).filter(([b, d]) => !nada(b) && d > 0.72).map(([b, d]) => `${b.toFixed(2)} (${(d * 100).toFixed(0)} %)`);
  console.log(`1 · beats ${a.toFixed(0)}–${b.toFixed(0)}: ${S.length} cuadros, ${c.errores} errores · negros: ${negros.join(', ') || 'no'} · quemados: ${quema.join(', ') || 'no'} · quietos: ${quietos.join(', ') || 'no'} · cambios bruscos: ${saltos.join(', ') || 'no'}`);
  if (negros.length) falla('la luz se corta'); if (quema.length) falla('cuadros quemados'); if (quietos.length) falla('tramos quietos'); if (saltos.length) falla('cambios bruscos');
  const sn = await c.evaluar('viaje.sinEscena()'); if (sn.length) falla(`momentos sin su sonido: ${sn}`);
}

if (hace('cortes')) {
  const a = (total / de) * (n - 1), b = (total / de) * n, PASO = 1 / 15, D = [];
  for (let x = a; x < b; x += 10) D.push(...await c.evaluar(`viaje.cortes(${Math.max(0, x - PASO)}, ${Math.min(b, x + 10)}, ${PASO})`));
  const malos = []; for (let i = 0; i < D.length; i++) { const v = D.slice(Math.max(0, i - 5), i + 6).map((x) => x[1]).sort((p, q) => p - q), m = v[Math.floor(v.length / 2)]; if (D[i][1] > 0.05 && D[i][1] > 1.8 * m + 0.02) malos.push(`${D[i][0].toFixed(2)} (${(D[i][1] * 100).toFixed(0)} %, cerca ${(m * 100).toFixed(0)} %)`); }
  console.log(`6 · beats ${a.toFixed(0)}–${b.toFixed(0)}: ${D.length} cuadros · cortes: ${malos.join(', ') || 'no'}`); if (malos.length) falla('hay cortes');
  // The view never spins: 75 degrees a second is already a lot.
  const giros = D.filter((x) => x[2] > 75).map((x) => `${x[0].toFixed(1)} (${x[2].toFixed(0)}°/s)`); if (giros.length) falla(`la cámara gira de golpe: ${giros.slice(0, 12).join(', ')}`);
}

if (hace('saltos')) {
  const bs = tramos.slice(1).flatMap(([, d]) => [d + 1.6, d + 7]).filter((_, i) => i % de === n - 1);
  const antes = await c.evaluar(`${JSON.stringify(bs)}.map((b) => viaje.sonda(b).firma)`);
  let peor = 0;
  for (const [i, b] of bs.entries()) { await c.ir(`index.html?debug&cap=1600x900&p=${b}`, 200); await c.evaluar('viaje.listo()'); const d = dif(antes[i], await c.evaluar(`viaje.sonda(${b}).firma`)); peor = Math.max(peor, d); if (d > 0.02) falla(`saltar a ${b} no da el mismo cuadro (${(d * 100).toFixed(1)} %)`); }
  console.log(`2 · saltar = llegar: ${bs.length} saltos, diferencia máxima ${(peor * 100).toFixed(2)} %`);
}

if (hace('ritmo')) {
  const ms = await c.evaluar(`(() => { const o = []; for (let b = 0.5; b <= viaje.total; b += 2) o.push([b, viaje.ritmo(b, 8)]); return o; })()`);
  const t = ms.reduce((a, x) => (x[1] > a[1] ? x : a));
  console.log(`4 · ritmo: el cuadro más caro ${t[1].toFixed(1)} ms (beat ${t[0]}); media ${(ms.reduce((a, x) => a + x[1], 0) / ms.length).toFixed(1)} ms`);
  // What the page does when a frame costs too much: a film less sharp, and fewer points (src/motor/fluidez.ts). It fails if not even so.
  const caros = ms.filter(([, m]) => m > 16.6); if (caros.length) {
    const alivio = await c.evaluar(`(async () => { const o = []; for (const b of ${JSON.stringify(caros.map(([b]) => b))}) {  o.push([b, viaje.costo(b, 8, 0.75, 0.43)]); } return o; })()`), l = alivio.filter(([, m]) => m > 16.6);
    console.log(`    a calidad completa pasan de 16,6 ms: ${caros.map(([b, m]) => `${b} (${m.toFixed(0)})`).join(', ')}`);
    if (l.length) falla(`ni aligerado llega a 60 por segundo en: ${l.map(([b, m]) => `${b} (${m.toFixed(0)})`).join(', ')}`);
  }
}

if (hace('scroll')) {
  await c.ir('index.html?debug', 200); await c.evaluar('viaje.listo()');
  for (const b of [120, 830, 40]) { await c.evaluar(`scrollTo(0, viaje.pxDe(${b}))`); let P; for (let i = 0; i < 40; i++) { await sleep(300); P = await c.evaluar('viaje.P'); if (Math.abs(P - b) <= 0.05) break; } if (Math.abs(P - b) > 0.05) falla(`el scroll a ${b} dejó el viaje en ${P.toFixed(2)}`); }
  await c.ir('index.html?debug&p=210', 200); await c.evaluar('viaje.listo()');
  let P = await c.evaluar('viaje.P'); if (Math.abs(P - 210) > 0.05) falla(`?p=210 dejó el viaje en ${P}`);
  await c.ir('index.html?debug&p=basura', 200); await c.evaluar('viaje.listo()');
  P = await c.evaluar('viaje.P'); if (P !== 0) falla(`?p=basura dejó el viaje en ${P}`);
  console.log('3 · scroll y ?p');
}

if (hace('mano')) {
  const mover = (x, y) => c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  const quedarse = async (ms, x, y) => { for (let t = 0; t < ms; t += 200) { await mover(x + (t / 200) % 2, y); await sleep(200); } };
  // Going into the galaxy of words with the hand on one side or the other: the words you look at are yours, and they are not the same.
  const mirar = async (x, y) => {
    await c.ir('index.html?debug&p=296', 200); await c.evaluar('viaje.listo()'); await quedarse(800, x, y);
    for (let b = 296; b < 320; b += 0.5) { await c.evaluar(`scrollTo(0, viaje.pxDe(${b}))`); await mover(x + (b * 10) % 3, y); await sleep(180); }
    await quedarse(600, x, y); return (await c.evaluar('viaje.estado')).tuyas;
  };
  const A = await mirar(420, 300), B = await mirar(1150, 560); console.log('    ', A.join(', '), '/', B.join(', '));
  if (!A.length || new Set(A).size !== A.length || A.length > 7) falla(`a la izquierda quedaron ${A}`); if (!B.length || new Set(B).size !== B.length || B.length > 7) falla(`a la derecha quedaron ${B}`);
  if (A.length && A.every((x) => B.includes(x))) falla(`la mano no elige: ${A} / ${B}`);
  // The end leaves the last one in this browser.
  await c.evaluar('localStorage.removeItem("horizontes:luz")'); await c.evaluar('scrollTo(0, viaje.pxDe(1016))'); await sleep(6000); const l = JSON.parse(await c.evaluar("localStorage.getItem('horizontes:luz')") ?? '{}'), siete = (await c.evaluar('viaje.estado')).tuyas;
  if (siete.length !== 7) falla(`al final son ${siete.length} palabras`); if (l.mente !== siete.at(-1)) falla(`lo que se lleva la luz: ${JSON.stringify(l)} (${siete})`);
  console.log('5 · la mano: tus palabras y la que te llevas');
}

const errores = await c.cerrar();
if (errores) falla(`${errores} errores en la consola`);
console.log(fallos.length ? `${fallos.length} FALLAS` : 'Todo bien.');
process.exit(fallos.length ? 1 : 0);
