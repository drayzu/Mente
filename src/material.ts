import * as THREE from 'three';
import palabras from './datos/palabras.json';
import sitios from './datos/lugares.json';
import red from './datos/red.json';
import { NFRASE, NLUG, NPAL, NPARES } from './formas/comun';
import type { Lang } from './textos';

/**
 * The real things this piece is made of, as textures: sixteen thousand words where a program that
 * only ever read put them; the cities where their words say they are; what a small net (really
 * trained, for this) was drawing at each step; and the letters the walls are written with.
 */

const flotante = (d: Float32Array, w: number, h: number) => { const t = new THREE.DataTexture(d as Float32Array<ArrayBuffer>, w, h, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; };
const relleno = (n: number, w: number, f: (i: number, o: Float32Array, k: number) => void) => { const h = Math.ceil(n / w), d = new Float32Array(w * h * 4); for (let i = 0; i < n; i++) f(i, d, i * 4); return flotante(d, w, h); };

/** How big the galaxy of words is. */
export const TAM = 6;
const indice = new Map((palabras.palabras as string[]).map((p, i) => [p, i]));
export const lugarDe = (i: number) => new THREE.Vector3(palabras.pos[i * 3] / 32767 * TAM, palabras.pos[i * 3 + 1] / 32767 * TAM, palabras.pos[i * 3 + 2] / 32767 * TAM);
export const buscarPalabra = (p: string) => indice.get(p) ?? -1;

export const tPal = relleno(NPAL, 128, (i, d, k) => { for (let j = 0; j < 3; j++) d[k + j] = palabras.pos[i * 3 + j] / 32767; d[k + 3] = palabras.grupo[i]; });
export const tTierra = relleno(sitios.tierra.length / 2, 256, (i, d, k) => { d[k] = sitios.tierra[i * 2] / 100; d[k + 1] = sitios.tierra[i * 2 + 1] / 100; });
export const tLug = relleno(NLUG, 155, (i, d, k) => { const l = sitios.lugares[i]; d[k] = l.plat; d[k + 1] = l.plon; d[k + 2] = l.lat; d[k + 3] = l.lon; });
export const LUGARES = sitios.lugares;

/** Every frame the net drew, side by side (8 × 5). */
export const CUADROS = red.pasos.length;
export const ERRORES: number[] = red.error;
export const tRed = (() => {
  const L = red.lado, bin = atob(red.cuadros), px = new Uint8Array(8 * L * 5 * L);
  for (let k = 0; k < CUADROS; k++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) px[(Math.floor(k / 8) * L + y) * 8 * L + (k % 8) * L + x] = bin.charCodeAt(k * L * L + y * L + x);
  const t = new THREE.DataTexture(px, 8 * L, 5 * L, THREE.RedFormat, THREE.UnsignedByteType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
})();

/** The pairs: from A to B, the same step. */
export const PARES = sitios.pares.map((p) => ({ a: p.a, b: p.b, pa: new THREE.Vector3(...(p.pa as [number, number, number])).multiplyScalar(TAM), pb: new THREE.Vector3(...(p.pb as [number, number, number])).multiplyScalar(TAM) }));
export const uPares = PARES.flatMap((p) => [p.pa, p.pb]);
if (uPares.length !== NPARES * 2) throw new Error('pares');

/** The sentence it writes (Diego chose it), and the star each word is. The small ones have none of their own: they stand on the way. */
export const FRASE: Record<Lang, string[]> = {
  es: ['Alguien', 'dejó', 'una', 'luz', 'encendida,', 'por si', 'la', 'noche', 'tenía', 'miedo.', ''],
  en: ['Someone', 'left', 'a', 'light', 'on,', 'in case', 'the', 'night', 'was', 'afraid.', ''],
};
/** What it could have said instead. */
export const OTRAS: Record<Lang, string[][]> = {
  es: [['Nadie', 'Ella', 'El mar'], ['encendió', 'olvidó', 'buscó'], ['la', 'su', 'esa'], ['puerta', 'carta', 'canción'], ['abierta,', 'pequeña,', 'temblando,'], ['para que', 'hasta que', 'aunque'], ['su', 'una', 'esta'], ['casa', 'lluvia', 'luna'], ['sentía', 'traía', 'daba'], ['frío.', 'sueño.', 'hambre.'], []],
  en: [['No one', 'She', 'The sea'], ['lit', 'forgot', 'looked for'], ['the', 'her', 'that'], ['door', 'letter', 'song'], ['open,', 'burning,', 'trembling,'], ['so that', 'until', 'although'], ['her', 'one', 'this'], ['house', 'rain', 'moon'], ['felt', 'seemed', 'grew'], ['cold.', 'asleep.', 'alone.'], []],
};
export const uFrase: THREE.Vector3[] = (() => {
  const claves = ['', 'dejó', '', 'luz', 'encendida', '', '', 'noche', 'tenía', 'miedo', ''];
  const v = claves.map((c) => (c && buscarPalabra(c) >= 0 ? lugarDe(buscarPalabra(c)) : null)), az = (n: number) => { const x = Math.sin(n * 91.3 + 4.7) * 4745.5; return x - Math.floor(x) - 0.5; };
  const o: THREE.Vector3[] = [];
  for (let i = 0; i < NFRASE; i++) {
    if (v[i]) { o.push(v[i]!); continue; }
    let a = i - 1, z = i + 1; while (a >= 0 && !v[a]) a--; while (z < NFRASE && !v[z]) z++;
    const A = v[a] ?? v[z]!.clone().add(new THREE.Vector3(2.0, 1.0, 1.4)), B = v[z] ?? v[a]!.clone().add(new THREE.Vector3(-1.4, 1.6, 1.6));
    o.push(A.clone().lerp(B, a < 0 ? 0 : z >= NFRASE ? (i - a) / 2 : (i - a) / (z - a)).add(new THREE.Vector3(az(i), az(i + 40), az(i + 80)).multiplyScalar(1.3)));
  }
  return o;
})();

// ---------------------------------------------------------------- letters as points

/** Where each thing is in the texture of strokes (in points). */
export const TRAZOS = { muro: 65536, fila: 4 * 65536, nFila: 32768, letra: 4 * 65536 + 32768, nLetra: 512, letras: 'abcdefghijlmnopqrstuvyzñáéóAMSTE¿?,.' };
const MUROS: Record<Lang, string[]> = { es: ['Aprender', 'Entender', 'Superar', 'Sentir'], en: ['Learn', 'Understand', 'Surpass', 'Feel'] };
export function trazos(lang: Lang) {
  const W = 256, H = Math.ceil((TRAZOS.letra + TRAZOS.letras.length * TRAZOS.nLetra) / W), d = new Float32Array(W * H * 4);
  const cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true })!;
  let e = 12345; const az = () => { e = (Math.imul(e, 1103515245) + 12345) >>> 0; return (e >>> 8) / 16777216; };
  const tomar = (base: number, n: number, esc: number) => {
    const { width: w, height: h } = cv, px = g.getImageData(0, 0, w, h).data, si: number[] = [];
    for (let i = 0; i < w * h; i++) if (px[i * 4 + 3] > 90) si.push(i);
    for (let i = 0; i < n; i++) { const k = si[Math.floor(az() * si.length)] ?? 0; d[(base + i) * 4] = ((k % w) + az() - w / 2) / esc; d[(base + i) * 4 + 1] = (h / 2 - Math.floor(k / w) - az()) / esc; }
  };
  const nunca = lang === 'es' ? 'una máquina nunca · ' : 'a machine never · ';
  const filas = (alto: number) => { g.font = `600 ${alto * 0.80}px "Geist Mono Variable"`; const w = g.measureText(nunca).width; for (let y = alto, f = 0; y < cv.height + alto; y += alto, f++) for (let x = -w * ((f * 0.37) % 1); x < cv.width; x += w) g.fillText(nunca, x, y); };
  for (const [i, m] of MUROS[lang].entries()) {
    // The word, written with what they said a machine would never do.
    cv.width = 4096; cv.height = 1100; g.clearRect(0, 0, 4096, 1100); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '900px "Instrument Serif"'; const an = g.measureText(m).width; g.font = `${Math.min(900, (900 * 3400) / an)}px "Instrument Serif"`; g.fillText(m, 2048, 780);
    g.globalCompositeOperation = 'source-in'; g.textAlign = 'left'; const c2 = document.createElement('canvas'); c2.width = 4096; c2.height = 1100; c2.getContext('2d')!.drawImage(cv, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 4096, 1100); filas(23); g.globalCompositeOperation = 'destination-in'; g.drawImage(c2, 0, 0); g.globalCompositeOperation = 'source-over';
    const rayas = Math.floor(TRAZOS.muro * 0.34); tomar(i * TRAZOS.muro, rayas, 512);
    // (Most of its light fills the letter: only lines, a curved stroke would look cut in slices.)
    g.clearRect(0, 0, 4096, 1100); g.drawImage(c2, 0, 0); tomar(i * TRAZOS.muro + rayas, TRAZOS.muro - rayas, 512);
  }
  { cv.width = 1024; cv.height = 256; g.fillStyle = '#fff'; g.textAlign = 'left'; const n = 3, w = 1024 / n; g.font = '600 40px "Geist Mono Variable"'; g.font = `600 ${(40 * w) / g.measureText(nunca).width}px "Geist Mono Variable"`; for (let f = 0; f < 6; f++) for (let x = -1; x <= n; x++) g.fillText(nunca, (x + ((f * 0.37) % 1)) * w, 34 + f * 42.66); tomar(TRAZOS.fila, TRAZOS.nFila, 256); }
  for (const [i, c] of [...TRAZOS.letras].entries()) { cv.width = 160; cv.height = 160; g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '130px "Instrument Serif"'; g.fillText(c, 80, 112); tomar(TRAZOS.letra + i * TRAZOS.nLetra, TRAZOS.nLetra, 130); }
  return flotante(d, W, H);
}
