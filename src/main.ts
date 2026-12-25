import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import './style.css';
import * as THREE from 'three';
import { clamp, damp, smoothstep as ss } from './engine/math';
import { crearEscenario } from './motor/escenario';
import { crearFluidez } from './motor/fluidez';
import { crearEnjambre, type Par } from './motor/enjambre';
import { crearCielo, crearLuces, type Cielo, type Luz } from './motor/luces';
import { hornear } from './motor/horno';
import { crearTelones, type Puesta } from './motor/telon';
import { CRUCES, donde, FIN, TRAMOS, vista, VIVO, type Tramo } from './guion';
import { SDF_CASA } from './formas/casa';
import { TELONES } from './telones/telones';
import { CUADROS, tLug, tPal, tRed, trazos, tTierra, uFrase, uPares } from './material';
import { dibujar, escalera, lamina, pista, titulo } from './placa';
import { mirar, nombrar, PALABRAS, tuyas } from './etiquetas';
import { crearPizarra } from './pizarra';
import { angosto, FONT, ink } from './letra';
import { ROTULOS, UI, type Lang } from './textos';
import { LAMINAS } from './laminas';
import { crearMarco, idiomaInicial } from './marco/marco';
import { sonido, escenaEn, sinEscena } from './sonido';

/**
 * Mente: we go in through your eye and come out in front of hers. One scroll, one swarm, no cuts.
 * (GUION-remake.md.)
 *
 * What is the visitor's: where they look. Every eye in the piece follows their hand, and the words they
 * look at in the galaxy of words come back at the end. Nothing of it is sent anywhere, and only one
 * word is kept in this browser, for the last piece of the series (`llevar`).
 *
 * URL: ?lang=en ?p=beat (start there) &ver=beat (freeze) &cap=1600x900 (render at that size)
 * &n=points &beat (say where we are) &debug (leaves `viaje` in the console).
 */

const params = new URLSearchParams(location.search);
const num = (k: string, d: number) => { const v = Number(params.get(k)); return params.has(k) && Number.isFinite(v) ? v : d; };
const capM = /^(\d+)x(\d+)$/.exec(params.get('cap') ?? '');
const fijo = capM ? { w: +capM[1], h: +capM[2] } : null;
if (fijo) document.body.classList.add('is-cap');
const lang: Lang = idiomaInicial();
document.documentElement.lang = lang;
const tactil = matchMedia('(pointer: coarse)').matches;
const calma = matchMedia('(prefers-reduced-motion: reduce)');

const canvas = document.querySelector<HTMLCanvasElement>('#scene')!;
const plate = document.querySelector<HTMLCanvasElement>('#placa')!;
const g = plate.getContext('2d')!;

const escenario = (() => {
  try {
    return crearEscenario(canvas, fijo, tactil ? 1.4 : 1.5);
  } catch {
    const p = document.createElement('p');
    p.className = 'sin-gl';
    p.textContent = lang === 'es' ? 'Esta obra necesita WebGL 2, y este navegador no lo tiene encendido.' : 'This piece needs WebGL 2, and this browser does not have it on.';
    document.body.append(p);
    throw new Error('no webgl2');
  }
})();
const { renderer, scene, camera } = escenario;
renderer.getContext().getExtension('EXT_color_buffer_float');

// ---------------------------------------------------------------- the swarm and what it needs

const LLENO = 1 << 20;
const cuantos = Math.round(num('n', tactil ? 360000 : LLENO));
const enjambre = crearEnjambre(cuantos);
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const fijos: Record<string, THREE.IUniform> = {
  tCasP: { value: null }, tCasN: { value: null }, tTrazo: { value: null },
  tPal: { value: tPal }, tTierra: { value: tTierra }, tLug: { value: tLug }, tRed: { value: tRed }, uFrase: { value: uFrase }, uPares: { value: uPares },
};
for (const t of TRAMOS) t.forma.uniforms = fijos;
/** pares[i]: from stretch i − 1 to stretch i. */
const pares: (Par | null)[] = TRAMOS.map((t, i) => (i ? enjambre.par(TRAMOS[i - 1].forma, t.forma, t.paso) : null));
const cielo = crearCielo();
const luces = crearLuces();
const telones = crearTelones(TELONES, {});
const pizarra = crearPizarra(lang);
scene.add(cielo.malla, telones.grupo, enjambre.grupo, pizarra.malla, luces.malla);
/** With fewer points each gives more light. */
let vivos = cuantos;
const ajustarGana = () => { enjambre.grupo.children.forEach((p) => (p as THREE.Points).geometry.setDrawRange(0, vivos)); enjambre.u.uGana.value = (LLENO / vivos) ** 0.9; };
ajustarGana();

