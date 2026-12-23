import * as THREE from 'three';
import { smoothstep as ss, clamp } from './engine/math';
import { h1 } from './azar';
import { buscarPalabra, FRASE, lugarDe, LUGARES, OTRAS, PARES, uFrase } from './material';
import { angosto, FONT, ink, oro, ac } from './letra';
import { hiloEn, VIVO } from './guion';
import { UI, type Lang } from './textos';

/** The names of things in the film: words by their stars, cities, years, the numbers on the ruler. And the words that are the visitor's. */
type G = CanvasRenderingContext2D;

const LISTA = 'amor love|agua water|fuego fire|sueño dream|luz light|casa house|madre mother|padre father|mar sea|luna moon|sol sun|noche night|día day|cielo sky|tierra earth|lluvia rain|viento wind|nieve snow|río river|montaña mountain|bosque forest|árbol tree|flor flower|semilla seed|pan bread|sal salt|miel honey|vino wine|café coffee|leche milk|mesa table|puerta door|ventana window|calle street|camino path|puente bridge|barco ship|tren train|viaje journey|carta letter|libro book|palabra word|voz voice|silencio silence|música music|canción song|baile dance|risa laughter|llanto weeping|beso kiss|abrazo embrace|mano hand|ojos eyes|corazón heart|sangre blood|piel skin|memoria memory|olvido oblivion|tiempo time|reloj clock|infancia childhood|niño boy|niña girl|abuela grandmother|abuelo grandfather|hermano brother|hermana sister|hijo son|hija daughter|amigo friend|amiga friend|vecino neighbour|maestro teacher|médico doctor|perro dog|gato cat|pájaro bird|caballo horse|pez fish|ballena whale|abeja bee|lobo wolf|oso bear|miedo fear|alegría joy|tristeza sadness|esperanza hope|paz peace|guerra war|muerte death|vida life|alma soul|dios god|verdad truth|mentira lie|secreto secret|promesa promise|perdón forgiveness|adiós goodbye|gracias thanks|rojo red|azul blue|verde green|blanco white|negro black|oro gold|plata silver|piedra stone|arena sand|isla island|desierto desert|estrella star|planeta planet|universe|galaxia galaxy|infinito infinity|número number|pregunta question|respuesta answer|idea idea|juego game|fiesta party|invierno winter|verano summer|otoño autumn|primavera spring|mañana morning|ayer yesterday|siempre always|nunca never|hogar home|jardín garden|escuela school|ciudad city|pueblo village|sombra shadow|espejo mirror|hambre hunger|sed thirst|dolor pain|cansancio tiredness|locura madness|ternura tenderness|soledad solitude|libertad freedom|belleza beauty|deseo desire|sopa soup|manzana apple|guitarra guitar|poema poem|cuento tale|historia story|nombre name|máquina machine|mente mind|cerebro brain|mirada gaze';
interface Pal { es: string; en: string; p: THREE.Vector3 }
export const PALABRAS: Pal[] = LISTA.split('|').map((x) => x.split(' ')).filter((x) => x.length === 2 && buscarPalabra(x[0]) >= 0).map(([es, en]) => ({ es, en, p: lugarDe(buscarPalabra(es)) }));
const de = (es: string) => PALABRAS.findIndex((p) => p.es === es);
/** The seven that stay when nobody chooses. */
const PROPIAS = ['noche', 'abuela', 'mar', 'secreto', 'pan', 'canción', 'luz'].map(de).filter((i) => i >= 0);
/** The words the visitor looked at, the last seven. */
export const tuyas: number[] = [];
const vistas = new Map<number, number>();
const v = new THREE.Vector3();
const nombre = (i: number, lang: Lang) => PALABRAS[i][lang];

