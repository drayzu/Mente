import * as THREE from 'three';
import { clamp, smoothstep as ss } from './engine/math';
import type { Forma, Paso } from './motor/enjambre';
import type { Cielo, Luz } from './motor/luces';
import type { Puesta } from './motor/telon';
import * as F from './formas/formas';
import * as G from './formas/formas2';
import { uFrase } from './material';
import { h1, h3 } from './azar';

/**
 * The journey: which form the swarm is at each beat, what stands behind it, and from where it is
 * seen. A stretch begins when the swarm starts to leave the form before it; its own beats (`b`)
 * count from there. Everything is a function of the beat, but where the visitor looks (VIVO).
 */

export type V3 = [number, number, number];
/** beat, camera, what it looks at, lens (degrees), how open the lens is (blur out of focus). */
type Clave = [b: number, cam: V3, mira: V3, fov: number, ap: number];
export interface Vista { pos: THREE.Vector3; mira: THREE.Vector3; fov: number; ap: number; up: THREE.Vector3 }

export interface Tramo {
  id: string;
  forma: Forma;
  desde: number;
  paso: Paso;
  via: Clave[];
  /** Where the camera is and looks, when keys are not enough: [camera, look]. */
  /** On a narrow screen: how far to the right it looks, and how many times wider, without moving from its place. */
  gira?: (b: number) => [number, number];
  sigue?: (b: number) => { pos: THREE.Vector3; mira: THREE.Vector3; k: number };
  q?: (b: number, t: number) => [number, number, number, number];
  gana?: number;
  /** On a phone held upright: how many times farther the camera stands, so that what is wide still fits. */
  lejos?: (b: number) => number;
  cielo: Cielo;
  /** What stands behind: its name and how it is at beat b. Drawn in this order. */
  telones?: (b: number, t: number) => [nombre: string, p: Puesta][];
  luces?: (b: number, t: number) => Luz[];
  /** You: where and how strong; hidden if absent. */
  tu?: (b: number, t: number) => [number, number, number, number];
  /** Bloom: strength, radius, threshold; exposure. */
  film?: [number, number, number, number];
}


export const FIN = 1032;
/** Where the visitor looks (−1 … 1): the hand, or its own slow life. (main.ts moves it.) */
export const VIVO = { mx: 0, my: 0, anio: 60 };