/** Every solid baked and every program compiled at the start: the journey never waits for one. */
let compilado = false;
const listo = (async () => {
  const horno = Promise.all([
    hornear(renderer, SDF_CASA, [V(-2.4, -1.0, -1.4), V(2.4, 0.75, 1.5)], 1024).then((h) => { fijos.tCasP.value = h.pos; fijos.tCasN.value = h.nor; }),

  ]);
  for (const p of pares) if (p) p.pts.visible = true;
  pizarra.malla.visible = true; telones.encender();
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
  renderer.setRenderTarget(rt);
  const lista = renderer.compileAsync(scene, camera);
  renderer.setRenderTarget(null);
  for (const p of pares) if (p) p.pts.visible = false;
  pizarra.malla.visible = false; telones.apagar();
  await Promise.all([lista, horno]);
  rt.dispose();
  // (Asked for by name: the plate is a canvas, and a canvas does not wait for a letter it has never used.)
  await Promise.all(['40px "Instrument Serif"', 'italic 40px "Instrument Serif"', '500 16px "Geist Variable"', '500 11px "Geist Mono Variable"'].map((f) => document.fonts.load(f, 'aé¿·')));
  fijos.tTrazo.value = trazos(lang); pizarra.escribir();
  compilado = true;
})();

// ---------------------------------------------------------------- scroll and autoplay

const PX = 400;
/** Beats a second with ▷. */
const RITMO = 1;
const spacer = document.querySelector<HTMLElement>('#spacer')!;
const largo = () => (spacer.style.height = `${FIN * PX + innerHeight}px`);
largo();
addEventListener('resize', largo);
let P = clamp(num('p', 0), 0, FIN);
let meta = P;
let auto = false;
const quieta: number | null = params.has('ver') ? num('ver', 0) : null;
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
scrollTo(0, P * PX);
addEventListener('scroll', () => { if (!auto || Math.abs(scrollY / PX - meta) > 0.5) meta = clamp(scrollY / PX, 0, FIN); });
addEventListener('wheel', () => (auto = false), { passive: true });
let toque: [number, number] | null = null;
addEventListener('touchstart', (e) => (toque = [e.touches[0].clientX, e.touches[0].clientY]), { passive: true });
// Only a drag up or down takes the wheel from ▷; a tap, or a finger moved sideways, is a hand.
addEventListener('touchmove', (e) => { if (toque && Math.abs(e.touches[0].clientY - toque[1]) > 12) auto = false; }, { passive: true });
addEventListener('keydown', (e) => { if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End'].includes(e.key)) auto = false; });

let laminaAbierta = params.has('lamina');
let laminaK = laminaAbierta ? 1 : 0;
const marco = crearMarco({
  obra: 'mente',
  lang,
  acciones: {
    play: () => { if (!auto && meta >= FIN - 0.05) { scrollTo(0, 0); meta = 0; } auto = !auto; },
    lamina: () => (laminaAbierta = !laminaAbierta),
    sonido: () => sonido.toggle(),
    idioma: () => { const q = new URLSearchParams(location.search); q.set('lang', lang === 'es' ? 'en' : 'es'); q.set('p', meta.toFixed(1)); location.search = q.toString(); },
  },
});
marco.espera(listo);

// ---------------------------------------------------------------- the visitor

/** The hand: where it is (−1 … 1), when it last moved, and how much of the light's place is its own. */
const mano = { x: 0, y: 0, cuando: -1e9, k: 0 };
const toca = (e: PointerEvent) => { mano.x = (e.clientX / innerWidth) * 2 - 1; mano.y = 1 - (e.clientY / innerHeight) * 2; mano.cuando = performance.now(); };
addEventListener('pointermove', toca);
addEventListener('pointerdown', toca);
// The keys lean it too.
addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { mano.x = e.key === 'ArrowLeft' ? -0.7 : 0.7; mano.y = 0; mano.cuando = performance.now(); } });
/** Where the visitor looks: the hand, or a slow life of its own (VIVO). And the words that stay with them. */
function vivir(P: number, t: number, dt: number) {
  const con = !fijo && performance.now() - mano.cuando < 5000 ? 1 : 0;
  mano.k = damp(mano.k, con, con ? 5 : 1.2, dt);
  const sx = Math.sin(t * 0.61) * 0.62 + Math.sin(t * 0.23 + 1) * 0.25, sy = Math.sin(t * 0.47 + 0.8) * 0.55;
  const mx = sx + (mano.x - sx) * mano.k, my = sy + (mano.y - sy) * mano.k;
  if (fijo) { VIVO.mx = sx; VIVO.my = sy; } else { VIVO.mx = damp(VIVO.mx, mx, 6, dt); VIVO.my = damp(VIVO.my, my, 6, dt); }
}