/** Looks at the words: what is near the hand a moment, stays. */
export function mirar(P: number, camera: THREE.Camera, dt: number, fijo: boolean) {
  if (P < 290) { tuyas.length = 0; vistas.clear(); return; }
  if (P > 321 || fijo) { for (const i of PROPIAS) if (tuyas.length < 7 && !tuyas.includes(i)) tuyas.unshift(i); return; }
  if (P < 294) return;
  PALABRAS.forEach((w, i) => {
    v.copy(w.p).project(camera); const d = Math.hypot((v.x - VIVO.mx) * 1.6, v.y - VIVO.my), z = camera.position.distanceTo(w.p);
    if (v.z > 1 || z > 17 || d > 0.13) return; const m = (vistas.get(i) ?? 0) + dt; vistas.set(i, m);
    if (m > 0.28 && !tuyas.includes(i)) { tuyas.push(i); if (tuyas.length > 7) tuyas.shift(); }
  });
}

/** Which names there is room for: the nearest first, and each comes and goes slowly. */
const ve = new Map<string, number>(); let cajas: number[][] = [], paso = 1;
function cabe(k: string, x: number, y: number, w: number, h: number, quiere = true) {
  const si = quiere && cajas.every(([a, b, c, d]) => x > a + c || x + w < a || y > b + d || y + h < b); if (si) cajas.push([x, y, w, h]);
  const v0 = ve.get(k) ?? 0, v1 = v0 + ((si ? 1 : 0) - v0) * paso; ve.set(k, v1); return v1;
}
let antes = 0;

/** Where a place falls on the screen (px); z: how far; null behind. */
function en(p: THREE.Vector3, camera: THREE.Camera, W: number, H: number): [number, number, number] | null {
  v.copy(p).applyMatrix4(camera.matrixWorldInverse); const z = -v.z; if (z < 0.15) return null; v.copy(p).project(camera);
  if (Math.abs(v.x) > 1.15 || Math.abs(v.y) > 1.1) return null; return [(v.x * 0.5 + 0.5) * W, (0.5 - v.y * 0.5) * H, z];
}
const D = new THREE.Vector3();