const r = (a: number, b: number, x: number) => clamp((x - a) / (b - a), 0, 1);
const entre = (a: number, b: number, c: number, d: number, x: number) => ss(a, b, x) * (1 - ss(c, d, x));
const pulso = (t: number, k = 1.35) => 0.92 + 0.16 * Math.sin(t * k);
const mez = (a: number, b: number, k: number) => a + (b - a) * k;
const curva = (x: number, ...p: [number, number][]) => { if (x <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (x < p[i][0]) return mez(p[i - 1][1], p[i][1], ss(p[i - 1][0], p[i][0], x)); return p[p.length - 1][1]; };

const NEGRO: Cielo = { arriba: [0.0008, 0.0012, 0.0020], abajo: [0.0008, 0.0010, 0.0016], nube: 0.3, estrellas: 0 };
const NADA: Cielo = { arriba: [0, 0, 0], abajo: [0, 0, 0], nube: 0, estrellas: 0 };
const CARNE: Cielo = { arriba: [0.0060, 0.0016, 0.0044], abajo: [0.0040, 0.0010, 0.0016], nube: 1, estrellas: 0 };
const FRIO: Cielo = { arriba: [0.0014, 0.0026, 0.0072], abajo: [0.0010, 0.0016, 0.0044], nube: 0.8, estrellas: 0 };
const ORO: Cielo = { arriba: [0.0034, 0.0022, 0.0030], abajo: [0.0030, 0.0016, 0.0012], nube: 1, estrellas: 0 };
const HONDO: Cielo = { arriba: [0.0022, 0.0018, 0.0062], abajo: [0.0030, 0.0014, 0.0040], nube: 1, estrellas: 0 };
const O: V3 = [0, 0, 0];

// ---------------------------------------------------------------- places worked out once

/** How many words of the sentence are written at beat P. */
export const hiloEn = (P: number) => clamp((P - 321.5) / 2.7, 0, uFrase.length - 1);
/** Where the view is along the sentence: it stays a moment at each word, and goes with the thread to the next. */
const suaveFrase = (k: number) => { const n = Math.min(Math.floor(k), uFrase.length - 2); return uFrase[n].clone().lerp(uFrase[n + 1], n < uFrase.length - 2 ? ss(0.12, 1.02, k - n) : 0); };
/** The last twig of your branch (the same sums as the form `arbol`). */
export const PUNTA = (() => {
  const x = new THREE.Vector3(0, -3.1, 0), d = new THREE.Vector3(0.04, 1, 0); let L = 1.15, cod = 1;
  for (let i = 0; i <= 9; i++) { if (i > 0) { cod *= 2; const v = h3(cod * 97 + 3).map((q) => q * 2 - 1), la = new THREE.Vector3(v[0], 0, v[2]).normalize(); d.addScaledVector(la, -0.75 * (0.5 + 0.12 * i) * (0.6 + 0.7 * h1(cod * 31))); d.y += 0.16; d.normalize(); L *= 0.86; } x.addScaledVector(d, L); }
  return x;
})();
const FUERA: V3 = [PUNTA.x + 0.55 * Math.sign(PUNTA.x || 1), PUNTA.y + 0.62, PUNTA.z + 0.35];
/** How far the rain has fallen by beat b of its stretch; how fast it still is. */
const PARA: [number, number] = [12.2, 16.0];
const veloz = (b: number) => (1 - r(PARA[0], PARA[1], b)) ** 2;
const caida = (b: number) => { const d = PARA[1] - PARA[0], u = r(PARA[0], PARA[1], b); return 13 * (Math.min(b, PARA[0]) + (d / 3) * (1 - (1 - u) ** 3)); };
/** The boat. */
const bote = (b: number) => 0.55 * b + 2.0;
const BLANCOS = [0.4, 2.5, 4.6];

const MURO = (id: string, cual: number, desde: number, cruza: number): Tramo => ({
  id, lejos: (b) => mez(2.2, 1, ss(cruza - 3.4, cruza, b)), gana: 0.09, forma: F.muro, desde, paso: { dura: 4.4, reparto: 1.1, barre: 0.5, grano: 0.5, brasa: 0.1, polvo: 1.6 },
  via: [[0, [-0.8, 0.5, 8.2], [0, 0, 0], 48, 0.001], [4, [0.6, 0.15, 6.4], [0, 0, 0], 48, 0.001], [cruza - 2.6, [0.12, 0.0, 4.6], [0, 0, 0], 48, 0.002], [cruza, [0, 0, 0.2], [0, 0, -4], 54, 0.004], [cruza + 3.4, [0, 0, -5.5], [0, 0, -12], 52, 0.002]],
  q: (b) => [cual, Math.max(0, b - cruza + 3.0) * 0.62, ss(2.3, 5.6, b), -7 + ((b * 2.6) % 15)], cielo: NEGRO,
  // (A light at the end of the corridor; where it was, the wall lights up.)
  luces: (b) => { const k = entre(0.6, 2.4, 2.9, 5.0, b); return [{ p: [0, 0, -6], ojo: true, r: 0.10, c: [1.0 * k, 0.86 * k, 0.66 * k] }]; }, film: [0.55, 0.6, 0.16, 1.1],
});

export const TRAMOS: Tramo[] = [
  // ================================================================ opening
  { id: 'punto', gana: 1, forma: F.motas, desde: 0, paso: { dura: 0 }, via: [[0, [0, 0, 6.6], O, 38, 0.001], [6, [0, 0, 6.0], O, 38, 0.002]], q: () => [0.5, 0, 0, 0], tu: (b, t) => [VIVO.mx * 0.34 * (1 - r(3, 6, b)), VIVO.my * 0.22 * (1 - r(3, 6, b)), 0, 1.25 * pulso(t)], cielo: NEGRO },
  {
    id: 'ojo', gana: 0.35, forma: F.aire, desde: 5.4, paso: { dura: 3.2, reparto: 0.6, barre: 0.2, grano: 0.5 },
    via: [[0, [0, 0, 20], O, 38, 0], [3, [0.4, -0.1, 11], O, 38, 0], [6, [0.3, 0.05, 4.6], O, 40, 0], [9, [0.03, 0, 2.55], O, 40, 0], [16, [0, 0, 2.15], O, 40, 0], [19.4, [0, 0, 1.0], [0, 0, -1], 44, 0], [22.4, [0, 0, -0.3], [0, 0, -3], 50, 0]],
    q: () => [0.7, 0, 1.0, 0.0],
    telones: (b, t) => [['ojo', { q: [curva(b, [3, 0.30], [8, 0.36], [10.5, 0.56], [16.6, 0.60], [20.5, 0.93]) + 0.010 * Math.sin(t * 0.9), 0.02 + 0.98 * ss(1.2, 4.4, b) * (1 - 0.0 * b), 0, ss(0.5, 2.4, b) * (1 - ss(20.4, 22.4, b))], z: [VIVO.mx * 0.30 * (1 - r(17, 20, b)), VIVO.my * 0.20 * (1 - r(17, 20, b)), 0, 0], alfa: ss(0.3, 1.2, b) }]],
    tu: (b, t) => [0, 0, 0.3, pulso(t) * 1.2 * (1 - ss(1.4, 3.4, b))], cielo: NADA, film: [0.42, 0.6, 0.30, 1.12],
  },
  {
    id: 'bosque', gana: 0.5, forma: F.bosque, desde: 26.4, paso: { dura: 4.6, reparto: 1.3, barre: 0.8, grano: 0.4, brasa: 0.1, orden: 'centro' },
    via: [[0, [0, 0, 5.6], [0, 0, 0], 52, 0.002], [6, [0.2, 0.1, 3.8], [0, 0, -1], 50, 0.008], [14, [-0.5, 0.3, 1.6], [0.3, 0, -4], 52, 0.012], [23, [0.4, -0.3, -1.4], [-0.3, 0.1, -7], 54, 0.012], [31, [-0.1, 0.2, -4.0], [0, 0, -9], 52, 0.010], [36, [0, 0.1, -5.0], [0, 0, -10], 50, 0.010]],
    q: (b) => [1, 0.2 + 19 * r(2.4, 19, b) ** 1.5, 0, r(8, 14, b)], cielo: CARNE, film: [0.60, 0.64, 0.16, 1.12],
  },
  // ================================================================ I
  {
    id: 'una', gana: 0.085, forma: F.una, desde: 61, paso: { dura: 4.4, reparto: 1.2, barre: 0.6, grano: 0.5, brasa: 0.1, polvo: 0.8 },
    via: [[0, [0.9, 0.5, 5.4], O, 46, 0.006], [5, [0.5, 0.25, 4.0], O, 46, 0.008], [10, [-0.5, 0.1, 3.3], O, 46, 0.010], [13, [-0.2, -0.1, 3.5], [0.1, -0.2, 0], 46, 0.008], [16, [0.9, -1.4, 2.2], [1.0, -1.7, -0.8], 48, 0.008], [19.4, [1.9, -2.5, 0.2], [1.95, -3.0, -1.8], 50, 0.008]],
    q: (b) => [Math.max(ss(3.4, 10.6, b), 0) * mez(1, 0.25, ss(10.6, 11.2, b)), b - 10.7, r(1, 4, b), 0], cielo: CARNE, film: [0.62, 0.66, 0.15, 1.12],
  },
  {
    id: 'vacio', gana: 0.8, forma: F.vacio, desde: 78.4, paso: { dura: 4.2, reparto: 1.2, barre: 0.5, grano: 0.5, brasa: 0.1, polvo: 1.4 },
    via: [[0, [0, 0.5, 3.4], [0.2, 0, -3], 58, 0.003], [6, [0.3, 0.15, 1.2], [0.4, 0.1, -5], 58, 0.003], [13, [-0.2, 0.2, -1.8], [0.1, -0.15, -8], 58, 0.003], [20, [0.3, -0.35, -5.2], [0.0, 0.05, -11], 60, 0.004], [25.6, [0.0, -0.1, -8.2], [0, -0.1, -14], 58, 0.003]],
    q: (b) => [0.03 + 0.62 * ss(11.5, 15.5, b), 0.15 + 0.85 * ss(12, 17, b), 0, 0], cielo: CARNE, film: [0.58, 0.64, 0.17, 1.12],
  },
  {
    id: 'mosca', lejos: () => 1.35, gana: 0.16, forma: F.mosca, desde: 103, paso: { dura: 4.4, reparto: 1.2, barre: 0.8, grano: 0.5, brasa: 0.1, polvo: 1.8, orden: 'centro' },
    via: [[0, [0.4, 0.6, 7.0], O, 42, 0.002], [5, [-1.0, 0.5, 5.0], O, 42, 0.003], [12, [-2.2, 0.3, 3.0], [-0.5, 0, 0], 44, 0.006], [17, [-0.4, 0.35, 2.1], [0.3, 0, 0], 48, 0.010], [21, [1.6, 0.5, 2.7], [0.5, 0, 0], 46, 0.008], [25, [2.6, 0.7, 4.0], [0.2, 0, 0], 44, 0.004]],
    q: (b) => [3.6 * r(2.6, 9, b), r(6, 10, b), 0, 0], cielo: HONDO, film: [0.60, 0.64, 0.15, 1.12],
  },
  {
    id: 'casa', gira: (b) => [0.30 * ss(16, 24, b), 1 + 0.24 * ss(16, 24, b)], gana: 0.10, forma: F.casa, desde: 127.6, paso: { dura: 4.4, reparto: 1.2, barre: 0.9, grano: 0.5, brasa: 0.1, polvo: 1.6 },
    via: [[0, [5.6, 1.6, 1.6], [0, 0, 0.6], 50, 0.004], [6, [4.8, 0.9, 3.0], [0, 0, 1.0], 50, 0.005], [13, [3.4, 0.1, 4.6], [0, 0.1, 1.0], 48, 0.004], [19, [1.7, 0.2, 5.3], [0, 0.1, 0.5], 44, 0.002], [24.6, [0, 0, 5.2], [0, 0, 0], 42, 0], [25.0, [0, 0, 5.2], [0, 0, 0], 42, 0], [41.4, [0, 0, 5.2], [0, 0, 0], 41, 0]],
    q: (b) => { const y = curva(b, [4, 0.9], [10, 1.3], [13, 1.1], [16, 0.9], [20, 0.8], [26, 0.9]) * (b < 38.2 ? 1 - 0.955 * ss(35.4, 37.8, b) : 0.045 + 0.955 * ss(38.2, 40.0, b)); return [b < 38.2 ? 1.3 * (0.10 * r(1.0, 2.4, b) + 0.90 * r(2.4, 9.4, b)) : 1.3, y, 1, b < 24 ? ((b < 12 ? r(1.6, 9.5, b) : b < 18 ? r(12, 16.4, b) : r(18.5, 21.6, b)) * 1.2 - 0.1) : b < 35.4 ? ((b - 24) % 3.8) / 3.8 * 1.2 - 0.1 : -1]; },
    cielo: CARNE, film: [0.52, 0.62, 0.18, 1.12],
  },
  {
    id: 'tormenta', lejos: () => 1.35, gana: 0.08, forma: F.tormenta, desde: 167.8, paso: { dura: 3.8, reparto: 1.1, barre: 0.6, grano: 0.5, brasa: 0.2 },
    via: [[0, [0.1, -0.2, 4.2], [0, 0.0, 0], 46, 0.001], [4, [-1.0, -0.4, 3.1], [0, 0.08, 0], 50, 0.001], [9, [0.9, -0.3, 2.6], [0, 0.12, 0], 54, 0.001], [13, [1.8, 0.1, 3.6], O, 48, 0.001], [16, [1.6, 0.4, 10], O, 42, 0], [20.4, [0, 0, 90], O, 38, 0]],
    q: (b) => [ss(1, 4, b), 0, 0, 0], telones: (b) => [['nube', { q: [ss(1, 4, b), 0, 0, 0], alfa: ss(0.6, 3.6, b) }]], tu: (b, t) => [0, 0, 0, 1.2 * pulso(t) * ss(15.4, 18.6, b)], cielo: CARNE, film: [0.62, 0.66, 0.14, 1.12],
  },
  // ================================================================ II
  {
    id: 'red', lejos: () => 1.25, gana: 0.14, forma: F.red, desde: 187.6, paso: { dura: 4.2, reparto: 1.1, barre: 0.8, grano: 0.5, brasa: 0.1, polvo: 1.6 },
    via: [[0, [-7.0, 1.8, 5.6], [-3, 0, 0], 48, 0.002], [6, [-5.4, 1.1, 3.6], [-1.8, 0, 0], 48, 0.004], [12, [-2.0, 0.7, 4.0], [1.4, 0, 0], 48, 0.003], [16, [0.6, 0.15, 3.4], [3.3, 0, 0.2], 46, 0.001], [20, [1.1, 0.1, 2.9], [3.6, 0.0, 0], 46, 0]],
    q: (b, t) => [Math.floor(t * 0.0), 1, r(1.5, 9.5, b), 0], cielo: FRIO, film: [0.58, 0.62, 0.16, 1.1],
  },
  {
    id: 'cordillera', gana: 0.30, forma: F.aire, desde: 205.6, paso: { dura: 4.0, reparto: 1.0, barre: 0.2, grano: 0.5, polvo: 1.2 },
    via: [[0, [0, 0, 0], [0, 0, -1], 58, 0], [49, [0, 0, 0], [0, 0, -1], 56, 0]], q: (b) => [0.7, 1, 2.0, -0.012 * b],
    sigue: (b) => { const z = mez(30, -44, ss(-6, 58, b) * 0.5 + 0.5 * r(0, 50, b)), v = (y: number) => 2.6 * Math.sin(y * 0.075), base = 0.155 * (z + 40) * ss(-46, -20, z), y = base + mez(6.6, 2.0, ss(6, 34, b)) + 0.5 * Math.sin(b * 0.3); return { pos: new THREE.Vector3(v(z), y, z), mira: new THREE.Vector3(v(z - 9) * 0.55 + v(z) * 0.45, y + mez(-0.8, 2.2, ss(16, 32, b)), z - 9), k: 1 }; },
    telones: (b) => [['cordillera', { q: [39 * r(12, 35, b) ** 0.9, ss(3, 9, b) * 0.75 + 0.25, VIVO.mx * ss(34, 37, b), VIVO.my * ss(34, 37, b)], alfa: r(0.4, 3.6, b) }]], cielo: NADA, film: [0.46, 0.60, 0.24, 1.12],
  },
  {
    id: 'salas', gana: 0.42, forma: F.salas, desde: 254, paso: { dura: 4.2, reparto: 1.1, barre: 0.4, grano: 0.5, brasa: 0.1, polvo: 1.8 },
    via: [[0, [0, 0, 12], [0, 0, 0], 56, 0.001], [6, [0.15, 0.1, 5], [0, 0, -8], 60, 0.001], [12, [-0.15, -0.1, -9], [0, 0, -26], 64, 0.001], [17, [0, 0, -30], [0, 0, -50], 66, 0.001]],
    q: (b) => [mez(0.10, 0.95, ss(4, 14, b)), 0, 0, 0], cielo: FRIO, film: [0.58, 0.62, 0.16, 1.1],
  },
  MURO('aprender', 0, 269.4, 14.6),
  // ================================================================ III
  {
    id: 'palabras', gana: 0.42, forma: F.palabras, desde: 282.8, paso: { dura: 4.4, reparto: 1.2, barre: 0.8, grano: 0.4, brasa: 0.1, polvo: 1.4 },
    via: [[0, [0.5, 1.0, 9.0], O, 50, 0.001], [7, [4.0, 1.6, 10.5], O, 50, 0.001], [14, [9.5, 5.0, 11.5], O, 48, 0], [22, [7.6, 2.4, 5.6], [0, 0, 0], 50, 0.001], [29, [3.4, 0.8, 3.4], [0, 0.2, 0], 54, 0.003], [35, [2.2, 0.5, 1.8], [-1, 0.2, -1], 56, 0.004], [66, [5.5, 2.2, 9.5], O, 52, 0], [73, [7.0, 3.6, 14], O, 50, 0], [78.6, [5.0, 3.0, 17], O, 50, 0]],
    sigue: (b) => { const k = hiloEn(b + 282.8), p = suaveFrase(k), z = p, an = 1.25 - 0.022 * (b - 34); return { pos: p.clone().add(new THREE.Vector3(Math.sin(an) * 2.5, 0.75, Math.cos(an) * 2.5)), mira: z, k: ss(31, 38.5, b) * (1 - ss(66, 73, b)) }; },
    q: (b) => [15 * r(0.8, 12, b) + 0.9, hiloEn(b + 282.8) + (b > 38 ? 0 : -3), 0, 1], cielo: HONDO, film: [0.56, 0.62, 0.16, 1.12],
  },
  {
    id: 'yo', gana: 1.1, forma: F.aire, desde: 360, paso: { dura: 4.4, reparto: 1.1, barre: 0.4, grano: 0.5, polvo: 1.4, orden: 'borde' },
    via: [[0, [0, 0, -3.5], [0, 0, -12], 50, 0], [5, [0, 0, -1.0], [0, 0, -10], 52, 0.001], [14, [0.4, 0.2, 5.0], [0, 0, -6], 54, 0.001], [24, [-0.3, 0.1, 13.5], [0, 0, 0], 54, 0], [28, [0, 0, 18], [0, 0, 0], 54, 0]],
    q: () => [1.0, 2, 3.0, 0.0], cielo: ORO, film: [0.50, 0.60, 0.20, 1.1],
  },
  {
    id: 'flechas', lejos: () => 1.45, gana: 0.26, forma: F.flechas, desde: 386, paso: { dura: 4.2, reparto: 1.1, barre: 0.4, grano: 0.5, brasa: 0.1, polvo: 1.4 },
    via: [[0, [-1.0, -1.6, 9.0], [0, -2.4, 2], 48, 0.001], [6, [-0.6, -2.4, 6.8], [-0.5, -3.7, 2.0], 48, 0.001], [11, [0.8, -0.6, 7.4], [-0.3, -2.9, 0.8], 52, 0], [15, [1.6, 1.4, 8.6], [0, -0.2, 0], 50, 0], [18.6, [2.6, 2.2, 10.5], [0, 0, 0], 48, 0]],
    q: (b) => [Math.max(0, (b - 3.4) * 0.62), 0, 0, 0], cielo: HONDO, film: [0.56, 0.62, 0.16, 1.12],
  },
  {
    id: 'mapa', lejos: () => 1.3, gana: 0.16, forma: F.mapa, desde: 403.4, paso: { dura: 4.2, reparto: 1.1, barre: 0.4, grano: 0.5, brasa: 0.1, polvo: 1.6 },
    via: [[0, [-2.6, 5.2, 4.2], [0, 0, -2], 50, 0], [6, [-1.6, 2.9, 1.4], [0.8, 0, -3.2], 52, 0], [11, [0.6, 1.7, -0.4], [2.6, 0, -3.4], 54, 0], [15, [3.4, 1.9, 0.4], [5.6, 0, -2.6], 54, 0], [18.6, [5.4, 3.0, 1.8], [7.2, 0, -2.2], 52, 0]],
    q: (b) => [15 * r(2.4, 11, b), ss(8, 12, b), 0, 0], cielo: { ...HONDO, estrellas: 0.2 }, film: [0.58, 0.62, 0.15, 1.12],
  },
  MURO('entender', 1, 420, 14.0),
  {
    id: 'espejo', lejos: () => 1.75, gana: 0.16, forma: F.espejo, desde: 432.8, paso: { dura: 4.2, reparto: 1.1, barre: 0.6, grano: 0.5, brasa: 0.1, polvo: 1.4 },
    via: [[0, [0, 0.6, 9.5], O, 46, 0.001], [5, [-0.8, 0.4, 7.4], O, 46, 0.001], [12, [0.9, 0.2, 6.6], O, 46, 0.001], [18, [0.2, 0.4, 7.8], O, 46, 0]],
    q: (b) => [0.35 + r(0, 4, b) * 1.1, b * 0.30, 0, 0], cielo: HONDO, film: [0.58, 0.62, 0.15, 1.12],
  },
  // ================================================================ IV
  {
    id: 'ciudad', gana: 0.35, forma: F.aire, desde: 449.6, paso: { dura: 4.0, reparto: 1.0, barre: 0.3, grano: 0.5, polvo: 1.4 },
    via: [[0, [0.5, 9.0, 24], [0.5, 1, -10], 50, 0], [5, [0.5, 4.6, 12], [0.5, 1.2, -14], 54, 0], [10, [0.5, 1.7, -1], [0.5, 2.2, -20], 58, 0], [14, [0.5, 3.6, -12], [0.5, 2.4, -34], 58, 0], [18.6, [0.5, 11.5, -17], [0.5, 1.0, -48], 54, 0]],
    q: () => [0.8, 2, 2.0, 0], telones: (b) => [['ciudad', { q: [curva(b, [5, 0], [18, 78]), 1, 0, 0], alfa: r(0.4, 3.4, b) * (1 - 0.7 * ss(16.6, 20.2, b)) }]], cielo: NADA, film: [0.50, 0.60, 0.22, 1.1],
  },
  {
    id: 'arbol', lejos: () => 1.35, gana: 0.12, forma: G.arbol, desde: 467.4, paso: { dura: 4.2, reparto: 1.1, barre: 0.3, grano: 0.5, brasa: 0.1, polvo: 1.6, orden: 'abajo' },
    via: [[0, [0.6, -2.4, 4.6], [0, -1.6, 0], 48, 0.002], [5, [-1.8, -1.6, 4.4], [0, -0.6, 0], 52, 0.003], [12, [-3.6, 0.4, 6.0], [0, 0.4, 0], 50, 0.002], [19, [0.4, 1.0, 7.6], [0, 0.6, 0], 48, 0.001], [26, [2.8, 1.6, 7.2], [0, 0.9, 0], 48, 0.001], [31, [PUNTA.x + 1.0, PUNTA.y + 0.5, PUNTA.z + 4.2], [PUNTA.x, PUNTA.y, PUNTA.z], 46, 0.002], [35, [PUNTA.x + 0.3, PUNTA.y + 0.4, PUNTA.z + 1.6], FUERA, 48, 0.003]],
    q: (b) => [1.25 * r(1.4, 13, b), ss(15.6, 17.4, b) * (1 - 0.55 * ss(24, 26.5, b)), 1 - 0.94 * ss(30.6, 34.6, b), 0],
    luces: (b, t) => [{ p: [0.52 * ss(1.8, 3.5, b), -0.85 * ss(1.8, 3.5, b), -3], ojo: true, r: 0.055, c: [1.6 * entre(1.6, 2.9, 3.4, 5.0, b), 0.85 * entre(1.6, 2.9, 3.4, 5.0, b), 0.42 * entre(1.6, 2.9, 3.4, 5.0, b)] }, { p: FUERA, r: 0.022, c: [0.9 * pulso(t, 2.1), 1.15, 1.5].map((x) => x * ss(27.6, 29.4, b) * (b < 34.56 ? 1 : 0)) as V3 }], cielo: HONDO, film: [0.60, 0.64, 0.15, 1.12],
  },
  {
    id: 'torre', gana: 1.2, forma: G.torre, desde: 501.8, paso: { dura: 4.0, reparto: 1.0, barre: 0.3, grano: 0.5, polvo: 1.8 },
    via: [[0, [0, 56, 1.4], [0, 58.4, -2.6], 58, 0.001], [5, [0.3, 65, 1.4], [0, 66.6, -2.6], 58, 0.001], [11, [-0.3, 84, 1.4], [0, 85.2, -2.6], 58, 0.001], [15.6, [0, 96.4, 1.5], [0, 96.8, -2.6], 58, 0.001], [19, [0.2, 92, 1.5], [0, 91.0, -2.6], 60, 0.001], [25, [-0.2, 66, 1.5], [0, 65.6, -2.6], 62, 0.001], [29.4, [0, 72, 1.6], [0, 74, -2.6], 62, 0.001], [33.6, [0, 104, 1.6], [0, 112, -2.6], 62, 0]],
    q: (b) => [b > 17 && b < 31 ? VIVO.anio : -999, 1, 100, 0],
    // (The light outside the tree stays in front of you while everything else changes.)
    luces: (b, t) => { const k = (b < 0.1 ? 0 : 1) * (1 - ss(3.4, 6.0, b)), z = 1 - ss(0.2, 3.4, b); return [{ p: [-0.21 * z, 0.19 * z, -3], ojo: true, r: 0.05, c: [0.9 * k * pulso(t, 2.1), 1.15 * k, 1.5 * k] }]; }, cielo: { ...ORO, estrellas: 0.35 }, film: [0.52, 0.60, 0.20, 1.1],
  },
  // ================================================================ V
  {
    id: 'adentro', gana: 0.075, forma: G.adentro, desde: 533.6, paso: { dura: 4.2, reparto: 1.1, barre: 0.5, grano: 0.5, brasa: 0.1, polvo: 1.4 },
    via: [[0, [0, 0.6, 7.4], O, 48, 0.001], [10, [1.4, 0.5, 6.8], O, 48, 0.001], [24, [-1.2, 0.8, 6.8], O, 48, 0.001], [40, [0.8, -0.6, 6.6], O, 50, 0.001], [61, [0, 0.4, 6.8], O, 50, 0.001]],
    q: (b) => [curva(b, [2, 0], [22, 1.6]) + 1.3 * r(20, 29, b) ** 1.5 + 3.0 * ss(27, 37, b) + 5.0 * ss(33, 44, b) + 0.12 * Math.max(0, b - 40), ss(30, 40, b), 0, 0], cielo: FRIO, film: [0.58, 0.64, 0.16, 1.1],
  },
  {
    id: 'regla', lejos: () => 1.45, gana: 0.32, forma: G.regla, desde: 593.4, paso: { dura: 4.2, reparto: 1.1, barre: 0.5, grano: 0.5, brasa: 0.1, polvo: 1.4 },
    via: [[0, [0.4, 0.6, 8.0], [0, 0, 0], 44, 0.001], [6, [-0.6, 0.35, 6.6], [0.2, 0, 0], 44, 0.001], [12, [-3.4, 0.6, 5.6], [3, -0.3, 0], 46, 0], [17, [-6.6, 1.5, 5.6], [16, -0.8, 0.4], 48, 0], [24.6, [-15, 4.4, 9.0], [40, -1, -2], 46, 0]],
    q: (b) => [curva(b, [2.4, -4], [6, 6], [13, 12], [22, 420], [25, 900]), 0, 0, 0], cielo: HONDO, film: [0.58, 0.62, 0.15, 1.12],
  },
  {
    id: 'lluvia', gana: 0.5, forma: G.lluvia, desde: 617.4, paso: { dura: 3.8, reparto: 1.0, barre: 0.3, grano: 0.5, polvo: 1.4 },
    via: [[0, [0, 0.4, 7.0], [0, 0.6, 0], 52, 0.001], [6, [0.4, 0.3, 5.6], [0, 0.6, -2], 52, 0.001], [13, [0.2, 0.2, 4.4], [0.4, 0.4, -2], 52, 0.001], [18, [0.4, 0.1, 3.1], [0.7, 0.1, -1], 50, 0.001], [25, [1.5, 0.05, 2.3], [0.9, 0.0, -0.6], 48, 0.001], [35, [1.7, 0.1, 1.5], [0.9, 0.0, -0.6], 48, 0]],
    q: (b) => [caida(b), veloz(b), ss(14.4, 14.7, b), 0],
    telones: (b) => [['gota', { q: [Math.max(ss(13.6, 15.5, b) * mez(1.2, 0.85, r(15.5, 17.5, b)), entre(6.0, 6.9, 7.0, 8.4, b) * 0.3), ss(15, 17.5, b), caida(b), veloz(b)], alfa: r(0.0, 2.2, b), o: [0.9, 0.0, -0.6], esc: 0.72 }]], cielo: NADA, film: [0.46, 0.60, 0.26, 1.12],
  },
  {
    id: 'millon', gana: 0.30, forma: F.aire, desde: 650.6, paso: { dura: 4.0, reparto: 1.0, barre: 0.3, grano: 0.5, polvo: 1.4 },
    via: [[0, [0.52, 0.52, 1.16], [0.5, 0.5, 0.5], 44, 0], [4, [0.56, 0.54, 1.32], [0.5, 0.5, 0.5], 46, 0], [8, [0.98, 0.98, 2.6], [0.8, 0.8, 0], 52, 0], [13, [1.0, 1.0, 6.4], [0.8, 0.9, 0], 58, 0], [18, [1.0, 1.0, 12], [1.0, 1.0, 2], 60, 0]],
    q: () => [0.5, 1, 1.2, 0], telones: (b) => [['millon', { q: [curva(b, [6, 0.2], [13, 24]), Math.max(0, b - 11.5) * 0.16, 1, 0], z: [VIVO.mx * 0.7 * (1 - r(5, 7, b)), VIVO.my * 0.5 * (1 - r(5, 7, b)), 0, 0], alfa: r(0.4, 3.4, b) }]], cielo: NADA, film: [0.46, 0.60, 0.24, 1.12],
  },
  {
    id: 'ideas', gana: 0.48, forma: F.palabras, desde: 667, paso: { dura: 4.2, reparto: 1.1, barre: 0.6, grano: 0.4, brasa: 0.1, polvo: 1.6 },
    via: [[0, [1, 1.0, 11], O, 50, 0], [6, [5, 2.4, 10.5], [0, 0, 0], 50, 0], [13, [11, 4.5, 11], [3, 0, -4], 52, 0], [19, [13, 4.6, 4], [15, 1.0, -14], 56, 0], [25, [15, 3.8, -1], [14, 0, -22], 58, 0]],
    q: (b) => [30, 0, 30 * r(7, 20, b) ** 1.2, 1], cielo: HONDO, film: [0.56, 0.62, 0.16, 1.12],
  },
  MURO('superar', 2, 690.8, 13.2),
  {
    id: 'horizonte', gana: 0.6, forma: F.aire, desde: 702.6, paso: { dura: 4.0, reparto: 1.0, barre: 0.3, grano: 0.5, polvo: 1.4 },
    via: [[0, [0, 1.2, 0], [0, 1.4, -10], 52, 0], [8, [0.4, 0.9, -40], [0, 1.6, -50], 54, 0], [17.4, [0, 0.8, -110], [0, 1.4, -120], 56, 0]],
    q: (b) => [0.8, 1, 2.4, 0.02 * b], telones: (b) => [['horizonte', { q: [0.15 + 0.85 * ss(2, 15, b), 0, 0, 0], alfa: r(0.4, 3.4, b) }]], cielo: NADA, film: [0.55, 0.66, 0.22, 1.1],
  },
  // ================================================================ VI
  {
    id: 'mentes', gana: 2.4, forma: G.mentes, desde: 718.6, paso: { dura: 4.2, reparto: 1.1, barre: 0.6, grano: 0.5, brasa: 0.1, polvo: 1.8 },
    via: [[0, [0, 0.4, 9.0], [0, 0, -4], 52, 0.001], [7, [-1.6, 0.8, 5.0], [0.3, 0, -6], 54, 0.003], [15.6, [-0.4, 0.6, 1.2], [0.4, 0, -10], 54, 0.003]], q: (b) => [1.2 * r(1.6, 9, b), 0, 0, 0], cielo: HONDO, film: [0.60, 0.64, 0.15, 1.12],
  },
  {
    id: 'bandada', gana: 0.26, forma: G.bandada, desde: 733.6, paso: { dura: 4.2, reparto: 1.3, barre: 0.4, grano: 0.4, polvo: 2.4 },
    via: [[0, [0, -0.8, 8.4], O, 48, 0], [6, [2.4, -0.6, 6.6], [0, 0.2, 0], 50, 0], [12.6, [4.2, 0.2, 5.0], O, 52, 0]], q: () => [1, 0, 0, 0], cielo: { arriba: [0.0060, 0.0044, 0.0180], abajo: [0.0220, 0.0090, 0.0130], nube: 0.5, estrellas: 0 }, film: [0.50, 0.62, 0.18, 1.1],
  },
  {
    id: 'cristal', gana: 1.0, forma: G.cristal, desde: 745.4, paso: { dura: 4.0, reparto: 1.3, barre: 0.3, grano: 0.4, polvo: 2.0 },
    via: [[0, [0.35, 0.3, 4.0], [0.3, 0.2, -8], 56, 0.001], [6, [0.5, 0.55, 1.0], [0.9, 0.3, -9], 56, 0.002], [12, [0.6, 0.5, -2.2], [0.0, 0.7, -12], 56, 0.001]], q: () => [1, 0, 0, 0], cielo: FRIO, film: [0.60, 0.62, 0.15, 1.1],
  },
  {
    id: 'lenta', lejos: () => 1.2, gana: 1, forma: G.lenta, desde: 756.6, paso: { dura: 4.2, reparto: 1.2, barre: 0.4, grano: 0.3, polvo: 2.4 },
    via: [[0, [0, 0.6, 15], [0, 0.4, 0], 50, 0], [6, [-2.6, 0.2, 11.4], [0.6, 0.2, 0], 52, 0], [13.6, [-4.2, 0.0, 9.6], [1.0, 0.2, 0], 52, 0]], q: (b) => [-0.95 + 0.115 * b, b * 0.55, 0, 0], cielo: NEGRO, film: [0.58, 0.64, 0.16, 1.1],
  },
  {
    id: 'rincon', gana: 1.6, forma: G.mentes, desde: 769, paso: { dura: 4.0, reparto: 1.1, barre: 0.5, grano: 0.5, polvo: 1.8 },
    via: [[0, [-0.6, 0.4, 3.4], [3.0, -0.8, -5], 52, 0.001], [6, [1.8, -0.4, 0.0], [3.4, -0.9, -4], 48, 0.002], [13.4, [3.2, -0.8, -2.5], [3.4, -0.9, -4], 46, 0.003]], q: (b) => [1.2, 0.7 * ss(4, 9, b), ss(2, 8, b), 0], cielo: HONDO, film: [0.60, 0.64, 0.15, 1.12],
  },
  {
    id: 'letras', gana: 0.1, forma: G.letras, desde: 782, paso: { dura: 3.8, reparto: 1.1, barre: 0.2, grano: 0.5, polvo: 0.6, orden: 'centro' },
    via: [[0, [0, 0, 4.6], O, 50, 0.001], [6, [0.8, 0.5, 5.2], O, 54, 0.002], [14, [-0.6, 0.2, 4.6], O, 54, 0.002], [19, [0, 0, 4.4], O, 50, 0.001], [24, [0, 0, 6.0], O, 46, 0]],
    q: (b) => [ss(1, 4, b) * (1 - ss(16, 21, b)), b * 0.115, 0, 0], tu: (b, t) => [0, 0, 0, 1.3 * pulso(t) * ss(0, 4, b)],
    // (What comes out of all of it: another one, from the same place.)
    luces: (b, t) => [{ p: [1.15 * ss(14.5, 18.5, b), 0, 0], r: 0.030, c: [0.8 * ss(14, 16, b), 1.05 * ss(14, 16, b), 1.5 * ss(14, 16, b) * pulso(t, 2.1)] }], cielo: ORO, film: [0.58, 0.64, 0.15, 1.12],
  },
  {
    id: 'laguna', lejos: () => 1.55, gana: 0.35, forma: F.aire, desde: 805, paso: { dura: 4.0, reparto: 1.0, barre: 0.3, grano: 0.5, polvo: 1.4 },
    via: [[0, [0.5, 2.6, 8.4], [0, 0, 0], 48, 0], [6, [-2.6, 1.8, 6.0], [0, 0.1, 0], 48, 0], [12, [-3.6, 3.4, 4.0], [0, 0, 0], 50, 0], [17.4, [-0.4, 7.2, 3.2], [0, 0, 0], 50, 0]],
    q: () => [0.5, 2, 1.6, 0], telones: (b) => [['laguna', { q: [bote(b), 1, 2.5, 0], alfa: r(0.4, 3.4, b) }]],
    luces: (b, t) => [{ p: [Math.cos(bote(b)) * 2.5, 0.16, Math.sin(bote(b)) * 2.5], r: 0.055, c: [2.0, 1.45, 0.85] }, ...BLANCOS.map((a) => { const d = (((bote(b) - a) % 6.2832) + 6.2832) % 6.2832, v = ss(1.6, 2.6, d) + 2.4 * Math.exp(-d * 5); return { p: [Math.cos(a) * 2.5, 0.22, Math.sin(a) * 2.5] as V3, r: 0.030 + 0.10 * Math.exp(-d * 5), c: [0.35 * v, 0.8 * v, 1.2 * v] as V3 }; }), { p: [30, 1.0, -60] as V3, r: 0.4, c: [0.5 * pulso(t), 0.12, 0.08] as V3 }], cielo: NADA, film: [0.50, 0.60, 0.20, 1.12],
  },
  {
    id: 'caminos', gana: 0.6, forma: G.caminos, desde: 821.6, paso: { dura: 4.0, reparto: 1.1, barre: 0.3, grano: 0.5, polvo: 1.6 },
    via: [[0, [0, 1.0, 3.0], [0, 0.3, -6], 52, 0], [6, [0.05, 0.9, -3], [0, 0.1, -14], 54, 0], [11, [0, 1.9, -12], [0, -0.8, -26], 58, 0], [15, [0, 2.2, -21], [0, -2.6, -32], 62, 0], [19.4, [0, 0.6, -28], [0, -5.0, -38], 64, 0]],
    q: (b) => [52 * r(1.6, 13, b), ss(5, 14, b), 0, 0], cielo: { ...HONDO, estrellas: 0.3 }, film: [0.56, 0.62, 0.16, 1.12],
  },
  // ================================================================ VII
  {
    id: 'corriente', gana: 0.15, forma: G.corriente, desde: 839.8, paso: { dura: 4.4, reparto: 1.1, barre: 0.3, grano: 0.5, polvo: 1.6 },
    via: [[0, [0.6, 0.4, 8.5], O, 48, 0], [7, [-0.7, 0.5, 6.2], O, 48, 0], [16.6, [0.2, -0.2, 4.4], O, 48, 0]], q: (b) => [ss(2.2, 7.4, b), 0, 0, 0],
    // (Where the two roads met there is a light, and it opens.)
    luces: (b) => { const k = entre(0.8, 2.6, 3.4, 6.4, b), z = 1 - ss(1.2, 3.6, b); return [{ p: [-0.04 * z, 0.62 * z, -3], ojo: true, r: 0.06, c: [1.5 * k, 1.05 * k, 0.55 * k] }]; }, cielo: NADA, film: [0.56, 0.62, 0.15, 1.1],
  },
  {
    id: 'alguien', lejos: () => 1.4, gana: 0.16, forma: F.tormenta, desde: 856.2, paso: { dura: 4.0, reparto: 1.1, barre: 0.5, grano: 0.5, brasa: 0.1, polvo: 1.0 },
    via: [[0, [1.6, -0.1, 5.4], O, 44, 0.001], [6, [0.8, 0.0, 4.4], O, 44, 0.001], [14.4, [0.0, 0.1, 3.0], [0, 0.1, 0], 46, 0.002]], q: (b) => [0.8 - 0.5 * ss(3, 8, b), ss(2, 7, b), 0, 0], telones: (b) => [['nube', { q: [0.8 - 0.6 * ss(3, 8, b), ss(2, 7, b), 0, 0], alfa: ss(0.6, 3.8, b) }]],
    tu: (b, t) => [0, 0.12, 0, 2.0 * pulso(t) * ss(4, 6.4, b)], cielo: CARNE, film: [0.62, 0.66, 0.14, 1.12],
  },
  {
    // The fourth does not break.
    ...MURO('sentir', 3, 869.8, 90), via: [[0, [-0.6, 0.4, 8.6], O, 48, 0.001], [4, [0.4, 0.1, 6.0], O, 48, 0.001], [9, [0.1, 0, 3.4], [0, 0, 0], 50, 0.002], [12, [0, 0, 2.9], [0, 0, 0], 50, 0.002], [15.4, [0, 0.1, 5.4], [0, 0, 0], 48, 0.001]],
    q: (b) => [3, 0, r(0.6, 3, b) * (1 - 0.94 * ss(10.4, 13.4, b)), -7 + ((b * 2.0) % 15)],
  },
  {
    id: 'reemplazo', gana: 0.42, forma: F.bosque, desde: 883.4, paso: { dura: 4.2, reparto: 1.2, barre: 0.6, grano: 0.4, polvo: 1.2 },
    via: [[0, [0.8, 0.3, 4.6], [0, 0, -1], 52, 0.004], [8, [0.3, 0.1, 3.4], [0, 0, -2], 52, 0.008], [16, [-0.5, 0.2, 2.6], [0.2, 0, -4], 54, 0.008], [24, [0.3, 0.0, 2.2], [0, 0, -5], 56, 0.006], [31, [0, 0.1, 3.0], [0, 0, -4], 54, 0.003]],
    q: (b) => [1, 40, curva(b, [6.5, 0], [8.4, 2.1]) + 3.0 * r(13.4, 18, b) ** 1.3 + 17 * r(17, 25, b) ** 1.5, 1], tu: (_, t) => [0, 0, 1.0, 1.5 * pulso(t)], cielo: CARNE, film: [0.60, 0.64, 0.16, 1.12],
  },
  {
    id: 'dos', lejos: () => 2.15, gana: 0.10, forma: G.dos, desde: 914, paso: { dura: 4.0, reparto: 1.1, barre: 0.4, grano: 0.5, polvo: 1.2 },
    via: [[0, [0, 0.2, 6.6], [0, 0, 0], 42, 0.001], [6, [0, 0, 6.2], O, 42, 0.001], [13.4, [0.2, 0.1, 5.4], O, 42, 0.001]], q: (b) => [ss(2.6, 6.4, b), ss(2.6, 5, b), 0, 0], cielo: NEGRO, film: [0.56, 0.62, 0.15, 1.12],
  },
  {
    id: 'ella', lejos: () => 1.35, gana: 0.15, forma: G.ella, desde: 927, paso: { dura: 4.2, reparto: 1.1, barre: 0.4, grano: 0.5, polvo: 1.2 },
    via: [[0, [0.3, 0.1, 5.6], O, 42, 0], [6, [0.1, 0.05, 3.9], O, 42, 0], [15, [0, 0, 2.5], O, 42, 0], [22, [0, 0, 1.7], O, 42, 0], [29, [0, 0, 2.6], O, 42, 0]],
    q: (b) => [ss(0.8, 7.4, b), mez(1, 0.30, ss(17.6, 21, b)), VIVO.mx, VIVO.my], cielo: NADA, film: [0.34, 0.50, 0.24, 1.12],
  },
  // ================================================================ the end
  {
    id: 'universo', gana: 0.8, forma: G.universo, desde: 955.4, paso: { dura: 4.0, reparto: 1.1, barre: 0.4, grano: 0.3, polvo: 1.6 },
    via: [[0, [0, 0, 6], [0, 0, 0], 54, 0], [8, [0.6, 0.2, 2], [0, 0, -6], 56, 0], [17.4, [0, 0, -3], [0, 0, -14], 56, 0]], q: (b) => [Math.max(0, 26 * r(10.4, 16.6, b) ** 1.4), ss(5.4, 8, b), 0, 0],
    tu: (b, t) => { const z = mez(3.4, -5.2, r(6, 17.4, b)); return [mez(0.4, 0, r(6, 12, b)), 0, z, 1.3 * pulso(t) * ss(4.8, 6.6, b)]; }, cielo: NADA, film: [0.60, 0.64, 0.15, 1.12],
  },
  {
    id: 'antenas', gana: 0.6, forma: G.antenas, desde: 971.4, paso: { dura: 4.0, reparto: 1.1, barre: 0.4, grano: 0.3, polvo: 2.4 },
    via: [[0, [2.2, 4.6, 13], [0, 2.6, -10], 50, 0], [6, [2.4, 3.2, 9.4], [0, 3.2, -10], 52, 0], [12, [2.0, 2.7, 6.2], [0.6, 5.0, -14], 54, 0], [16.6, [1.8, 3.4, 4.4], [0, 10, -14], 56, 0]], q: (b) => [1, 0.8 + b * 0.05, 0, 0], cielo: { arriba: [0.0020, 0.0026, 0.0080], abajo: [0.0060, 0.0050, 0.0120], nube: 0.8, estrellas: 0 }, film: [0.56, 0.62, 0.16, 1.12],
  },
  {
    id: 'galaxia', lejos: () => 1.35, gana: 0.12, forma: G.galaxia, desde: 986.6, paso: { dura: 4.0, reparto: 1.1, barre: 0.4, grano: 0.4, polvo: 2.0 },
    via: [[0, [1.9, 0.25, 1.7], [1.5, 0, 0], 52, 0.001], [5, [2.3, 0.7, 2.6], [0.9, 0, 0], 52, 0], [11, [1.0, 2.6, 4.4], [0, -0.1, 0], 48, 0], [16.4, [-0.8, 3.2, 5.2], O, 46, 0]], q: (b) => [6.0 * r(2.6, 12, b) ** 1.2, 1, 0, 0],
    tu: (b, t) => [1.62, 0, 0.62, 1.1 * pulso(t) * (1 - ss(9, 14, b))], cielo: { ...HONDO, estrellas: 0.25 }, film: [0.46, 0.62, 0.22, 1.12],
  },
  {
    id: 'uno', gana: 1, forma: F.motas, desde: 1001.8, paso: { dura: 3.6, reparto: 0.8, barre: 0.6, grano: 0.4, orden: 'borde' },
    via: [[0, [0, 0, 9], O, 40, 0], [5, [0, 0, 6.6], O, 38, 0.001], [24.2, [0, 0, 6.6], O, 38, 0.001]], q: () => [0.5, 0, 0, 0],
    // Two points. Yours, and the other one: gold, and nobody knows.
    tu: (b, t) => [-0.42 * ss(6.5, 10, b), 0, 0, 1.25 * pulso(t) * ss(1, 4, b)], luces: (b, t) => { const k = ss(7, 10.5, b) * pulso(t + 1.2); return [{ p: [0.42, 0, 0], r: 0.0205, c: [1.7 * k, 1.15 * k, 0.50 * k] }]; }, cielo: NEGRO,
  },
];

// ---------------------------------------------------------------- the camera between its keys

const Y = new THREE.Vector3(0, 1, 0);
/** Through every key, with the speed at each one taken from its neighbours (no stops, no corners). */
export function vista(t: Tramo, b: number): Vista {
  const K = t.via, x = clamp(b, K[0][0], K[K.length - 1][0]);
  let i = 0;
  while (i < K.length - 2 && x > K[i + 1][0]) i++;
  const A = K[i], B = K[i + 1], d = B[0] - A[0], k = (x - A[0]) / d;
  const h00 = 2 * k ** 3 - 3 * k * k + 1, h10 = k ** 3 - 2 * k * k + k, h01 = -2 * k ** 3 + 3 * k * k, h11 = k ** 3 - k * k;
  const val = (f: (c: Clave) => number) => {
    const tan = (j: number) => { const P = K[Math.max(0, j - 1)], N = K[Math.min(K.length - 1, j + 1)]; return (f(N) - f(P)) / Math.max(N[0] - P[0], 1e-6); };
    return h00 * f(A) + h10 * d * tan(i) + h01 * f(B) + h11 * d * tan(i + 1);
  };
  const v = (w: 1 | 2) => new THREE.Vector3(val((c) => c[w][0]), val((c) => c[w][1]), val((c) => c[w][2]));
  const p = v(1), m = v(2), z = t.sigue?.(b);
  if (z && z.k > 0) {
    // (It turns from one to the other at an even pace: what it looks at must not pass by its side.)
    const a = m.sub(p), b2 = z.mira.clone().sub(z.pos), la = a.length(), lb = b2.length(), q = new THREE.Quaternion().setFromUnitVectors(a.clone().normalize(), b2.normalize());
    p.lerp(z.pos, z.k); m.copy(a.normalize().applyQuaternion(new THREE.Quaternion().slerp(q, z.k)).multiplyScalar(la + (lb - la) * z.k).add(p));
  }
  return { pos: p, mira: m, fov: val((c) => c[3]), ap: Math.max(0, val((c) => c[4])), up: Y.clone() };
}

/** Which stretch is on at beat P, and how far the change into it is (0 … 1). */
export function donde(P: number) {
  let i = 0;
  while (i < TRAMOS.length - 1 && P >= TRAMOS[i + 1].desde) i++;
  const T = TRAMOS[i], w = T.paso.dura ? clamp((P - T.desde) / T.paso.dura, 0, 1) : 1;
  return { i, w: i ? w : 1 };
}


/** When you come through each wall (white for a moment). */
export const CRUCES = [284, 434, 704];

/** The connections there are in what is on screen, as a power of ten. */
const RELOJ: [beat: number, log: number][] = [[0, 14], [28, 14], [60, 14], [64, 4], [103, 4], [107, 7.7], [126, 7.7], [131, 14], [186, 14], [190, 4.3], [256, 4.3], [269, 12], [460, 12], [467, 12], [474, 14.5], [500, 14], [506, 12], [532, 12.3], [556, 13], [562, 14], [568, 17], [580, 20], [592, 22], [650, 22], [664, 24], [690, 27], [716, 31]];
export const conexEn = (P: number) => curva(P, ...RELOJ);
export const MARCAS: [es: string, en: string, log: number, desde: number][] = [['una mosca', 'a fly', 7.7, 107], ['una abeja', 'a bee', 9, 126], ['las máquinas de hoy', 'today’s machines', 12, 268], ['tú', 'you', 14, 28], ['toda la humanidad', 'all of humanity', 24, 607]];