// ---------------------------------------------------------------- one frame

const CRUCE = (P: number) => Math.max(...CRUCES.map((c) => Math.exp(-(((P - c) / 0.55) ** 2))));
const suave = (x: number) => x * x * (3 - 2 * x);
const mez = (a: number, b: number, k: number) => a + (b - a) * k;
const mezC = (a: Cielo, b: Cielo, k: number): Cielo => ({ arriba: a.arriba.map((x, i) => mez(x, b.arriba[i], k)) as Cielo['arriba'], abajo: a.abajo.map((x, i) => mez(x, b.abajo[i], k)) as Cielo['abajo'], nube: mez(a.nube, b.nube, k), estrellas: mez(a.estrellas, b.estrellas, k) });
const FILM: [number, number, number, number] = [0.6, 0.6, 0.14, 1.1];
const TU_C: [number, number, number] = [0.42, 1.0, 0.82];
let limpia = false;

const DENTRO = new Set(['cordillera', 'ciudad', 'laguna', 'horizonte', 'millon']);

/** One frame at journey beat `P`, ambient seconds `t`, step `dt`. */
function cuadro(P: number, t: number, dt: number) {
  const { W, H } = escenario;
  vivir(P, t, dt);
  const { i, w } = donde(P);
  const en = i > 0 && w < 1;
  const A: Tramo = en ? TRAMOS[i - 1] : TRAMOS[i], B: Tramo | null = en ? TRAMOS[i] : (TRAMOS[i + 1] ?? null);
  const bA = P - A.desde, bB = B ? P - B.desde : 0, k = en ? suave(w) : 0;
  const par = (en ? pares[i] : (pares[i + 1] ?? pares[i]))!;
  const ultimo = !en && !pares[i + 1];
  for (const p of pares) if (p) p.pts.visible = p === par;

  // ---- The camera, between the two.
  const vA = vista(A, bA), vB = B && en ? vista(B, bB) : vA;
  const asp = camera.aspect, estrecha = clamp((1.35 - asp) / 0.89, 0, 1);
  if (estrecha > 0) for (const [T, v, b] of [[A, vA, bA], [B, vB, bB]] as [Tramo | null, typeof vA, number][]) if (T?.lejos && (v !== vA || T === A)) v.pos.sub(v.mira).multiplyScalar(1 + (T.lejos(b) - 1) * estrecha).add(v.mira);
  if (estrecha > 0) for (const [T, v, b] of [[A, vA, bA], [B, vB, bB]] as [Tramo | null, typeof vA, number][]) if (T?.gira && (v !== vA || T === A)) { const [x, f] = T.gira(b); v.mira.x += x * estrecha; v.fov *= 1 + (f - 1) * estrecha; }
  camera.position.copy(vA.pos).lerp(vB.pos, k);
  const mira = vA.mira.clone().lerp(vB.mira, k);
  let fov = mez(vA.fov, vB.fov, k);
  // On a screen taller than wide the same things must still fit.
  if (asp < 1.35) fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(fov / 2)) * Math.min(1.7, (1.35 / asp) ** 0.62)));
  camera.fov = fov;
  camera.up.copy(vA.up).lerp(vB.up, k).normalize();
  camera.lookAt(mira);
  if (!fijo && !calma.matches) {
    // The hand leans the whole view a little, round what it looks at.
    const d = camera.position.distanceTo(mira) * 0.03 * mano.k;
    camera.translateX(VIVO.mx * d); camera.translateY(VIVO.my * d * 0.6);
    camera.lookAt(mira);
  }
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();

  // ---- The swarm.
  const u = enjambre.u;
  u.uT.value = t;
  u.uCam.value.copy(camera.position);
  u.uFocal.value = H / 2 / Math.tan(THREE.MathUtils.degToRad(fov / 2));
  u.uFoco.value = camera.position.distanceTo(mira);
  u.uApertura.value = mez(vA.ap, vB.ap, k);
  u.uMax.value = 0.06 * H;
  u.uPx.value = Math.max(1, H / 1000);
  // Which way the hand points (they fall silent there).
  { const v = V(VIVO.mx, VIVO.my, 0.5).unproject(camera).sub(camera.position).normalize(); u.uMano.value.set(v.x, v.y, v.z, 1); }
  const pu = par.u;
  if (ultimo) { pu.uW.value = 1; pu.uGanaB.value = A.gana ?? 1; pu.uBB.value = bA; pu.uQB.value.set(...(A.q?.(bA, t) ?? [0, 0, 0, 0]));  }
  else {
    pu.uW.value = en ? w : 0; pu.uGanaA.value = A.gana ?? 1; pu.uGanaB.value = B?.gana ?? 1;
    pu.uBA.value = bA; pu.uQA.value.set(...(A.q?.(bA, t) ?? [0, 0, 0, 0])); 
    if (B) { pu.uBB.value = Math.max(bB, 0); pu.uQB.value.set(...(B.q?.(Math.max(bB, 0), t) ?? [0, 0, 0, 0]));  }
  }

  // ---- What stands behind, the lights, you.
  telones.apagar();
  // (A place you are inside of, a range or a city, is seen from its own road: between two scenes the camera would go through its walls.)
  const cam = camera.position.clone();
  const fondo = (x: Tramo, b: number, f: number, o: number, v: typeof vA) => { if (en && DENTRO.has(x.id)) camera.position.copy(v.pos); for (const [j, [n, p]] of (x.telones?.(b, t) ?? []).entries()) telones.poner(n, { ...p, alfa: p.alfa * f } as Puesta, [0, 0, 0], b, camera, H, t, o + j * 0.1); camera.position.copy(cam); };
  // (The same backdrop on both sides is one: it does not fade into itself.)
  const nA = A.telones?.(bA, t) ?? [], nB = en && B ? (B.telones?.(Math.max(bB, 0), t) ?? []) : [], misma = nA.length === 1 && nB.length === 1 && nA[0][0] === nB[0][0];
  if (misma) { const p = nA[0][1], q = nB[0][1], z = p.z ?? [0, 0, 0, 0], y = q.z ?? [0, 0, 0, 0]; telones.poner(nA[0][0], { ...q, alfa: 1, q: p.q.map((v, j) => mez(v, q.q[j], k)) as Puesta['q'], z: z.map((v, j) => mez(v, y[j], k)) as Puesta['q'] }, [0, 0, 0], bB, camera, H, t); }
  else { fondo(A, bA, en ? 1 - ss(0.2, 0.8, w) : 1, -6, vA); if (en && B) fondo(B, Math.max(bB, 0), 1, -5, vB); }
  const ll: Luz[] = [];
  const poner = (x: Tramo, b: number, f: number) => { for (const l of x.luces?.(b, t) ?? []) { if (l.ojo) ll.push({ ...l, p: V(...l.p).applyMatrix4(camera.matrixWorld).toArray() as Luz['p'] }); else if (f > 0.001) ll.push({ ...l, c: [l.c[0] * f, l.c[1] * f, l.c[2] * f] }); } };
  poner(A, bA, 1 - k); if (en && B) poner(B, Math.max(bB, 0), k);
  const alt = Math.tan(THREE.MathUtils.degToRad(fov / 2));
  const tA = A.tu?.(bA, t), tB = en && B ? B.tu?.(bB, t) : tA;
  if (tA || tB) {
    const a = tA ?? null, b = tB ?? null, p = a && b ? a.map((x, j) => mez(x, b[j], k)) : a ? [a[0], a[1], a[2], a[3] * (1 - k)] : [b![0], b![1], b![2], b![3] * k];
    const d = V(p[0], p[1], p[2]).distanceTo(camera.position);
    if (p[3] > 0.01) ll.push({ p: [p[0], p[1], p[2]], r: 0.0050 * d * alt * 2.0, c: [TU_C[0] * 1.7 * p[3], TU_C[1] * 1.7 * p[3], TU_C[2] * 1.7 * p[3]] });
  }
  // What is written in the place itself.
  if (P > 361 && P < 388.5) pizarra.leido(P - 360); else if (P > 840 && P < 858.5) pizarra.cortesias(P - 839.8, t); else pizarra.nada();
  luces.poner(ll, asp, H);
  cielo.poner(en && B ? mezC(A.cielo, B.cielo, k) : A.cielo, camera, H, t);
  const fA = A.film ?? FILM, fB = en && B ? (B.film ?? FILM) : fA;
  escenario.bloom.strength = mez(fA[0], fB[0], k); escenario.bloom.radius = mez(fA[1], fB[1], k); escenario.bloom.threshold = mez(fA[2], fB[2], k); renderer.toneMappingExposure = mez(fA[3], fB[3], k) * (1 + 0.5 * CRUCE(P));
  escenario.acabado.uniforms.uCalor.value = 0;
  if (!fijo && compilado) fluidez.antes();
  escenario.render(t);
  if (!fijo) fluidez.despues();

  // ---- The words, on their own sheet: as sharp as the page, whatever the film is.
  { const W = escenario.papelW, H = escenario.papelH;
  const uu = Math.min(H / 860, W / 400);
  if (plate.width !== W || plate.height !== H) { plate.width = W; plate.height = H; limpia = true; }
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (!limpia) g.clearRect(0, 0, W, H);
  limpia = false;
  mirar(P, camera, dt, !!fijo);
  nombrar(g, uu, W, H, P, lang, camera, t);
  titulo(g, Math.min(uu, W / 480), W, H, P, lang);
  escalera(g, uu, W, H, P, lang, ss(63, 66, P) * (1 - ss(873, 879, P)));
  if (!fijo) { pista(g, uu, W, H, (tactil && mano.k < 0.1 ? 0 : 1) * ss(9.6, 10.8, P) * (1 - ss(14, 15.4, P)), UI[lang].toca); pista(g, uu, W, H, ss(296, 298, P) * (1 - ss(308, 310, P)), UI[lang].palabras, angosto(W, uu) ? 30 : 46); }
  dibujar(g, uu, W, H, P, lang, { t, calma: calma.matches, lamina: laminaK });
  laminaK = damp(laminaK, laminaAbierta ? 1 : 0, 9, dt);
  lamina(g, uu, W, H, LAMINAS.filter(([d]) => P >= d).at(-1)![1][lang], laminaK, lang);
  if (params.has('beat')) { g.font = FONT.mono(12 * uu); g.fillStyle = ink(0.7); g.fillText(`beat ${P.toFixed(1)}`, 44 * uu, 96 * uu); }
  }
}