export function nombrar(g: G, u: number, W: number, H: number, P: number, lang: Lang, camera: THREE.PerspectiveCamera, t: number) {
  const chico = angosto(W, u), L = lang === 'es' ? 0 : 1;
  const dt = t - antes; antes = t; paso = dt < 0 || dt > 0.3 ? 1 : 1 - Math.exp(-dt * 4); cajas = [[0, H - 190 * u, 540 * u, 190 * u], [W - 150 * u, H * 0.15, 150 * u, H * 0.72]];
  g.save(); g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 8 * u;
  const pon = (s: string, x: number, y: number, a: number) => { if (a < 0.012) return; g.globalAlpha = clamp(a, 0, 1); g.fillText(s, x, y); };

  // ---- The galaxy of words.
  const gal = Math.max(ss(289, 293, P) * (1 - ss(356, 360, P)), ss(668, 671, P) * (1 - ss(684, 688, P)));
  if (gal > 0.01) {
    const escribe = ss(320, 324, P) * (1 - ss(400, 401, P));
    const orden = PALABRAS.map((w, i) => ({ w, i, q: en(w.p, camera, W, H) })).filter((x) => x.q).sort((a, b) => (tuyas.includes(b.i) ? 1 : 0) - (tuyas.includes(a.i) ? 1 : 0) || a.q![2] - b.q![2]);
    const frase = new Set(FRASE[lang].map((x) => x.toLowerCase().replace(/[^\p{L}]/gu, '')));
    orden.forEach(({ w, i, q }) => {
      if (P > 320 && P < 400 && frase.has(w[lang])) return;
      const [x, y, z] = q!, mia = tuyas.includes(i) && P < 400, d = Math.hypot(x / W * 2 - 1 - VIVO.mx, (1 - y / H * 2 - VIVO.my) * 0.7), ce = Math.exp(-d * d * 14) * (P < 322 ? 1 : 0);
      const px = clamp((chico ? 74 : 104) / z, chico ? 9 : 10, 30) * u, a = gal * ss(0.5, 1.4, z) * ss(19, 7, z) * (0.50 + 0.6 * ce) * (1 - 0.72 * escribe * (mia ? 0.5 : 1));
      g.font = FONT.italic(px * (mia ? 1.25 : 1 + 0.25 * ce)); g.fillStyle = mia ? ac() : ink(); const an = g.measureText(w[lang]).width, si = cabe(w.es, x + px * 0.45 - 5 * u, y - px * 0.6, an + 10 * u, px * 1.2, z > 0.5 && z < 19); if (si < 0.02) return; pon(w[lang], x + px * 0.45, y, si * (mia ? Math.max(a, 0.85 * gal * (1 - 0.6 * escribe)) : a));
      if (mia) { g.globalAlpha = 0.8 * si * gal * (1 - 0.6 * escribe); g.beginPath(); g.arc(x, y, 2.6 * u, 0, 7); g.fill(); }
    });
  }
  // ---- The sentence, by its stars, and what it could have said.
  if (P > 320 && P < 361) {
    const k = hiloEn(P), fr = FRASE[lang], sale = 1 - ss(357.5, 360, P);
    for (let i = 0; i < fr.length - 1; i++) {
      const q = en(uFrase[i], camera, W, H); if (!q) continue; const e = ss(i - 0.35, i + 0.1, k); g.font = FONT.italic(clamp(74 / q[2], 13, 34) * u); g.fillStyle = oro(); pon(fr[i], q[0] + 9 * u, q[1] - 9 * u, e * sale * 0.95 * ss(0.3, 0.9, q[2]));
      if (k > i - 1 && k < i && i > 0) OTRAS[lang][i].forEach((s, j) => { D.copy(uFrase[i]).sub(uFrase[i - 1]); const an = (j - 1) * 0.85 + 0.55, l = 1.1; const p = uFrase[i - 1].clone().add(new THREE.Vector3(Math.cos(an + i) * l, Math.sin(an * 1.3 + i * 0.7) * l * 0.8, Math.sin(an + i) * l * 0.5)); const z = en(p, camera, W, H); if (!z) return; g.font = FONT.italic(19 * u); g.fillStyle = oro(); pon(s, z[0], z[1], 0.62 * ss(i - 1, i - 0.75, k) * (1 - ss(i - 0.45, i - 0.1, k))); });
    }
    // And whole, above.
    const px = (chico ? 21 : 34) * u; g.font = FONT.italic(px); g.textAlign = 'left'; const es = g.measureText(' ').width, an = Math.min(W * (chico ? 0.84 : 0.62), 900 * u); const ls: { s: string; i: number; w: number }[][] = [[]]; let w = 0;
    for (let i = 0; i < fr.length - 1; i++) { const m = g.measureText(fr[i]).width; if (w + m > an) { ls.push([]); w = 0; } ls.at(-1)!.push({ s: fr[i], i, w: m }); w += m + es; }
    ls.forEach((l, n) => { let x = W / 2 - (l.reduce((a, c) => a + c.w + es, -es)) / 2; const y = H * (chico ? 0.13 : 0.13) + n * px * 1.2; for (const c of l) { g.fillStyle = oro(); pon(c.s, x, y, ss(c.i - 0.2, c.i + 0.25, k) * sale); x += c.w + es; } });
  }
  // ---- From one word to another.
  if (P > 388 && P < 405) {
    const s = 1 - ss(402, 404.6, P); PARES.forEach((p, i) => { const on = (P - 386 - 3.4) * 0.62 - i * 0.34; for (const [z, w, a] of [[p.pa, p.a, ss(-0.2, 0.2, on)], [p.pb, p.b, ss(0.9, 1.2, on)]] as const) { const q = en(z, camera, W, H); if (!q) continue; const px = clamp((i === 0 ? 170 : 130) / q[2], 13, 32) * u; g.font = FONT.italic(px); g.fillStyle = ink(); g.textAlign = z === p.pa ? 'right' : 'left'; pon(lang === 'es' ? w : (EN[w] ?? w), q[0] + (z === p.pa ? -14 : 14) * u, q[1], a * s * 0.95); } }); g.textAlign = 'left';
  }
  // ---- The cities where their words are.
  if (P > 405 && P < 422) {
    const s = 1 - ss(419, 421.6, P); for (const l of LUGARES) { if (!CIUDADES[l.n] || l.km > 1500) continue; const q = en(D.set(l.plon / 15, 0.55, -l.plat / 15), camera, W, H); if (!q || (q[1] > H - 190 * u && q[0] < 560 * u)) continue; const d = Math.hypot(l.plon / 15, -l.plat / 15 + 3); g.font = FONT.italic(clamp(104 / q[2], 13, 30) * u); g.fillStyle = ink(); g.textAlign = 'center'; const an = g.measureText(CIUDADES[l.n][L]).width; pon(CIUDADES[l.n][L], q[0], q[1] - 9 * u, cabe(`c${l.n}`, q[0] - an / 2 - 5 * u, q[1] - 24 * u, an + 10 * u, 26 * u) * 0.92 * ss(d, d + 1.4, 15 * ss(405.5, 414.4, P)) * s * ss(16, 7, q[2])); } g.textAlign = 'left';
  }
  // ---- The years, a floor for each.
  if (P > 503 && P < 536) {
    const s = ss(503.5, 506, P) * (1 - ss(532, 535, P)), cy = camera.position.y;
    if (P > 517) { let me = 60, md = 1e9; for (let k = 0; k <= 100; k++) { const q = en(D.set(0, k, -2.6), camera, W, H); if (!q) continue; const d = Math.abs(1 - q[1] / H * 2 - VIVO.my * 0.8); if (d < md) { md = d; me = k; } } VIVO.anio = me; }
    for (let k = Math.max(0, Math.floor(cy) - 6); k <= Math.min(100, cy + 12); k++) {
      const h = HITOS[k], q = en(D.set(chico ? -0.9 : h ? -1.5 : -2.6, k, -2.6), camera, W, H); if (!q) continue; const yo = P > 518 && P < 532 && k === VIVO.anio, a = s * ss(12, 5, Math.abs(k - cy) + 2.5);
      if (h && P < 519) { g.font = FONT.italic((chico ? 19 : 26) * u); g.fillStyle = oro(); pon(`${1926 + k} · ${h[L]}`, q[0], q[1] - 17 * u, a); }
      else if (yo) { const z = en(D.set(0, k, -2.6), camera, W, H)!; g.textAlign = 'center'; g.font = FONT.serif((chico ? 40 : 58) * u); g.fillStyle = ac(); pon(String(1926 + k), z[0], z[1] - 34 * u, s * ss(518, 519.5, P) * (1 - ss(530.5, 532, P))); g.textAlign = 'left'; }
      else { g.font = FONT.mono(11 * u); g.fillStyle = ink(0.8); pon(String(1926 + k), q[0] + 8 * u, q[1] - 10 * u, a * 0.7); }
    }
  }
  // ---- The ruler.
  if (P > 595 && P < 619) {
    const s = ss(596, 598.5, P) * (1 - ss(616, 618, P)); g.textAlign = 'center';
    for (const iq of [70, 85, 100, 115, 130, 145, 160, 200, 250, 300, 400, 600, 1000, 2000, 4000]) { const q = en(D.set((iq - 100) / 15, -1.52, 1.1), camera, W, H); if (!q) continue; const lejos = iq > 160; g.font = (iq === 100 || iq === 160 ? FONT.serif : FONT.mono)((iq === 100 || iq === 160 ? 24 : 12) * u); g.fillStyle = lejos ? 'rgba(170,205,255,1)' : ink(); pon(lejos ? '' : String(iq), q[0], q[1], s * ss(24, 9, q[2])); }
    g.textAlign = 'left';
  }
  // ---- The last galaxy carries your words.
  if (P > 988 && P < 1003) {
    const s = 1 - ss(1000, 1002.4, P), f = 6 * Math.pow(clamp((P - 986.6 - 2.6) / 9.4, 0, 1), 1.2); g.textAlign = 'center';
    for (let i = 0; i < 46; i++) { const mia = i < tuyas.length, w = mia ? tuyas[tuyas.length - 1 - i] : (i * 37) % PALABRAS.length, an = i * 2.39996 + 0.4, R = mia ? 0.7 + 0.24 * i : 0.6 + 2.2 * h1(i * 5 + 1); D.set(Math.cos(an) * R, 0.05, Math.sin(an) * R); const d = Math.hypot(D.x - 1.62, D.z - 0.62), q = en(D, camera, W, H); if (!q || (!mia && tuyas.includes(w))) continue; if (q[1] > H - 170 * u && q[0] < 560 * u) continue; const a = ss(d, d + 0.9, f) * s; g.font = FONT.italic((mia ? (chico ? 22 : 31) : clamp(56 / q[2], 11, 17)) * u); g.fillStyle = mia ? ac() : oro(); pon(nombre(w, lang), q[0], q[1], a * (mia ? 1 : 0.42)); }
    g.textAlign = 'left';
  }
  g.restore();
  void t; void UI;
}
const EN: Record<string, string> = { rey: 'king', reina: 'queen', hombre: 'man', mujer: 'woman', padre: 'father', madre: 'mother', 'tío': 'uncle', 'tía': 'aunt', abuelo: 'grandfather', abuela: 'grandmother', hermano: 'brother', hermana: 'sister', 'príncipe': 'prince', princesa: 'princess', actor: 'actor', actriz: 'actress', 'niño': 'boy', 'niña': 'girl' };
const CIUDADES: Record<string, [string, string]> = { 'París': ['París', 'Paris'], Londres: ['Londres', 'London'], Roma: ['Roma', 'Rome'], Madrid: ['Madrid', 'Madrid'], Lisboa: ['Lisboa', 'Lisbon'], 'Berlín': ['Berlín', 'Berlin'], 'Moscú': ['Moscú', 'Moscow'], Atenas: ['Atenas', 'Athens'], Estambul: ['Estambul', 'Istanbul'], Cairo: ['El Cairo', 'Cairo'], 'Jerusalén': ['Jerusalén', 'Jerusalem'], Bagdad: ['Bagdad', 'Baghdad'], Kenia: ['Kenia', 'Kenya'], Nigeria: ['Nigeria', 'Nigeria'], 'Sudáfrica': ['Sudáfrica', 'South Africa'], Delhi: ['Delhi', 'Delhi'], Nepal: ['Nepal', 'Nepal'], 'Pekín': ['Pekín', 'Beijing'], 'Shanghái': ['Shanghái', 'Shanghai'], Tokio: ['Tokio', 'Tokyo'], 'Seúl': ['Seúl', 'Seoul'], Singapur: ['Singapur', 'Singapore'], 'Sídney': ['Sídney', 'Sydney'], Estocolmo: ['Estocolmo', 'Stockholm'], Islandia: ['Islandia', 'Iceland'], Dubai: ['Dubái', 'Dubai'], Marruecos: ['Marruecos', 'Morocco'], Siberia: ['Siberia', 'Siberia'], Mongolia: ['Mongolia', 'Mongolia'], Boston: ['Boston', 'Boston'], Habana: ['La Habana', 'Havana'] };
const HITOS: Record<number, [string, string]> = { 71: ['el ajedrez', 'chess'], 90: ['el go', 'go'], 94: ['escribir', 'writing'], 97: ['los exámenes de sus médicos', 'your doctors’ exams'], 99: ['oro en la olimpiada de matemáticas', 'gold at the mathematics olympiad'] };