// ---------------------------------------------------------------- keeping up

/** If the machine cannot keep up, first the film gets less sharp, then the swarm smaller. */
const fluidez = crearFluidez(escenario, (parte) => { vivos = Math.round(cuantos * parte); ajustarGana(); });

/** What this piece leaves in the light you carry through the series: the last word you looked at. */
let llevada = false;
function llevar() {
  if (llevada || fijo || !tuyas.length) return;
  llevada = true;
  try { localStorage.setItem('horizontes:luz', JSON.stringify({ ...JSON.parse(localStorage.getItem('horizontes:luz') ?? '{}'), mente: PALABRAS[tuyas.at(-1)!]?.[lang] })); } catch {}
}

let antes = performance.now();
let grabando = false;
function bucle(now: number) {
  if (grabando) return;
  const dt = clamp((now - antes) / 1000, 0, 0.1);
  antes = now;
  // (Nothing is drawn before its programs are ready: a single picture asked for too soon stops the page until all of them are.)
  if (!compilado) { P = quieta ?? meta; requestAnimationFrame(bucle); return; }
  if (auto && compilado) {
    meta = Math.min(FIN, meta + dt * RITMO);
    scrollTo(0, meta * PX);
    if (meta >= FIN) auto = false;
  }
  const Pa = P;
  P = quieta ?? damp(P, meta, 4.2, dt);
  if (Math.abs(P - meta) < 0.0005) P = quieta ?? meta;
  if (sonido.on) sonido.update({ escena: escenaEn(P), ritmo: dt > 0 ? (P - Pa) / dt : 0, salto: Math.abs(P - Pa) > 2, tiempo: now / 1000 });
  cuadro(P, now / 1000, dt);
  if (!fijo) fluidez.sigue(dt);
  if (P > 1012) llevar();
  marco.update({ p: P / FIN, playing: auto, cromo: ss(28, 31, P), inicio: compilado ? 1 - ss(0.1, 0.9, P) : 0, fin: ss(1029.7, 1031.2, P) });
  requestAnimationFrame(bucle);
}
requestAnimationFrame(bucle);

// ---------------------------------------------------------------- captures and tests (?debug)

async function guardar(ruta: string, c: HTMLCanvasElement, q = 0.88) {
  const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), 'image/jpeg', q));
  await fetch(`/__guardar?f=${encodeURIComponent(ruta)}`, { method: 'POST', body: blob });
}
/** A still at beat b. */
function foto(b: number, t = 40 + b, marcas = true) {
  cuadro(b, t, 1 / 60);
  const o = document.createElement('canvas');
  o.width = escenario.W; o.height = escenario.H;
  const x = o.getContext('2d')!;
  x.drawImage(canvas, 0, 0);
  if (marcas) x.drawImage(plate, 0, 0);
  return o;
}
const espera = () => new Promise((r) => setTimeout(r, 0));
let lienzo: HTMLCanvasElement | undefined;
const api = {
  cuadros: CUADROS,
  listo: async () => { await listo; },
  get total() { return FIN; },
  get P() { return P; },
  get estado() { return { dpr: escenario.dpr, vivos, ...fluidez.estado, auto, tuyas: tuyas.map((i) => PALABRAS[i].es) }; },
  pxDe: (b: number) => b * PX,
  tramos: () => TRAMOS.map((t) => [t.id, t.desde]),
  grabar() { grabando = true; },
  sinEscena,
  /** Tests: how much each frame differs from the one before, with time running, and how fast the view turns, in degrees a second (needs ?cap). A cut is one that differs far more than its neighbours. */
  cortes(b0: number, b1: number, paso: number) {
    const c = (lienzo ??= document.createElement('canvas')); c.width = 240; c.height = 135; const x = c.getContext('2d', { willReadFrequently: true })!, sale: [number, number, number][] = [], q0 = new THREE.Quaternion(); let antes: Uint8ClampedArray | null = null;
    for (let b = b0; b <= b1; b += paso) { cuadro(b, b, paso); x.drawImage(canvas, 0, 0, 240, 135); const d = x.getImageData(0, 0, 240, 135).data; if (antes) { let q = 0, s = 0; for (let i = 0; i < d.length; i += 4) { q += Math.abs(d[i] - antes[i]) + Math.abs(d[i + 1] - antes[i + 1]) + Math.abs(d[i + 2] - antes[i + 2]); s += Math.max(d[i], antes[i]) * 3; } sale.push([b, q / (s + 40000), THREE.MathUtils.radToDeg(camera.quaternion.angleTo(q0)) / paso]); } antes = d; q0.copy(camera.quaternion); }
    return sale;
  },
  /** Tests: one frame (needs ?cap): the camera, the brightest pixel, the share of lit pixels, a 32×18 signature. */
  sonda(b: number, t = 50) {
    cuadro(b, t, 1 / 60);
    const c = (lienzo ??= document.createElement('canvas'));
    c.width = 320; c.height = 180;
    const x = c.getContext('2d', { willReadFrequently: true })!;
    x.drawImage(canvas, 0, 0, 320, 180);
    const d = x.getImageData(0, 0, 320, 180).data;
    const firma = new Array<number>(32 * 18).fill(0);
    let max = 0, con = 0, quema = 0;
    for (let j = 0; j < 180; j++) for (let n = 0; n < 320; n++) {
      const o = (j * 320 + n) * 4, v = d[o] + d[o + 1] + d[o + 2];
      if (v > max) max = v; if (v > 45) con++; if (v > 690) quema++;
      firma[Math.floor(j / 10) * 32 + Math.floor(n / 10)] += v;
    }
    return { pos: camera.position.toArray(), fov: camera.fov, max, luz: con / 57600, quema: quema / 57600, firma: firma.map((v) => Math.round(v / 100)) };
  },
  /** Tests: the mean cost of a frame at beat b (ms, waiting for the card). */
  ritmo(b: number, n = 20) {
    const gl = renderer.getContext(), px = new Uint8Array(4);
    const fin = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    cuadro(b, 50, 1 / 60); fin();
    const t0 = performance.now();
    for (let j = 0; j < n; j++) cuadro(b, 50 + j / 60, 1 / 60);
    fin();
    return (performance.now() - t0) / n;
  },
  /** The same with a film less sharp, and with fewer points. */
  costo(b: number, n = 4, nitidez = 1, parte = 1) {
    const antes = [escenario.nitidez, vivos]; escenario.nitidez = nitidez; vivos = Math.round(cuantos * parte); ajustarGana();
    const ms = api.ritmo(b, n); [escenario.nitidez, vivos] = antes; ajustarGana(); return ms;
  },
  foto,
  momentos: () => ROTULOS.map(([d, , n]) => [d, n[0]]),
  async sonar(desde = 0, hasta = FIN, nombre = 'viaje') {
    const fps = 15, cuadros = [];
    for (let b = desde, k = 0; b < hasta; b += RITMO / fps, k++) cuadros.push({ escena: escenaEn(b), ritmo: RITMO, salto: false, tiempo: k / fps });
    const datos = await sonido.renderizar(cuadros, fps);
    await fetch(`/__guardar?f=capturas/sonido/${nombre}.wav`, { method: 'POST', body: datos });
    return { segundos: cuadros.length / fps };
  },
  /** Finds the gain of the stretch on at beats `bs` that leaves `meta` of the frame at its brightest. */
  calibra(bs: number[], meta = 0.004) {
    const i = donde(bs[0]).i, t = TRAMOS[i];
    let a = Math.log(0.01), b = Math.log(6);
    // (Only what the swarm adds to what already burns behind it.)
    t.gana = 0; const base = bs.map((x) => api.sonda(x).quema);
    for (let n = 0; n < 9; n++) { const m = (a + b) / 2; t.gana = Math.exp(m); let q = 0; for (const [j, x] of bs.entries()) q = Math.max(q, api.sonda(x).quema - base[j]); if (q > meta) b = m; else a = m; }
    const x = Math.exp((a + b) / 2); t.gana = x; return [t.id, +x.toFixed(4)];
  },
  /** The same for a backdrop, with the swarm out. */
  calibraTelon(n: string, bs: number[], meta = 0.004) {
    const antes = TRAMOS.map((x) => x.gana); for (const x of TRAMOS) x.gana = 0;
    let a = Math.log(0.003), b = Math.log(4);
    for (let j = 0; j < 9; j++) { const m = (a + b) / 2; telones.ganar(n, Math.exp(m)); let q = 0; for (const x of bs) q = Math.max(q, api.sonda(x).quema); if (q > meta) b = m; else a = m; }
    const x = Math.exp((a + b) / 2); telones.ganar(n, x); TRAMOS.forEach((y, i) => (y.gana = antes[i])); return [n, +x.toFixed(4)];
  },
  async hoja(ruta: string, beats: number[], cols = 4, tw = 480, marcas = true) {
    grabando = true;
    await listo;
    const th = Math.round((tw * escenario.H) / escenario.W), out = document.createElement('canvas');
    out.width = cols * tw; out.height = Math.ceil(beats.length / cols) * th;
    const o = out.getContext('2d')!;
    o.imageSmoothingQuality = 'high';
    for (const [n, b] of beats.entries()) {
      const x = (n % cols) * tw, y = Math.floor(n / cols) * th;
      o.drawImage(foto(b, 40 + b, marcas), x, y, tw, th);
      o.font = `500 ${Math.round(tw / 32)}px "Geist Mono Variable"`; o.fillStyle = '#ffd180'; o.fillText(b.toFixed(1), x + 8, y + tw / 26);
      await espera();
    }
    await guardar(ruta, out);
    return [out.width, out.height];
  },
};
if (params.has('debug')) Object.assign(window, { viaje: api });
